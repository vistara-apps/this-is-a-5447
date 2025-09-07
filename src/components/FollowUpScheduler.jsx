import { useState } from 'react'
import { Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import { format, isAfter, isToday, isTomorrow } from 'date-fns'

export default function FollowUpScheduler({ followUp, variant = 'daily' }) {
  const { updateInvestor, investors } = useData()
  const [completed, setCompleted] = useState(followUp?.status === 'completed')

  const handleComplete = () => {
    if (followUp) {
      // Mark follow-up as completed
      setCompleted(true)
      
      // Update related investor status if needed
      const relatedPitch = useData().pitches.find(p => p.pitchId === followUp.pitchId)
      if (relatedPitch) {
        updateInvestor(relatedPitch.investorId, { 
          lastContacted: new Date().toISOString(),
          status: 'contacted'
        })
      }
    }
  }

  const getUrgencyColor = (dueDate) => {
    const due = new Date(dueDate)
    const now = new Date()
    
    if (isToday(due)) return 'text-red-600 bg-red-50'
    if (isTomorrow(due)) return 'text-orange-600 bg-orange-50'
    if (isAfter(due, now)) return 'text-green-600 bg-green-50'
    return 'text-gray-600 bg-gray-50'
  }

  const getDateLabel = (dueDate) => {
    const due = new Date(dueDate)
    
    if (isToday(due)) return 'Today'
    if (isTomorrow(due)) return 'Tomorrow'
    return format(due, 'MMM d')
  }

  if (variant === 'weekly') {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-textPrimary">Weekly Follow-ups</h3>
          <Calendar className="h-5 w-5 text-textSecondary" />
        </div>
        
        <div className="space-y-3">
          {/* This would show multiple follow-ups for the week */}
          <div className="text-center py-4 text-textSecondary">
            <Clock className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p>No follow-ups scheduled for this week</p>
          </div>
        </div>
      </div>
    )
  }

  // Default 'daily' variant
  if (!followUp) {
    return (
      <div className="flex items-center justify-center py-4 text-textSecondary">
        <Clock className="h-8 w-8 mx-auto mb-2 text-gray-300" />
        <p>No follow-ups scheduled</p>
      </div>
    )
  }

  const investor = investors.find(inv => inv.investorId === followUp.investorId)

  return (
    <div className={`p-3 rounded-lg border-l-4 ${
      completed 
        ? 'border-green-400 bg-green-50' 
        : getUrgencyColor(followUp.dueDate).includes('red') 
          ? 'border-red-400 bg-red-50'
          : getUrgencyColor(followUp.dueDate).includes('orange')
            ? 'border-orange-400 bg-orange-50'
            : 'border-blue-400 bg-blue-50'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className={`text-xs px-2 py-1 rounded-full ${getUrgencyColor(followUp.dueDate)}`}>
              {getDateLabel(followUp.dueDate)}
            </span>
            {completed && (
              <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                Completed
              </span>
            )}
          </div>
          
          <h4 className="font-medium text-textPrimary text-sm">
            {followUp.action}
          </h4>
          
          {investor && (
            <p className="text-xs text-textSecondary">
              {investor.name} at {investor.firm}
            </p>
          )}
        </div>
        
        <button
          onClick={handleComplete}
          disabled={completed}
          className={`p-1 rounded transition-colors ${
            completed 
              ? 'text-green-600 cursor-default' 
              : 'text-textSecondary hover:text-green-600'
          }`}
        >
          <CheckCircle className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}