import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  Plus,
  BarChart3,
  Settings,
  Users as UsersIcon // Renomeado para evitar conflito com o componente Users
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export function Sidebar() {
  const location = useLocation()
  const { user: currentUser, hasPermission } = useAuth()

  const menuItems = [
    {
      path: '/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
      permission: null // Todos podem ver
    },
    {
      path: '/processos',
      icon: FileText,
      label: 'Processos',
      permission: null // Todos podem ver
    },
    {
      path: '/processos/novo',
      icon: Plus,
      label: 'Novo Processo',
      permission: 'create_process' // Apenas quem tem permissão de criar processo
    },
    {
      path: '/metricas',
      icon: BarChart3,
      label: 'Métricas',
      permission: 'view_metrics' // Apenas quem tem permissão de ver métricas
    },
    {
      path: '/users',
      icon: UsersIcon,
      label: 'Gerenciar Usuários',
      permission: 'manage_users' // Apenas quem tem permissão de gerenciar usuários
    }
  ]

  const filteredItems = menuItems.filter(item => {
    if (item.permission === null) {
      return true
    }
    return hasPermission(item.permission)
  })

  return (
    <div className="bg-white w-64 min-h-screen shadow-lg">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold text-gray-800">Sistema BPM</h1>
        <p className="text-sm text-gray-600 mt-1">Gestão de Processos</p>
      </div>
      
      <nav className="mt-6">
        {filteredItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors ${
                isActive ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : ''
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.label}
            </Link>
          )
        })}
      </nav>
      
      {currentUser && (
        <div className="absolute bottom-0 w-64 p-6 border-t bg-gray-50">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {currentUser.nome_completo?.charAt(0) || currentUser.username?.charAt(0) || 'U'}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">{currentUser.nome_completo || currentUser.username}</p>
              <p className="text-xs text-gray-500 capitalize">{currentUser.tipo}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

