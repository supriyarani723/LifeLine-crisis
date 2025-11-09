import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEmergency } from '../context/EmergencyContext'
import { useUser } from '../context/UserContext'
import { 
  ArrowBack,
  Warning,
  CheckCircle,
  Info,
  Phone,
  LocationOn,
  Timer,
  People,
  Home,
  DirectionsCar,
  LocalHospital,
  Security,
  Wifi,
  Battery6Bar,
  Restaurant,
  WaterDrop
} from '@mui/icons-material'
import './DisasterInfo.css'

const DisasterInfo = () => {
  const { type } = useParams()
  const { getPreparednessTips, emergencyTypes } = useEmergency()
  const { getCurrentLocation } = useUser()
  
  const [tips, setTips] = useState([])
  const [disasterType, setDisasterType] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadDisasterInfo = async () => {
      try {
        setIsLoading(true)
        
        // Find disaster type info
        const typeInfo = emergencyTypes.find(et => et.id === type)
        setDisasterType(typeInfo)
        
        // Get preparedness tips
        const preparednessTips = getPreparednessTips(type)
        setTips(preparednessTips)
      } catch (error) {
        console.error('Error loading disaster info:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDisasterInfo()
  }, [type, getPreparednessTips, emergencyTypes])

  const getDisasterIcon = (disasterType) => {
    const icons = {
      earthquake: '🌍',
      flood: '🌊',
      fire: '🔥',
      storm: '⛈️',
      cyber: '💻',
      medical: '🏥',
      other: '🚨'
    }
    return icons[disasterType] || '🚨'
  }

  const getDisasterColor = (disasterType) => {
    const colors = {
      earthquake: '#8B5CF6',
      flood: '#3B82F6',
      fire: '#EF4444',
      storm: '#F59E0B',
      cyber: '#10B981',
      medical: '#EC4899',
      other: '#6B7280'
    }
    return colors[disasterType] || '#6B7280'
  }

  const getEmergencyKitItems = () => {
    return [
      { icon: <LocalHospital />, name: 'First Aid Kit', essential: true },
      { icon: <WaterDrop />, name: 'Water (1 gallon per person per day)', essential: true },
      { icon: <Restaurant />, name: 'Non-perishable Food (3-day supply)', essential: true },
      { icon: <Battery6Bar />, name: 'Flashlight & Extra Batteries', essential: true },
      { icon: <Wifi />, name: 'Battery-powered Radio', essential: true },
      { icon: <Phone />, name: 'Cell Phone & Charger', essential: true },
      { icon: <Security />, name: 'Whistle', essential: true },
      { icon: <Home />, name: 'Blankets', essential: false },
      { icon: <DirectionsCar />, name: 'Cash & Important Documents', essential: false },
      { icon: <People />, name: 'Emergency Contact List', essential: false },
    ]
  }

  const getEmergencyNumbers = () => {
    return [
      { name: 'Emergency Services', number: '112', description: 'Police, Fire, Medical (Pan-India)' },
      { name: 'Poison Control (AIIMS)', number: '011-26593677', description: '24/7 Poison Help' },
      { name: 'NDMA Disaster Helpline', number: '1078', description: 'Disaster Management' },
      { name: 'Indian Red Cross', number: '011-23716421', description: 'Emergency Shelter & Relief' },
      { name: 'Women\'s Helpline', number: '1091', description: 'Women Safety & Support' },
    ]
  }

  if (isLoading) {
    return (
      <div className="disaster-info-loading">
        <div className="loading"></div>
      </div>
    )
  }

  if (!disasterType) {
    return (
      <div className="disaster-info-container">
        <div className="container">
          <div className="error-state">
            <h1>Disaster Type Not Found</h1>
            <p>The requested disaster type could not be found.</p>
            <Link to="/" className="btn btn-primary">
              <ArrowBack />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="disaster-info-container">
      <div className="container">
        {/* Header */}
        <motion.div 
          className="disaster-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
            <Link to="/" className="back-button">
              <ArrowBack />
              Back to Home
            </Link>
            
            <div className="disaster-title">
              <div 
                className="disaster-icon"
                style={{ backgroundColor: getDisasterColor(type) }}
              >
                {getDisasterIcon(type)}
              </div>
              <div className="title-text">
                <h1>{disasterType.name}</h1>
                <p>{disasterType.description}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="disaster-content">
          {/* Preparedness Tips */}
          <motion.div 
            className="preparedness-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h2>
              <CheckCircle />
              Preparedness Tips
            </h2>
            
            <div className="tips-grid">
              {tips.map((tip, index) => (
                <div key={index} className="tip-card">
                  <div className="tip-number">{index + 1}</div>
                  <p className="tip-text">{tip}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Emergency Kit */}
          <motion.div 
            className="emergency-kit-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2>
              <Home />
              Emergency Kit Checklist
            </h2>
            
            <div className="kit-grid">
              {getEmergencyKitItems().map((item, index) => (
                <div key={index} className={`kit-item ${item.essential ? 'essential' : ''}`}>
                  <div className="item-icon">
                    {item.icon}
                  </div>
                  <span className="item-name">{item.name}</span>
                  {item.essential && (
                    <CheckCircle className="essential-badge" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Emergency Contacts */}
          <motion.div 
            className="emergency-contacts-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2>
              <Phone />
              Emergency Contacts
            </h2>
            
            <div className="contacts-grid">
              {getEmergencyNumbers().map((contact, index) => (
                <div key={index} className="contact-card">
                  <div className="contact-info">
                    <h4 className="contact-name">{contact.name}</h4>
                    <p className="contact-description">{contact.description}</p>
                  </div>
                  <div className="contact-number">
                    <a href={`tel:${contact.number}`} className="phone-link">
                      <Phone />
                      {contact.number}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div 
            className="quick-actions-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h2>
              <Warning />
              Quick Actions
            </h2>
            
            <div className="actions-grid">
              <Link to="/sos" className="action-card emergency">
                <Warning />
                <span>Send SOS</span>
              </Link>
              
              <button className="action-card location" onClick={getCurrentLocation}>
                <LocationOn />
                <span>Update Location</span>
              </button>
              
              <Link to="/contacts" className="action-card contacts">
                <People />
                <span>Emergency Contacts</span>
              </Link>
              
              <a href="tel:911" className="action-card call">
                <Phone />
                <span>Call 911</span>
              </a>
            </div>
          </motion.div>

          {/* Additional Resources */}
          <motion.div 
            className="resources-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <h2>
              <Info />
              Additional Resources
            </h2>
            
            <div className="resources-list">
              <div className="resource-item">
                <h4>NDMA Disaster Preparedness</h4>
                <p>Comprehensive disaster preparedness information and resources for India.</p>
                <a href="https://ndma.gov.in" target="_blank" rel="noopener noreferrer" className="resource-link">
                  Visit NDMA.gov.in
                </a>
              </div>
              
              <div className="resource-item">
                <h4>India Meteorological Department</h4>
                <p>Real-time weather alerts and forecasts for your area.</p>
                <a href="https://mausam.imd.gov.in" target="_blank" rel="noopener noreferrer" className="resource-link">
                  Visit IMD.gov.in
                </a>
              </div>
              
              <div className="resource-item">
                <h4>Indian Red Cross Society</h4>
                <p>Emergency services, shelter information, and disaster relief in India.</p>
                <a href="https://indianredcross.org" target="_blank" rel="noopener noreferrer" className="resource-link">
                  Visit IndianRedCross.org
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default DisasterInfo
