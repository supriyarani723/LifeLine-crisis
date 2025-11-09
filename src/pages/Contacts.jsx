import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUser } from '../context/UserContext'
import { useEmergency } from '../context/EmergencyContext'
import { 
  Person, 
  Phone, 
  Email, 
  LocationOn, 
  Add, 
  Edit, 
  Delete, 
  Close,
  Save,
  Cancel,
  Search,
  FilterList,
  Warning,
  Sms,
  Call
} from '@mui/icons-material'
import toast from 'react-hot-toast'
import './Contacts.css'

const Contacts = () => {
  const { 
    emergencyContacts, 
    addEmergencyContact, 
    updateEmergencyContact, 
    removeEmergencyContact 
  } = useEmergency()
  const { getNearbyContacts } = useUser()
  
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingContact, setEditingContact] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [nearbyContacts, setNearbyContacts] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: '',
    address: '',
    notes: '',
  })

  useEffect(() => {
    const loadNearbyContacts = async () => {
      try {
        const contacts = getNearbyContacts()
        setNearbyContacts(contacts)
      } catch (error) {
        console.error('Error loading nearby contacts:', error)
      }
    }

    loadNearbyContacts()
  }, [getNearbyContacts])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddContact = async () => {
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error('Name and phone number are required')
      return
    }

    try {
      await addEmergencyContact(formData)
      setShowAddModal(false)
      setFormData({
        name: '',
        phone: '',
        email: '',
        relationship: '',
        address: '',
        notes: '',
      })
      toast.success('Emergency contact added successfully!')
    } catch (error) {
      toast.error('Failed to add contact')
    }
  }

  const handleEditContact = (contact) => {
    setEditingContact(contact)
    setFormData({
      name: contact.name,
      phone: contact.phone,
      email: contact.email || '',
      relationship: contact.relationship || '',
      address: contact.address || '',
      notes: contact.notes || '',
    })
  }

  const handleUpdateContact = async () => {
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error('Name and phone number are required')
      return
    }

    try {
      await updateEmergencyContact(editingContact.id, formData)
      setEditingContact(null)
      setFormData({
        name: '',
        phone: '',
        email: '',
        relationship: '',
        address: '',
        notes: '',
      })
      toast.success('Contact updated successfully!')
    } catch (error) {
      toast.error('Failed to update contact')
    }
  }

  const handleDeleteContact = async (contactId) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await removeEmergencyContact(contactId)
        toast.success('Contact deleted successfully!')
      } catch (error) {
        toast.error('Failed to delete contact')
      }
    }
  }

  const handleCancel = () => {
    setShowAddModal(false)
    setEditingContact(null)
    setFormData({
      name: '',
      phone: '',
      email: '',
      relationship: '',
      address: '',
      notes: '',
    })
  }

  const filteredContacts = emergencyContacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.phone.includes(searchTerm) ||
                         (contact.email && contact.email.toLowerCase().includes(searchTerm.toLowerCase()))
    
    if (filterType === 'all') return matchesSearch
    if (filterType === 'family') return matchesSearch && contact.relationship?.toLowerCase().includes('family')
    if (filterType === 'medical') return matchesSearch && contact.relationship?.toLowerCase().includes('medical')
    if (filterType === 'emergency') return matchesSearch && contact.relationship?.toLowerCase().includes('emergency')
    
    return matchesSearch
  })

  const getContactAvatar = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getRelationshipColor = (relationship) => {
    const rel = relationship?.toLowerCase() || ''
    if (rel.includes('family')) return 'var(--success-green)'
    if (rel.includes('medical')) return 'var(--emergency-red)'
    if (rel.includes('emergency')) return 'var(--warning-orange)'
    return 'var(--safety-blue)'
  }

  return (
    <div className="contacts-container">
      <div className="container">
        {/* Header */}
        <motion.div 
          className="contacts-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
            <h1>Emergency Contacts</h1>
            <p>Manage your emergency contacts and nearby people</p>
          </div>
          
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Add />
            Add Contact
          </button>
        </motion.div>

        {/* Search and Filter */}
        <motion.div 
          className="search-filter-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="search-bar">
            <Search />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-dropdown">
            <FilterList />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Contacts</option>
              <option value="family">Family</option>
              <option value="medical">Medical</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
        </motion.div>

        <div className="contacts-content">
          {/* Emergency Contacts */}
          <motion.div 
            className="contacts-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="section-header">
              <h2>
                <Warning />
                My Emergency Contacts ({filteredContacts.length})
              </h2>
            </div>
            
            <div className="contacts-grid">
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <div key={contact.id} className="contact-card">
                    <div className="contact-avatar">
                      {getContactAvatar(contact.name)}
                    </div>
                    
                    <div className="contact-info">
                      <h4 className="contact-name">{contact.name}</h4>
                      <p className="contact-phone">{contact.phone}</p>
                      {contact.email && (
                        <p className="contact-email">{contact.email}</p>
                      )}
                      {contact.relationship && (
                        <span 
                          className="relationship-badge"
                          style={{ backgroundColor: getRelationshipColor(contact.relationship) }}
                        >
                          {contact.relationship}
                        </span>
                      )}
                    </div>
                    
                    <div className="contact-actions">
                      <a href={`tel:${contact.phone}`} className="action-btn call">
                        <Call />
                      </a>
                      <a href={`sms:${contact.phone}`} className="action-btn sms">
                        <Sms />
                      </a>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditContact(contact)}
                      >
                        <Edit />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteContact(contact.id)}
                      >
                        <Delete />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Person />
                  <p>No emergency contacts found</p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Add />
                    Add Your First Contact
                  </button>
                </div>
              )}
            </div>
          </motion.div>

          {/* Nearby Contacts */}
          <motion.div 
            className="contacts-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="section-header">
              <h2>
                <LocationOn />
                Nearby Contacts ({nearbyContacts.length})
              </h2>
              <p>These contacts are within a 10 km radius of you.</p>
            </div>
            
            <div className="contacts-grid">
              {nearbyContacts.map((contact) => (
                <div key={contact.id} className="contact-card nearby">
                  <div className="contact-info">
                    <h4 className="contact-name">{contact.name}</h4>
                    <p className="contact-phone">{contact.phone}</p>
                    <p className="contact-distance">{contact.distance}</p>
                    <div className="contact-status">
                      <span className={`status-badge ${contact.status}`}>
                        {contact.status}
                      </span>
                      <span className="last-seen">{contact.lastSeen}</span>
                    </div>
                  </div>
                  
                  <div className="contact-actions">
                    <a href={`tel:${contact.phone}`} className="action-btn call">
                      <Call />
                    </a>
                    <a href={`sms:${contact.phone}`} className="action-btn sms">
                      <Sms />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Add/Edit Contact Modal */}
        <AnimatePresence>
          {(showAddModal || editingContact) && (
            <motion.div 
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCancel}
            >
              <motion.div 
                className="contact-modal"
                initial={{ opacity: 0, scale: 0.8, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 50 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header">
                  <h2>{editingContact ? 'Edit Contact' : 'Add Emergency Contact'}</h2>
                  <button 
                    className="modal-close"
                    onClick={handleCancel}
                  >
                    <Close />
                  </button>
                </div>

                <div className="modal-content">
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">
                        <Person />
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">
                        <Phone />
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="+91xxxxxxxxxx"
                        required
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
                        placeholder="Enter email address"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">
                        <Person />
                        Relationship
                      </label>
                      <select
                        name="relationship"
                        value={formData.relationship}
                        onChange={handleInputChange}
                        className="form-input"
                      >
                        <option value="">Select relationship</option>
                        <option value="Family">Family</option>
                        <option value="Friend">Friend</option>
                        <option value="Medical">Medical Professional</option>
                        <option value="Emergency">Emergency Contact</option>
                        <option value="Neighbor">Neighbor</option>
                        <option value="Other">Other</option>
                      </select>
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
                      />
                    </div>
                    
                    <div className="form-group full-width">
                      <label className="form-label">Notes</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        className="form-input"
                        rows="3"
                        placeholder="Additional notes about this contact"
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-actions">
                  <button 
                    className="btn btn-outline"
                    onClick={handleCancel}
                  >
                    <Cancel />
                    Cancel
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={editingContact ? handleUpdateContact : handleAddContact}
                  >
                    <Save />
                    {editingContact ? 'Update Contact' : 'Add Contact'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Contacts
