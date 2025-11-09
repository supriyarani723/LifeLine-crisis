import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useUser } from '../context/UserContext'
import { useEmergency } from '../context/EmergencyContext'
import { 
  Home, 
  Warning, 
  Person, 
  Menu, 
  Close, 
  Notifications,
  Logout
} from '@mui/icons-material'
import './Navbar.css'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const { theme } = useTheme()
  const { isOnline, safetyStatus, location: userLocation } = useUser()
  const { clearAllEmergencies, sendSOS } = useEmergency()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSOSAlarmActive, setIsSOSAlarmActive] = useState(false)

  const handleLogout = () => {
    clearAllEmergencies()
    logout()
    navigate('/auth')
    setIsMobileMenuOpen(false)
  }

  // Play alarm sound
  const playAlarmSound = () => {
    try {
      // Create a simple alarm sound using Web Audio API
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1)
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2)
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
      
      // Play multiple times for alarm effect
      setTimeout(() => {
        const oscillator2 = audioContext.createOscillator()
        const gainNode2 = audioContext.createGain()
        
        oscillator2.connect(gainNode2)
        gainNode2.connect(audioContext.destination)
        
        oscillator2.frequency.setValueAtTime(800, audioContext.currentTime)
        oscillator2.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1)
        oscillator2.frequency.setValueAtTime(800, audioContext.currentTime + 0.2)
        
        gainNode2.gain.setValueAtTime(0.3, audioContext.currentTime)
        gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
        
        oscillator2.start(audioContext.currentTime)
        oscillator2.stop(audioContext.currentTime + 0.5)
      }, 600)
    } catch (error) {
      console.error('Error playing alarm sound:', error)
    }
  }

  // Get current location with high accuracy
  const getCurrentLocation = async () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords
          resolve({
            latitude,
            longitude,
            accuracy,
            address: `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`
          })
        },
        (error) => {
          console.error('Geolocation error:', error)
          reject(error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      )
    })
  }

  const handleSOSClick = async () => {
    try {
      // Start alarm effects
      setIsSOSAlarmActive(true)
      playAlarmSound()
      
      // Get actual current location with high accuracy
      let currentLocation
      try {
        currentLocation = await getCurrentLocation()
        console.log('Current location obtained:', currentLocation)
      } catch (locationError) {
        console.error('Failed to get current location:', locationError)
        // Fallback to user location or default
        currentLocation = userLocation || {
          latitude: 28.4744,
          longitude: 77.5040,
          address: 'Greater Noida (Default)'
        }
      }

      // Send SOS directly
      const sosData = {
        type: 'other',
        severity: 'high',
        location: currentLocation,
        description: 'Emergency SOS sent from header button with current location',
        timestamp: new Date().toISOString()
      }

      const result = await sendSOS(sosData)
      
      if (result.success) {
        // Navigate to SOS page to show the sent SOS
        navigate('/sos')
      }
    } catch (error) {
      console.error('Error sending SOS:', error)
      // Fallback to navigation if SOS fails
      navigate('/sos')
    } finally {
      // Stop alarm effects after 3 seconds
      setTimeout(() => {
        setIsSOSAlarmActive(false)
      }, 3000)
    }
    
    setIsMobileMenuOpen(false)
  }

  const getStatusColor = () => {
    switch (safetyStatus) {
      case 'safe': return 'var(--success-green)'
      case 'warning': return 'var(--warning-orange)'
      case 'danger': return 'var(--emergency-red)'
      default: return 'var(--gray-500)'
    }
  }

  const getStatusText = () => {
    switch (safetyStatus) {
      case 'safe': return 'Safe'
      case 'warning': return 'Warning'
      case 'danger': return 'Danger'
      default: return 'Unknown'
    }
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      {/* SOS Alarm Overlay */}
      {isSOSAlarmActive && <div className="sos-alarm-overlay"></div>}
      
      <nav className={`navbar ${isSOSAlarmActive ? 'sos-alarm-active' : ''}`}>
        <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-brand">
          <Warning className="navbar-logo" />
          <span>Lifeline</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-links">
          <Link 
            to="/" 
            className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            <Home />
            <span>Home</span>
          </Link>
          
          <Link 
            to="/emergency" 
            className={`navbar-link ${location.pathname === '/emergency' ? 'active' : ''}`}
          >
            <Warning />
            <span>Emergency</span>
          </Link>
          
          <Link 
            to="/contacts" 
            className={`navbar-link ${location.pathname === '/contacts' ? 'active' : ''}`}
          >
            <Person />
            <span>Contacts</span>
          </Link>
        </div>

        {/* Right Side Actions */}
        <div className="navbar-actions">


          {/* Notifications */}
          <button 
            className="navbar-action-btn"
            title="Notifications"
          >
            <Notifications />
          </button>

          {/* Logout Button */}
          <button 
            className="navbar-action-btn"
            onClick={handleLogout}
            title="Logout"
          >
            <Logout />
          </button>

          {/* SOS Button */}
          <motion.button
            className="btn btn-sos navbar-sos-btn"
            onClick={handleSOSClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Send Emergency SOS"
          >
            <div className="animation"></div>
            <span>SOS</span>
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button 
            className="navbar-mobile-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div 
          className="navbar-mobile-menu"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="navbar-mobile-links">
            <Link 
              to="/" 
              className={`navbar-mobile-link ${location.pathname === '/' ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Home />
              <span>Home</span>
            </Link>
            
            <Link 
              to="/emergency" 
              className={`navbar-mobile-link ${location.pathname === '/emergency' ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Warning />
              <span>Emergency</span>
            </Link>
            
            <Link 
              to="/contacts" 
              className={`navbar-mobile-link ${location.pathname === '/contacts' ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Person />
              <span>Contacts</span>
            </Link>
            
            <Link 
              to="/profile" 
              className={`navbar-mobile-link ${location.pathname === '/profile' ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Person />
              <span>Profile</span>
            </Link>
          </div>

          <div className="navbar-mobile-actions">
            <button 
              className="btn btn-outline w-full"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </motion.div>
      )}
      </nav>
    </>
  )
}

export default Navbar
