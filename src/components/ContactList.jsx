import { useState } from 'react'
import { Search, Filter, Mail, Phone, MapPin, Edit, Trash2 } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import { format } from 'date-fns'

export default function ContactList({ variant = 'default' }) {
  const { investors, updateInvestor, deleteInvestor } = useData()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredInvestors = investors.filter(investor => {
    const matchesSearch = investor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         investor.firm.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         investor.focusAreas.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || investor.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const handleStatusChange = (investorId, newStatus) => {
    updateInvestor(investorId, { 
      status: newStatus,
      lastContacted: newStatus === 'contacted' ? new Date().toISOString() : null
    })
  }

  const handleDelete = (investorId) => {
    if (window.confirm('Are you sure you want to delete this investor?')) {
      deleteInvestor(investorId)
    }
  }

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'not_contacted', label: 'Not Contacted' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'replied', label: 'Replied' },
    { value: 'meeting_scheduled', label: 'Meeting Scheduled' },
    { value: 'passed', label: 'Passed' }
  ]

  const getStatusColor = (status) => {
    const colors = {
      not_contacted: 'bg-gray-100 text-gray-700',
      contacted: 'bg-blue-100 text-blue-700',
      replied: 'bg-green-100 text-green-700',
      meeting_scheduled: 'bg-purple-100 text-purple-700',
      passed: 'bg-red-100 text-red-700'
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-textSecondary" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search investors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="sm:w-48 relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-textSecondary" />
          <select
            className="input pl-10 appearance-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Contact List */}
      <div className="space-y-4">
        {filteredInvestors.length > 0 ? (
          filteredInvestors.map((investor) => (
            <div key={investor.investorId} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-textPrimary">
                      {investor.name}
                    </h3>
                    <select
                      value={investor.status}
                      onChange={(e) => handleStatusChange(investor.investorId, e.target.value)}
                      className={`text-xs px-2 py-1 rounded-full border-0 focus:ring-2 focus:ring-primary/20 ${getStatusColor(investor.status)}`}
                    >
                      <option value="not_contacted">Not Contacted</option>
                      <option value="contacted">Contacted</option>
                      <option value="replied">Replied</option>
                      <option value="meeting_scheduled">Meeting Scheduled</option>
                      <option value="passed">Passed</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-textSecondary">
                      <MapPin className="h-4 w-4 mr-2" />
                      {investor.firm}
                    </div>
                    
                    {investor.email && (
                      <div className="flex items-center text-sm text-textSecondary">
                        <Mail className="h-4 w-4 mr-2" />
                        {investor.email}
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm text-textSecondary">
                      <span className="w-4 h-4 mr-2 flex items-center justify-center">
                        🎯
                      </span>
                      {investor.focusAreas || 'No focus areas specified'}
                    </div>

                    {investor.lastContacted && (
                      <p className="text-xs text-textSecondary">
                        Last contacted: {format(new Date(investor.lastContacted), 'MMM d, yyyy')}
                      </p>
                    )}

                    {investor.notes && (
                      <p className="text-sm text-textSecondary bg-gray-50 p-2 rounded mt-2">
                        {investor.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    className="p-2 text-textSecondary hover:text-primary transition-colors"
                    title="Edit investor"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(investor.investorId)}
                    className="p-2 text-textSecondary hover:text-red-600 transition-colors"
                    title="Delete investor"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-300 mb-4">
              <svg fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-textPrimary mb-2">
              {searchTerm || statusFilter !== 'all' ? 'No investors match your search' : 'No investors yet'}
            </h3>
            <p className="text-textSecondary">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search criteria'
                : 'Add your first investor to start managing your contacts'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  )
}