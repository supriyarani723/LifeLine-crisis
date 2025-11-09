import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useEmergency } from '../context/EmergencyContext'
import { useUser } from '../context/UserContext'
import { 
  Warning, 
  TrendingUp, 
  AccessTime, 
  CheckCircle, 
  LocationOn,
  Person,
  Phone,
  Email,
  Sms,
  Notifications,
  History,
  Map
} from '@mui/icons-material'
import './EmergencyDashboard.css'

const EmergencyDashboard = () => {
  const { 
    getEmergencyStats, 
    getRecentEmergencies, 
    getNearbyEmergencies,
    emergencyTypes 
  } = useEmergency()
  const { location, getCurrentLocation } = useUser()
  
  const [stats, setStats] = useState({})
  const [recentEmergencies, setRecentEmergencies] = useState([])
  const [nearbyEmergencies, setNearbyEmergencies] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setIsLoading(true)
        
        const [statsData, recentData, nearbyData] = await Promise.all([
          getEmergencyStats(),
          getRecentEmergencies(10),
          getNearbyEmergencies(location, 10)
        ])
        
        setStats(statsData)
        setRecentEmergencies(recentData)
        setNearbyEmergencies(nearbyData)
      } catch (error) {
        console.error('Error loading emergency dashboard:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()
  }, [getEmergencyStats, getRecentEmergencies, getNearbyEmergencies, location])

  const getEmergencyTypeIcon = (type) => {
    const emergencyType = emergencyTypes.find(et => et.id === type)
    return emergencyType ? emergencyType.icon : '🚨'
  }

  const getEmergencyTypeColor = (type) => {
    const emergencyType = emergencyTypes.find(et => et.id === type)
    return emergencyType ? emergencyType.color : '#6B7280'
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low': return 'var(--success-green)'
      case 'medium': return 'var(--warning-orange)'
      case 'high': return 'var(--emergency-red)'
      case 'critical': return '#7C2D12'
      default: return 'var(--gray-500)'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'var(--emergency-red)'
      case 'resolved': return 'var(--success-green)'
      case 'pending': return 'var(--warning-orange)'
      default: return 'var(--gray-500)'
    }
  }

  if (isLoading) {
    return (
      <div className="emergency-dashboard-loading">
        <div className="loading"></div>
      </div>
    )
  }

  return (
    <div className="emergency-dashboard-container">
      <div className="container">
        {/* Header */}
        <motion.div 
          className="dashboard-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Emergency Dashboard</h1>
          <p>Monitor emergency situations and response activities</p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div 
          className="stats-overview"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="stat-card">
            <div className="stat-icon">
              <Warning />
            </div>
            <div className="stat-content">
              <h3>{stats.totalSOS || 0}</h3>
              <p>Total SOS Reports</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <CheckCircle />
            </div>
            <div className="stat-content">
              <h3>{stats.resolvedEmergencies || 0}</h3>
              <p>Resolved Emergencies</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <AccessTime />
            </div>
            <div className="stat-content">
              <h3>{stats.averageResponseTime || 0}m</h3>
              <p>Avg Response Time</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <TrendingUp />
            </div>
            <div className="stat-content">
              <h3>{nearbyEmergencies.length}</h3>
              <p>Active Emergencies</p>
            </div>
          </div>
        </motion.div>

        <div className="dashboard-grid">
          {/* Recent Emergencies */}
          <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="section-header">
              <h2>
                <History />
                Recent Emergencies
              </h2>
            </div>
            
            <div className="emergencies-list">
              {recentEmergencies.length > 0 ? (
                recentEmergencies.map((emergency) => (
                  <div key={emergency.id} className="emergency-item">
                    <div className="emergency-type">
                      <span 
                        className="type-icon"
                        style={{ color: getEmergencyTypeColor(emergency.type) }}
                      >
                        {getEmergencyTypeIcon(emergency.type)}
                      </span>
                      <span className="type-name">{emergency.type}</span>
                    </div>
                    
                    <div className="emergency-details">
                      <p className="emergency-description">{emergency.description}</p>
                      <div className="emergency-meta">
                        <span className="emergency-time">
                          {new Date(emergency.timestamp).toLocaleString()}
                        </span>
                        <span 
                          className="severity-badge"
                          style={{ backgroundColor: getSeverityColor(emergency.severity) }}
                        >
                          {emergency.severity}
                        </span>
                      </div>
                    </div>
                    
                    <div className="emergency-status">
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(emergency.status) }}
                      >
                        {emergency.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Warning />
                  <p>No recent emergencies</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Nearby Emergencies */}
          <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="section-header">
              <h2>
                <Map />
                Nearby Emergencies
              </h2>
              <button 
                className="btn btn-outline btn-sm"
                onClick={getCurrentLocation}
              >
                <LocationOn />
                Update Location
              </button>
            </div>
            
            <div className="emergencies-list">
              {nearbyEmergencies.length > 0 ? (
                nearbyEmergencies.map((emergency) => (
                  <div key={emergency.id} className="emergency-item">
                    <div className="emergency-type">
                      <span 
                        className="type-icon"
                        style={{ color: getEmergencyTypeColor(emergency.type) }}
                      >
                        {getEmergencyTypeIcon(emergency.type)}
                      </span>
                      <span className="type-name">{emergency.type}</span>
                    </div>
                    
                    <div className="emergency-details">
                      <p className="emergency-description">{emergency.description}</p>
                      <div className="emergency-meta">
                        <span className="emergency-distance">{emergency.distance}</span>
                        <span 
                          className="severity-badge"
                          style={{ backgroundColor: getSeverityColor(emergency.severity) }}
                        >
                          {emergency.severity}
                        </span>
                      </div>
                    </div>
                    
                    <div className="emergency-actions">
                      <button className="btn btn-outline btn-sm">
                        <Phone />
                        Call
                      </button>
                      <button className="btn btn-secondary btn-sm">
                        <LocationOn />
                        Navigate
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Map />
                  <p>No nearby emergencies</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Emergency Types Overview */}
          <motion.div 
            className="dashboard-section full-width"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="section-header">
              <h2>
                <Warning />
                Emergency Types
              </h2>
            </div>
            
            <div className="emergency-types-grid">
              {emergencyTypes.map((type) => (
                <div key={type.id} className="emergency-type-card">
                  <div 
                    className="type-icon-large"
                    style={{ backgroundColor: type.color }}
                  >
                    {type.icon}
                  </div>
                  <h4 className="type-name">{type.name}</h4>
                  <p className="type-description">{type.description}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="section-header">
              <h2>Quick Actions</h2>
            </div>
            
            <div className="quick-actions">
              <button className="quick-action-btn">
                <Warning />
                <span>Send SOS</span>
              </button>
              
              <button className="quick-action-btn">
                <Phone />
                <span>Call 911</span>
              </button>
              
              <button className="quick-action-btn">
                <Notifications />
                <span>Send Alert</span>
              </button>
              
              <button className="quick-action-btn">
                <Person />
                <span>Contact Family</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default EmergencyDashboard
