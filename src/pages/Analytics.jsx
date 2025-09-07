import { useState } from 'react'
import { TrendingUp, Users, Mail, Calendar, Eye, Reply } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import AnalyticsChart from '../components/AnalyticsChart'
import { format, subDays, eachDayOfInterval } from 'date-fns'

export default function Analytics() {
  const { pitches, investors, analytics } = useData()
  const [timeRange, setTimeRange] = useState('30')

  // Generate mock data for charts
  const generateChartData = (days) => {
    const endDate = new Date()
    const startDate = subDays(endDate, days)
    const dateRange = eachDayOfInterval({ start: startDate, end: endDate })
    
    return dateRange.map((date, index) => ({
      date: format(date, 'MMM d'),
      openRate: Math.floor(Math.random() * 40) + 40,
      replyRate: Math.floor(Math.random() * 15) + 5,
      pitchesSent: Math.floor(Math.random() * 5) + 1
    }))
  }

  const chartData = generateChartData(parseInt(timeRange))

  const kpis = [
    {
      name: 'Total Pitches',
      value: analytics.totalPitches,
      change: '+12%',
      icon: Mail,
      color: 'text-primary'
    },
    {
      name: 'Open Rate',
      value: '68%',
      change: '+5%',
      icon: Eye,
      color: 'text-green-600'
    },
    {
      name: 'Reply Rate',
      value: `${analytics.responseRate}%`,
      change: '+3%',
      icon: Reply,
      color: 'text-blue-600'
    },
    {
      name: 'Meetings Booked',
      value: analytics.meetingsScheduled,
      change: '+8%',
      icon: Calendar,
      color: 'text-purple-600'
    }
  ]

  const topPerformingPitches = pitches
    .filter(p => p.status === 'replied')
    .slice(0, 5)

  const investorsByStatus = investors.reduce((acc, investor) => {
    acc[investor.status] = (acc[investor.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-textPrimary">Analytics</h1>
          <p className="mt-2 text-textSecondary">
            Track your outreach performance and optimize your pitch strategy.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <select
            className="input w-auto"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {kpis.map((kpi) => (
          <div key={kpi.name} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-textSecondary">{kpi.name}</p>
                <p className="text-2xl font-bold text-textPrimary">{kpi.value}</p>
                <p className="text-sm text-green-600 font-medium">{kpi.change}</p>
              </div>
              <div className={`p-3 rounded-lg bg-gray-50 ${kpi.color}`}>
                <kpi.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Open Rate Chart */}
        <div className="card">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Email Open Rates</h2>
          <AnalyticsChart 
            data={chartData} 
            variant="openRate"
            dataKey="openRate"
            color="#3B82F6"
          />
        </div>

        {/* Reply Rate Chart */}
        <div className="card">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Reply Rates</h2>
          <AnalyticsChart 
            data={chartData} 
            variant="replyRate"
            dataKey="replyRate"
            color="#10B981"
          />
        </div>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Investor Status Breakdown */}
        <div className="card">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Investor Pipeline</h2>
          <div className="space-y-4">
            {Object.entries(investorsByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'not_contacted' ? 'bg-gray-400' :
                    status === 'contacted' ? 'bg-blue-400' :
                    status === 'replied' ? 'bg-green-400' :
                    status === 'meeting_scheduled' ? 'bg-purple-400' :
                    'bg-red-400'
                  }`} />
                  <span className="text-textSecondary capitalize">
                    {status.replace('_', ' ')}
                  </span>
                </div>
                <span className="font-medium text-textPrimary">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Pitches */}
        <div className="card">
          <h2 className="text-xl font-semibold text-textPrimary mb-6">Recent Successful Pitches</h2>
          <div className="space-y-4">
            {topPerformingPitches.length > 0 ? (
              topPerformingPitches.map((pitch) => {
                const investor = investors.find(inv => inv.investorId === pitch.investorId)
                return (
                  <div key={pitch.pitchId} className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-green-400 mt-2" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-textPrimary">
                        {pitch.subject}
                      </p>
                      <p className="text-xs text-textSecondary">
                        {investor ? `${investor.name} at ${investor.firm}` : 'Unknown Investor'}
                      </p>
                      <p className="text-xs text-textSecondary">
                        {format(new Date(pitch.createdAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-textSecondary">No successful pitches yet</p>
                <p className="text-sm text-textSecondary">
                  Keep sending pitches to see your success stories here
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="card">
        <h2 className="text-xl font-semibold text-textPrimary mb-6">Performance Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 mb-2">Best Day</div>
            <div className="text-textSecondary">Tuesdays</div>
            <div className="text-sm text-textSecondary mt-1">
              Highest open rates on Tuesdays
            </div>
          </div>
          
          <div className="text-center p-6 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-2">Best Time</div>
            <div className="text-textSecondary">10-11 AM</div>
            <div className="text-sm text-textSecondary mt-1">
              Peak engagement hours
            </div>
          </div>
          
          <div className="text-center p-6 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600 mb-2">Top Sector</div>
            <div className="text-textSecondary">FinTech</div>
            <div className="text-sm text-textSecondary mt-1">
              Highest response rates
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}