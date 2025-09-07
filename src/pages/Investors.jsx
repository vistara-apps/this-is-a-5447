import { useState } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Mail, MapPin } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import InvestorForm from '../components/InvestorForm'
import ContactList from '../components/ContactList'
import { format } from 'date-fns'

export default function Investors() {
  const { investors, updateInvestor, deleteInvestor } = useData()
  const [showForm, setShowForm] = useState(false)
  const [editingInvestor, setEditingInvestor] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredInvestors = investors.filter(investor => {
    const matchesSearch = investor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         investor.firm.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         investor.focusAreas.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || investor.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const handleEdit = (investor) => {
    setEditingInvestor(investor)
    setShowForm(true)
  }

  const handleDelete = (investorId) => {
    if (window.confirm('Are you sure you want to delete this investor?')) {
      deleteInvestor(investorId)
    }
  }

  const handleStatusChange = (investorId, newStatus) => {
    updateInvestor(investorId, { 
      status: newStatus,
      lastContacted: newStatus === 'contacted' ? new Date().toISOString() : null
    })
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
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-textPrimary">Investors</h1>
          <p className="mt-2 text-textSecondary">
            Manage your investor contacts and track outreach progress.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingInvestor(null)
            setShowForm(true)
          }}
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Investor
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-textSecondary" />
              <input
                type="text"
                className="input pl-10"
                placeholder="Search investors, firms, or focus areas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="sm:w-48">
            <div className="relative">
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
        </div>
      </div>

      {/* Investors List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInvestors.length > 0 ? (
          filteredInvestors.map((investor) => (
            <div key={investor.investorId} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-textPrimary">{investor.name}</h3>
                  <p className="text-textSecondary">{investor.firm}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(investor)}
                    className="p-2 text-textSecondary hover:text-primary transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(investor.investorId)}
                    className="p-2 text-textSecondary hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-sm text-textSecondary">
                  <Mail className="h-4 w-4 mr-2" />
                  {investor.email}
                </div>
                
                <div className="flex items-center text-sm text-textSecondary">
                  <MapPin className="h-4 w-4 mr-2" />
                  {investor.focusAreas}
                </div>

                <div className="flex items-center justify-between">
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
                  
                  {investor.lastContacted && (
                    <span className="text-xs text-textSecondary">
                      Last: {format(new Date(investor.lastContacted), 'MMM d')}
                    </span>
                  )}
                </div>

                {investor.notes && (
                  <p className="text-sm text-textSecondary bg-gray-50 p-2 rounded">
                    {investor.notes}
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 text-gray-300 mb-4">
                <svg fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-textPrimary mb-2">
                {searchTerm || statusFilter !== 'all' ? 'No investors match your search' : 'No investors yet'}
              </h3>
              <p className="text-textSecondary mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search criteria'
                  : 'Add your first investor to start tracking your outreach'
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <button
                  onClick={() => {
                    setEditingInvestor(null)
                    setShowForm(true)
                  }}
                  className="btn-primary"
                >
                  Add Your First Investor
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Investor Form Modal */}
      {showForm && (
        <InvestorForm
          investor={editingInvestor}
          variant={editingInvestor ? 'edit' : 'create'}
          onClose={() => {
            setShowForm(false)
            setEditingInvestor(null)
          }}
        />
      )}
    </div>
  )
}