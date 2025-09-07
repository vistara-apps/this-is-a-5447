import { useState } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Send, Copy, Sparkles } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import PitchGeneratorInput from '../components/PitchGeneratorInput'
import PitchCard from '../components/PitchCard'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function Pitches() {
  const { pitches, investors, updatePitch, deletePitch } = useData()
  const [showGenerator, setShowGenerator] = useState(false)
  const [editingPitch, setEditingPitch] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredPitches = pitches.filter(pitch => {
    const investor = investors.find(inv => inv.investorId === pitch.investorId)
    const matchesSearch = pitch.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pitch.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (investor && investor.name.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesStatus = statusFilter === 'all' || pitch.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const handleEdit = (pitch) => {
    setEditingPitch(pitch)
  }

  const handleDelete = (pitchId) => {
    if (window.confirm('Are you sure you want to delete this pitch?')) {
      deletePitch(pitchId)
      toast.success('Pitch deleted successfully')
    }
  }

  const handleCopy = (pitch) => {
    const fullPitch = `Subject: ${pitch.subject}\n\n${pitch.body}`
    navigator.clipboard.writeText(fullPitch)
    toast.success('Pitch copied to clipboard')
  }

  const handleSend = (pitchId) => {
    updatePitch(pitchId, { status: 'sent' })
    toast.success('Pitch marked as sent')
  }

  const handleSave = (pitchId, updates) => {
    updatePitch(pitchId, updates)
    setEditingPitch(null)
    toast.success('Pitch updated successfully')
  }

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'draft', label: 'Draft' },
    { value: 'sent', label: 'Sent' },
    { value: 'replied', label: 'Replied' },
    { value: 'archived', label: 'Archived' }
  ]

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-700',
      sent: 'bg-blue-100 text-blue-700',
      replied: 'bg-green-100 text-green-700',
      archived: 'bg-red-100 text-red-700'
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-textPrimary">Pitches</h1>
          <p className="mt-2 text-textSecondary">
            Generate, edit, and manage your investor pitches.
          </p>
        </div>
        <button
          onClick={() => setShowGenerator(true)}
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <Sparkles className="h-5 w-5 mr-2" />
          Generate New Pitch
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
                placeholder="Search pitches, subjects, or investors..."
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

      {/* Pitches List */}
      <div className="space-y-6">
        {filteredPitches.length > 0 ? (
          filteredPitches.map((pitch) => {
            const investor = investors.find(inv => inv.investorId === pitch.investorId)
            
            return (
              <div key={pitch.pitchId} className="card">
                {editingPitch?.pitchId === pitch.pitchId ? (
                  <PitchEditForm
                    pitch={pitch}
                    investor={investor}
                    onSave={(updates) => handleSave(pitch.pitchId, updates)}
                    onCancel={() => setEditingPitch(null)}
                  />
                ) : (
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-textPrimary">
                            {pitch.subject}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(pitch.status)}`}>
                            {pitch.status}
                          </span>
                        </div>
                        <p className="text-textSecondary">
                          To: {investor ? `${investor.name} at ${investor.firm}` : 'Unknown Investor'}
                        </p>
                        <p className="text-sm text-textSecondary">
                          Created: {format(new Date(pitch.createdAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleCopy(pitch)}
                          className="p-2 text-textSecondary hover:text-primary transition-colors"
                          title="Copy to clipboard"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(pitch)}
                          className="p-2 text-textSecondary hover:text-primary transition-colors"
                          title="Edit pitch"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {pitch.status === 'draft' && (
                          <button
                            onClick={() => handleSend(pitch.pitchId)}
                            className="p-2 text-textSecondary hover:text-green-600 transition-colors"
                            title="Mark as sent"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(pitch.pitchId)}
                          className="p-2 text-textSecondary hover:text-red-600 transition-colors"
                          title="Delete pitch"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="prose prose-sm max-w-none">
                        <div className="whitespace-pre-wrap text-textSecondary">
                          {pitch.body}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-300 mb-4">
              <Sparkles className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-medium text-textPrimary mb-2">
              {searchTerm || statusFilter !== 'all' ? 'No pitches match your search' : 'No pitches yet'}
            </h3>
            <p className="text-textSecondary mb-4">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search criteria'
                : 'Generate your first AI-powered pitch to get started'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <button
                onClick={() => setShowGenerator(true)}
                className="btn-primary"
              >
                Generate Your First Pitch
              </button>
            )}
          </div>
        )}
      </div>

      {/* Pitch Generator Modal */}
      {showGenerator && (
        <PitchGeneratorInput
          variant="full"
          onClose={() => setShowGenerator(false)}
        />
      )}
    </div>
  )
}

// Pitch Edit Form Component
function PitchEditForm({ pitch, investor, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    subject: pitch.subject,
    body: pitch.body,
    status: pitch.status
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-textPrimary mb-2">
          Subject
        </label>
        <input
          type="text"
          className="input"
          value={formData.subject}
          onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-textPrimary mb-2">
          Pitch Content
        </label>
        <textarea
          className="textarea min-h-[200px]"
          value={formData.body}
          onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-textPrimary mb-2">
          Status
        </label>
        <select
          className="input"
          value={formData.status}
          onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
        >
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      
      <div className="flex items-center space-x-4">
        <button type="submit" className="btn-primary">
          Save Changes
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  )
}