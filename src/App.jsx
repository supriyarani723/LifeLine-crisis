import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { UserProvider } from './context/UserContext'
import { EmergencyProvider } from './context/EmergencyContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Auth from './pages/Auth'
import SOS from './pages/SOS'
import Profile from './pages/Profile'
import EmergencyDashboard from './pages/EmergencyDashboard'
import DisasterInfo from './pages/DisasterInfo'
import Contacts from './pages/Contacts'
import './App.css'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <EmergencyProvider>
            <div className="App">
              <ScrollToTop />
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/auth" element={<Auth />} />
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <Home />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/sos"
                    element={
                      <ProtectedRoute>
                        <SOS />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/emergency"
                    element={
                      <ProtectedRoute>
                        <EmergencyDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/disaster/:type"
                    element={
                      <ProtectedRoute>
                        <DisasterInfo />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/contacts"
                    element={
                      <ProtectedRoute>
                        <Contacts />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </EmergencyProvider>
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
