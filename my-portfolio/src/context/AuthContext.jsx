import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'
import { apiRequest } from '../services/api.js'
import { fetchCurrentAdmin, loginAdmin } from '../services/authService.js'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [admin, setAdmin] = useState(null)

  const logout = useCallback(() => {
    setToken(null)
    setAdmin(null)
  }, [])

  const login = useCallback(async (username, password) => {
    const result = await loginAdmin(username, password)
    if (!result?.access_token) {
      throw new Error('The server did not return an access token.')
    }
    const currentAdmin = await fetchCurrentAdmin(result.access_token)
    setToken(result.access_token)
    setAdmin(currentAdmin)
    return currentAdmin
  }, [])

  const authenticatedRequest = useCallback(
    (path, options = {}) =>
      apiRequest(path, { ...options, token, onUnauthorized: logout }),
    [logout, token],
  )

  const contextValue = useMemo(
    () => ({
      admin,
      authenticatedRequest,
      isAuthenticated: Boolean(token && admin),
      login,
      logout,
    }),
    [admin, authenticatedRequest, login, logout, token],
  )

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}
