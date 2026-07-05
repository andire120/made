import { createContext, useContext, useState } from 'react'
import { api, isLoggedIn } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())

  async function login(email, password) {
    await api.login({ email, password })
    setLoggedIn(true)
  }

  async function signup(email, password, name) {
    await api.signup({ email, password, name })
  }

  function logout() {
    api.logout()
    setLoggedIn(false)
  }

  return (
    <AuthContext.Provider value={{ loggedIn, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
