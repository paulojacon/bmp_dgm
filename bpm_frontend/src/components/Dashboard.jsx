import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  Plus
} from 'lucide-react'
import { Link } from 'react-router-dom'

export function Dashboard() {
  const [metricas, setMetricas] = useState(null)
  const [processosRecentes, setProcessosRecentes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    carregarDados()
  }, [])

  const carregarDados = async () => {
    try {
      // Carregar métricas
      const responseMetricas = await fetch('/api/metricas')
      const dataMetricas = await responseMetricas.json()
      
      // Carregar processos recentes
      const responseProcessos = await fetch('/api/processos?limit=5')
      const dataProcessos = await responseProcessos.json()
      
      if (dataMetricas.success) {
        setMetricas(dataMetricas.metricas)
      }
      
      if (dataProcessos.success) {
        setProcessosRecentes(dataProcessos.processos.slice(0, 5))
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'iniciado': 'text-blue-600 bg-blue-100',
      'parado': 'text-red-600 bg-red-100',
      'concluido': 'text-green-600 bg-green-100',
      'aguardando': 'text-yellow-600 bg-yellow-100'
    }
    return colors[status] || 'text-gray-600 bg-gray-100'
  }

  const getTipoIcon = (tipo) => {
    const icons = {
      'cobranca': '💰',
      'atendimento': '📞',
      'instalacao': '🔧'
    }
    return icons[tipo] || '📄'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link to="/processos/novo">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Novo Processo
          </Button>
        </Link>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Processos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas?.geral?.total_processos || 0}</div>
            <p className="text-xs text-muted-foreground">
              Todos os processos criados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processos Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas?.geral?.processos_pendentes || 0}</div>
            <p className="text-xs text-muted-foreground">
              Aguardando conclusão
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processos Concluídos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas?.geral?.processos_concluidos || 0}</div>
            <p className="text-xs text-muted-foreground">
              Finalizados com sucesso
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Sucesso</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metricas?.geral?.taxa_sucesso_geral?.toFixed(1) || 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Processos bem-sucedidos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Processos Recentes */}
      <Card>
        <CardHeader>
          <CardTitle>Processos Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {processosRecentes.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Nenhum processo encontrado</p>
          ) : (
            <div className="space-y-3">
              {processosRecentes.map((processo) => (
                <div key={processo.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{getTipoIcon(processo.tipo)}</span>
                    <div>
                      <h4 className="font-medium">{processo.titulo}</h4>
                      <p className="text-sm text-gray-500">
                        {processo.cliente_nome && `Cliente: ${processo.cliente_nome}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(processo.status)}`}>
                      {processo.status}
                    </span>
                    <Link to={`/processos/${processo.id}`}>
                      <Button variant="ghost" size="sm">Ver</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Métricas por Tipo */}
      {metricas?.por_tipo && (
        <Card>
          <CardHeader>
            <CardTitle>Métricas por Tipo de Processo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(metricas.por_tipo).map(([tipo, dados]) => (
                <div key={tipo} className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">{getTipoIcon(tipo)}</span>
                    <h4 className="font-medium capitalize">{tipo}</h4>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p>Total: {dados.total}</p>
                    <p>Concluídos: {dados.concluidos}</p>
                    <p>Taxa de Sucesso: {dados.taxa_sucesso.toFixed(1)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

