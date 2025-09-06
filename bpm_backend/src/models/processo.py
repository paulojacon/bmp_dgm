from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import enum
from .user import db

class TipoProcesso(enum.Enum):
    COBRANCA = "cobranca"
    ATENDIMENTO = "atendimento"
    INSTALACAO = "instalacao"

class StatusProcesso(enum.Enum):
    INICIADO = "iniciado"
    PARADO = "parado"
    CONCLUIDO = "concluido"
    AGUARDANDO = "aguardando"

class Processo(db.Model):
    __tablename__ = 'processos'
    
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    descricao = db.Column(db.Text)
    tipo = db.Column(db.Enum(TipoProcesso), nullable=False)
    status = db.Column(db.Enum(StatusProcesso), default=StatusProcesso.INICIADO)
    
    # Informações do cliente
    cliente_nome = db.Column(db.String(200))
    cliente_empresa = db.Column(db.String(200))
    cliente_contato = db.Column(db.String(100))
    
    # Controle de usuários
    criado_por = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    responsavel_atual = db.Column(db.Integer, db.ForeignKey('users.id'))
    
    # Controle de datas
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    data_atualizacao = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    data_conclusao = db.Column(db.DateTime)
    
    # Campos específicos por tipo de processo
    # Cobrança
    valor_cobranca = db.Column(db.Float)
    data_vencimento = db.Column(db.Date)
    
    # Instalação
    endereco_instalacao = db.Column(db.Text)
    data_agendamento = db.Column(db.DateTime)
    equipamentos = db.Column(db.Text)  # JSON string
    
    # Atendimento
    canal_atendimento = db.Column(db.String(50))  # telefone, email, whatsapp, portal
    prioridade = db.Column(db.String(20))  # critico, alto, medio, baixo
    categoria = db.Column(db.String(100))
    
    # Aprovação (para administradores)
    aprovado_por = db.Column(db.Integer, db.ForeignKey('users.id'))
    data_aprovacao = db.Column(db.DateTime)
    motivo_conclusao = db.Column(db.Text)
    motivo_aprovacao = db.Column(db.Text)
    
    # Relacionamentos
    historico = db.relationship('HistoricoProcesso', backref='processo', lazy='dynamic', cascade='all, delete-orphan')
    
    def to_dict(self):
        """Converte o processo para dicionário"""
        return {
            'id': self.id,
            'titulo': self.titulo,
            'descricao': self.descricao,
            'tipo': self.tipo.value if self.tipo else None,
            'status': self.status.value if self.status else None,
            'cliente_nome': self.cliente_nome,
            'cliente_empresa': self.cliente_empresa,
            'cliente_contato': self.cliente_contato,
            'criado_por': self.criado_por,
            'responsavel_atual': self.responsavel_atual,
            'data_criacao': self.data_criacao.isoformat() if self.data_criacao else None,
            'data_atualizacao': self.data_atualizacao.isoformat() if self.data_atualizacao else None,
            'data_conclusao': self.data_conclusao.isoformat() if self.data_conclusao else None,
            'valor_cobranca': self.valor_cobranca,
            'data_vencimento': self.data_vencimento.isoformat() if self.data_vencimento else None,
            'endereco_instalacao': self.endereco_instalacao,
            'data_agendamento': self.data_agendamento.isoformat() if self.data_agendamento else None,
            'equipamentos': self.equipamentos,
            'canal_atendimento': self.canal_atendimento,
            'prioridade': self.prioridade,
            'categoria': self.categoria,
            'aprovado_por': self.aprovado_por,
            'data_aprovacao': self.data_aprovacao.isoformat() if self.data_aprovacao else None,
            'motivo_conclusao': self.motivo_conclusao,
            'motivo_aprovacao': self.motivo_aprovacao
        }
    
    def __repr__(self):
        return f'<Processo {self.id}: {self.titulo}>'

class HistoricoProcesso(db.Model):
    __tablename__ = 'historico_processos'
    
    id = db.Column(db.Integer, primary_key=True)
    processo_id = db.Column(db.Integer, db.ForeignKey('processos.id'), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    acao = db.Column(db.String(100), nullable=False)
    status_anterior = db.Column(db.String(20))
    status_novo = db.Column(db.String(20))
    comentario = db.Column(db.Text)
    data_acao = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Converte o histórico para dicionário"""
        return {
            'id': self.id,
            'processo_id': self.processo_id,
            'usuario_id': self.usuario_id,
            'acao': self.acao,
            'status_anterior': self.status_anterior,
            'status_novo': self.status_novo,
            'comentario': self.comentario,
            'data_acao': self.data_acao.isoformat() if self.data_acao else None,
            'usuario': self.usuario.to_dict() if self.usuario else None
        }
    
    def __repr__(self):
        return f'<HistoricoProcesso {self.id}: {self.acao}>'

