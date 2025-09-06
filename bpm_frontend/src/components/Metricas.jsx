import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

export function Metricas() {
  const [metricas, setMetricas] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    carregarMetricas()
  }, [])

  const carregarMetricas = async () => {
    try {
      const response = await fetch('/api/metricas')
      const data = await response.json()
      
      if (data.success) {
        setMetricas(data.metricas)
      }
    } catch (error) {
      console.error('Erro ao carregar métricas:', error)
    } finally {
      setLoading(false)
    }
  }

  const prepararDadosGraficoTipo = () => {
    if (!metricas?.por_tipo) return []
    
    return Object.entries(metricas.por_tipo).map(([tipo, dados]) => ({
      tipo: tipo.charAt(0).toUpperCase() + tipo.slice(1),
      total: dados.total,
      concluidos: dados.concluidos,
      taxa_sucesso: dados.taxa_sucesso
    }))
  }

  const prepararDadosGraficoStatus = () => {
    if (!metricas?.por_status) return []
    
    const cores = {
      'iniciado': '#3B82F6',
      'parado': '#EF4444',
      'concluido': '#10B981',
      'aguardando': '#F59E0B'
    }
    
    return Object.entries(metricas.por_status).map(([status, quantidade]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: quantidade,
      color: cores[status] || '#6B7280'
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const dadosGraficoTipo = prepararDadosGraficoTipo()
  const dadosGraficoStatus = prepararDadosGraficoStatus()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Métricas e Relatórios</h1>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Processos</CardTitle>
            <span className="text-2xl">📊</span>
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
            <span className="text-2xl">⏳</span>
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
            <span className="text-2xl">✅</span>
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
            <span className="text-2xl">📈</span>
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

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Barras - Processos por Tipo */}
        <Card>
          <CardHeader>
            <CardTitle>Processos por Tipo</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dadosGraficoTipo}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tipo" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#3B82F6" name="Total" />
                <Bar dataKey="concluidos" fill="#10B981" name="Concluídos" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Pizza - Distribuição por Status */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dadosGraficoStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dadosGraficoStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tabela Detalhada por Tipo */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas Detalhadas por Tipo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 font-medium">Tipo</th>
                  <th className="text-left p-4 font-medium">Total</th>
                  <th className="text-left p-4 font-medium">Concluídos</th>
                  <th className="text-left p-4 font-medium">Pendentes</th>
                  <th className="text-left p-4 font-medium">Taxa de Sucesso</th>
                </tr>
              </thead>
              <tbody>
                {dadosGraficoTipo.map((item) => (
                  <tr key={item.tipo} className="border-b hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">
                          {item.tipo === 'Cobranca' ? '💰' : 
                           item.tipo === 'Atendimento' ? '📞' : 
                           item.tipo === 'Instalacao' ? '🔧' : '📄'}
                        </span>
                        <span className="font-medium">{item.tipo}</span>
                      </div>
                    </td>
                    <td className="p-4">{item.total}</td>
                    <td className="p-4">
                      <span className="text-green-600 font-medium">{item.concluidos}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-blue-600 font-medium">{item.total - item.concluidos}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${item.taxa_sucesso}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{item.taxa_sucesso.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Resumo de Status */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo por Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {dadosGraficoStatus.map((item) => (
              <div key={item.name} className="text-center p-4 border rounded-lg">
                <div 
                  className="w-4 h-4 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: item.color }}
                ></div>
                <h4 className="font-medium text-sm">{item.name}</h4>
                <p className="text-2xl font-bold mt-1">{item.value}</p>
                <p className="text-xs text-gray-500">
                  {metricas?.geral?.total_processos > 0 
                    ? ((item.value / metricas.geral.total_processos) * 100).toFixed(1)
                    : 0}%
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

