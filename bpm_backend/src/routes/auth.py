from flask import Blueprint, jsonify, request, session
from datetime import datetime, timedelta
from src.models.user import User, db, TipoUsuario
from src.middleware.auth import get_current_user, login_required
import re

auth_bp = Blueprint('auth', __name__)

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

@auth_bp.route('/auth/login', methods=['POST'])
def login():
    """Endpoint de login"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'Dados não fornecidos'
            }), 400
        
        username = data.get('username', '').strip()
        password = data.get('password', '')
        
        if not username or not password:
            return jsonify({
                'success': False,
                'error': 'Username e senha são obrigatórios'
            }), 400
        
        # Buscar usuário por username ou email
        user = User.query.filter(
            (User.username == username) | (User.email == username)
        ).first()
        
        if not user:
            return jsonify({
                'success': False,
                'error': 'Credenciais inválidas'
            }), 401
        
        # Verificar se a conta está ativa
        if not user.ativo:
            return jsonify({
                'success': False,
                'error': 'Conta desativada. Entre em contato com o administrador.'
            }), 401
        
        # Verificar se a conta está bloqueada
        if user.is_locked():
            return jsonify({
                'success': False,
                'error': f'Conta bloqueada devido a muitas tentativas de login. Tente novamente em 15 minutos.'
            }), 401
        
        # Verificar senha
        if not user.check_password(password):
            user.increment_login_attempts()
            db.session.commit()
            
            remaining_attempts = 5 - user.login_attempts
            if remaining_attempts > 0:
                return jsonify({
                    'success': False,
                    'error': f'Credenciais inválidas. {remaining_attempts} tentativas restantes.'
                }), 401
            else:
                return jsonify({
                    'success': False,
                    'error': 'Conta bloqueada devido a muitas tentativas de login.'
                }), 401
        
        # Login bem-sucedido
        user.reset_login_attempts()
        user.update_last_login()
        db.session.commit()
        
        # Criar sessão
        session['user_id'] = user.id
        session['username'] = user.username
        session['tipo'] = user.tipo.value
        session.permanent = True
        
        return jsonify({
            'success': True,
            'message': 'Login realizado com sucesso',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro interno do servidor'
        }), 500

@auth_bp.route('/auth/logout', methods=['POST'])
@login_required
def logout():
    """Endpoint de logout"""
    try:
        session.clear()
        return jsonify({
            'success': True,
            'message': 'Logout realizado com sucesso'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro ao realizar logout'
        }), 500

@auth_bp.route('/auth/me', methods=['GET'])
@login_required
def get_current_user_info():
    """Retorna informações do usuário atual"""
    try:
        user = get_current_user()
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
            'error': 'Erro ao obter informações do usuário'
        }), 500

@auth_bp.route('/auth/refresh', methods=['POST'])
@login_required
def refresh_session():
    """Renova a sessão do usuário"""
    try:
        user = get_current_user()
        if not user:
            return jsonify({
                'success': False,
                'error': 'Usuário não encontrado'
            }), 404
        
        # Atualizar último acesso
        user.update_last_login()
        db.session.commit()
        
        # Renovar sessão
        session.permanent = True
        
        return jsonify({
            'success': True,
            'message': 'Sessão renovada com sucesso',
            'user': user.to_dict()
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro ao renovar sessão'
        }), 500

@auth_bp.route('/auth/change-password', methods=['POST'])
@login_required
def change_password():
    """Altera a senha do usuário atual"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'Dados não fornecidos'
            }), 400
        
        current_password = data.get('current_password', '')
        new_password = data.get('new_password', '')
        confirm_password = data.get('confirm_password', '')
        
        if not all([current_password, new_password, confirm_password]):
            return jsonify({
                'success': False,
                'error': 'Todos os campos são obrigatórios'
            }), 400
        
        if new_password != confirm_password:
            return jsonify({
                'success': False,
                'error': 'Nova senha e confirmação não coincidem'
            }), 400
        
        user = get_current_user()
        if not user:
            return jsonify({
                'success': False,
                'error': 'Usuário não encontrado'
            }), 404
        
        # Verificar senha atual
        if not user.check_password(current_password):
            return jsonify({
                'success': False,
                'error': 'Senha atual incorreta'
            }), 401
        
        # Validar força da nova senha
        is_valid, message = validate_password_strength(new_password)
        if not is_valid:
            return jsonify({
                'success': False,
                'error': message
            }), 400
        
        # Alterar senha
        user.set_password(new_password)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Senha alterada com sucesso'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'Erro ao alterar senha'
        }), 500

@auth_bp.route('/auth/check-session', methods=['GET'])
def check_session():
    """Verifica se existe uma sessão ativa"""
    try:
        if 'user_id' not in session:
            return jsonify({
                'success': False,
                'authenticated': False,
                'error': 'Nenhuma sessão ativa'
            }), 401
        
        user = User.query.get(session['user_id'])
        if not user or not user.ativo:
            session.clear()
            return jsonify({
                'success': False,
                'authenticated': False,
                'error': 'Usuário inválido ou inativo'
            }), 401
        
        return jsonify({
            'success': True,
            'authenticated': True,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'authenticated': False,
            'error': 'Erro ao verificar sessão'
        }), 500

