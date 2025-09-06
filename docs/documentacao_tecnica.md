# Documentação Técnica - Sistema BPM

## Índice

1. [Visão Geral da Arquitetura](#visão-geral-da-arquitetura)
2. [Backend - Flask](#backend---flask)
3. [Frontend - React](#frontend---react)
4. [Banco de Dados](#banco-de-dados)
5. [APIs](#apis)
6. [Instalação e Configuração](#instalação-e-configuração)
7. [Deploy](#deploy)
8. [Manutenção](#manutenção)

---

## Visão Geral da Arquitetura

O Sistema BPM foi desenvolvido usando uma arquitetura moderna de aplicação web com separação clara entre frontend e backend:

### Stack Tecnológica

**Backend**:
- Python 3.11
- Flask 3.1.1
- SQLAlchemy (ORM)
- SQLite (banco de dados)
- Flask-CORS (Cross-Origin Resource Sharing)

**Frontend**:
- React 19.1.0
- Vite (bundler)
- Tailwind CSS (estilização)
- Lucide React (ícones)
- Recharts (gráficos)
- React Router DOM (roteamento)

### Arquitetura

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐
│                 │ ◄──────────────► │                 │
│   Frontend      │                 │    Backend      │
│   (React)       │                 │    (Flask)      │
│   Port: 5173    │                 │   Port: 5001    │
│                 │                 │                 │
└─────────────────┘                 └─────────────────┘
                                            │
                                            ▼
                                    ┌─────────────────┐
                                    │                 │
                                    │   Database      │
                                    │   (SQLite)      │
                                    │                 │
                                    └─────────────────┘
```

---

## Backend - Flask

### Estrutura de Diretórios

```
bmp_backend/
├── venv/                    # Ambiente virtual Python
├── src/
│   ├── models/             # Modelos de dados
│   │   ├── user.py         # Modelo de usuário
│   │   └── processo.py     # Modelo de processo
│   ├── routes/             # Rotas da API
│   │   ├── user.py         # Rotas de usuário
│   │   └── processo.py     # Rotas de processo
│   ├── static/             # Arquivos estáticos (frontend build)
│   ├── database/           # Banco de dados SQLite
│   │   └── app.db          # Arquivo do banco
│   └── main.py             # Arquivo principal
└── requirements.txt        # Dependências Python
```

### Modelos de Dados

#### User (Usuário)
```python
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    nome_completo = db.Column(db.String(200))
    tipo = db.Column(db.Enum(TipoUsuario), default=TipoUsuario.COLABORADOR)
    ativo = db.Column(db.Boolean, default=True)
```

#### Processo
```python
class Processo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    descricao = db.Column(db.Text)
    tipo = db.Column(db.Enum(TipoProcesso), nullable=False)
    status = db.Column(db.Enum(StatusProcesso), default=StatusProcesso.INICIADO)
    # ... outros campos
```

#### HistoricoProcesso
```python
class HistoricoProcesso(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    processo_id = db.Column(db.Integer, db.ForeignKey('processos.id'))
    usuario_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    acao = db.Column(db.String(100), nullable=False)
    # ... outros campos
```

### Configuração

O arquivo `main.py` contém as configurações principais:

```python
app.config['SECRET_KEY'] = 'asdf#FGSgvasgf$5$WGT'
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{path_to_db}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
```

### Middleware

- **CORS**: Habilitado para todas as rotas para permitir comunicação com o frontend
- **SQLAlchemy**: ORM para interação com banco de dados

---

## Frontend - React

### Estrutura de Diretórios

```
bpm_frontend/
├── public/                 # Arquivos públicos
├── src/
│   ├── components/         # Componentes React
│   │   ├── ui/            # Componentes de UI reutilizáveis
│   │   ├── Dashboard.jsx   # Página do dashboard
│   │   ├── ProcessosList.jsx # Lista de processos
│   │   ├── NovoProcesso.jsx # Criação de processos
│   │   ├── ProcessoDetalhes.jsx # Detalhes do processo
│   │   ├── Metricas.jsx   # Página de métricas
│   │   ├── Sidebar.jsx    # Barra lateral
│   │   └── Header.jsx     # Cabeçalho
│   ├── lib/               # Utilitários
│   │   └── utils.js       # Funções auxiliares
│   ├── App.jsx            # Componente principal
│   ├── App.css            # Estilos globais
│   └── main.jsx           # Ponto de entrada
├── package.json           # Dependências e scripts
└── vite.config.js         # Configuração do Vite
```

### Roteamento

O sistema usa React Router DOM para navegação:

```javascript
<Routes>
  <Route path="/" element={<Navigate to="/dashboard" replace />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/processos" element={<ProcessosList />} />
  <Route path="/processos/novo" element={<NovoProcesso />} />
  <Route path="/processos/:id" element={<ProcessoDetalhes />} />
  <Route path="/metricas" element={<Metricas />} />
</Routes>
```

### Componentes Principais

#### Dashboard
- Exibe métricas resumidas
- Lista processos recentes
- Mostra gráficos de distribuição por tipo

#### ProcessosList
- Lista todos os processos com filtros
- Permite busca por texto
- Filtros por tipo e status

#### NovoProcesso
- Formulário para criação de processos
- Campos dinâmicos baseados no tipo
- Validação de dados

#### ProcessoDetalhes
- Visualização completa do processo
- Atualização de status
- Histórico de ações
- Sistema de comentários
- Aprovação/reprovação (administradores)

#### Metricas
- Gráficos e relatórios
- Métricas por tipo de processo
- Distribuição por status

### Estilização

O projeto usa Tailwind CSS para estilização:
- Design responsivo
- Componentes reutilizáveis
- Tema consistente
- Suporte a modo escuro (configurável)

---

## Banco de Dados

### Esquema

O sistema usa SQLite com as seguintes tabelas:

#### users
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    nome_completo VARCHAR(200),
    tipo VARCHAR(20) DEFAULT 'colaborador',
    ativo BOOLEAN DEFAULT 1
);
```

#### processos
```sql
CREATE TABLE processos (
    id INTEGER PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT,
    tipo VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'iniciado',
    cliente_nome VARCHAR(200),
    cliente_empresa VARCHAR(200),
    cliente_contato VARCHAR(100),
    criado_por INTEGER NOT NULL,
    responsavel_atual INTEGER,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_conclusao DATETIME,
    -- Campos específicos por tipo
    valor_cobranca FLOAT,
    data_vencimento DATE,
    endereco_instalacao TEXT,
    data_agendamento DATETIME,
    equipamentos TEXT,
    canal_atendimento VARCHAR(50),
    prioridade VARCHAR(20),
    categoria VARCHAR(100),
    -- Aprovação
    aprovado_por INTEGER,
    data_aprovacao DATETIME,
    motivo_conclusao TEXT,
    motivo_aprovacao TEXT,
    FOREIGN KEY (criado_por) REFERENCES users(id),
    FOREIGN KEY (responsavel_atual) REFERENCES users(id),
    FOREIGN KEY (aprovado_por) REFERENCES users(id)
);
```

#### historico_processos
```sql
CREATE TABLE historico_processos (
    id INTEGER PRIMARY KEY,
    processo_id INTEGER NOT NULL,
    usuario_id INTEGER NOT NULL,
    acao VARCHAR(100) NOT NULL,
    status_anterior VARCHAR(20),
    status_novo VARCHAR(20),
    comentario TEXT,
    data_acao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (processo_id) REFERENCES processos(id),
    FOREIGN KEY (usuario_id) REFERENCES users(id)
);
```

### Relacionamentos

- Um usuário pode criar muitos processos
- Um processo pertence a um usuário criador
- Um processo pode ter um responsável atual
- Um processo pode ter muitas entradas no histórico
- Um administrador pode aprovar muitos processos

---

## APIs

### Endpoints de Usuário

#### GET /api/users
Lista todos os usuários

#### POST /api/users
Cria um novo usuário

**Body**:
```json
{
    "username": "string",
    "email": "string",
    "nome_completo": "string",
    "tipo": "colaborador|administrador"
}
```

### Endpoints de Processo

#### GET /api/processos
Lista processos com filtros opcionais

**Query Parameters**:
- `tipo`: cobranca|atendimento|instalacao
- `status`: iniciado|parado|concluido|aguardando
- `responsavel`: ID do usuário responsável

#### POST /api/processos
Cria um novo processo

**Body**:
```json
{
    "titulo": "string",
    "descricao": "string",
    "tipo": "cobranca|atendimento|instalacao",
    "cliente_nome": "string",
    "cliente_empresa": "string",
    "cliente_contato": "string",
    "criado_por": "integer",
    // Campos específicos por tipo
    "valor_cobranca": "float",
    "data_vencimento": "date",
    "endereco_instalacao": "string",
    "data_agendamento": "datetime",
    "equipamentos": "array",
    "canal_atendimento": "string",
    "prioridade": "string",
    "categoria": "string"
}
```

#### GET /api/processos/{id}
Obtém detalhes de um processo específico

#### PUT /api/processos/{id}/status
Atualiza o status de um processo

**Body**:
```json
{
    "status": "iniciado|parado|concluido|aguardando",
    "usuario_id": "integer",
    "motivo_conclusao": "string" // obrigatório se status = concluido
}
```

#### PUT /api/processos/{id}/aprovar
Aprova ou reprova um processo (apenas administradores)

**Body**:
```json
{
    "usuario_id": "integer",
    "aprovado": "boolean",
    "motivo_aprovacao": "string"
}
```

#### GET /api/processos/{id}/historico
Obtém o histórico de um processo

#### POST /api/processos/{id}/comentario
Adiciona um comentário ao histórico

**Body**:
```json
{
    "usuario_id": "integer",
    "comentario": "string"
}
```

#### GET /api/metricas
Obtém métricas gerais do sistema

**Response**:
```json
{
    "success": true,
    "metricas": {
        "geral": {
            "total_processos": "integer",
            "processos_concluidos": "integer",
            "processos_pendentes": "integer",
            "taxa_sucesso_geral": "float"
        },
        "por_tipo": {
            "cobranca": {
                "total": "integer",
                "concluidos": "integer",
                "taxa_sucesso": "float"
            }
            // ... outros tipos
        },
        "por_status": {
            "iniciado": "integer",
            "parado": "integer",
            "concluido": "integer",
            "aguardando": "integer"
        }
    }
}
```

---

## Instalação e Configuração

### Pré-requisitos

- Python 3.11+
- Node.js 20+
- pnpm (gerenciador de pacotes)

### Backend

1. **Criar ambiente virtual**:
```bash
cd bpm_backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate     # Windows
```

2. **Instalar dependências**:
```bash
pip install -r requirements.txt
```

3. **Configurar banco de dados**:
```bash
python src/main.py
# O banco será criado automaticamente na primeira execução
```

4. **Executar servidor**:
```bash
python src/main.py
# Servidor rodará em http://localhost:5001
```

### Frontend

1. **Instalar dependências**:
```bash
cd bpm_frontend
pnpm install
```

2. **Configurar proxy** (já configurado em `vite.config.js`):
```javascript
server: {
    proxy: {
        '/api': {
            target: 'http://localhost:5001',
            changeOrigin: true,
        },
    },
}
```

3. **Executar servidor de desenvolvimento**:
```bash
pnpm run dev --host
# Servidor rodará em http://localhost:5173
```

### Configuração de Produção

1. **Build do frontend**:
```bash
cd bpm_frontend
pnpm run build
```

2. **Copiar arquivos para o backend**:
```bash
cp -r dist/* ../bpm_backend/src/static/
```

3. **Configurar variáveis de ambiente**:
```bash
export FLASK_ENV=production
export SECRET_KEY=sua_chave_secreta_segura
```

---

## Deploy

### Opção 1: Deploy Integrado (Recomendado)

1. **Preparar aplicação**:
```bash
# Build do frontend
cd bpm_frontend
pnpm run build

# Copiar para o backend
cp -r dist/* ../bpm_backend/src/static/

# Atualizar requirements.txt
cd ../bpm_backend
source venv/bin/activate
pip freeze > requirements.txt
```

2. **Deploy usando as ferramentas do sistema**:
```bash
# Para deploy do backend (que inclui o frontend)
service_deploy_backend flask bpm_backend/
```

### Opção 2: Deploy Separado

1. **Deploy do frontend**:
```bash
cd bpm_frontend
pnpm run build
service_deploy_frontend static dist/
```

2. **Deploy do backend**:
```bash
cd bpm_backend
service_deploy_backend flask ./
```

### Configurações de Produção

**Backend**:
- Usar WSGI server (Gunicorn)
- Configurar HTTPS
- Usar banco de dados PostgreSQL para maior escala
- Configurar logs
- Implementar backup automático

**Frontend**:
- Configurar CDN
- Otimizar assets
- Configurar cache
- Implementar service worker

---

## Manutenção

### Backup do Banco de Dados

```bash
# Backup
cp src/database/app.db backup/app_$(date +%Y%m%d_%H%M%S).db

# Restauração
cp backup/app_20250728_210000.db src/database/app.db
```

### Logs

O Flask gera logs automaticamente. Para produção, configure:

```python
import logging
from logging.handlers import RotatingFileHandler

if not app.debug:
    file_handler = RotatingFileHandler('logs/app.log', maxBytes=10240, backupCount=10)
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
```

### Monitoramento

Métricas importantes para monitorar:
- Tempo de resposta das APIs
- Uso de CPU e memória
- Tamanho do banco de dados
- Número de usuários ativos
- Taxa de erro das requisições

### Atualizações

1. **Backend**:
```bash
git pull origin main
source venv/bin/activate
pip install -r requirements.txt
python src/main.py  # Verificar se tudo funciona
```

2. **Frontend**:
```bash
git pull origin main
pnpm install
pnpm run build
cp -r dist/* ../bpm_backend/src/static/
```

### Troubleshooting

**Problemas Comuns**:

1. **Erro de CORS**: Verificar se Flask-CORS está instalado e configurado
2. **Banco não encontrado**: Verificar se o diretório `database` existe
3. **Erro 404 no frontend**: Verificar se os arquivos estão em `src/static/`
4. **Erro de importação**: Verificar se todas as dependências estão instaladas

**Logs úteis**:
```bash
# Verificar logs do Flask
tail -f logs/app.log

# Verificar processos
ps aux | grep python

# Verificar portas
netstat -tulpn | grep :5001
```

---

*Esta documentação deve ser atualizada sempre que houver mudanças significativas no sistema.*

