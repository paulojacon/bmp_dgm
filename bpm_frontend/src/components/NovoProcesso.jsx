import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save, Search } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Input } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command'

export function NovoProcesso() {
  const navigate = useNavigate()
  const { user: currentUser, hasPermission } = useAuth()
  const [loading, setLoading] = useState(false)
  const [processo, setProcesso] = useState({
    titulo: '',
    descricao: '',
    tipo: '',
    cliente_nome: '',
    cliente_empresa: '',
    cliente_contato: '',
    valor_cobranca: '',
    data_vencimento: '',
    endereco_instalacao: '',
    data_agendamento: '',
    equipamentos: '',
    canal_atendimento: '',
    prioridade: '',
    categoria: '',
    responsavel_atual: currentUser?.id || ''
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [popoverOpen, setPopoverOpen] = useState(false)

  useEffect(() => {
    if (currentUser) {
      setProcesso(prev => ({ ...prev, responsavel_atual: currentUser.id }))
    }
  }, [currentUser])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.length > 2) {
        searchUsers(searchQuery)
      } else {
        setSearchResults([])
      }
    }, 500)

    return () => clearTimeout(delayDebounceFn)
  }, [searchQuery])

  const searchUsers = async (query) => {
    setIsSearching(true)
    try {
      const response = await fetch(`/api/users/search?q=${query}`)
      const data = await response.json()
      if (data.success) {
        setSearchResults(data.users)
      } else {
        console.error('Erro ao buscar usuários:', data.error)
        setSearchResults([])
      }
    } catch (error) {
      console.error('Erro de conexão ao buscar usuários:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleSelectUser = (user) => {
    setProcesso(prev => ({ ...prev, responsavel_atual: user.id }))
    setSearchQuery(user.nome_completo || user.username)
    setPopoverOpen(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!processo.titulo || !processo.tipo) {
      alert('Título e tipo são obrigatórios')
      return
    }

    setLoading(true)
    
    try {
      const dadosProcesso = {
        ...processo,
        criado_por: currentUser.id,
      }

      if (dadosProcesso.valor_cobranca) {
        dadosProcesso.valor_cobranca = parseFloat(dadosProcesso.valor_cobranca)
      }

      if (dadosProcesso.tipo === 'instalacao' && dadosProcesso.equipamentos) {
        dadosProcesso.equipamentos = dadosProcesso.equipamentos.split(',').map(e => e.trim())
      }

      const response = await fetch('/api/processos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosProcesso)
      })

      const data = await response.json()

      if (data.success) {
        navigate(`/processos/${data.processo.id}`)
      } else {
        alert('Erro ao criar processo: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao criar processo:', error)
      alert('Erro ao criar processo')
    } finally {
      setLoading(false)
    }
  }

  const renderCamposEspecificos = () => {
    switch (processo.tipo) {
      case 'cobranca':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Valor da Cobrança</label>
                <Input
                  type="number"
                  step="0.01"
                  value={processo.valor_cobranca}
                  onChange={(e) => setProcesso({...processo, valor_cobranca: e.target.value})}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Data de Vencimento</label>
                <Input
                  type="date"
                  value={processo.data_vencimento}
                  onChange={(e) => setProcesso({...processo, data_vencimento: e.target.value})}
                />
              </div>
            </div>
          </>
        )
      
      case 'instalacao':
        return (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">Endereço da Instalação</label>
              <Input
                as="textarea"
                value={processo.endereco_instalacao}
                onChange={(e) => setProcesso({...processo, endereco_instalacao: e.target.value})}
                rows="3"
                placeholder="Endereço completo para instalação"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Data/Hora do Agendamento</label>
                <Input
                  type="datetime-local"
                  value={processo.data_agendamento}
                  onChange={(e) => setProcesso({...processo, data_agendamento: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Equipamentos</label>
                <Input
                  type="text"
                  value={processo.equipamentos}
                  onChange={(e) => setProcesso({...processo, equipamentos: e.target.value})}
                  placeholder="Impressora HP, Scanner, etc. (separar por vírgula)"
                />
              </div>
            </div>
          </>
        )
      
      case 'atendimento':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Canal de Atendimento</label>
                <select
                  value={processo.canal_atendimento}
                  onChange={(e) => setProcesso({...processo, canal_atendimento: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o canal</option>
                  <option value="telefone">Telefone</option>
                  <option value="email">E-mail</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="portal">Portal do Cliente</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Prioridade</label>
                <select
                  value={processo.prioridade}
                  onChange={(e) => setProcesso({...processo, prioridade: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione a prioridade</option>
                  <option value="critico">Crítico</option>
                  <option value="alto">Alto</option>
                  <option value="medio">Médio</option>
                  <option value="baixo">Baixo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Categoria</label>
                <select
                  value={processo.categoria}
                  onChange={(e) => setProcesso({...processo, categoria: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione a categoria</option>
                  <option value="problema_impressao">Problema de Impressão</option>
                  <option value="solicitacao_suprimentos">Solicitação de Suprimentos</option>
                  <option value="duvida_faturamento">Dúvida de Faturamento</option>
                  <option value="suporte_tecnico">Suporte Técnico</option>
                  <option value="outros">Outros</option>
                </select>
              </div>
            </div>
          </>
        )
      
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => navigate('/processos')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Novo Processo</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do Processo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informações Básicas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Título *</label>
                <Input
                  type="text"
                  required
                  value={processo.titulo}
                  onChange={(e) => setProcesso({...processo, titulo: e.target.value})}
                  placeholder="Título do processo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tipo *</label>
                <select
                  required
                  value={processo.tipo}
                  onChange={(e) => setProcesso({...processo, tipo: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o tipo</option>
                  <option value="cobranca">Cobrança</option>
                  <option value="atendimento">Atendimento</option>
                  <option value="instalacao">Instalação</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Descrição</label>
              <Input
                as="textarea"
                value={processo.descricao}
                onChange={(e) => setProcesso({...processo, descricao: e.target.value})}
                rows="3"
                placeholder="Descrição detalhada do processo"
              />
            </div>

            {/* Informações do Cliente */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium mb-4">Informações do Cliente</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nome do Cliente</label>
                  <Input
                    type="text"
                    value={processo.cliente_nome}
                    onChange={(e) => setProcesso({...processo, cliente_nome: e.target.value})}
                    placeholder="Nome do cliente"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Empresa</label>
                  <Input
                    type="text"
                    value={processo.cliente_empresa}
                    onChange={(e) => setProcesso({...processo, cliente_empresa: e.target.value})}
                    placeholder="Nome da empresa"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contato</label>
                  <Input
                    type="text"
                    value={processo.cliente_contato}
                    onChange={(e) => setProcesso({...processo, cliente_contato: e.target.value})}
                    placeholder="Telefone, e-mail, etc."
                  />
                </div>
              </div>
            </div>

            {/* Seleção de Responsável */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium mb-4">Responsável pelo Processo</h3>
              <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={popoverOpen}
                    className="w-full justify-between"
                    disabled={!hasPermission('manage_users') && currentUser?.tipo !== 'colaborador'}
                  >
                    {processo.responsavel_atual
                      ? (searchResults.find(user => user.id === processo.responsavel_atual)?.nome_completo ||
                         currentUser?.id === processo.responsavel_atual ? (currentUser.nome_completo || currentUser.username) : 'Selecione um usuário')
                      : 'Selecione um usuário'}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput
                      placeholder="Buscar usuário..."
                      value={searchQuery}
                      onValueChange={setSearchQuery}
                    />
                    <CommandList>
                      {isSearching && searchQuery.length > 2 ? (
                        <CommandEmpty>Buscando usuários...</CommandEmpty>
                      ) : searchResults.length === 0 && searchQuery.length > 2 ? (
                        <CommandEmpty>Nenhum usuário encontrado.</CommandEmpty>
                      ) : (
                        <CommandGroup>
                          {searchResults.map((user) => (
                            <CommandItem
                              key={user.id}
                              value={user.nome_completo || user.username}
                              onSelect={() => handleSelectUser(user)}
                            >
                              {user.nome_completo || user.username}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {!hasPermission('manage_users') && currentUser?.tipo === 'colaborador' && (
                <p className="text-sm text-gray-500 mt-2">
                  Como colaborador, você só pode atribuir processos a si mesmo.
                </p>
              )}
            </div>

            {/* Campos Específicos por Tipo */}
            {processo.tipo && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium mb-4">
                  Informações Específicas - {processo.tipo.charAt(0).toUpperCase() + processo.tipo.slice(1)}
                </h3>
                {renderCamposEspecificos()}
              </div>
            )}

            {/* Botões */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button type="button" variant="outline" onClick={() => navigate('/processos')}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Criar Processo
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

