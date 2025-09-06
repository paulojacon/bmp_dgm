from flask import Blueprint, request, jsonify
from src.models.user import db, User, TipoUsuario
from src.models.processo import Processo, HistoricoProcesso, StatusProcesso, TipoProcesso
from src.models.notification import Notification
from src.middleware.auth import login_required, admin_required, get_current_user, filter_processos_by_user, can_access_processo
from src.database.db_utils import get_db
from datetime import datetime
import json

def create_notification(user_id, message, processo_id=None, tipo='geral'):
    db = get_db()
    notification = Notification(
        user_id=str(user_id),
        message=message,
        processo_id=str(processo_id) if processo_id else None,
        tipo=tipo
    )
    db.notifications.insert_one(notification.model_dump())

processo_bp = Blueprint("processo", __name__)

@processo_bp.route("/processos", methods=["GET"])
@login_required
def listar_processos():
    """Lista processos baseado nas permissões do usuário"""
    try:
        current_user = get_current_user()
        
        # Parâmetros de filtro
        tipo = request.args.get('tipo')
        status = request.args.get('status')
        responsavel = request.args.get('responsavel')
        
        query = Processo.query
        
        # Filtrar por permissões do usuário
        query = filter_processos_by_user(query, current_user)
        
        if tipo:
            query = query.filter(Processo.tipo == TipoProcesso(tipo))
        if status:
            query = query.filter(Processo.status == StatusProcesso(status))
        if responsavel:
            query = query.filter(Processo.responsavel_atual == responsavel)
            
        processos = query.order_by(Processo.data_criacao.desc()).all()
        
        return jsonify({
            'success': True,
            'processos': [p.to_dict() for p in processos]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos', methods=['POST'])
@login_required
def criar_processo():
    """Cria um novo processo"""
    try:
        current_user = get_current_user()
        data = request.get_json()
        
        # Validações básicas
        if not data.get('titulo'):
            return jsonify({'success': False, 'error': 'Título é obrigatório'}), 400
        if not data.get('tipo'):
            return jsonify({'success': False, 'error': 'Tipo é obrigatório'}), 400
            
        # Validar responsável
        responsavel_id = data.get('responsavel_atual')
        if responsavel_id:
            # Verificar se o usuário pode atribuir a este responsável
            if current_user.tipo == TipoUsuario.COLABORADOR and responsavel_id != current_user.id:
                return jsonify({
                    'success': False, 
                    'error': 'Colaboradores só podem criar processos para si mesmos'
                }), 403
            
            # Verificar se o responsável existe e está ativo
            responsavel = User.query.get(responsavel_id)
            if not responsavel or not responsavel.ativo:
                return jsonify({
                    'success': False, 
                    'error': 'Responsável inválido ou inativo'
                }), 400
        else:
            responsavel_id = current_user.id
            
        # Criar novo processo
        processo = Processo(
            titulo=data['titulo'],
            descricao=data.get('descricao'),
            tipo=TipoProcesso(data['tipo']),
            cliente_nome=data.get('cliente_nome'),
            cliente_empresa=data.get('cliente_empresa'),
            cliente_contato=data.get('cliente_contato'),
            criado_por=current_user.id,
            responsavel_atual=responsavel_id
        )
        
        # Campos específicos por tipo
        if processo.tipo == TipoProcesso.COBRANCA:
            processo.valor_cobranca = data.get('valor_cobranca')
            if data.get('data_vencimento'):
                processo.data_vencimento = datetime.fromisoformat(data['data_vencimento']).date()
                
        elif processo.tipo == TipoProcesso.INSTALACAO:
            processo.endereco_instalacao = data.get('endereco_instalacao')
            if data.get('data_agendamento'):
                processo.data_agendamento = datetime.fromisoformat(data['data_agendamento'])
            if data.get('equipamentos'):
                processo.equipamentos = json.dumps(data['equipamentos'])
                
        elif processo.tipo == TipoProcesso.ATENDIMENTO:
            processo.canal_atendimento = data.get('canal_atendimento')
            processo.prioridade = data.get('prioridade')
            processo.categoria = data.get('categoria')
        
        db.session.add(processo)
        db.session.flush()  # Para obter o ID
        
        # Criar entrada no histórico
        historico = HistoricoProcesso(
            processo_id=processo.id,
            usuario_id=current_user.id,
            acao='criado',
            status_novo=StatusProcesso.INICIADO,
            comentario=f"Processo criado: {processo.titulo}"
        )
        db.session.add(historico)
        db.session.commit()
        
        # Notificação para o responsável
        if responsavel_id != current_user.id:
            responsavel_user = User.query.get(responsavel_id)
            if responsavel_user:
                create_notification(
                    user_id=responsavel_id,
                    message=f"O processo \"{processo.titulo}\" foi atribuído a você.",
                    processo_id=processo.id,
                    tipo='processo_atribuido'
                )
        
        return jsonify({
            'success': True,
            'processo': processo.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos/<int:processo_id>', methods=['GET'])
@login_required
def obter_processo(processo_id):
    """Obtém detalhes de um processo específico"""
    try:
        current_user = get_current_user()
        processo = Processo.query.get_or_404(processo_id)
        
        # Verificar se o usuário pode acessar este processo
        if not can_access_processo(current_user, processo):
            return jsonify({
                'success': False, 
                'error': 'Acesso negado a este processo'
            }), 403
        
        return jsonify({
            'success': True,
            'processo': processo.to_dict()
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos/<int:processo_id>/status', methods=['PUT'])
@login_required
def atualizar_status(processo_id):
    """Atualiza o status de um processo"""
    try:
        current_user = get_current_user()
        data = request.get_json()
        processo = Processo.query.get_or_404(processo_id)
        
        # Verificar se o usuário pode acessar este processo
        if not can_access_processo(current_user, processo):
            return jsonify({
                'success': False, 
                'error': 'Acesso negado a este processo'
            }), 403
        
        if not data.get('status'):
            return jsonify({'success': False, 'error': 'Status é obrigatório'}), 400
            
        status_anterior = processo.status
        novo_status = StatusProcesso(data['status'])
        
        # Se está marcando como concluído, precisa do motivo
        if novo_status == StatusProcesso.CONCLUIDO and not data.get('motivo_conclusao'):
            return jsonify({'success': False, 'error': 'Motivo da conclusão é obrigatório'}), 400
        
        processo.status = novo_status
        processo.data_atualizacao = datetime.utcnow()
        
        if novo_status == StatusProcesso.CONCLUIDO:
            processo.motivo_conclusao = data.get('motivo_conclusao')
            processo.data_conclusao = datetime.utcnow()
        
        # Criar entrada no histórico
        historico = HistoricoProcesso(
            processo_id=processo_id,
            usuario_id=current_user.id,
            acao='status_alterado',
            status_anterior=status_anterior,
            status_novo=novo_status,
            comentario=data.get('comentario', f"Status alterado para {novo_status.value}")
        )
        db.session.add(historico)
        db.session.commit()
        
        # Notificação para o criador do processo e responsável se diferente
        if current_user.id != processo.criado_por:
            create_notification(
                user_id=processo.criado_por,
                message=f"O status do processo \"{processo.titulo}\" foi atualizado para {novo_status.value}.",
                processo_id=processo.id,
                tipo='status_atualizado'
            )
        if processo.responsavel_atual and current_user.id != processo.responsavel_atual:
            create_notification(
                user_id=processo.responsavel_atual,
                message=f"O status do processo \"{processo.titulo}\" foi atualizado para {novo_status.value}.",
                processo_id=processo.id,
                tipo='status_atualizado'
            )
        
        return jsonify({
            'success': True,
            'processo': processo.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos/<int:processo_id>/responsavel', methods=['PUT'])
@login_required
def alterar_responsavel(processo_id):
    """Altera o responsável de um processo"""
    try:
        current_user = get_current_user()
        data = request.get_json()
        processo = Processo.query.get_or_404(processo_id)
        
        # Verificar se o usuário pode acessar este processo
        if not can_access_processo(current_user, processo):
            return jsonify({
                'success': False, 
                'error': 'Acesso negado a este processo'
            }), 403
        
        # Apenas administradores podem alterar responsável
        if current_user.tipo != TipoUsuario.ADMINISTRADOR:
            return jsonify({
                'success': False, 
                'error': 'Apenas administradores podem alterar o responsável'
            }), 403
        
        novo_responsavel_id = data.get('responsavel_id')
        if not novo_responsavel_id:
            return jsonify({'success': False, 'error': 'ID do responsável é obrigatório'}), 400
        
        # Verificar se o novo responsável existe e está ativo
        novo_responsavel = User.query.get(novo_responsavel_id)
        if not novo_responsavel or not novo_responsavel.ativo:
            return jsonify({
                'success': False, 
                'error': 'Responsável inválido ou inativo'
            }), 400
        
        responsavel_anterior_id = processo.responsavel_atual
        processo.responsavel_atual = novo_responsavel_id
        processo.data_atualizacao = datetime.utcnow()
        
        # Criar entrada no histórico
        responsavel_anterior = User.query.get(responsavel_anterior_id)
        historico = HistoricoProcesso(
            processo_id=processo_id,
            usuario_id=current_user.id,
            acao='responsavel_alterado',
            comentario=f"Responsável alterado de {responsavel_anterior.nome_completo or responsavel_anterior.username} para {novo_responsavel.nome_completo or novo_responsavel.username}"
        )
        db.session.add(historico)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'processo': processo.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos/<int:processo_id>/aprovar', methods=['PUT'])
@admin_required
def aprovar_processo(processo_id):
    """Aprova ou reprova um processo concluído (apenas administradores)"""
    try:
        current_user = get_current_user()
        data = request.get_json()
        processo = Processo.query.get_or_404(processo_id)
        
        if not data.get('aprovado'):
            return jsonify({'success': False, 'error': 'Status de aprovação é obrigatório'}), 400
            
        # Verificar se processo está concluído
        if processo.status != StatusProcesso.CONCLUIDO:
            return jsonify({'success': False, 'error': 'Apenas processos concluídos podem ser aprovados'}), 400
        
        aprovado = data['aprovado']
        processo.aprovado_por = current_user.id
        processo.data_aprovacao = datetime.utcnow()
        processo.motivo_aprovacao = data.get('motivo_aprovacao')
        
        # Se reprovado, voltar status para anterior
        if not aprovado:
            processo.status = StatusProcesso.INICIADO
            processo.data_conclusao = None
            processo.motivo_conclusao = None
        
        # Criar entrada no histórico
        acao = 'aprovado' if aprovado else 'reprovado'
        historico = HistoricoProcesso(
            processo_id=processo_id,
            usuario_id=current_user.id,
            acao=acao,
            comentario=data.get('motivo_aprovacao', f"Processo {acao}")
        )
        db.session.add(historico)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'processo': processo.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos/<int:processo_id>/historico', methods=['GET'])
@login_required
def obter_historico(processo_id):
    """Obtém o histórico de um processo"""
    try:
        current_user = get_current_user()
        processo = Processo.query.get_or_404(processo_id)
        
        # Verificar se o usuário pode acessar este processo
        if not can_access_processo(current_user, processo):
            return jsonify({
                'success': False, 
                'error': 'Acesso negado a este processo'
            }), 403
        
        historico = HistoricoProcesso.query.filter_by(processo_id=processo_id).order_by(HistoricoProcesso.data_acao.desc()).all()
        
        return jsonify({
            'success': True,
            'historico': [h.to_dict() for h in historico]
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/processos/<int:processo_id>/comentario', methods=['POST'])
@login_required
def adicionar_comentario(processo_id):
    """Adiciona um comentário ao histórico do processo"""
    try:
        current_user = get_current_user()
        data = request.get_json()
        
        if not data.get('comentario'):
            return jsonify({'success': False, 'error': 'Comentário é obrigatório'}), 400
            
        # Verificar se processo existe e se o usuário pode acessá-lo
        processo = Processo.query.get_or_404(processo_id)
        
        if not can_access_processo(current_user, processo):
            return jsonify({
                'success': False, 
                'error': 'Acesso negado a este processo'
            }), 403
        
        # Criar entrada no histórico
        historico = HistoricoProcesso(
            processo_id=processo_id,
            usuario_id=current_user.id,
            acao='comentario',
            comentario=data['comentario']
        )
        db.session.add(historico)
        
        # Atualizar data de atualização do processo
        processo.data_atualizacao = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'historico': historico.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500

@processo_bp.route('/metricas', methods=['GET'])
@admin_required
def obter_metricas():
    """Obtém métricas dos processos (apenas administradores)"""
    try:
        # Métricas gerais
        total_processos = Processo.query.count()
        processos_concluidos = Processo.query.filter_by(status=StatusProcesso.CONCLUIDO).count()
        processos_pendentes = Processo.query.filter(Processo.status != StatusProcesso.CONCLUIDO).count()
        
        # Métricas por tipo
        metricas_por_tipo = {}
        for tipo in TipoProcesso:
            count = Processo.query.filter_by(tipo=tipo).count()
            concluidos = Processo.query.filter_by(tipo=tipo, status=StatusProcesso.CONCLUIDO).count()
            metricas_por_tipo[tipo.value] = {
                'total': count,
                'concluidos': concluidos,
                'taxa_sucesso': (concluidos / count * 100) if count > 0 else 0
            }
        
        # Métricas por status
        metricas_por_status = {}
        for status in StatusProcesso:
            count = Processo.query.filter_by(status=status).count()
            metricas_por_status[status.value] = count
        
        # Métricas por usuário
        metricas_por_usuario = {}
        usuarios = User.query.filter_by(ativo=True).all()
        for usuario in usuarios:
            total_user = Processo.query.filter_by(responsavel_atual=usuario.id).count()
            concluidos_user = Processo.query.filter_by(responsavel_atual=usuario.id, status=StatusProcesso.CONCLUIDO).count()
            metricas_por_usuario[usuario.username] = {
                'total': total_user,
                'concluidos': concluidos_user,
                'taxa_sucesso': (concluidos_user / total_user * 100) if total_user > 0 else 0
            }
        
        return jsonify({
            'success': True,
            'metricas': {
                'geral': {
                    'total_processos': total_processos,
                    'processos_concluidos': processos_concluidos,
                    'processos_pendentes': processos_pendentes,
                    'taxa_sucesso_geral': (processos_concluidos / total_processos * 100) if total_processos > 0 else 0
                },
                'por_tipo': metricas_por_tipo,
                'por_status': metricas_por_status,
                'por_usuario': metricas_por_usuario
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

