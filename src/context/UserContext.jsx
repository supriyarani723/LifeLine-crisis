import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { useAuth } from './AuthContext'

const UserContext = createContext()

const initialState = {
  profile: null,
  emergencyContacts: [],
  location: null,
  preferences: {
    notifications: true,
    locationSharing: true,
    theme: 'light',
    language: 'en',
    emergencyAlerts: true,
    weatherAlerts: true,
    newsAlerts: true,
  },
  safetyStatus: 'unknown', // unknown, safe, warning, danger
  lastLocationUpdate: null,
  isOnline: navigator.onLine,
}

const userReducer = (state, action) => {
  switch (action.type) {
    case 'SET_PROFILE':
      return { ...state, profile: action.payload }
    case 'UPDATE_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.payload } }
    case 'SET_EMERGENCY_CONTACTS':
      return { ...state, emergencyContacts: action.payload }
    case 'ADD_EMERGENCY_CONTACT':
      return { ...state, emergencyContacts: [...state.emergencyContacts, action.payload] }
    case 'UPDATE_EMERGENCY_CONTACT':
      return {
        ...state,
        emergencyContacts: state.emergencyContacts.map(contact =>
          contact.id === action.payload.id ? { ...contact, ...action.payload } : contact
        )
      }
    case 'REMOVE_EMERGENCY_CONTACT':
      return {
        ...state,
        emergencyContacts: state.emergencyContacts.filter(contact => contact.id !== action.payload)
      }
    case 'SET_LOCATION':
      return { ...state, location: action.payload, lastLocationUpdate: new Date().toISOString() }
    case 'UPDATE_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.payload } }
    case 'SET_SAFETY_STATUS':
      return { ...state, safetyStatus: action.payload }
    case 'SET_ONLINE_STATUS':
      return { ...state, isOnline: action.payload }
    case 'RESET_USER':
      return initialState
    default:
      return state
  }
}

