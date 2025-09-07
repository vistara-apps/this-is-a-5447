import { useState } from 'react'
import { Edit, Copy, Send, Trash2, User, Building } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function PitchCard({ pitch, variant = 'generated' }) {
  const { investors, updatePitch, deletePitch } = useData()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    subject: pitch.subject,
    body: pitch.body
  })

  const investor = investors.find(inv => inv.investorId === pitch.investorId)

  const handleCopy = () => {
    const fullPitch = `Subject: ${pitch.subject}\n\n${pitch.body}`
    navigator.clipboard.writeText(fullPitch)
    toast.success('Pitch copied to clipboard')
  }

  const handleSend = () => {
    updatePitch(pitch.pitchId, { status: 'sent' })
    toast.success('Pitch marked as sent')
  }

  const handleEdit = () => {
    if (isEditing) {
      updatePitch(pitch.pitchId, editData)
      setIsEditing(false)
      toast.success('Pitch updated successfully')
    } else {
      setIsEditing(true)
    }
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this pitch?')) {
      deletePitch(pitch.pitchId)
      toast.success('Pitch deleted')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-700',
      sent: 'bg-blue-100 text-blue-700',
      replied: 'bg-green-100 text-green-700',
      archived: 'bg-red-100 text-red-700'
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  if (variant === 'editable') {
    return (
      <div className="card">
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-2">
                Subject
              </label>
              <input
                type="text"
                className="input"
                value={editData.subject}
                onChange={(e) => setEditData(prev => ({ ...prev, subject: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-2">
                Content
              </label>
              <textarea
                className="textarea min-h-[200px]"
                value={editData.body}
                onChange={(e) => setEditData(prev => ({ ...prev, body: e.target.value }))}
              />
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={handleEdit} className="btn-primary">
                Save Changes
              </button>
              <button 
                onClick={() => setIsEditing(false)} 
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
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
                {investor && (
                  <div className="flex items-center space-x-4 text-sm text-textSecondary mb-2">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      {investor.name}
                    </div>
                    <div className="flex items-center">
                      <Building className="h-4 w-4 mr-1" />
                      {investor.firm}
                    </div>
                  </div>
                )}
                <p className="text-sm text-textSecondary">
                  Created: {format(new Date(pitch.createdAt), 'MMM d, yyyy')}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopy}
                  className="p-2 text-textSecondary hover:text-primary transition-colors"
                  title="Copy to clipboard"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={handleEdit}
                  className="p-2 text-textSecondary hover:text-primary transition-colors"
                  title="Edit pitch"
                >
                  <Edit className="h-4 w-4" />
                </button>
                {pitch.status === 'draft' && (
                  <button
                    onClick={handleSend}
                    className="p-2 text-textSecondary hover:text-green-600 transition-colors"
                    title="Mark as sent"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={handleDelete}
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
  }

  // Default 'generated' variant
  return (
    <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-medium text-textPrimary mb-1">
            {pitch.subject}
          </h4>
          {investor && (
            <p className="text-sm text-textSecondary mb-2">
              To: {investor.name} at {investor.firm}
            </p>
          )}
          <p className="text-xs text-textSecondary">
            {format(new Date(pitch.createdAt), 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(pitch.status)}`}>
            {pitch.status}
          </span>
          <button
            onClick={handleCopy}
            className="p-1 text-textSecondary hover:text-primary transition-colors"
          >
            <Copy className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  )
}