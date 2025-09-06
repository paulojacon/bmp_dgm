from functools import wraps
from flask import session, jsonify, request
from src.models.user import User, TipoUsuario

def login_required(f):
    """Decorator para rotas que requerem autenticação"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({
                'success': False,
                'error': 'Autenticação necessária'
            }), 401
        
        # Verificar se o usuário ainda existe e está ativo
        user = User.query.get(session['user_id'])
        if not user or not user.ativo:
            session.clear()
            return jsonify({
                'success': False,
                'error': 'Usuário inválido ou inativo'
            }), 401
        
        # Adicionar usuário ao contexto da requisição
        request.current_user = user
        return f(*args, **kwargs)
    
    return decorated_function

def admin_required(f):
    """Decorator para rotas que requerem privilégios de administrador"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({
                'success': False,
                'error': 'Autenticação necessária'
            }), 401
        
        user = User.query.get(session['user_id'])
        if not user or not user.ativo:
            session.clear()
            return jsonify({
                'success': False,
                'error': 'Usuário inválido ou inativo'
            }), 401
        
        if user.tipo != TipoUsuario.ADMINISTRADOR:
            return jsonify({
                'success': False,
                'error': 'Acesso restrito a administradores'
            }), 403
        
        request.current_user = user
        return f(*args, **kwargs)
    
    return decorated_function

def get_current_user():
    """Retorna o usuário atual da sessão"""
    if 'user_id' not in session:
        return None
    
    user = User.query.get(session['user_id'])
    if not user or not user.ativo:
        return None
    
    return user

def can_access_processo(user, processo):
    """Verifica se o usuário pode acessar um processo específico"""
    if not user or not processo:
        return False
    
    # Administradores podem acessar todos os processos
    if user.tipo == TipoUsuario.ADMINISTRADOR:
        return True
    
    # Colaboradores só podem acessar processos que criaram ou são responsáveis
    return (processo.criado_por == user.id or 
            processo.responsavel_atual == user.id)

def filter_processos_by_user(query, user):
    """Filtra processos baseado no tipo de usuário"""
    if not user:
        return query.filter(False)  # Retorna query vazia
    
    # Administradores veem todos os processos
    if user.tipo == TipoUsuario.ADMINISTRADOR:
        return query
    
    # Colaboradores veem apenas seus processos
    from src.models.processo import Processo
    return query.filter(
        (Processo.criado_por == user.id) | 
        (Processo.responsavel_atual == user.id)
    )

