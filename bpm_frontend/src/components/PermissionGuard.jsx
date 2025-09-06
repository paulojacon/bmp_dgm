import React from 'react'
import { useAuth } from '../contexts/AuthContext'

export function PermissionGuard({ children, requiredPermission, fallback = null }) {
  const { hasPermission } = useAuth()

  if (hasPermission(requiredPermission)) {
    return <>{children}</>
  }

  return fallback
}


