import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { useEmergency } from '../context/EmergencyContext'
import { 
  Warning, 
  LocationOn, 
  People, 
  Article, 
  Cancel,
  Help,
  Security,
  Phone,
  Message
} from '@mui/icons-material'
import './Home.css'

const Home = () => {
  const { user } = useAuth()
  const { 
    location, 
    getCurrentLocation, 
    getNearbyContacts, 
    getDisasterNews, 
    getDisasterCategories,
    safetyStatus 
  } = useUser()
  const { getRecentEmergencies } = useEmergency()
  
  const [nearbyContacts, setNearbyContacts] = useState([])
  const [disasterNews, setDisasterNews] = useState([])
  const [disasterCategories, setDisasterCategories] = useState([])
  const [recentEmergencies, setRecentEmergencies] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showDisasterPreparedness, setShowDisasterPreparedness] = useState(false)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setIsLoading(true)
        
        // Load all dashboard data
        const [contacts, news, categories, emergencies] = await Promise.all([
          Promise.resolve(getNearbyContacts()),
          Promise.resolve(getDisasterNews()),
          Promise.resolve(getDisasterCategories()),
          Promise.resolve(getRecentEmergencies(3))
        ])
        
        setNearbyContacts(contacts)
        setDisasterNews(news)
        setDisasterCategories(categories)
        setRecentEmergencies(emergencies)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()
  }, [getNearbyContacts, getDisasterNews, getDisasterCategories, getRecentEmergencies])


  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'var(--success-green)'
      case 'warning': return 'var(--warning-orange)'
      case 'danger': return 'var(--emergency-red)'
      default: return 'var(--gray-500)'
    }
  }

  if (isLoading) {
    return (
      <div className="home-loading">
        <div className="loading"></div>
      </div>
    )
  }

  return (
    <div className="home-container">
      <div className="container">

        {/* Quick Actions */}
        <motion.div 
          className="quick-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Link to="/sos" className="quick-action sos-action">
            <Warning />
            <span>Emergency SOS</span>
          </Link>
          
          <button 
            className="quick-action location-action"
            onClick={getCurrentLocation}
          >
            <LocationOn />
            <span>Update Location</span>
          </button>
          
          <Link to="/contacts" className="quick-action contacts-action">
            <People />
            <span>Emergency Contacts</span>
          </Link>
          
          <button 
            className="quick-action preparedness-action"
            onClick={() => setShowDisasterPreparedness(!showDisasterPreparedness)}
          >
            <Security />
            <span>Disaster Preparedness</span>
          </button>
        </motion.div>


        {/* Disaster Preparedness Section */}
        {showDisasterPreparedness && (
          <motion.div 
            className="dashboard-section full-width"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="section-header">
              <h2>Disaster Preparedness</h2>
              <button 
                className="btn btn-ghost"
                onClick={() => setShowDisasterPreparedness(false)}
              >
                <Cancel />
                Close
              </button>
            </div>
            
            <div className="preparedness-content">
              <div className="preparedness-grid">
                <div className="preparedness-card">
                  <div className="preparedness-icon">
                    <Security />
                  </div>
                  <h3>Emergency Kit</h3>
                  <p>Essential items for 72-hour survival including water, food, first aid, and communication devices.</p>
                  <ul>
                    <li>3 days of water (1 gallon per person per day)</li>
                    <li>Non-perishable food items</li>
                    <li>First aid kit and medications</li>
                    <li>Flashlight and extra batteries</li>
                    <li>Emergency radio</li>
                  </ul>
                </div>
                
                <div className="preparedness-card">
                  <div className="preparedness-icon">
                    <LocationOn />
                  </div>
                  <h3>Evacuation Plan</h3>
                  <p>Know your evacuation routes and have a family communication plan ready.</p>
                  <ul>
                    <li>Identify multiple evacuation routes</li>
                    <li>Designate meeting points</li>
                    <li>Keep important documents ready</li>
                    <li>Plan for pets and elderly family members</li>
                    <li>Practice evacuation drills</li>
                  </ul>
                </div>
                
                <div className="preparedness-card">
                  <div className="preparedness-icon">
                    <People />
                  </div>
                  <h3>Communication Plan</h3>
                  <p>Stay connected with family and emergency services during disasters.</p>
                  <ul>
                    <li>Designate an out-of-area contact</li>
                    <li>Keep emergency contact numbers handy</li>
                    <li>Use text messages when possible</li>
                    <li>Have backup communication methods</li>
                    <li>Register for emergency alerts</li>
                  </ul>
                </div>
                
                <div className="preparedness-card">
                  <div className="preparedness-icon">
                    <Help />
                  </div>
                  <h3>Stay Informed</h3>
                  <p>Monitor weather conditions and emergency broadcasts regularly.</p>
                  <ul>
                    <li>Install weather alert apps</li>
                    <li>Monitor local news and radio</li>
                    <li>Follow official emergency accounts</li>
                    <li>Understand warning systems</li>
                    <li>Know your community's emergency plans</li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="dashboard-grid">
          {/* Left Column - Contacts & Preparedness */}
          <div className="left-column">
            {/* Nearby Contacts */}
            <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="section-header">
              <h2>Nearby Contacts</h2>
              <Link to="/contacts" className="section-link">View All</Link>
            </div>
            
            <div className="contacts-list">
              {nearbyContacts.slice(0, 4).map((contact) => (
                <div key={contact.id} className="contact-card">
                  {/* Header: Avatar + Name */}
                  <div className="contact-header">
                    <div className="contact-avatar">
                      {contact.avatar}
                    </div>
                    <h4 className="contact-name">{contact.name}</h4>
                  </div>
                  
                  {/* Phone Number Row */}
                  <div className="contact-phone-row">
                    <p className="contact-phone">{contact.phone}</p>
                  </div>
                  
                  {/* Bottom Row: Status + Actions */}
                  <div className="contact-bottom-row">
                    <div className="contact-status">
                      <span className={`status-badge ${contact.status}`}>
                        {contact.status}
                      </span>
                      <span className="contact-distance">{contact.distance}</span>
                    </div>
                    <div className="contact-actions">
                      <a 
                        href={`tel:${contact.phone}`}
                        className="action-btn call"
                        title="Call"
                      >
                        <Phone />
                      </a>
                      <a 
                        href={`sms:${contact.phone}`}
                        className="action-btn sms"
                        title="Message"
                      >
                        <Message />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Disaster Preparedness */}
          <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="section-header">
              <h2>Disaster Preparedness</h2>
              <Link to="/emergency" className="section-link">Learn More</Link>
            </div>
            
            <div className="disaster-categories">
              {disasterCategories.map((category) => (
                <Link 
                  key={category.id} 
                  to={`/disaster/${category.id}`}
                  className="disaster-category"
                >
                  <div 
                    className="disaster-icon"
                    style={{ backgroundColor: category.color }}
                  >
                    {category.icon}
                  </div>
                  <h4 className="disaster-name">{category.name}</h4>
                  <p className="disaster-description">{category.description}</p>
                </Link>
              ))}
            </div>
          </motion.div>
          </div>

          {/* Disaster News */}
          <motion.div 
            className="dashboard-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="section-header">
              <h2>Latest News</h2>
              <Link to="/emergency" className="section-link">View All</Link>
            </div>
            
            <div className="news-list">
              {disasterNews.slice(0, 3).map((article) => (
                <div key={article.id} className="news-card">
                  <img src={article.image} alt={article.title} className="news-image" />
                  <div className="news-content">
                    <h4 className="news-title">{article.title}</h4>
                    <p className="news-excerpt">{article.excerpt}</p>
                    <div className="news-meta">
                      <span className="news-source">{article.source}</span>
                      <span className="news-time">
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>


          {/* Recent Emergencies */}
          {recentEmergencies.length > 0 && (
            <motion.div 
              className="dashboard-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <div className="section-header">
                <h2>Recent Emergencies</h2>
                <Link to="/emergency" className="section-link">View All</Link>
              </div>
              
              <div className="emergencies-list">
                {recentEmergencies.map((emergency) => (
                  <div key={emergency.id} className="emergency-item">
                    <div className="emergency-type">
                      <span className="type-badge">{emergency.type}</span>
                    </div>
                    <div className="emergency-details">
                      <p className="emergency-description">{emergency.description}</p>
                      <span className="emergency-time">
                        {new Date(emergency.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="emergency-status">
                      <span className={`status-badge ${emergency.status}`}>
                        {emergency.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
