// import type { ReactNode } from 'react'
// import { Navigate } from 'react-router-dom'
// import { useAuth } from '@/context/AuthContext'

// export function ProtectedRoute({ children }: { children: ReactNode }) {
//   const { isAuthenticated } = useAuth()

//   if (!isAuthenticated) {
//     return <Navigate to="/connexion" replace />
//   }

//   return <>{children}</>
// }
// ProtectedRoute.tsx - Version avec support des rôles
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { Role } from '@/types/auth.types'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRoles?: Role[]
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/connexion" replace />
  }

  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = requiredRoles.some(r => role === r)
    if (!hasRequiredRole) {
      // Rediriger vers une page d'accès refusé ou le dashboard
      return <Navigate to="/" replace />
    }
  }

  return <>{children}</>
}