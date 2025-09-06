import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Edit,
  MessageSquare,
  Clock,
  User,
  Calendar,
  CheckCircle,
  XCircle,
  Pause,
  Play
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { PermissionGuard } from './PermissionGuard'

export function ProcessoDetalhes() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user: currentUser, hasPermission } = useAuth()
  const [processo, setProcesso] = useState(null)
  const [historico, setHistorico] = useState([])
  const [loading, setLoading] = useState(true)
  const [novoComentario, setNovoComentario] = useState('')
  const [motivoConclusao, setMotivoConclusao] = useState('')
  const [motivoAprovacao, setMotivoAprovacao] = useState('')
  const [showModalStatus, setShowModalStatus] = useState(false)
  const [showModalAprovacao, setShowModalAprovacao] = useState(false)
  const [novoStatus, setNovoStatus] = useState('')

  useEffect(() => {
    carregarProcesso()
    carregarHistorico()
  }, [id])

  const carregarProcesso = async () => {
    try {
      const response = await fetch(`/api/processos/${id}`)
      const data = await response.json()
      
      if (data.success) {
        setProcesso(data.processo)
      } else if (response.status === 403) {
        alert('Você não tem permissão para acessar este processo.')
        navigate('/processos')
      } else {
        alert('Erro ao carregar processo: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao carregar processo:', error)
      alert('Erro ao carregar processo.')
    }
  }

  const carregarHistorico = async () => {
    try {
      const response = await fetch(`/api/processos/${id}/historico`)
      const data = await response.json()
      
      if (data.success) {
        setHistorico(data.historico)
      } else {
        console.error('Erro ao carregar histórico:', data.error)
      }
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
    } finally {
      setLoading(false)
    }
  }

  const adicionarComentario = async () => {
    if (!novoComentario.trim()) return

    try {
      const response = await fetch(`/api/processos/${id}/comentario`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          comentario: novoComentario
        })
      })

      const data = await response.json()

      if (data.success) {
        setNovoComentario('')
        carregarHistorico()
      } else {
        alert('Erro ao adicionar comentário: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao adicionar comentário:', error)
      alert('Erro ao adicionar comentário')
    }
  }

  const atualizarStatus = async () => {
    if (!novoStatus) return

    const dadosAtualizacao = {
      status: novoStatus,
    }

    if (novoStatus === 'concluido' && !motivoConclusao.trim()) {
      alert('Motivo da conclusão é obrigatório')
      return
    }

    if (novoStatus === 'concluido') {
      dadosAtualizacao.motivo_conclusao = motivoConclusao
    }

    try {
      const response = await fetch(`/api/processos/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosAtualizacao)
      })

      const data = await response.json()

      if (data.success) {
        setShowModalStatus(false)
        setNovoStatus('')
        setMotivoConclusao('')
        carregarProcesso()
        carregarHistorico()
      } else {
        alert('Erro ao atualizar status: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
      alert('Erro ao atualizar status')
    }
  }

  const aprovarProcesso = async (aprovado) => {
    if (!motivoAprovacao.trim()) {
      alert('Motivo da aprovação/reprovação é obrigatório')
      return
    }

    try {
      const response = await fetch(`/api/processos/${id}/aprovar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          aprovado: aprovado,
          motivo_aprovacao: motivoAprovacao
        })
      })

      const data = await response.json()

      if (data.success) {
        setShowModalAprovacao(false)
        setMotivoAprovacao('')
        carregarProcesso()
        carregarHistorico()
      } else {
        alert('Erro ao processar aprovação: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao processar aprovação:', error)
      alert('Erro ao processar aprovação')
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
    return new Date(dataString).toLocaleString('pt-BR')
  }

  const formatarDataSimples = (dataString) => {
    if (!dataString) return '-'
    return new Date(dataString).toLocaleDateString('pt-BR')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!processo) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Processo não encontrado</p>
        <Button onClick={() => navigate('/processos')} className="mt-4">
          Voltar para Processos
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/processos')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getTipoIcon(processo.tipo)}</span>
            <h1 className="text-2xl font-bold text-gray-900">{processo.titulo}</h1>
            <Badge className={getStatusColor(processo.status)}>
              {processo.status}
            </Badge>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <PermissionGuard requiredPermission="update_process_status">
            {processo.status !== 'concluido' && (
              <Button onClick={() => setShowModalStatus(true)}>
                <Edit className="w-4 h-4 mr-2" />
                Atualizar Status
              </Button>
            )}
          </PermissionGuard>
          
          <PermissionGuard requiredPermission="approve_process">
            {processo.status === 'concluido' && !processo.aprovado_por && (
              <Button onClick={() => setShowModalAprovacao(true)} variant="outline">
                <CheckCircle className="w-4 h-4 mr-2" />
                Aprovar/Reprovar
              </Button>
            )}
          </PermissionGuard>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informações do Processo */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Gerais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {processo.descricao && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                  <p className="text-gray-900">{processo.descricao}</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <Badge variant="outline" className="capitalize">{processo.tipo}</Badge>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <Badge className={getStatusColor(processo.status)}>{processo.status}</Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de Criação</label>
                  <p className="text-gray-900">{formatarData(processo.data_criacao)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Última Atualização</label>
                  <p className="text-gray-900">{formatarData(processo.data_atualizacao)}</p>
                </div>
              </div>
              
              {processo.data_conclusao && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de Conclusão</label>
                  <p className="text-gray-900">{formatarData(processo.data_conclusao)}</p>
                </div>
              )}
              
              {processo.motivo_conclusao && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Motivo da Conclusão</label>
                  <p className="text-gray-900">{processo.motivo_conclusao}</p>
                </div>
              )}
              
              {processo.aprovado_por && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status de Aprovação</label>
                  <div className="space-y-2">
                    <p className="text-gray-900">Aprovado em: {formatarData(processo.data_aprovacao)}</p>
                    {processo.motivo_aprovacao && (
                      <p className="text-gray-900">Motivo: {processo.motivo_aprovacao}</p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informações do Cliente */}
          {(processo.cliente_nome || processo.cliente_empresa || processo.cliente_contato) && (
            <Card>
              <CardHeader>
                <CardTitle>Informações do Cliente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {processo.cliente_nome && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                      <p className="text-gray-900">{processo.cliente_nome}</p>
                    </div>
                  )}
                  {processo.cliente_empresa && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                      <p className="text-gray-900">{processo.cliente_empresa}</p>
                    </div>
                  )}
                  {processo.cliente_contato && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contato</label>
                      <p className="text-gray-900">{processo.cliente_contato}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Informações Específicas por Tipo */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Específicas - {processo.tipo.charAt(0).toUpperCase() + processo.tipo.slice(1)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {processo.tipo === 'cobranca' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {processo.valor_cobranca && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Valor</label>
                      <p className="text-gray-900">R$ {processo.valor_cobranca.toFixed(2)}</p>
                    </div>
                  )}
                  {processo.data_vencimento && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Vencimento</label>
                      <p className="text-gray-900">{formatarDataSimples(processo.data_vencimento)}</p>
                    </div>
                  )}
                </div>
              )}
              
              {processo.tipo === 'instalacao' && (
                <div className="space-y-4">
                  {processo.endereco_instalacao && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                      <p className="text-gray-900">{processo.endereco_instalacao}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {processo.data_agendamento && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Agendamento</label>
                        <p className="text-gray-900">{formatarData(processo.data_agendamento)}</p>
                      </div>
                    )}
                    {processo.equipamentos && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Equipamentos</label>
                        <p className="text-gray-900">{JSON.parse(processo.equipamentos).join(', ')}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {processo.tipo === 'atendimento' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {processo.canal_atendimento && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Canal</label>
                      <p className="text-gray-900 capitalize">{processo.canal_atendimento}</p>
                    </div>
                  )}
                  {processo.prioridade && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
                      <p className="text-gray-900 capitalize">{processo.prioridade}</p>
                    </div>
                  )}
                  {processo.categoria && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                      <p className="text-gray-900">{processo.categoria.replace('_', ' ')}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Histórico e Comentários */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="w-4 h-4 mr-2" />
                Adicionar Comentário
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <textarea
                  value={novoComentario}
                  onChange={(e) => setNovoComentario(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Adicione um comentário..."
                />
                <Button onClick={adicionarComentario} disabled={!novoComentario.trim()}>
                  Adicionar Comentário
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Histórico
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {historico.length === 0 ? (
                  <p className="text-gray-500">Nenhum histórico encontrado para este processo.</p>
                ) : (
                  historico.map((item, index) => (
                    <div key={index} className="border-b pb-4 last:border-b-0 last:pb-0">
                      <p className="text-sm text-gray-500">
                        <span className="font-medium">{item.usuario_nome || 'Usuário Desconhecido'}</span>
                        {' '}{item.acao} em {formatarData(item.data_acao)}
                      </p>
                      {item.comentario && (
                        <p className="text-gray-800 mt-1">{item.comentario}</p>
                      )}
                      {item.status_anterior && item.status_novo && (
                        <p className="text-gray-800 mt-1">
                          Status: <Badge className={getStatusColor(item.status_anterior)}>{item.status_anterior}</Badge>
                          {' -> '}
                          <Badge className={getStatusColor(item.status_novo)}>{item.status_novo}</Badge>
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal de Atualização de Status */}
      {showModalStatus && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl w-96">
            <h2 className="text-xl font-bold mb-4">Atualizar Status do Processo</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Novo Status</label>
              <select
                value={novoStatus}
                onChange={(e) => setNovoStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione o status</option>
                <option value="iniciado">Iniciado</option>
                <option value="parado">Parado</option>
                <option value="concluido">Concluído</option>
                <option value="aguardando">Aguardando</option>
              </select>
            </div>
            {novoStatus === 'concluido' && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Motivo da Conclusão</label>
                <textarea
                  value={motivoConclusao}
                  onChange={(e) => setMotivoConclusao(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Descreva o motivo da conclusão..."
                />
              </div>
            )}
            <div className="flex justify-end space-x-4">
              <Button variant="outline" onClick={() => setShowModalStatus(false)}>
                Cancelar
              </Button>
              <Button onClick={atualizarStatus}>
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Aprovação/Reprovação */}
      {showModalAprovacao && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl w-96">
            <h2 className="text-xl font-bold mb-4">Aprovar/Reprovar Processo</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Motivo da Aprovação/Reprovação</label>
              <textarea
                value={motivoAprovacao}
                onChange={(e) => setMotivoAprovacao(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
                placeholder="Descreva o motivo..."
              />
            </div>
            <div className="flex justify-end space-x-4">
              <Button variant="outline" onClick={() => setShowModalAprovacao(false)}>
                Cancelar
              </Button>
              <Button onClick={() => aprovarProcesso(false)} variant="destructive">
                <XCircle className="w-4 h-4 mr-2" />
                Reprovar
              </Button>
              <Button onClick={() => aprovarProcesso(true)}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Aprovar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

