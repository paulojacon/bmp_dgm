import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Filter,
  Search,
  Eye,
  Calendar,
  User,
  Users
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command'

export function ProcessosList() {
  const { user: currentUser, hasPermission } = useAuth()
  const [processos, setProcessos] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({
    tipo: '',
    status: '',
    busca: ''
  })
  const [users, setUsers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [currentProcessoId, setCurrentProcessoId] = useState(null)

  useEffect(() => {
    carregarProcessos()
    if (hasPermission('manage_users')) {
      carregarUsuarios()
    }
  }, [filtros, currentUser])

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

  const carregarProcessos = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (filtros.tipo) params.append('tipo', filtros.tipo)
      if (filtros.status) params.append('status', filtros.status)
      
      const response = await fetch(`/api/processos?${params}`)
      const data = await response.json()
      
      if (data.success) {
        let processosData = data.processos
        
        if (filtros.busca) {
          processosData = processosData.filter(p => 
            p.titulo.toLowerCase().includes(filtros.busca.toLowerCase()) ||
            p.cliente_nome?.toLowerCase().includes(filtros.busca.toLowerCase()) ||
            p.cliente_empresa?.toLowerCase().includes(filtros.busca.toLowerCase())
          )
        }
        
        setProcessos(processosData)
      } else {
        console.error('Erro ao carregar processos:', data.error)
        alert('Erro ao carregar processos: ' + data.error)
      }
    } catch (error) {
      console.error('Erro de conexão ao carregar processos:', error)
      alert('Erro de conexão ao carregar processos.')
    } finally {
      setLoading(false)
    }
  }

  const carregarUsuarios = async () => {
    try {
      const response = await fetch('/api/users')
      const data = await response.json()
      if (data.success) {
        setUsers(data.users)
      } else {
        console.error('Erro ao carregar usuários:', data.error)
      }
    } catch (error) {
      console.error('Erro de conexão ao carregar usuários:', error)
    }
  }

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

  const handleSelectUser = async (userId, processoId) => {
    try {
      const response = await fetch(`/api/processos/${processoId}/responsavel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ responsavel_id: userId })
      })
      const data = await response.json()
      if (data.success) {
        alert('Responsável atualizado com sucesso!')
        carregarProcessos()
        setPopoverOpen(false)
      } else {
        alert('Erro ao atualizar responsável: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao atualizar responsável:', error)
      alert('Erro ao atualizar responsável.')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'iniciado': 'bg-blue-100 text-blue-800',
      'parado': 'bg-red-100 text-red-800',
      'concluido': 'bg-green-100 text-green-800',
      'aguardando': 'bg-yellow-100 text-yellow-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getTipoIcon = (tipo) => {
    const icons = {
      'cobranca': '💰',
      'atendimento': '📞',
      'instalacao': '🔧'
    }
    return icons[tipo] || '📄'
  }

  const formatarData = (dataString) => {
    if (!dataString) return '-'
    return new Date(dataString).toLocaleDateString('pt-BR')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Processos</h1>
        <Link to="/processos/novo">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Novo Processo
          </Button>
        </Link>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Buscar</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Título, cliente..."
                  value={filtros.busca}
                  onChange={(e) => setFiltros({...filtros, busca: e.target.value})}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select
                value={filtros.tipo}
                onChange={(e) => setFiltros({...filtros, tipo: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos os tipos</option>
                <option value="cobranca">Cobrança</option>
                <option value="atendimento">Atendimento</option>
                <option value="instalacao">Instalação</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={filtros.status}
                onChange={(e) => setFiltros({...filtros, status: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos os status</option>
                <option value="iniciado">Iniciado</option>
                <option value="parado">Parado</option>
                <option value="concluido">Concluído</option>
                <option value="aguardando">Aguardando</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => setFiltros({tipo: '', status: '', busca: ''})}
                className="w-full"
              >
                Limpar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Processos */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : processos.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhum processo encontrado</p>
              <Link to="/processos/novo">
                <Button className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeiro Processo
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {processos.map((processo) => (
                <div key={processo.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start space-x-4">
                      <span className="text-2xl">{getTipoIcon(processo.tipo)}</span>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="text-lg font-medium text-gray-900">{processo.titulo}</h3>
                          <Badge className={getStatusColor(processo.status)}>
                            {processo.status}
                          </Badge>
                        </div>
                        
                        {processo.descricao && (
                          <p className="text-gray-600 mb-2">{processo.descricao}</p>
                        )}
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          {processo.cliente_nome && (
                            <div className="flex items-center">
                              <User className="w-4 h-4 mr-1" />
                              {processo.cliente_nome}
                              {processo.cliente_empresa && ` - ${processo.cliente_empresa}`}
                            </div>
                          )}
                          
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatarData(processo.data_criacao)}
                          </div>
                          
                          <Badge variant="outline" className="capitalize">
                            {processo.tipo}
                          </Badge>
                        </div>

                        {/* Responsável Atual */}
                        <div className="flex items-center space-x-2 text-sm text-gray-500 mt-2">
                          <Users className="w-4 h-4" />
                          <span>Responsável: </span>
                          {hasPermission('manage_users') ? (
                            <Popover open={popoverOpen && currentProcessoId === processo.id} onOpenChange={(open) => {
                              setPopoverOpen(open)
                              if (open) {
                                setCurrentProcessoId(processo.id)
                                setSearchQuery(users.find(u => u.id === processo.responsavel_atual)?.nome_completo || users.find(u => u.id === processo.responsavel_atual)?.username || '')
                              } else {
                                setCurrentProcessoId(null)
                              }
                            }}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-auto p-0 underline text-blue-600 hover:text-blue-800"
                                >
                                  {users.find(u => u.id === processo.responsavel_atual)?.nome_completo || users.find(u => u.id === processo.responsavel_atual)?.username || 'Não atribuído'}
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
                                            onSelect={() => handleSelectUser(user.id, processo.id)}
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
                          ) : (
                            <span>{users.find(u => u.id === processo.responsavel_atual)?.nome_completo || users.find(u => u.id === processo.responsavel_atual)?.username || 'Não atribuído'}</span>
                          )}
                        </div>
                        
                        {/* Informações específicas por tipo */}
                        {processo.tipo === 'cobranca' && processo.valor_cobranca && (
                          <div className="mt-2 text-sm text-gray-600">
                            Valor: R$ {processo.valor_cobranca.toFixed(2)}
                            {processo.data_vencimento && ` - Vencimento: ${formatarData(processo.data_vencimento)}`}
                          </div>
                        )}
                        
                        {processo.tipo === 'instalacao' && processo.data_agendamento && (
                          <div className="mt-2 text-sm text-gray-600">
                            Agendamento: {new Date(processo.data_agendamento).toLocaleString('pt-BR')}
                          </div>
                        )}
                        
                        {processo.tipo === 'atendimento' && (
                          <div className="mt-2 text-sm text-gray-600">
                            {processo.canal_atendimento && `Canal: ${processo.canal_atendimento}`}
                            {processo.prioridade && ` - Prioridade: ${processo.prioridade}`}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Link to={`/processos/${processo.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Ver Detalhes
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
