import React, { createContext, useContext, useReducer, useEffect } from 'react'
import toast from 'react-hot-toast'

const EmergencyContext = createContext()

const initialState = {
  activeEmergencies: [],
  sosHistory: [],
  emergencyTypes: [
    { id: 'medical', name: 'Medical Emergency', icon: '🏥', color: '#EC4899' },
    { id: 'fire', name: 'Fire Emergency', icon: '🔥', color: '#EF4444' },
    { id: 'flood', name: 'Flood Emergency', icon: '🌊', color: '#3B82F6' },
    { id: 'earthquake', name: 'Earthquake', icon: '🌍', color: '#8B5CF6' },
    { id: 'storm', name: 'Severe Weather', icon: '⛈️', color: '#F59E0B' },
    { id: 'cyber', name: 'Cyber Attack', icon: '💻', color: '#10B981' },
    { id: 'other', name: 'Other Emergency', icon: '🚨', color: '#6B7280' },
  ],
  isSOSActive: false,
  currentSOS: null,
  emergencyContacts: [],
  responseStatus: 'idle', // idle, sending, sent, failed
}

const emergencyReducer = (state, action) => {
  switch (action.type) {
    case 'SET_ACTIVE_EMERGENCIES':
      return { ...state, activeEmergencies: action.payload }
    case 'ADD_EMERGENCY':
      return { ...state, activeEmergencies: [...state.activeEmergencies, action.payload] }
    case 'UPDATE_EMERGENCY':
      return {
        ...state,
        activeEmergencies: state.activeEmergencies.map(emergency =>
          emergency.id === action.payload.id ? { ...emergency, ...action.payload } : emergency
        )
      }
    case 'REMOVE_EMERGENCY':
      return {
        ...state,
        activeEmergencies: state.activeEmergencies.filter(emergency => emergency.id !== action.payload)
      }
    case 'SET_SOS_HISTORY':
      return { ...state, sosHistory: action.payload }
    case 'ADD_SOS_REPORT':
      return { ...state, sosHistory: [action.payload, ...state.sosHistory] }
    case 'SET_SOS_ACTIVE':
      return { ...state, isSOSActive: action.payload }
    case 'SET_CURRENT_SOS':
      return { ...state, currentSOS: action.payload }
    case 'SET_RESPONSE_STATUS':
      return { ...state, responseStatus: action.payload }
    case 'SET_EMERGENCY_CONTACTS':
      return { ...state, emergencyContacts: action.payload }
    case 'RESET_EMERGENCY':
      return initialState
    default:
      return state
  }
}

