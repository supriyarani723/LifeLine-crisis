import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { useTheme } from '../context/ThemeContext'
import { useEmergency } from '../context/EmergencyContext'
import { 
  Person, 
  Email, 
  Phone, 
  LocationOn, 
  Notifications, 
  Security, 
  Palette,
  Save,
  Edit,
  Check,
  Close,
  Logout
} from '@mui/icons-material'
import toast from 'react-hot-toast'
import './Profile.css'

const Profile = () => {
  const { user, updateUser, logout } = useAuth()
  const { updateProfile, updatePreferences, preferences } = useUser()
  const { theme, toggleTheme } = useTheme()
  const { clearAllEmergencies } = useEmergency()
  const navigate = useNavigate()
  
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  })
  const [preferencesData, setPreferencesData] = useState({
    notifications: true,
    locationSharing: true,
    emergencyAlerts: true,
    weatherAlerts: true,
    newsAlerts: true,
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.location?.address || '',
      })
    }
  }, [user])

  useEffect(() => {
    setPreferencesData(preferences)
  }, [preferences])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handlePreferenceChange = (e) => {
    const { name, checked } = e.target
    setPreferencesData(prev => ({ ...prev, [name]: checked }))
  }

  const handleSave = async () => {
    try {
      await updateUser(formData)
      await updatePreferences(preferencesData)
      setIsEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error('Failed to update profile')
    }
  }

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.location?.address || '',
    })
    setPreferencesData(preferences)
    setIsEditing(false)
  }

  const handleLogout = () => {
    clearAllEmergencies()
    logout()
    navigate('/auth')
    toast.success('Logged out successfully!')
  }

  return (
    <div className="profile-container">
      <div className="container">
        {/* Header */}
        <motion.div 
          className="profile-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
            <div className="profile-avatar">
              <Person />
            </div>
            <div className="profile-info">
              <h1>{user?.name || 'User'}</h1>
              <p>{user?.email || 'user@example.com'}</p>
            </div>
          </div>
          
          <div className="header-actions">
            {isEditing ? (
              <div className="edit-actions">
                <button 
                  className="btn btn-outline"
                  onClick={handleCancel}
                >
                  <Close />
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleSave}
                >
                  <Save />
                  Save
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-primary"
                onClick={() => setIsEditing(true)}
              >
                <Edit />
                Edit Profile
              </button>
            )}
          </div>
        </motion.div>

        <div className="profile-content">
          {/* Personal Information */}
          <motion.div 
            className="profile-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h2>Personal Information</h2>
            
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  <Person />
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <Email />
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <Phone />
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <LocationOn />
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Greater Noida"
                  disabled={!isEditing}
                />
              </div>
            </div>
          </motion.div>

          {/* Preferences */}
          <motion.div 
            className="profile-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2>Preferences</h2>
            
            <div className="preferences-grid">
              <div className="preference-item">
                <div className="preference-info">
                  <div className="preference-icon">
                    <Notifications />
                  </div>
                  <div className="preference-content">
                    <h4>Push Notifications</h4>
                    <p>Receive notifications for important updates</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    name="notifications"
                    checked={preferencesData.notifications}
                    onChange={handlePreferenceChange}
                    disabled={!isEditing}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              
              <div className="preference-item">
                <div className="preference-info">
                  <div className="preference-icon">
                    <LocationOn />
                  </div>
                  <div className="preference-content">
                    <h4>Location Sharing</h4>
                    <p>Allow location sharing for emergency services</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    name="locationSharing"
                    checked={preferencesData.locationSharing}
                    onChange={handlePreferenceChange}
                    disabled={!isEditing}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              
              <div className="preference-item">
                <div className="preference-info">
                  <div className="preference-icon">
                    <Security />
                  </div>
                  <div className="preference-content">
                    <h4>Emergency Alerts</h4>
                    <p>Receive emergency alerts and warnings</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    name="emergencyAlerts"
                    checked={preferencesData.emergencyAlerts}
                    onChange={handlePreferenceChange}
                    disabled={!isEditing}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              
              <div className="preference-item">
                <div className="preference-info">
                  <div className="preference-icon">
                    <Palette />
                  </div>
                  <div className="preference-content">
                    <h4>Weather Alerts</h4>
                    <p>Get notified about severe weather conditions</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    name="weatherAlerts"
                    checked={preferencesData.weatherAlerts}
                    onChange={handlePreferenceChange}
                    disabled={!isEditing}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              
              <div className="preference-item">
                <div className="preference-info">
                  <div className="preference-icon">
                    <Notifications />
                  </div>
                  <div className="preference-content">
                    <h4>News Alerts</h4>
                    <p>Stay updated with disaster-related news</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    name="newsAlerts"
                    checked={preferencesData.newsAlerts}
                    onChange={handlePreferenceChange}
                    disabled={!isEditing}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          </motion.div>

          {/* Theme Settings */}
          <motion.div 
            className="profile-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2>Appearance</h2>
            
            <div className="theme-settings">
              <div className="theme-option">
                <div className="theme-info">
                  <h4>Theme</h4>
                  <p>Choose your preferred color scheme</p>
                </div>
                <button 
                  className="btn btn-outline"
                  onClick={toggleTheme}
                >
                  <Palette />
                  Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
                </button>
              </div>
            </div>
          </motion.div>

          {/* Account Actions */}
          <motion.div 
            className="profile-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h2>Account Actions</h2>
            
            <div className="account-actions">
              <button className="btn btn-outline">
                <Security />
                Change Password
              </button>
              
              <button className="btn btn-outline">
                <Person />
                Export Data
              </button>
              
              <button className="btn btn-outline" onClick={handleLogout}>
                <Logout />
                Logout
              </button>
              
              <button className="btn btn-outline text-red">
                <Close />
                Delete Account
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Profile
