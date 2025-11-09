import React, { createContext, useContext, useReducer, useEffect } from 'react'
import toast from 'react-hot-toast'

const AuthContext = createContext()

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
}

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      }
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Check for existing token on app load
  useEffect(() => {
    const token = localStorage.getItem('disaster_token')
    const userData = localStorage.getItem('disaster_user')
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData)
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user, token }
        })
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('disaster_token')
        localStorage.removeItem('disaster_user')
      }
    } else {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [])

  const login = async (credentials) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      // Check for admin credentials - email and password are required, phone is optional
      const isAdmin = credentials.email === 'admin' && credentials.password === 'admin'
      
      if (!isAdmin) {
        dispatch({ type: 'SET_LOADING', payload: false })
        toast.error('Invalid credentials. Use admin/admin')
        return { success: false, error: 'Invalid credentials' }
      }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock user data for admin
      const user = {
        id: '1',
        email: 'admin@disasterportal.com',
        phone: '+91xxxxxxxxxx',
        name: 'Admin User',
        role: 'admin',
        location: {
          latitude: 28.4744,
          longitude: 77.5040,
          address: 'Greater Noida'
        },
        emergencyContacts: [],
        preferences: {
          notifications: true,
          locationSharing: true,
          theme: 'light'
        }
      }
      
      const token = 'mock_jwt_token_' + Date.now()
      
      // Store in localStorage
      localStorage.setItem('disaster_token', token)
      localStorage.setItem('disaster_user', JSON.stringify(user))
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token }
      })
      
      toast.success('Login successful! Welcome Admin!')
      return { success: true }
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      toast.error('Login failed. Please try again.')
      return { success: false, error: error.message }
    }
  }

  const register = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      // Check for admin credentials - email and password are required, phone is optional
      const isAdmin = userData.email === 'admin' && userData.password === 'admin'
      
      if (!isAdmin) {
        dispatch({ type: 'SET_LOADING', payload: false })
        toast.error('Registration requires admin credentials. Use admin/admin')
        return { success: false, error: 'Invalid credentials' }
      }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Mock registration for admin
      const user = {
        id: Date.now().toString(),
        email: 'admin@disasterportal.com',
        phone: '+91xxxxxxxxxx',
        name: 'Admin User',
        role: 'admin',
        location: {
          latitude: 28.4744,
          longitude: 77.5040,
          address: 'Greater Noida'
        },
        emergencyContacts: [],
        preferences: {
          notifications: true,
          locationSharing: true,
          theme: 'light'
        }
      }
      
      const token = 'mock_jwt_token_' + Date.now()
      
      // Store in localStorage
      localStorage.setItem('disaster_token', token)
      localStorage.setItem('disaster_user', JSON.stringify(user))
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token }
      })
      
      toast.success('Registration successful! Welcome Admin!')
      return { success: true }
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      toast.error('Registration failed. Please try again.')
      return { success: false, error: error.message }
    }
  }


  const logout = () => {
    localStorage.removeItem('disaster_token')
    localStorage.removeItem('disaster_user')
    // Clear emergency-related data on logout
    localStorage.removeItem('disaster_sos_history')
    localStorage.removeItem('disaster_emergency_contacts')
    dispatch({ type: 'LOGOUT' })
    toast.success('Logged out successfully')
  }

  const updateUser = (updates) => {
    const updatedUser = { ...state.user, ...updates }
    localStorage.setItem('disaster_user', JSON.stringify(updatedUser))
    dispatch({ type: 'UPDATE_USER', payload: updates })
    toast.success('Profile updated successfully')
  }


  const value = {
    ...state,
    login,
    register,
    logout,
    updateUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
