# Guia de Instalação - Sistema BPM

## Instalação Rápida

### Pré-requisitos

- Python 3.11 ou superior
- Node.js 20 ou superior
- pnpm (instalar com: `npm install -g pnpm`)

### Passo 1: Configurar Backend

```bash
# Navegar para o diretório do backend
cd bmp_backend

# Criar ambiente virtual
python -m venv venv

# Ativar ambiente virtual
# No Linux/Mac:
source venv/bin/activate
# No Windows:
venv\Scripts\activate

# Instalar dependências
pip install flask flask-sqlalchemy flask-cors

# Executar servidor
python src/main.py
```

O backend estará rodando em: http://localhost:5001

### Passo 2: Configurar Frontend

```bash
# Em um novo terminal, navegar para o diretório do frontend
cd bpm_frontend

# Instalar dependências
pnpm install

# Executar servidor de desenvolvimento
pnpm run dev --host
```

O frontend estará rodando em: http://localhost:5173

### Passo 3: Acessar o Sistema

1. Abra seu navegador
2. Acesse: http://localhost:5173
3. O sistema será carregado automaticamente

## Instalação para Produção

### Opção 1: Deploy Integrado (Recomendado)

```bash
# 1. Build do frontend
cd bpm_frontend
pnpm run build

# 2. Copiar arquivos para o backend
cp -r dist/* ../bmp_backend/src/static/

# 3. Deploy do backend (que inclui o frontend)
cd ../bmp_backend
# Use sua ferramenta de deploy preferida ou:
python src/main.py  # Para teste local
```

### Opção 2: Usando Docker (Opcional)

Crie um `Dockerfile` no diretório raiz:

```dockerfile
# Backend
FROM python:3.11-slim

WORKDIR /app

# Instalar dependências do backend
COPY bmp_backend/requirements.txt .
RUN pip install -r requirements.txt

# Copiar código do backend
COPY bmp_backend/ ./backend/

# Instalar Node.js para build do frontend
RUN apt-get update && apt-get install -y nodejs npm
RUN npm install -g pnpm

# Build do frontend
COPY bmp_frontend/ ./frontend/
WORKDIR /app/frontend
RUN pnpm install && pnpm run build

# Copiar build para o backend
RUN cp -r dist/* ../backend/src/static/

# Configurar ponto de entrada
WORKDIR /app/backend
EXPOSE 5001
CMD ["python", "src/main.py"]
```

Executar com Docker:

```bash
# Build da imagem
docker build -t sistema-bpm .

# Executar container
docker run -p 5001:5001 sistema-bpm
```

## Configurações Adicionais

### Banco de Dados

O sistema usa SQLite por padrão. Para usar PostgreSQL em produção:

1. Instalar psycopg2: `pip install psycopg2-binary`
2. Alterar a configuração em `src/main.py`:

```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://user:password@localhost/bpm_db'
```

### Variáveis de Ambiente

Para produção, configure:

```bash
export FLASK_ENV=production
export SECRET_KEY=sua_chave_secreta_muito_segura
export DATABASE_URL=sua_url_do_banco
```

### HTTPS

Para produção, configure um proxy reverso (nginx) com SSL:

```nginx
server {
    listen 443 ssl;
    server_name seu-dominio.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    location / {
        proxy_pass http://localhost:5001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Verificação da Instalação

### Teste do Backend

```bash
# Testar API de métricas
curl http://localhost:5001/api/metricas

# Resposta esperada:
{
  "success": true,
  "metricas": {
    "geral": {
      "total_processos": 0,
      ...
    }
  }
}
```

### Teste do Frontend

1. Acesse http://localhost:5173
2. Verifique se o dashboard carrega
3. Teste a navegação entre páginas
4. Verifique se não há erros no console do navegador

## Solução de Problemas

### Erro: "Port already in use"

```bash
# Encontrar processo usando a porta
lsof -i :5001  # ou :5173

# Matar processo
kill -9 <PID>
```

### Erro: "Module not found"

```bash
# Backend
cd bmp_backend
source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd bmp_frontend
pnpm install
```

### Erro: "Database not found"

```bash
# O banco é criado automaticamente na primeira execução
cd bmp_backend
python src/main.py
```

### Erro de CORS

Verifique se o Flask-CORS está instalado:

```bash
pip install flask-cors
```

## Primeiros Passos Após Instalação

1. **Criar usuário administrador**:
```bash
curl -X POST http://localhost:5001/api/users \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "email": "admin@empresa.com", "tipo": "administrador"}'
```

2. **Criar processo de teste**:
```bash
curl -X POST http://localhost:5001/api/processos \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Teste de Cobrança",
    "tipo": "cobranca",
    "cliente_nome": "Cliente Teste",
    "valor_cobranca": 1000.00,
    "criado_por": 1
  }'
```

3. **Acessar o sistema** em http://localhost:5173 e verificar se o processo aparece no dashboard.

## Suporte

Para problemas ou dúvidas:

1. Verifique os logs do backend
2. Verifique o console do navegador para erros do frontend
3. Consulte a documentação técnica completa
4. Entre em contato com o suporte técnico

---

*Sistema BPM - Versão 1.0*

