// src/context/AuthContext.tsx
import { createContext, useContext, useMemo, useState, useEffect, type ReactNode } from 'react'
import { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from '@/api/client'
import { authApi } from '@/api/authApi'
import type { JwtPayload, LoginResponse, Role } from '@/types/auth.types'
import { useNavigate, useLocation } from 'react-router-dom'

interface AuthContextValue {
  userId: string | null
  email: string | null
  nom: string | null
  prenom: string | null
  role: Role | null
  isAuthenticated: boolean
  isLoading: boolean
  setSession: (reponse: LoginResponse) => void
  logout: () => Promise<void>
  refreshUser: () => void
  getAccessToken: () => string | null
  getUserId: () => string | null
  entrepriseId: string | null
  entrepriseNom: string | null
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split('.')[1]
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      console.warn('⚠️ Token expiré')
      return null
    }
    
    return decoded
  } catch (error) {
    console.error('❌ Erreur lors du décodage du JWT:', error)
    return null
  }
}

function getUserFromStorage(): any | null {
  const userStr = localStorage.getItem(USER_KEY);
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<any | null>(() => getUserFromStorage())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY)
    const storedUser = getUserFromStorage()
    
    console.log('🔍 AuthProvider - Initialisation:')
    console.log('  - token:', storedToken ? '✅ Présent' : '❌ Absent')
    console.log('  - user:', storedUser ? '✅ Présent' : '❌ Absent')
    
    if (storedToken) {
      const decoded = decodeJwt(storedToken)
      if (decoded) {
        setToken(storedToken)
        console.log('✅ Token valide')
      } else {
        console.warn('⚠️ Token invalide, nettoyage...')
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setToken(null)
        setUser(null)
      }
    }
    
    if (storedUser) {
      setUser(storedUser)
    }
    
    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      setUser(null)
    }
  }, [token])

  const claims = useMemo(() => (token ? decodeJwt(token) : null), [token])

  function setSession(reponse: LoginResponse) {
    // Tolère un éventuel champ "token" au lieu de "accessToken"
    // (garde-fou pour éviter que ce bug se reproduise silencieusement)
    const accessToken = reponse.accessToken || (reponse as any).token

    console.log('📝 setSession - Début')
    console.log('  - reponse reçue:', { 
      userId: reponse.userId, 
      email: reponse.email, 
      role: reponse.role 
    })

    if (!accessToken) {
      console.error('❌ setSession appelée sans accessToken valide. Session NON stockée.', reponse)
      return
    }

    // Stocker le token
    localStorage.setItem(TOKEN_KEY, accessToken)
    console.log('✅ Token stocké')
    
    // Stocker le refresh token
    if (reponse.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, reponse.refreshToken)
      console.log('✅ Refresh token stocké')
    }
    
    // Stocker l'utilisateur
    const userData = {
      userId: reponse.userId,
      email: reponse.email,
      role: reponse.role,
      nom: reponse.nom || '',
      prenom: reponse.prenom || '',
      telephone: reponse.telephone || '',
      statut: reponse.statut || '',
      estActif: reponse.estActif,
      dateInscription: reponse.dateInscription,
      dateDerniereConnexion: reponse.dateDerniereConnexion,
    }
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    console.log('✅ Utilisateur stocké:', { userId: userData.userId, email: userData.email })
    
    // Mettre à jour les states
    setUser(userData)
    setToken(accessToken)
    
    console.log('✅ Session définie avec succès')
    
    // Vérification finale
    console.log('🔍 Vérification finale localStorage:')
    console.log('  - token:', localStorage.getItem(TOKEN_KEY) ? '✅ Présent' : '❌ Absent')
    console.log('  - refresh:', localStorage.getItem(REFRESH_TOKEN_KEY) ? '✅ Présent' : '❌ Absent')
    console.log('  - user:', localStorage.getItem(USER_KEY) ? '✅ Présent' : '❌ Absent')
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('❌ Erreur lors de la déconnexion:', error)
    } finally {
      setToken(null)
      setUser(null)
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      console.log('🗑️ Session nettoyée')
    }
  }

  function refreshUser() {
    const storedUser = getUserFromStorage()
    if (storedUser) {
      setUser(storedUser)
    }
    const storedToken = localStorage.getItem(TOKEN_KEY)
    if (storedToken) {
      const decoded = decodeJwt(storedToken)
      if (decoded) {
        setToken(storedToken)
      } else {
        setToken(null)
        setUser(null)
      }
    } else {
      setToken(null)
      setUser(null)
    }
  }

  function getAccessToken(): string | null {
    return token
  }

  function getUserId(): string | null {
    return user?.userId || claims?.userId || null
  }

  const value: AuthContextValue = {
    userId: user?.userId || claims?.userId || null,
    email: user?.email || claims?.sub || null,
    nom: user?.nom || claims?.nom || null,
    prenom: user?.prenom || claims?.prenom || null,
    role: user?.role || claims?.role || null,
    isAuthenticated: Boolean((claims || user) && token),
    isLoading,
    setSession,
    logout,
    refreshUser,
    getAccessToken,
    getUserId,
    entrepriseId: claims?.entrepriseId || null,
    entrepriseNom: claims?.entrepriseNom || null,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider')
  }
  return ctx
}

export function useHasRole(requiredRole: string | string[]): boolean {
  const { role, isAuthenticated } = useAuth()
  
  if (!isAuthenticated || !role) return false
  
  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
  const userRole = role.toUpperCase()
  
  return roles.some(r => {
    const normalizedRole = r.toUpperCase()
    return userRole === normalizedRole || userRole === `ROLE_${normalizedRole}`
  })
}

export function useRequireAuth(redirectTo: string = '/connexion'): AuthContextValue {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      navigate(redirectTo, { 
        state: { from: location.pathname }
      })
    }
  }, [auth.isLoading, auth.isAuthenticated, navigate, redirectTo, location])

  return auth
}