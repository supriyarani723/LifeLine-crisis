import React, { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

export const ThemeProvider = ({ children }) => {
  const [theme] = useState('dark') // Always dark theme

  useEffect(() => {
    // Apply dark theme to document
    document.documentElement.setAttribute('data-theme', 'dark')
    localStorage.setItem('disaster_theme', 'dark')
  }, [])

  const value = {
    theme: 'dark',
    isDark: true,
    isLight: false,
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