export const UserProvider = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, initialState)
  const { user, isAuthenticated } = useAuth()

  // Initialize user data when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch({ type: 'SET_PROFILE', payload: user })
      dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: user.emergencyContacts || [] })
      dispatch({ type: 'SET_LOCATION', payload: user.location })
      dispatch({ type: 'UPDATE_PREFERENCES', payload: user.preferences || {} })
    } else {
      dispatch({ type: 'RESET_USER' })
    }
  }, [isAuthenticated, user])

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_ONLINE_STATUS', payload: true })
    const handleOffline = () => dispatch({ type: 'SET_ONLINE_STATUS', payload: false })

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Get current location
  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString(),
          }
          
          dispatch({ type: 'SET_LOCATION', payload: location })
          resolve(location)
        },
        (error) => {
          reject(error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        }
      )
    })
  }

  // Update profile
  const updateProfile = (updates) => {
    dispatch({ type: 'UPDATE_PROFILE', payload: updates })
  }

  // Emergency contacts management
  const addEmergencyContact = (contact) => {
    const newContact = {
      id: Date.now().toString(),
      ...contact,
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_EMERGENCY_CONTACT', payload: newContact })
    return newContact
  }

  const updateEmergencyContact = (id, updates) => {
    dispatch({ type: 'UPDATE_EMERGENCY_CONTACT', payload: { id, ...updates } })
  }

  const removeEmergencyContact = (id) => {
    dispatch({ type: 'REMOVE_EMERGENCY_CONTACT', payload: id })
  }

  // Preferences management
  const updatePreferences = (preferences) => {
    dispatch({ type: 'UPDATE_PREFERENCES', payload: preferences })
  }

  // Safety status management
  const updateSafetyStatus = (status) => {
    dispatch({ type: 'SET_SAFETY_STATUS', payload: status })
  }

  // Get nearby contacts (mock data for demo)
  const getNearbyContacts = () => {
    const mockContacts = [
      {
        id: '1',
        name: 'Sameer Singh Sisodia',
        phone: '+91-7489447309',
        distance: '2.1 km',
        status: 'safe',
        lastSeen: '5 minutes ago',
        avatar: 'SS',
      },
      {
        id: '2',
        name: 'Jasleen Kaur',
        phone: '+91-9025820188',
        distance: '3.7 km',
        status: 'safe',
        lastSeen: '12 minutes ago',
        avatar: 'JK',
      },
      {
        id: '3',
        name: 'Sahil Singh',
        phone: '+91-7061517370',
        distance: '5.2 km',
        status: 'safe',
        lastSeen: '8 minutes ago',
        avatar: 'SS',
      },
      {
        id: '4',
        name: 'Supriya Rani',
        phone: '+91-7488423641',
        distance: '7.8 km',
        status: 'safe',
        lastSeen: '15 minutes ago',
        avatar: 'SR',
      },
    ]
    
    return mockContacts
  }

  // Get disaster news (mock data for demo)
  const getDisasterNews = () => {
    const mockNews = [
      {
        id: '1',
        title: 'Severe Weather Alert: Flash Flood Warning',
        excerpt: 'The National Weather Service has issued a flash flood warning for the Greater Noida area until 6 PM today.',
        image: '/images/disasters/flood.jpg',
        content: 'Heavy rainfall has caused significant flooding in Greater Noida, with water levels rising rapidly in low-lying areas. Emergency services are on high alert and residents are advised to avoid unnecessary travel. Several roads have been closed due to waterlogging, and motorists are experiencing difficulties navigating through flooded streets. The local administration has set up emergency shelters for affected residents. Stay tuned for updates and follow official guidelines for safety.',
        source: 'National Weather Service',
        publishedAt: '2024-01-15T10:30:00Z',
        category: 'weather',
        severity: 'warning',
      },
      {
        id: '2',
        title: 'Earthquake Preparedness Tips',
        excerpt: 'Learn essential steps to prepare for earthquakes and keep your family safe during seismic events.',
        image: '/images/disasters/earthquake.jpg',
        content: 'Earthquakes can strike without warning, making preparedness crucial for your safety. Create an emergency kit with water, food, first aid supplies, and important documents. Identify safe spots in your home away from windows and heavy furniture. Practice the "Drop, Cover, and Hold On" technique regularly with your family. Secure heavy items and furniture to prevent injuries. Know your evacuation routes and establish a family communication plan. Keep emergency contact numbers handy and stay informed about local emergency procedures.',
        source: 'Emergency Management',
        publishedAt: '2024-01-15T09:15:00Z',
        category: 'education',
        severity: 'info',
      },
      {
        id: '3',
        title: 'Wildfire Evacuation Routes Updated',
        excerpt: 'New evacuation routes have been established for the Northern California region. Review your local routes.',
        image: '/images/disasters/fire.jpg',
        content: 'Due to recent fire incidents and changing weather patterns, emergency management officials have updated evacuation routes for the Greater Noida region. The new routes provide safer and more efficient paths to emergency shelters. Residents are strongly advised to familiarize themselves with these updated routes and have multiple evacuation options planned. Keep your vehicle fueled and ready, and maintain a "go bag" with essential items. Sign up for emergency alerts and stay informed about current fire conditions. Remember, early evacuation is always safer than waiting until the last moment.',
        source: 'Cal Fire',
        publishedAt: '2024-01-15T08:45:00Z',
        category: 'evacuation',
        severity: 'info',
      },
    ]
    
    return mockNews
  }

  // Get disaster categories
  const getDisasterCategories = () => {
    return [
      {
        id: 'earthquake',
        name: 'Earthquake',
        description: 'Seismic activity and earthquake preparedness',
        icon: '🌍',
        color: '#8B5CF6',
      },
      {
        id: 'flood',
        name: 'Flood',
        description: 'Flooding and water-related emergencies',
        icon: '🌊',
        color: '#3B82F6',
      },
      {
        id: 'fire',
        name: 'Wildfire',
        description: 'Wildfire and fire-related emergencies',
        icon: '🔥',
        color: '#EF4444',
      },
      {
        id: 'storm',
        name: 'Severe Weather',
        description: 'Hurricanes, tornadoes, and severe storms',
        icon: '⛈️',
        color: '#F59E0B',
      },
      {
        id: 'cyber',
        name: 'Cyber Attack',
        description: 'Cybersecurity threats and data breaches',
        icon: '💻',
        color: '#10B981',
      },
      {
        id: 'medical',
        name: 'Medical Emergency',
        description: 'Health emergencies and medical assistance',
        icon: '🏥',
        color: '#EC4899',
      },
    ]
  }

  const value = {
    ...state,
    getCurrentLocation,
    updateProfile,
    addEmergencyContact,
    updateEmergencyContact,
    removeEmergencyContact,
    updatePreferences,
    updateSafetyStatus,
    getNearbyContacts,
    getDisasterNews,
    getDisasterCategories,
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}
