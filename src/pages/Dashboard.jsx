import { useState } from 'react'
import { Plus, TrendingUp, Users, FileText, Calendar, Sparkles } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import PitchGeneratorInput from '../components/PitchGeneratorInput'
import PitchCard from '../components/PitchCard'
import FollowUpScheduler from '../components/FollowUpScheduler'

export default function Dashboard() {
  const { investors, pitches, followUps, analytics } = useData()
  const [showPitchGenerator, setShowPitchGenerator] = useState(false)

  const recentPitches = pitches.slice(-3).reverse()
  const upcomingFollowUps = followUps
    .filter(f => f.status === 'pending')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3)

  const stats = [
    {
      name: 'Total Pitches',
      value: analytics.totalPitches,
      icon: FileText,
      color: 'text-primary'
    },
    {
      name: 'Investors',
      value: investors.length,
      icon: Users,
      color: 'text-accent'
    },
    {
      name: 'Response Rate',
      value: `${analytics.responseRate}%`,
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      name: 'Meetings Scheduled',
      value: analytics.meetingsScheduled,
      icon: Calendar,
      color: 'text-purple-600'
    }
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-textPrimary">Dashboard</h1>
          <p className="mt-2 text-textSecondary">
            Welcome back! Here's what's happening with your investor outreach.
          </p>
        </div>
        <button
          onClick={() => setShowPitchGenerator(true)}
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <Sparkles className="h-5 w-5 mr-2" />
          Generate Pitch
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg bg-gray-50 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-textPrimary">{stat.value}</p>
                <p className="text-sm text-textSecondary">{stat.name}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Pitches */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-textPrimary">Recent Pitches</h2>
            <button
              onClick={() => setShowPitchGenerator(true)}
              className="text-primary hover:text-primary/80 text-sm font-medium flex items-center"
            >
              <Plus className="h-4 w-4 mr-1" />
              New Pitch
            </button>
          </div>
          <div className="space-y-4">
            {recentPitches.length > 0 ? (
              recentPitches.map((pitch) => (
                <PitchCard key={pitch.pitchId} pitch={pitch} variant="generated" />
              ))
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-textSecondary mb-4">No pitches yet</p>
                <button
                  onClick={() => setShowPitchGenerator(true)}
                  className="btn-primary"
                >
                  Generate Your First Pitch
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Follow-ups */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-textPrimary">Upcoming Follow-ups</h2>
            <Calendar className="h-5 w-5 text-textSecondary" />
          </div>
          <div className="space-y-4">
            {upcomingFollowUps.length > 0 ? (
              upcomingFollowUps.map((followUp) => (
                <FollowUpScheduler 
                  key={followUp.followUpId} 
                  followUp={followUp} 
                  variant="daily" 
                />
              ))
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-textSecondary">No follow-ups scheduled</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pitch Generator Modal */}
      {showPitchGenerator && (
        <PitchGeneratorInput
          variant="full"
          onClose={() => setShowPitchGenerator(false)}
        />
      )}
    </div>
  )
}