export const EmergencyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(emergencyReducer, initialState)

  // Load emergency data from localStorage on mount
  useEffect(() => {
    const savedSOSHistory = localStorage.getItem('disaster_sos_history')
    const savedEmergencyContacts = localStorage.getItem('disaster_emergency_contacts')
    
    if (savedSOSHistory) {
      try {
        dispatch({ type: 'SET_SOS_HISTORY', payload: JSON.parse(savedSOSHistory) })
      } catch (error) {
        console.error('Error loading SOS history:', error)
      }
    }
    
    if (savedEmergencyContacts) {
      try {
        dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: JSON.parse(savedEmergencyContacts) })
      } catch (error) {
        console.error('Error loading emergency contacts:', error)
      }
    }
  }, [])

  // Save SOS history to localStorage whenever it changes
  useEffect(() => {
    if (state.sosHistory.length > 0) {
      localStorage.setItem('disaster_sos_history', JSON.stringify(state.sosHistory))
    }
  }, [state.sosHistory])

  // Send SOS report
  const sendSOS = async (sosData) => {
    try {
      dispatch({ type: 'SET_RESPONSE_STATUS', payload: 'sending' })
      dispatch({ type: 'SET_SOS_ACTIVE', payload: true })
      
      // Create SOS report
      const sosReport = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        type: sosData.type || 'other',
        severity: sosData.severity || 'high',
        location: sosData.location,
        description: sosData.description || '',
        media: sosData.media || [],
        status: 'sent',
        responseTime: null,
        responders: [],
        ...sosData,
      }
      
      // Send to nearby contacts
      await sendSOSToNearbyContacts(sosReport)
      
      // Simulate API call to emergency services
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Add to history
      dispatch({ type: 'ADD_SOS_REPORT', payload: sosReport })
      dispatch({ type: 'SET_CURRENT_SOS', payload: sosReport })
      dispatch({ type: 'SET_RESPONSE_STATUS', payload: 'sent' })
      
      // Simulate response
      setTimeout(() => {
        dispatch({ type: 'SET_RESPONSE_STATUS', payload: 'idle' })
        dispatch({ type: 'SET_SOS_ACTIVE', payload: false })
        toast.success('Emergency SOS sent to nearby contacts and emergency services')
      }, 5000)
      
      return { success: true, report: sosReport }
    } catch (error) {
      dispatch({ type: 'SET_RESPONSE_STATUS', payload: 'failed' })
      dispatch({ type: 'SET_SOS_ACTIVE', payload: false })
      toast.error('Failed to send SOS. Please try again.')
      return { success: false, error: error.message }
    }
  }

  // Send SOS to nearby contacts
  const sendSOSToNearbyContacts = async (sosReport) => {
    try {
      // Get nearby contacts (mock data for now)
      const nearbyContacts = [
        { id: '1', name: 'Sameer Singh Sisodia', phone: '+91-7489447309', distance: '0.5 km' },
        { id: '2', name: 'Jasleen Kaur', phone: '+91-9025820188', distance: '1.2 km' },
        { id: '3', name: 'Rajesh Kumar', phone: '+91-9123456789', distance: '2.1 km' },
        { id: '4', name: 'Priya Sharma', phone: '+91-9988776655', distance: '3.5 km' }
      ]

      // Simulate sending SMS/calls to nearby contacts
      for (const contact of nearbyContacts) {
        // In a real app, this would send actual SMS or make calls
        console.log(`Sending SOS alert to ${contact.name} (${contact.phone}) at ${contact.distance}`)
        
        // Simulate sending delay
        await new Promise(resolve => setTimeout(resolve, 500))
      }

      toast.success(`SOS alert sent to ${nearbyContacts.length} nearby contacts`)
      
    } catch (error) {
      console.error('Error sending SOS to nearby contacts:', error)
      toast.error('Failed to notify nearby contacts')
    }
  }

  // Update SOS status
  const updateSOSStatus = (sosId, status) => {
    dispatch({
      type: 'UPDATE_EMERGENCY',
      payload: { id: sosId, status }
    })
  }

  // Cancel SOS
  const cancelSOS = (sosId) => {
    dispatch({ type: 'REMOVE_EMERGENCY', payload: sosId })
    if (state.currentSOS?.id === sosId) {
      dispatch({ type: 'SET_CURRENT_SOS', payload: null })
      dispatch({ type: 'SET_SOS_ACTIVE', payload: false })
    }
    toast.success('Emergency alert cancelled')
  }

  // Add emergency contact
  const addEmergencyContact = (contact) => {
    const newContact = {
      id: Date.now().toString(),
      ...contact,
      createdAt: new Date().toISOString(),
    }
    
    const updatedContacts = [...state.emergencyContacts, newContact]
    dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: updatedContacts })
    localStorage.setItem('disaster_emergency_contacts', JSON.stringify(updatedContacts))
    
    return newContact
  }

  // Remove emergency contact
  const removeEmergencyContact = (contactId) => {
    const updatedContacts = state.emergencyContacts.filter(contact => contact.id !== contactId)
    dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: updatedContacts })
    localStorage.setItem('disaster_emergency_contacts', JSON.stringify(updatedContacts))
  }

  // Get emergency statistics
  const getEmergencyStats = () => {
    const totalSOS = state.sosHistory.length
    const activeEmergencies = state.activeEmergencies.length
    const resolvedEmergencies = state.sosHistory.filter(sos => sos.status === 'resolved').length
    const averageResponseTime = state.sosHistory
      .filter(sos => sos.responseTime)
      .reduce((acc, sos) => acc + sos.responseTime, 0) / state.sosHistory.length || 0

    return {
      totalSOS,
      activeEmergencies,
      resolvedEmergencies,
      averageResponseTime: Math.round(averageResponseTime),
    }
  }

  // Get recent emergencies
  const getRecentEmergencies = (limit = 5) => {
    return state.sosHistory
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit)
  }

  // Check for nearby emergencies (mock data)
  const getNearbyEmergencies = (location, radius = 10) => {
    const mockEmergencies = [
      {
        id: '1',
        type: 'fire',
        severity: 'high',
        location: {
          latitude: 28.4744,
          longitude: 77.5040,
          address: 'Greater Noida'
        },
        description: 'Building fire reported',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
        status: 'active',
        distance: '0.8 km',
      },
      {
        id: '2',
        type: 'flood',
        severity: 'medium',
        location: {
          latitude: 28.4744,
          longitude: 77.5040,
          address: 'Greater Noida'
        },
        description: 'Flash flood warning',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        status: 'active',
        distance: '2.1 km',
      },
    ]
    
    return mockEmergencies
  }

  // Clear all emergency data (called on logout)
  const clearAllEmergencies = () => {
    dispatch({ type: 'RESET_EMERGENCY' })
    localStorage.removeItem('disaster_sos_history')
    localStorage.removeItem('disaster_emergency_contacts')
  }

  // Get emergency preparedness tips
  const getPreparednessTips = (disasterType) => {
    const tips = {
      earthquake: [
        'Drop, cover, and hold on during shaking',
        'Stay indoors until shaking stops',
        'Check for gas leaks and turn off if necessary',
        'Have an emergency kit ready',
        'Identify safe spots in each room',
      ],
      flood: [
        'Move to higher ground immediately',
        'Do not walk through moving water',
        'Turn off electricity at the main breaker',
        'Avoid driving through flooded areas',
        'Keep emergency supplies on upper floors',
      ],
      fire: [
        'Get low and crawl to safety',
        'Feel doors before opening them',
        'Use stairs, not elevators',
        'Stop, drop, and roll if clothes catch fire',
        'Have a family evacuation plan',
      ],
      storm: [
        'Stay indoors and away from windows',
        'Avoid using electrical appliances',
        'Have a battery-powered radio ready',
        'Secure outdoor objects',
        'Know your evacuation route',
      ],
      cyber: [
        'Disconnect from the internet immediately',
        'Change all passwords',
        'Contact your bank if financial data is compromised',
        'Report the incident to authorities',
        'Backup important data regularly',
      ],
      medical: [
        'Call emergency services immediately',
        'Stay with the person until help arrives',
        'Do not move someone with potential spinal injury',
        'Apply pressure to stop bleeding',
        'Know basic first aid procedures',
      ],
    }
    
    return tips[disasterType] || tips.other || [
      'Stay calm and assess the situation',
      'Call emergency services if needed',
      'Follow official instructions',
      'Help others if it\'s safe to do so',
      'Stay informed through official channels',
    ]
  }

  const value = {
    ...state,
    sendSOS,
    sendSOSToNearbyContacts,
    updateSOSStatus,
    cancelSOS,
    addEmergencyContact,
    removeEmergencyContact,
    getEmergencyStats,
    getRecentEmergencies,
    getNearbyEmergencies,
    getPreparednessTips,
    clearAllEmergencies,
  }

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  )
}

export const useEmergency = () => {
  const context = useContext(EmergencyContext)
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider')
  }
  return context
}
