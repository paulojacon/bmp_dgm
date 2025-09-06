# Estrutura do Projeto - Sistema BPM

## Visão Geral

O projeto está organizado em duas aplicações separadas que se comunicam via API REST:

```
sistema-bpm/
├── bpm_backend/          # Aplicação Flask (Backend)
├── bmp_frontend/         # Aplicação React (Frontend)
├── docs/                 # Documentação do projeto
├── README.md             # Documentação principal
└── .gitignore           # Arquivos a serem ignorados pelo Git
```

---

## Backend (Flask) - `bmp_backend/`

```
bmp_backend/
├── venv/                           # Ambiente virtual Python (não versionar)
├── src/                           # Código fonte principal
│   ├── models/                    # Modelos de dados (SQLAlchemy)
│   │   ├── __init__.py
│   │   ├── user.py               # Modelo de usuário
│   │   └── processo.py           # Modelo de processo e histórico
│   ├── routes/                   # Rotas da API
│   │   ├── __init__.py
│   │   ├── user.py              # Endpoints de usuário
│   │   └── processo.py          # Endpoints de processo
│   ├── database/                # Banco de dados
│   │   └── app.db              # Arquivo SQLite (não versionar)
│   ├── static/                  # Arquivos estáticos (build do frontend)
│   │   ├── index.html
│   │   ├── assets/
│   │   └── ...
│   └── main.py                  # Arquivo principal da aplicação
├── logs/                        # Logs da aplicação (não versionar)
├── requirements.txt             # Dependências Python
├── .env                        # Variáveis de ambiente (não versionar)
└── README.md                   # Documentação específica do backend
```

### Arquivos Principais do Backend

#### `src/main.py`
```python
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from src.models.user import db
from src.models.processo import Processo, HistoricoProcesso
from src.routes.user import user_bp
from src.routes.processo import processo_bp

app = Flask(__name__, static_folder='static')
app.config['SECRET_KEY'] = 'sua_chave_secreta'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database/app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

CORS(app)
db.init_app(app)

app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(processo_bp, url_prefix='/api')

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
```

#### `requirements.txt`
```
Flask==3.1.1
Flask-SQLAlchemy==3.1.1
Flask-CORS==5.0.0
```

---

## Frontend (React) - `bmp_frontend/`

```
bmp_frontend/
├── public/                      # Arquivos públicos
│   ├── index.html              # Template HTML principal
│   └── favicon.ico             # Ícone da aplicação
├── src/                        # Código fonte React
│   ├── components/             # Componentes React
│   │   ├── ui/                # Componentes de UI reutilizáveis
│   │   │   ├── badge.jsx      # Componente Badge
│   │   │   ├── button.jsx     # Componente Button
│   │   │   ├── card.jsx       # Componente Card
│   │   │   ├── input.jsx      # Componente Input
│   │   │   └── select.jsx     # Componente Select
│   │   ├── Dashboard.jsx       # Página do dashboard
│   │   ├── ProcessosList.jsx   # Lista de processos
│   │   ├── NovoProcesso.jsx    # Formulário de novo processo
│   │   ├── ProcessoDetalhes.jsx # Detalhes do processo
│   │   ├── Metricas.jsx        # Página de métricas
│   │   ├── Sidebar.jsx         # Barra lateral de navegação
│   │   └── Header.jsx          # Cabeçalho da aplicação
│   ├── lib/                    # Utilitários e helpers
│   │   └── utils.js           # Funções auxiliares
│   ├── styles/                 # Estilos CSS
│   │   └── globals.css        # Estilos globais
│   ├── App.jsx                 # Componente principal
│   ├── App.css                 # Estilos do App
│   └── main.jsx               # Ponto de entrada da aplicação
├── node_modules/               # Dependências Node.js (não versionar)
├── dist/                       # Build de produção (não versionar)
├── package.json                # Dependências e scripts npm
├── pnpm-lock.yaml             # Lock file do pnpm
├── vite.config.js             # Configuração do Vite
├── tailwind.config.js         # Configuração do Tailwind CSS
├── postcss.config.js          # Configuração do PostCSS
└── README.md                  # Documentação específica do frontend
```

### Arquivos Principais do Frontend

#### `package.json`
```json
{
  "name": "bmp_frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "react-router-dom": "^7.1.1",
    "lucide-react": "^0.468.0",
    "recharts": "^2.15.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0",
    "class-variance-authority": "^0.7.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.3.5",
    "tailwindcss": "^3.4.17",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.5.1"
  }
}
```

