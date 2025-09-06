from flask import Blueprint, jsonify, request
from src.models.user import User, db, TipoUsuario
from src.middleware.auth import login_required, admin_required, get_current_user
import re

user_bp = Blueprint('user', __name__)

def validate_email(email):
    """Valida formato do email"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password_strength(password):
    """Valida a força da senha"""
    if len(password) < 8:
        return False, "A senha deve ter pelo menos 8 caracteres"
    
    if not re.search(r"[A-Z]", password):
        return False, "A senha deve conter pelo menos uma letra maiúscula"
    
    if not re.search(r"[a-z]", password):
        return False, "A senha deve conter pelo menos uma letra minúscula"
    
    if not re.search(r"\d", password):
        return False, "A senha deve conter pelo menos um número"
    
    return True, "Senha válida"

@user_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    """Lista todos os usuários (apenas administradores)"""
    try:
        users = User.query.all()
        return jsonify({
            'success': True,
            'users': [user.to_dict() for user in users]
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro ao buscar usuários'
        }), 500

@user_bp.route('/users/search', methods=['GET'])
@login_required
def search_users():
    """Busca usuários para atribuição de processos"""
    try:
        current_user = get_current_user()
        query = request.args.get('q', '').strip()
        
        if not query:
            return jsonify({
                'success': True,
                'users': []
            }), 200
        
        # Administradores podem buscar todos os usuários
        if current_user.tipo == TipoUsuario.ADMINISTRADOR:
            users = User.query.filter(
                User.ativo == True,
                (User.username.ilike(f'%{query}%') | 
                 User.nome_completo.ilike(f'%{query}%') |
                 User.email.ilike(f'%{query}%'))
            ).limit(10).all()
        else:
            # Colaboradores só podem ver a si mesmos
            users = [current_user] if (
                query.lower() in current_user.username.lower() or
                (current_user.nome_completo and query.lower() in current_user.nome_completo.lower()) or
                query.lower() in current_user.email.lower()
            ) else []
        
        return jsonify({
            'success': True,
            'users': [user.to_dict() for user in users]
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro ao buscar usuários'
        }), 500

@user_bp.route('/users', methods=['POST'])
@admin_required
def create_user():
    """Cria um novo usuário (apenas administradores)"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'Dados não fornecidos'
            }), 400
        
        # Validar campos obrigatórios
        required_fields = ['username', 'email', 'password', 'nome_completo']
        for field in required_fields:
            if not data.get(field, '').strip():
                return jsonify({
                    'success': False,
                    'error': f'Campo {field} é obrigatório'
                }), 400
        
        username = data['username'].strip()
        email = data['email'].strip().lower()
        password = data['password']
        nome_completo = data['nome_completo'].strip()
        tipo = data.get('tipo', 'colaborador')
        
        # Validar email
        if not validate_email(email):
            return jsonify({
                'success': False,
                'error': 'Formato de email inválido'
            }), 400
        
        # Validar senha
        is_valid, message = validate_password_strength(password)
        if not is_valid:
            return jsonify({
                'success': False,
                'error': message
            }), 400
        
        # Validar tipo de usuário
        if tipo not in ['colaborador', 'administrador']:
            return jsonify({
                'success': False,
                'error': 'Tipo de usuário inválido'
            }), 400
        
        # Verificar se username já existe
        if User.query.filter_by(username=username).first():
            return jsonify({
                'success': False,
                'error': 'Username já existe'
            }), 400
        
        # Verificar se email já existe
        if User.query.filter_by(email=email).first():
            return jsonify({
                'success': False,
                'error': 'Email já existe'
            }), 400
        
        # Criar usuário
        user = User(
            username=username,
            email=email,
            nome_completo=nome_completo,
            tipo=TipoUsuario.ADMINISTRADOR if tipo == 'administrador' else TipoUsuario.COLABORADOR
        )
        user.set_password(password)
        
        db.session.add(user)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Usuário criado com sucesso',
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': 'Erro ao criar usuário'
        }), 500

@user_bp.route('/users/<int:user_id>', methods=['GET'])
@login_required
def get_user(user_id):
    """Obtém informações de um usuário específico"""
    try:
        current_user = get_current_user()
        
        # Usuários só podem ver seus próprios dados, exceto administradores
        if current_user.tipo != TipoUsuario.ADMINISTRADOR and current_user.id != user_id:
            return jsonify({
                'success': False,
                'error': 'Acesso negado'
            }), 403
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'Usuário não encontrado'
            }), 404
        
        return jsonify({
            'success': True,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro ao buscar usuário'
        }), 500

@user_bp.route('/users/<int:user_id>', methods=['PUT'])
@login_required
def update_user(user_id):
    """Atualiza informações de um usuário"""
    try:
        current_user = get_current_user()
        
        # Usuários só podem editar seus próprios dados, exceto administradores
        if current_user.tipo != TipoUsuario.ADMINISTRADOR and current_user.id != user_id:
            return jsonify({
                'success': False,
                'error': 'Acesso negado'
            }), 403
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'Usuário não encontrado'
            }), 404
        
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': 'Dados não fornecidos'
            }), 400
        
        # Atualizar campos permitidos
        if 'nome_completo' in data:
            user.nome_completo = data['nome_completo'].strip()
        
        if 'email' in data:
            email = data['email'].strip().lower()
            if not validate_email(email):
                return jsonify({
                    'success': False,
                    'error': 'Formato de email inválido'
                }), 400
            
            # Verificar se email já existe (exceto o próprio usuário)
            existing_user = User.query.filter(User.email == email, User.id != user_id).first()
            if existing_user:
                return jsonify({
                    'success': False,
                    'error': 'Email já existe'
                }), 400
            
            user.email = email
        
        # Apenas administradores podem alterar tipo e status
        if current_user.tipo == TipoUsuario.ADMINISTRADOR:
            if 'tipo' in data:
                tipo = data['tipo']
                if tipo in ['colaborador', 'administrador']:
                    user.tipo = TipoUsuario.ADMINISTRADOR if tipo == 'administrador' else TipoUsuario.COLABORADOR
            
            if 'ativo' in data:
                user.ativo = bool(data['ativo'])
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Usuário atualizado com sucesso',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': 'Erro ao atualizar usuário'
        }), 500

@user_bp.route('/users/<int:user_id>/password', methods=['PUT'])
@admin_required
def reset_user_password(user_id):
    """Reseta a senha de um usuário (apenas administradores)"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'Usuário não encontrado'
            }), 404
        
        data = request.get_json()
        if not data or not data.get('new_password'):
            return jsonify({
                'success': False,
                'error': 'Nova senha é obrigatória'
            }), 400
        
        new_password = data['new_password']
        
        # Validar força da nova senha
        is_valid, message = validate_password_strength(new_password)
        if not is_valid:
            return jsonify({
                'success': False,
                'error': message
            }), 400
        
        # Alterar senha
        user.set_password(new_password)
        user.reset_login_attempts()  # Resetar tentativas de login
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Senha resetada com sucesso'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': 'Erro ao resetar senha'
        }), 500

@user_bp.route('/users/<int:user_id>/toggle-status', methods=['PUT'])
@admin_required
def toggle_user_status(user_id):
    """Ativa/desativa um usuário (apenas administradores)"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'Usuário não encontrado'
            }), 404
        
        user.ativo = not user.ativo
        db.session.commit()
        
        status = 'ativado' if user.ativo else 'desativado'
        return jsonify({
            'success': True,
            'message': f'Usuário {status} com sucesso',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': 'Erro ao alterar status do usuário'
        }), 500
