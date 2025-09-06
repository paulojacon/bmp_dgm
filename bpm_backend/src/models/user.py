from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import bcrypt
import enum

db = SQLAlchemy()

class TipoUsuario(enum.Enum):
    COLABORADOR = "colaborador"
    ADMINISTRADOR = "administrador"

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    nome_completo = db.Column(db.String(200))
    tipo = db.Column(db.Enum(TipoUsuario), default=TipoUsuario.COLABORADOR)
    ativo = db.Column(db.Boolean, default=True)
    
    # Campos de autenticação
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    login_attempts = db.Column(db.Integer, default=0)
    locked_until = db.Column(db.DateTime)
    
    # Relacionamentos
    processos_criados = db.relationship('Processo', foreign_keys='Processo.criado_por', backref='criador', lazy='dynamic')
    processos_responsavel = db.relationship('Processo', foreign_keys='Processo.responsavel_atual', backref='responsavel', lazy='dynamic')
    historicos = db.relationship('HistoricoProcesso', backref='usuario', lazy='dynamic')
    
    def set_password(self, password):
        """Define a senha do usuário com hash bcrypt"""
        password_bytes = password.encode('utf-8')
        salt = bcrypt.gensalt()
        self.password_hash = bcrypt.hashpw(password_bytes, salt).decode('utf-8')
    
    def check_password(self, password):
        """Verifica se a senha está correta"""
        if not self.password_hash:
            return False
        password_bytes = password.encode('utf-8')
        hash_bytes = self.password_hash.encode('utf-8')
        return bcrypt.checkpw(password_bytes, hash_bytes)
    
    def is_locked(self):
        """Verifica se a conta está bloqueada"""
        if self.locked_until:
            return datetime.utcnow() < self.locked_until
        return False
    
    def reset_login_attempts(self):
        """Reseta as tentativas de login"""
        self.login_attempts = 0
        self.locked_until = None
    
    def increment_login_attempts(self):
        """Incrementa as tentativas de login e bloqueia se necessário"""
        self.login_attempts += 1
        if self.login_attempts >= 5:
            # Bloquear por 15 minutos
            from datetime import timedelta
            self.locked_until = datetime.utcnow() + timedelta(minutes=15)
    
    def update_last_login(self):
        """Atualiza o último login"""
        self.last_login = datetime.utcnow()
    
    def to_dict(self):
        """Converte o usuário para dicionário (sem senha)"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'nome_completo': self.nome_completo,
            'tipo': self.tipo.value if self.tipo else None,
            'ativo': self.ativo,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }
    
    def __repr__(self):
        return f'<User {self.username}>'

