import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { Dashboard } from './components/Dashboard'
import { ProcessosList } from './components/ProcessosList'
import { NovoProcesso } from './components/NovoProcesso'
import { ProcessoDetalhes } from './components/ProcessoDetalhes'
import { Metricas } from './components/Metricas'
import { PermissionGuard } from './components/PermissionGuard'
import './App.css'

function AppContent() {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/processos" element={<ProcessosList />} />
            <Route 
              path="/processos/novo" 
              element={
                <PermissionGuard requiredPermission="create_process">
                  <NovoProcesso />
                </PermissionGuard>
              } 
            />
            <Route path="/processos/:id" element={<ProcessoDetalhes />} />
            <Route 
              path="/metricas" 
              element={
                <PermissionGuard requiredPermission="view_metrics">
                  <Metricas />
                </PermissionGuard>
              } 
            />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ProtectedRoute>
          <AppContent />
        </ProtectedRoute>
      </Router>
    </AuthProvider>
  )
}

export default App
