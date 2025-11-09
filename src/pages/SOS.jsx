import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { useEmergency } from '../context/EmergencyContext'
import { 
  Warning, 
  LocationOn, 
  Description, 
  PhotoCamera, 
  Send,
  Close,
  CheckCircle,
  Cancel,
  Phone,
  Email,
  Sms,
  Notifications,
  Timer,
  Person,
  Place,
  Report,
  Security,
  LocalHospital,
  FireTruck,
  Water,
  Cloud,
  Computer,
  MoreHoriz,
  AccessTime,
  Speed,
  Visibility,
  VolumeUp,
  FlashOn,
  BatteryAlert,
  NetworkCheck,
  GpsFixed,
  MyLocation,
  History,
  TrendingUp,
  Assessment,
  Info,
  Help,
  Bookmark,
  Share,
  Download
} from '@mui/icons-material'
import toast from 'react-hot-toast'
import './SOS.css'

const SOS = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { location, getCurrentLocation, updateSafetyStatus } = useUser()
  const { 
    emergencyTypes, 
    sendSOS, 
    isSOSActive, 
    currentSOS, 
    responseStatus,
    emergencyContacts,
    getRecentEmergencies,
    getEmergencyStats
  } = useEmergency()
  
  const [showSOSModal, setShowSOSModal] = useState(false)
  const [sosData, setSosData] = useState({
    type: 'other',
    severity: 'high',
    description: '',
    media: [],
    location: null,
    emergencyContacts: [],
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [selectedContacts, setSelectedContacts] = useState([])
  const [recentEmergencies, setRecentEmergencies] = useState([])
  const [showStats, setShowStats] = useState(false)
  const [locationAccuracy, setLocationAccuracy] = useState(null)
  const [batteryLevel, setBatteryLevel] = useState(null)
  const [networkStatus, setNetworkStatus] = useState('online')
  const [emergencyStats, setEmergencyStats] = useState(null)

  useEffect(() => {
    // Get current location when component mounts
    if (!location) {
      getCurrentLocation().catch(console.error)
    } else {
      setSosData(prev => ({ ...prev, location }))
    }
    
    // Load recent emergencies
    setRecentEmergencies(getRecentEmergencies(3))
    
    // Load emergency stats
    setEmergencyStats(getEmergencyStats())
    
    // Get battery level
    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        setBatteryLevel(Math.round(battery.level * 100))
      })
    }
    
    // Monitor network status
    setNetworkStatus(navigator.onLine ? 'online' : 'offline')
    window.addEventListener('online', () => setNetworkStatus('online'))
    window.addEventListener('offline', () => setNetworkStatus('offline'))
    
    return () => {
      window.removeEventListener('online', () => setNetworkStatus('online'))
      window.removeEventListener('offline', () => setNetworkStatus('offline'))
    }
  }, [location, getCurrentLocation, getRecentEmergencies, getEmergencyStats])

  useEffect(() => {
    // Set up countdown timer for SOS
    let timer
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [countdown])

  // Get high-accuracy location
  const getHighAccuracyLocation = async () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords
          setLocationAccuracy(accuracy)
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
    if (isSOSActive) {
      toast.error('SOS already active. Please wait for response.')
      return
    }
    
    // Get high-accuracy location before showing modal
    try {
      const highAccuracyLocation = await getHighAccuracyLocation()
      setSosData(prev => ({ ...prev, location: highAccuracyLocation }))
      toast.success(`Location updated (Accuracy: ${Math.round(highAccuracyLocation.accuracy)}m)`)
    } catch (error) {
      console.error('Failed to get high-accuracy location:', error)
      toast.warning('Using approximate location')
    }
    
    setShowSOSModal(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setSosData(prev => ({ ...prev, [name]: value }))
  }

  const handleContactToggle = (contactId) => {
    setSelectedContacts(prev => 
      prev.includes(contactId) 
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    )
  }

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files)
    const mediaFiles = files.map(file => ({
      id: Date.now() + Math.random(),
      file,
      type: file.type.startsWith('image/') ? 'image' : 'video',
      url: URL.createObjectURL(file)
    }))
    
    setSosData(prev => ({ 
      ...prev, 
      media: [...prev.media, ...mediaFiles] 
    }))
  }

  const removeMedia = (mediaId) => {
    setSosData(prev => ({ 
      ...prev, 
      media: prev.media.filter(m => m.id !== mediaId) 
    }))
  }

  const handleSubmitSOS = async () => {
    if (!sosData.description.trim()) {
      toast.error('Please provide a description of the emergency')
      return
    }

    setIsSubmitting(true)
    
    try {
      const sosPayload = {
        ...sosData,
        emergencyContacts: selectedContacts,
        timestamp: new Date().toISOString(),
        userId: user.id,
        userName: user.name,
      }

      const result = await sendSOS(sosPayload)
      
      if (result.success) {
        setShowSOSModal(false)
        setCountdown(30) // 30 second countdown
        updateSafetyStatus('danger')
        toast.success('SOS sent successfully! Emergency services have been notified.')
        // Refresh recent emergencies
        setRecentEmergencies(getRecentEmergencies(3))
      }
    } catch (error) {
      console.error('SOS submission error:', error)
      toast.error('Failed to send SOS. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelSOS = () => {
    setShowSOSModal(false)
    setSosData({
      type: 'other',
      severity: 'high',
      description: '',
      media: [],
      location: null,
      emergencyContacts: [],
    })
    setSelectedContacts([])
  }

  const getStatusMessage = () => {
    switch (responseStatus) {
      case 'sending':
        return 'Sending SOS...'
      case 'sent':
        return 'SOS sent successfully! Emergency services are responding.'
      case 'failed':
        return 'Failed to send SOS. Please try again.'
      default:
        return 'Ready to send emergency alert'
    }
  }

  const getStatusColor = () => {
    switch (responseStatus) {
      case 'sending':
        return 'var(--warning-orange)'
      case 'sent':
        return 'var(--success-green)'
      case 'failed':
        return 'var(--emergency-red)'
      default:
        return 'var(--safety-blue)'
    }
  }

  const getEmergencyIcon = (type) => {
    const iconMap = {
      medical: <LocalHospital />,
      fire: <FireTruck />,
      flood: <Water />,
      earthquake: <Security />,
      storm: <Cloud />,
      cyber: <Computer />,
      other: <Report />
    }
    return iconMap[type] || <Report />
  }

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'var(--success-green)',
      medium: 'var(--warning-orange)',
      high: 'var(--emergency-red)',
      critical: '#8B0000'
    }
    return colors[severity] || 'var(--emergency-red)'
  }

  return (
    <div className="sos-container">
      <div className="container">
        {/* Header */}
        <motion.div 
          className="sos-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
            <div className="header-icon">
              <Warning />
            </div>
            <div className="header-text">
              <h1>Emergency SOS</h1>
              <p>Send emergency alerts to authorities and your contacts</p>
            </div>
          </div>
        </motion.div>

        {/* Main SOS Button */}
        <motion.div 
          className="main-sos-section"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="sos-button-container">
            <motion.button
              className={`btn btn-sos main-sos-button ${isSOSActive ? 'active' : ''}`}
              onClick={handleSOSClick}
              disabled={isSOSActive}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="animation"></div>
              <span>
                {isSOSActive ? 'SOS ACTIVE' : 'SEND SOS'}
              </span>
            </motion.button>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          className="quick-actions-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="quick-actions-grid">
            <motion.button
              className="quick-action-btn location"
              onClick={getCurrentLocation}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <MyLocation />
              <span>Update Location</span>
            </motion.button>
            
            <motion.button
              className="quick-action-btn contacts"
              onClick={() => navigate('/contacts')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Person />
              <span>Emergency Contacts</span>
            </motion.button>
            
            <motion.button
              className="quick-action-btn call"
              onClick={() => window.open('tel:112')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Phone />
              <span>Call 112</span>
            </motion.button>
            
            <motion.button
              className="quick-action-btn history"
              onClick={() => setShowStats(!showStats)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <History />
              <span>View History</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Status Card */}
        <motion.div 
          className="sos-status-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="status-content">
            <div className="status-icon" style={{ color: getStatusColor() }}>
              {responseStatus === 'sending' && <Timer />}
              {responseStatus === 'sent' && <CheckCircle />}
              {responseStatus === 'failed' && <Cancel />}
              {responseStatus === 'idle' && <Warning />}
            </div>
            <div className="status-text">
              <h3>{getStatusMessage()}</h3>
              {countdown > 0 && (
                <p>Response expected in {countdown} seconds</p>
              )}
            </div>
          </div>
        </motion.div>

        {/* System Status */}
        <motion.div 
          className="system-status-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <div className="section-header">
            <h2>System Status</h2>
            <span className="section-subtitle">Device and network information</span>
          </div>
          <div className="system-status-grid">
            <div className="status-item">
              <div className="status-item-icon">
                <GpsFixed />
              </div>
              <div className="status-item-content">
                <span className="status-label">Location</span>
                <span className="status-value">
                  {locationAccuracy ? `${Math.round(locationAccuracy)}m accuracy` : 'Getting location...'}
                </span>
              </div>
            </div>
            
            <div className="status-item">
              <div className="status-item-icon">
                <BatteryAlert />
              </div>
              <div className="status-item-content">
                <span className="status-label">Battery</span>
                <span className="status-value">
                  {batteryLevel ? `${batteryLevel}%` : 'Unknown'}
                </span>
              </div>
            </div>
            
            <div className="status-item">
              <div className="status-item-icon">
                <NetworkCheck />
              </div>
              <div className="status-item-content">
                <span className="status-label">Network</span>
                <span className={`status-value ${networkStatus === 'online' ? 'online' : 'offline'}`}>
                  {networkStatus === 'online' ? 'Connected' : 'Offline'}
                </span>
              </div>
            </div>
            
            <div className="status-item">
              <div className="status-item-icon">
                <AccessTime />
              </div>
              <div className="status-item-content">
                <span className="status-label">Last Update</span>
                <span className="status-value">
                  {new Date().toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Emergency Statistics */}
        {emergencyStats && (
          <motion.div 
            className="emergency-stats-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="section-header">
              <h2>Emergency Statistics</h2>
              <span className="section-subtitle">Your emergency response data</span>
            </div>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <Report />
                </div>
                <div className="stat-content">
                  <span className="stat-number">{emergencyStats.totalSOS}</span>
                  <span className="stat-label">Total SOS Reports</span>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">
                  <Timer />
                </div>
                <div className="stat-content">
                  <span className="stat-number">{emergencyStats.averageResponseTime}s</span>
                  <span className="stat-label">Avg Response Time</span>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">
                  <CheckCircle />
                </div>
                <div className="stat-content">
                  <span className="stat-number">{emergencyStats.resolvedEmergencies}</span>
                  <span className="stat-label">Resolved Emergencies</span>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">
                  <TrendingUp />
                </div>
                <div className="stat-content">
                  <span className="stat-number">{emergencyStats.activeEmergencies}</span>
                  <span className="stat-label">Active Emergencies</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Content Grid */}
        <div className="main-content-grid">
          {/* Emergency Types */}
          <motion.div 
            className="emergency-types-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="section-header">
              <h2>Emergency Types</h2>
              <span className="section-subtitle">Select the type of emergency</span>
            </div>
            <div className="types-grid">
              {emergencyTypes.map((type) => (
                <motion.div 
                  key={type.id} 
                  className={`type-card ${sosData.type === type.id ? 'selected' : ''}`}
                  onClick={() => setSosData(prev => ({ ...prev, type: type.id }))}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="type-icon">
                    {getEmergencyIcon(type.id)}
                  </div>
                  <span className="type-name">{type.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Recent Emergencies */}
          <motion.div 
            className="recent-emergencies-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="section-header">
              <h2>Recent Emergencies</h2>
              <span className="section-subtitle">Your recent SOS reports</span>
            </div>
            
            {recentEmergencies.length > 0 ? (
              <div className="emergencies-list">
                {recentEmergencies.map((emergency) => (
                  <div key={emergency.id} className="emergency-item">
                    <div className="emergency-icon">
                      {getEmergencyIcon(emergency.type)}
                    </div>
                    <div className="emergency-details">
                      <div className="emergency-header">
                        <span className="emergency-type">{emergency.type}</span>
                        <span 
                          className="severity-badge"
                          style={{ backgroundColor: getSeverityColor(emergency.severity) }}
                        >
                          {emergency.severity}
                        </span>
                      </div>
                      <p className="emergency-description">{emergency.description}</p>
                      <div className="emergency-meta">
                        <span className="emergency-time">
                          {new Date(emergency.timestamp).toLocaleString()}
                        </span>
                        <span className="emergency-status">{emergency.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Report />
                <p>No recent emergencies</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Current SOS Status */}
        {currentSOS && (
          <motion.div 
            className="current-sos-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="sos-card-header">
              <div className="header-left">
                <h3>Active Emergency</h3>
                <span className="sos-time">
                  {new Date(currentSOS.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="header-right">
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getSeverityColor(currentSOS.severity) }}
                >
                  {currentSOS.severity}
                </span>
              </div>
            </div>
            
            <div className="sos-card-content">
              <div className="sos-details">
                <div className="detail-item">
                  <div className="detail-icon">
                    {getEmergencyIcon(currentSOS.type)}
                  </div>
                  <div className="detail-content">
                    <span className="detail-label">Type</span>
                    <span className="detail-value">{currentSOS.type}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="detail-icon">
                    <LocationOn />
                  </div>
                  <div className="detail-content">
                    <span className="detail-label">Location</span>
                    <span className="detail-value">{currentSOS.location?.address || 'Current location'}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="detail-icon">
                    <Description />
                  </div>
                  <div className="detail-content">
                    <span className="detail-label">Description</span>
                    <span className="detail-value">{currentSOS.description}</span>
                  </div>
                </div>
              </div>
              
              <div className="sos-actions">
                <motion.button 
                  className="btn btn-primary"
                  onClick={() => window.open('tel:112')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Phone />
                  Call Emergency Services (112)
                </motion.button>
                <motion.button 
                  className="btn btn-secondary"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Notifications />
                  Update Status
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* SOS Modal */}
        <AnimatePresence>
          {showSOSModal && (
            <motion.div 
              className="sos-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCancelSOS}
            >
              <motion.div 
                className="sos-modal"
                initial={{ opacity: 0, scale: 0.8, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 50 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header">
                  <div className="modal-title">
                    <Report />
                    <h2>Send Emergency SOS</h2>
                  </div>
                  <button 
                    className="modal-close"
                    onClick={handleCancelSOS}
                  >
                    <Close />
                  </button>
                </div>

                <div className="modal-content">
                  {/* Emergency Type */}
                  <div className="form-group">
                    <label className="form-label">Emergency Type</label>
                    <select
                      name="type"
                      value={sosData.type}
                      onChange={handleInputChange}
                      className="form-input"
                    >
                      {emergencyTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.icon} {type.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Severity */}
                  <div className="form-group">
                    <label className="form-label">Severity Level</label>
                    <select
                      name="severity"
                      value={sosData.severity}
                      onChange={handleInputChange}
                      className="form-input"
                    >
                      <option value="low">Low - Minor emergency</option>
                      <option value="medium">Medium - Moderate emergency</option>
                      <option value="high">High - Serious emergency</option>
                      <option value="critical">Critical - Life-threatening</option>
                    </select>
                  </div>

                  {/* Description */}
                  <div className="form-group">
                    <label className="form-label">
                      <Description />
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={sosData.description}
                      onChange={handleInputChange}
                      className="form-input"
                      rows="4"
                      placeholder="Describe the emergency situation..."
                      required
                    />
                  </div>

                  {/* Location */}
                  <div className="form-group">
                    <label className="form-label">
                      <LocationOn />
                      Location
                    </label>
                    <div className="location-display">
                      <input
                        type="text"
                        value={location?.address || 'Getting location...'}
                        className="form-input"
                        readOnly
                      />
                      <motion.button 
                        type="button"
                        className="btn btn-outline"
                        onClick={getCurrentLocation}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <LocationOn />
                        Update
                      </motion.button>
                    </div>
                  </div>

                  {/* Emergency Contacts */}
                  {emergencyContacts.length > 0 && (
                    <div className="form-group">
                      <label className="form-label">
                        <Person />
                        Notify Emergency Contacts
                      </label>
                      <div className="contacts-selection">
                        {emergencyContacts.map((contact) => (
                          <label key={contact.id} className="contact-option">
                            <input
                              type="checkbox"
                              checked={selectedContacts.includes(contact.id)}
                              onChange={() => handleContactToggle(contact.id)}
                            />
                            <div className="contact-info">
                              <span className="contact-name">{contact.name}</span>
                              <span className="contact-phone">{contact.phone}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Media Upload */}
                  <div className="form-group">
                    <label className="form-label">
                      <PhotoCamera />
                      Attach Photos/Videos (Optional)
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleMediaUpload}
                      className="file-input"
                    />
                    
                    {sosData.media.length > 0 && (
                      <div className="media-preview">
                        {sosData.media.map((media) => (
                          <div key={media.id} className="media-item">
                            {media.type === 'image' ? (
                              <img src={media.url} alt="Upload" />
                            ) : (
                              <video src={media.url} controls />
                            )}
                            <button 
                              type="button"
                              className="remove-media"
                              onClick={() => removeMedia(media.id)}
                            >
                              <Close />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="modal-actions">
                  <motion.button 
                    className="btn btn-outline"
                    onClick={handleCancelSOS}
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    className="btn btn-sos"
                    onClick={handleSubmitSOS}
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSubmitting ? (
                      <div className="loading"></div>
                    ) : (
                      <>
                        <Send />
                        Send SOS
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default SOS