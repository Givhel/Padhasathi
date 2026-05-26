'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '@/utils/api'

const AuthContext = createContext({
  user: null,
  token: null,
  login: async () => {},
  logout: () => {},
  isLoading: true,
  isAuthenticated: false,
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('padhasathi_token')
    const savedUser = localStorage.getItem('padhasathi_user')

    if (savedToken && savedUser) {
      setToken(savedToken)
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem('padhasathi_user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email, password, role) => {
    const data = await api.login(email, password, role)
    const accessToken = data.access_token
    const userData = data.user

    setToken(accessToken)
    setUser(userData)

    localStorage.setItem('padhasathi_token', accessToken)
    localStorage.setItem('padhasathi_user', JSON.stringify(userData))

    return userData
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('padhasathi_token')
    localStorage.removeItem('padhasathi_user')
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoading,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export default AuthContext
