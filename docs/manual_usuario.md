# Manual do Usuário - Sistema BPM

## Índice

1. [Introdução](#introdução)
2. [Primeiros Passos](#primeiros-passos)
3. [Dashboard](#dashboard)
4. [Gerenciamento de Processos](#gerenciamento-de-processos)
5. [Fluxos de Trabalho](#fluxos-de-trabalho)
6. [Métricas e Relatórios](#métricas-e-relatórios)
7. [Perguntas Frequentes](#perguntas-frequentes)

---

## Introdução

O Sistema BPM (Business Process Management) foi desenvolvido especificamente para empresas de outsourcing de impressão, permitindo o gerenciamento eficiente de três tipos principais de processos:

- **Cobrança**: Gestão de cobranças de clientes
- **Atendimento**: Organização e acompanhamento de chamados de suporte
- **Instalação**: Planejamento e execução de instalações de equipamentos

### Tipos de Usuário

O sistema possui dois tipos de usuário:

- **Colaborador**: Pode criar processos, atualizar status e adicionar comentários
- **Administrador**: Possui todas as permissões do colaborador, além de poder aprovar/reprovar processos concluídos e visualizar métricas detalhadas

---

## Primeiros Passos

### Acessando o Sistema

1. Abra seu navegador web
2. Acesse o endereço fornecido pelo administrador do sistema
3. Você será direcionado automaticamente para o Dashboard

### Interface Principal

A interface é composta por:

- **Sidebar (barra lateral)**: Menu de navegação principal
- **Header (cabeçalho)**: Informações do usuário e busca rápida
- **Área principal**: Conteúdo da página atual

### Menu de Navegação

- **Dashboard**: Visão geral dos processos e métricas
- **Processos**: Lista de todos os processos
- **Novo Processo**: Criação de novos processos
- **Métricas**: Relatórios e análises (apenas administradores)

---

## Dashboard

O Dashboard é a página inicial do sistema e oferece uma visão geral completa:

### Cards de Resumo

- **Total de Processos**: Quantidade total de processos criados
- **Processos Pendentes**: Processos que ainda não foram concluídos
- **Processos Concluídos**: Processos finalizados com sucesso
- **Taxa de Sucesso**: Percentual de processos bem-sucedidos

### Processos Recentes

Lista dos 5 processos mais recentes, mostrando:
- Ícone do tipo de processo
- Título e descrição
- Cliente (se informado)
- Status atual
- Botão para visualizar detalhes

### Métricas por Tipo

Resumo dos processos organizados por tipo (Cobrança, Atendimento, Instalação), incluindo:
- Total de processos
- Processos concluídos
- Taxa de sucesso

---

## Gerenciamento de Processos

### Visualizando Processos

Na página "Processos", você pode:

1. **Filtrar processos** usando os campos:
   - Busca por título, cliente ou empresa
   - Filtro por tipo (Cobrança, Atendimento, Instalação)
   - Filtro por status (Iniciado, Parado, Concluído, Aguardando)

2. **Visualizar informações** de cada processo:
   - Título e descrição
   - Informações do cliente
   - Data de criação
   - Status atual
   - Informações específicas por tipo

3. **Acessar detalhes** clicando em "Ver Detalhes"

### Criando Novos Processos

1. Clique em "Novo Processo" no menu ou nos botões da interface
2. Preencha as informações obrigatórias:
   - **Título**: Nome descritivo do processo
   - **Tipo**: Selecione entre Cobrança, Atendimento ou Instalação
3. Preencha informações opcionais:
   - **Descrição**: Detalhes adicionais
   - **Informações do Cliente**: Nome, empresa e contato
4. Complete os campos específicos do tipo selecionado
5. Clique em "Criar Processo"

### Detalhes do Processo

Na página de detalhes, você pode:

- **Visualizar todas as informações** do processo
- **Atualizar o status** (Iniciado, Parado, Concluído, Aguardando)
- **Adicionar comentários** para registrar interações
- **Visualizar o histórico** completo de ações
- **Aprovar/Reprovar** processos concluídos (apenas administradores)

---

## Fluxos de Trabalho

### Fluxo de Cobrança

**Objetivo**: Gerenciar cobranças de clientes inadimplentes

**Etapas típicas**:
1. **Criação**: Colaborador cria processo ou importa do sistema
2. **Contato**: Colaborador entra em contato com o cliente
3. **Acompanhamento**: Status atualizado conforme negociação
4. **Conclusão**: Processo marcado como concluído com motivo
5. **Aprovação**: Administrador aprova ou reprova a conclusão

**Campos específicos**:
- Valor da cobrança
- Data de vencimento

**Métricas importantes**:
- Taxa de sucesso na cobrança
- Tempo médio para recebimento

### Fluxo de Atendimento

**Objetivo**: Organizar e acompanhar chamados de suporte técnico

**Etapas típicas**:
1. **Abertura**: Cliente solicita atendimento via telefone, email, WhatsApp ou portal
2. **Triagem**: Chamado é categorizado e priorizado
3. **Atribuição**: Chamado é direcionado para técnico responsável
4. **Resolução**: Técnico trabalha na solução do problema
5. **Validação**: Cliente confirma a resolução
6. **Fechamento**: Chamado é finalizado

**Campos específicos**:
- Canal de atendimento (telefone, email, WhatsApp, portal)
- Prioridade (crítico, alto, médio, baixo)
- Categoria do problema

**Métricas importantes**:
- Tempo médio de resposta
- Tempo médio de resolução
- Satisfação do cliente
- Número de chamados por canal

### Fluxo de Instalação

**Objetivo**: Planejar e executar instalações de equipamentos

**Etapas típicas**:
1. **Pré-instalação**: Contato para verificar estrutura (mesas, cabos, pontos)
2. **Agendamento**: Definição de data e horário
3. **Execução**: Técnico realiza instalação e explica funcionamento
4. **Pós-instalação**: Contato para verificar satisfação e dúvidas

**Campos específicos**:
- Endereço da instalação
- Data e horário do agendamento
- Lista de equipamentos

**Métricas importantes**:
- Tempo médio de instalação
- Instalações concluídas no prazo
- Satisfação do cliente
- Número de chamados pós-instalação

---

## Métricas e Relatórios

*Disponível apenas para administradores*

### Visão Geral

A página de métricas oferece análises detalhadas dos processos:

### Cards de Resumo
- Total de processos
- Processos pendentes
- Processos concluídos
- Taxa de sucesso geral

### Gráficos

**Processos por Tipo**: Gráfico de barras mostrando total e concluídos por tipo

**Distribuição por Status**: Gráfico de pizza com a distribuição atual dos status

### Tabelas Detalhadas

**Métricas por Tipo**: Tabela com dados completos de cada tipo de processo

**Resumo por Status**: Cards com quantidade e percentual de cada status

---

## Perguntas Frequentes

### Como alterar o status de um processo?

1. Acesse os detalhes do processo
2. Clique em "Atualizar Status"
3. Selecione o novo status
4. Se for "Concluído", preencha o motivo obrigatório
5. Clique em "Atualizar"

### Como adicionar comentários a um processo?

1. Acesse os detalhes do processo
2. Na seção "Adicionar Comentário", digite sua mensagem
3. Clique em "Adicionar Comentário"
4. O comentário aparecerá no histórico

### O que acontece quando marco um processo como concluído?

1. O sistema solicita um motivo para a conclusão
2. O processo fica aguardando aprovação do administrador
3. O administrador pode aprovar ou reprovar
4. Se reprovado, o processo volta ao status "Iniciado"

### Como filtrar processos na listagem?

Use os campos de filtro no topo da página:
- **Busca**: Digite palavras-chave do título, cliente ou empresa
- **Tipo**: Selecione o tipo específico
- **Status**: Filtre por status atual
- Clique em "Limpar Filtros" para remover todos os filtros

### Posso editar um processo após criá-lo?

Atualmente, não é possível editar as informações básicas do processo após a criação. Você pode:
- Atualizar o status
- Adicionar comentários
- Registrar interações no histórico

### Como interpretar as métricas?

- **Taxa de Sucesso**: Percentual de processos concluídos em relação ao total
- **Processos Pendentes**: Todos os processos que não estão com status "Concluído"
- **Tempo Médio**: Calculado com base no histórico de processos similares

### O sistema funciona em dispositivos móveis?

Sim, o sistema foi desenvolvido com design responsivo e funciona bem em smartphones e tablets.

---

*Para suporte técnico ou dúvidas adicionais, entre em contato com o administrador do sistema.*