#### `vite.config.js`
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
})
```

---

## Documentação - `docs/`

```
docs/
├── manual_usuario.md           # Manual do usuário final
├── documentacao_tecnica.md     # Documentação técnica completa
├── guia_instalacao.md         # Guia de instalação
├── analise_bpm.md             # Análise das ferramentas BPM
├── estrutura_projeto.md       # Este documento
└── screenshots/               # Capturas de tela do sistema
    ├── dashboard.png
    ├── processos.png
    ├── metricas.png
    └── ...
```

---

## Arquivos de Configuração na Raiz

### `README.md`
```markdown
# Sistema BPM - Gestão de Processos

Sistema de gestão de processos de negócio para empresas de outsourcing de impressão.

## Funcionalidades

- Gestão de processos de cobrança
- Organização de atendimento ao cliente
- Controle de instalações
- Dashboard com métricas em tempo real
- Sistema de aprovação para administradores

## Instalação

Consulte o [Guia de Instalação](docs/guia_instalacao.md) para instruções detalhadas.

## Documentação

- [Manual do Usuário](docs/manual_usuario.md)
- [Documentação Técnica](docs/documentacao_tecnica.md)
- [Estrutura do Projeto](docs/estrutura_projeto.md)

## Tecnologias

- Backend: Python + Flask
- Frontend: React + Vite
- Banco de Dados: SQLite
- Estilização: Tailwind CSS
```

### `.gitignore`
```
# Backend
bmp_backend/venv/
bmp_backend/src/database/app.db
bmp_backend/logs/
bmp_backend/.env
bmp_backend/__pycache__/
bmp_backend/src/__pycache__/
bmp_backend/src/models/__pycache__/
bmp_backend/src/routes/__pycache__/

# Frontend
bmp_frontend/node_modules/
bmp_frontend/dist/
bmp_frontend/.env
bmp_frontend/.env.local
bmp_frontend/.env.development.local
bmp_frontend/.env.test.local
bmp_frontend/.env.production.local

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db
```

---

## Como Criar a Estrutura

### 1. Criar Diretório Principal
```bash
mkdir sistema-bpm
cd sistema-bpm
```

### 2. Criar Backend
```bash
# Usar o utilitário do sistema
manus-create-flask-app bmp_backend

# Ou criar manualmente:
mkdir bmp_backend
cd bmp_backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
pip install flask flask-sqlalchemy flask-cors
mkdir -p src/models src/routes src/database src/static
touch src/__init__.py src/models/__init__.py src/routes/__init__.py
touch src/main.py src/models/user.py src/models/processo.py
touch src/routes/user.py src/routes/processo.py
touch requirements.txt
```

### 3. Criar Frontend
```bash
# Voltar para o diretório principal
cd ..

# Usar o utilitário do sistema
manus-create-react-app bmp_frontend

# Ou criar manualmente:
npm create vite@latest bmp_frontend -- --template react
cd bmp_frontend
pnpm install
pnpm add react-router-dom lucide-react recharts clsx tailwind-merge class-variance-authority
pnpm add -D tailwindcss autoprefixer postcss
npx tailwindcss init -p
mkdir -p src/components/ui src/lib
```

### 4. Criar Documentação
```bash
# Voltar para o diretório principal
cd ..
mkdir docs
touch docs/manual_usuario.md
touch docs/documentacao_tecnica.md
touch docs/guia_instalacao.md
touch docs/analise_bpm.md
touch docs/estrutura_projeto.md
mkdir docs/screenshots
```

### 5. Arquivos de Configuração
```bash
touch README.md
touch .gitignore
```

---

## Fluxo de Desenvolvimento

### 1. Desenvolvimento Local
```bash
# Terminal 1 - Backend
cd bmp_backend
source venv/bin/activate
python src/main.py

# Terminal 2 - Frontend
cd bmp_frontend
pnpm run dev --host
```

### 2. Build para Produção
```bash
# Build do frontend
cd bmp_frontend
pnpm run build

# Copiar para o backend
cp -r dist/* ../bmp_backend/src/static/

# Deploy integrado
cd ../bmp_backend
python src/main.py  # Agora serve frontend + backend
```

### 3. Versionamento
```bash
git init
git add .
git commit -m "Initial commit - Sistema BPM"
git branch -M main
git remote add origin <seu-repositorio>
git push -u origin main
```

---

## Considerações Importantes

### Segurança
- Nunca versione arquivos `.env` com credenciais
- Use chaves secretas seguras em produção
- Configure HTTPS para produção

### Performance
- Use CDN para assets estáticos
- Configure cache adequadamente
- Monitore uso de recursos

### Escalabilidade
- Para grandes volumes, considere PostgreSQL
- Implemente cache Redis se necessário
- Use load balancer para múltiplas instâncias

### Backup
- Configure backup automático do banco
- Versione o código regularmente
- Mantenha documentação atualizada

---

Esta estrutura garante organização, manutenibilidade e escalabilidade do projeto Sistema BPM.

