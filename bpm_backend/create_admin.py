import sys
import os
from pathlib import Path

# Adiciona o diretório src ao path
current_dir = Path(__file__).parent
src_dir = current_dir / "src"
sys.path.insert(0, str(src_dir))

from main import app, db
from models.user import User, TipoUsuario
from models.processo import Processo  # Importar Processo para resolver relacionamentos

with app.app_context():
    # Verificar se já existe admin
    if not User.query.filter_by(username='admin').first():
        admin = User(
            username='admin',
            email='admin@empresa.com',
            nome_completo='Administrador',
            tipo=TipoUsuario.ADMINISTRADOR
        )
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit()
        print("✅ Usuário admin criado com sucesso!")
        print("Username: admin")
        print("Password: admin123")
    else:
        print("⚠️  Usuário admin já existe")