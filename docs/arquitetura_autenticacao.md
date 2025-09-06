# Arquitetura de Autenticação e Autorização - Sistema BPM

## Análise do Sistema Atual

O sistema BPM existente possui uma estrutura básica de usuários e permissões, mas carece de um sistema de autenticação robusto e uma tela de login adequada. Após análise detalhada do código fonte, identificamos os seguintes componentes já implementados:

### Backend - Estrutura Existente

O backend Flask já possui uma base sólida para autenticação, incluindo:

**Modelo de Usuário (`src/models/user.py`)**
- Enum `TipoUsuario` com dois níveis: `COLABORADOR` e `ADMINISTRADOR`
- Classe `User` com campos essenciais para autenticação
- Métodos para hash de senha usando bcrypt
- Sistema de bloqueio por tentativas de login
- Controle de sessões e último acesso

**Middleware de Autenticação (`src/middleware/auth.py`)**
- Decorators `@login_required` e `@admin_required`
- Função `get_current_user()` para obter usuário da sessão
- Sistema de controle de acesso a processos baseado no tipo de usuário
- Filtragem automática de dados baseada em permissões

**Rotas de Usuário (`src/routes/user.py`)**
- CRUD básico de usuários
- Estrutura preparada para expansão

### Frontend - Estrutura Existente

O frontend React possui:

**Componente Principal (`src/App.jsx`)**
- Roteamento básico com React Router
- Estado hardcoded do usuário atual
- Layout responsivo com sidebar e header
- Rotas protegidas por tipo de usuário

**Componentes de Interface**
- Sidebar com navegação
- Header com informações do usuário
- Dashboard com métricas
- Gestão de processos

### Lacunas Identificadas

1. **Ausência de Tela de Login**: O sistema não possui interface de autenticação
2. **Autenticação Hardcoded**: Usuário está definido estaticamente no frontend
3. **Falta de Rotas de Autenticação**: Backend não possui endpoints de login/logout
4. **Gerenciamento de Sessão Incompleto**: Frontend não gerencia estado de autenticação
5. **Controle de Acesso Limitado**: Algumas funcionalidades não verificam permissões adequadamente

## Arquitetura Proposta

### 1. Fluxo de Autenticação

```
[Usuário] → [Tela Login] → [Validação Backend] → [Sessão] → [Dashboard]
    ↓              ↓              ↓              ↓           ↓
[Credenciais] → [POST /login] → [Verificação] → [Cookie] → [Acesso Autorizado]
```

### 2. Níveis de Acesso

**Administrador**
- Acesso completo a todos os processos
- Pode aprovar/rejeitar processos
- Visualiza métricas globais
- Gerencia usuários do sistema
- Pode atribuir processos a colaboradores

**Colaborador**
- Acesso apenas aos processos que criou ou foi atribuído
- Pode criar novos processos
- Pode atualizar status dos seus processos
- Visualiza métricas limitadas aos seus processos
- Não pode aprovar processos

### 3. Componentes a Implementar

#### Backend

**Novas Rotas de Autenticação**
```python
POST /api/auth/login     # Autenticação de usuário
POST /api/auth/logout    # Encerramento de sessão  
GET  /api/auth/me        # Dados do usuário atual
POST /api/auth/refresh   # Renovação de sessão
```

**Melhorias no Middleware**
- Verificação automática de sessão em todas as rotas
- Logs de auditoria para ações sensíveis
- Rate limiting para tentativas de login
- Validação de força de senha

**Gestão de Usuários Aprimorada**
```python
POST /api/users/create           # Criação com validação
PUT  /api/users/{id}/password    # Alteração de senha
PUT  /api/users/{id}/activate    # Ativação/desativação
GET  /api/users/search           # Busca para atribuição
```

#### Frontend

**Componentes de Autenticação**
- `LoginForm`: Formulário de login responsivo
- `AuthProvider`: Context para gerenciamento de estado
- `ProtectedRoute`: Wrapper para rotas protegidas
- `PermissionGuard`: Controle granular de permissões

**Melhorias na Interface**
- Indicador de tipo de usuário no header
- Menu contextual baseado em permissões
- Notificações de sessão expirada
- Formulário de alteração de senha

### 4. Segurança

**Medidas Implementadas**
- Hash bcrypt para senhas (já implementado)
- Bloqueio por tentativas (já implementado)
- Sessões com timeout configurável
- Validação de entrada em todos os endpoints
- Logs de auditoria para ações críticas

**Medidas Adicionais**
- CSRF protection
- Rate limiting por IP
- Validação de força de senha
- Notificação de login suspeito
- Logout automático por inatividade

### 5. Compatibilidade Multiplataforma

**Considerações para Windows e Linux**

**Dependências**
- Python 3.11+ (compatível com ambos OS)
- Node.js 20+ (compatível com ambos OS)
- SQLite para desenvolvimento (sem dependências externas)
- PostgreSQL para produção (disponível em ambos OS)

**Configuração de Ambiente**
```bash
# Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

**Variáveis de Ambiente**
```bash
# Arquivo .env para ambos sistemas
FLASK_ENV=development
SECRET_KEY=sua_chave_secreta_aqui
DATABASE_URL=sqlite:///app.db
SESSION_TIMEOUT=3600
MAX_LOGIN_ATTEMPTS=5
```

### 6. Fluxo de Criação de Tarefas com Seleção de Usuário

**Interface de Criação**
1. Formulário de novo processo
2. Campo "Responsável" com busca de usuários
3. Validação de permissões (admin pode atribuir a qualquer um)
4. Notificação automática para o responsável

**Regras de Negócio**
- Administradores podem atribuir a qualquer usuário ativo
- Colaboradores só podem criar processos para si mesmos
- Sistema de notificações para novos processos atribuídos
- Histórico de mudanças de responsável

### 7. Implementação Faseada

**Fase 1: Autenticação Básica**
- Implementar rotas de login/logout
- Criar tela de login
- Integrar gerenciamento de sessão

**Fase 2: Controle de Permissões**
- Implementar guards de permissão
- Atualizar interface baseada no tipo de usuário
- Adicionar seleção de responsável na criação

**Fase 3: Melhorias de Segurança**
- Implementar rate limiting
- Adicionar logs de auditoria
- Melhorar validações

**Fase 4: Testes e Compatibilidade**
- Testes em Windows e Linux
- Documentação de instalação
- Scripts de deploy

## Considerações Técnicas

### Gerenciamento de Estado

**Context API do React**
```javascript
const AuthContext = createContext({
  user: null,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
  hasPermission: () => false
})
```

### Persistência de Sessão

**Backend - Flask Sessions**
- Configuração de cookie seguro
- Timeout configurável
- Limpeza automática de sessões expiradas

**Frontend - Local Storage**
- Armazenamento de dados básicos do usuário
- Sincronização com backend
- Limpeza automática no logout

### Validações

**Backend**
- Validação de entrada com marshmallow
- Sanitização de dados
- Verificação de integridade

**Frontend**
- Validação em tempo real
- Feedback visual de erros
- Prevenção de submissão inválida

Esta arquitetura garante um sistema robusto, seguro e compatível com os requisitos multiplataforma, mantendo a simplicidade de uso e a escalabilidade necessária para o crescimento do sistema BPM.

