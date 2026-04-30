/**
 * AuthContext – global auth state
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ff_token')
    if (token) {
      api.get('/auth/me')
        .then((res) => setUser(res.data.user))
        .catch(() => localStorage.removeItem('ff_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('ff_token', res.data.token)
    setUser(res.data.user)
    return res.data
  }, [])

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('ff_token', res.data.token)
    setUser(res.data.user)
    return res.data
  }, [])

  const logout = useCallback(() => {
    // Handle impersonation: restore admin token if present
    const adminToken = localStorage.getItem('ff_admin_token')
    if (adminToken) {
      localStorage.setItem('ff_token', adminToken)
      localStorage.removeItem('ff_admin_token')
      window.location.href = '/admin/users'
      return
    }
    localStorage.removeItem('ff_token')
    setUser(null)
    toast.success('Logged out')
  }, [])

  const updateUser = useCallback(async (updates) => {
    const res = await api.put('/auth/profile', updates)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
