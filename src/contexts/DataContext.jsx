import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const DataContext = createContext()

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [investors, setInvestors] = useState([])
  const [pitches, setPitches] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [analytics, setAnalytics] = useState({
    totalPitches: 0,
    emailsSent: 0,
    responseRate: 0,
    meetingsScheduled: 0
  })

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  const loadUserData = () => {
    // Load from localStorage - in real app, this would be an API call
    const savedInvestors = JSON.parse(localStorage.getItem(`investors_${user.userId}`) || '[]')
    const savedPitches = JSON.parse(localStorage.getItem(`pitches_${user.userId}`) || '[]')
    const savedFollowUps = JSON.parse(localStorage.getItem(`followups_${user.userId}`) || '[]')
    
    setInvestors(savedInvestors)
    setPitches(savedPitches)
    setFollowUps(savedFollowUps)
    
    // Calculate analytics
    setAnalytics({
      totalPitches: savedPitches.length,
      emailsSent: savedPitches.filter(p => p.status === 'sent').length,
      responseRate: savedPitches.length > 0 ? Math.round((savedPitches.filter(p => p.status === 'replied').length / savedPitches.length) * 100) : 0,
      meetingsScheduled: savedInvestors.filter(i => i.status === 'meeting_scheduled').length
    })
  }

  const saveInvestors = (newInvestors) => {
    setInvestors(newInvestors)
    localStorage.setItem(`investors_${user.userId}`, JSON.stringify(newInvestors))
  }

  const savePitches = (newPitches) => {
    setPitches(newPitches)
    localStorage.setItem(`pitches_${user.userId}`, JSON.stringify(newPitches))
  }

  const saveFollowUps = (newFollowUps) => {
    setFollowUps(newFollowUps)
    localStorage.setItem(`followups_${user.userId}`, JSON.stringify(newFollowUps))
  }

  const addInvestor = (investor) => {
    const newInvestor = {
      ...investor,
      investorId: `inv_${Date.now()}`,
      userId: user.userId,
      lastContacted: null,
      status: 'not_contacted',
      notes: investor.notes || ''
    }
    const newInvestors = [...investors, newInvestor]
    saveInvestors(newInvestors)
    return newInvestor
  }

  const updateInvestor = (investorId, updates) => {
    const newInvestors = investors.map(inv => 
      inv.investorId === investorId ? { ...inv, ...updates } : inv
    )
    saveInvestors(newInvestors)
  }

  const deleteInvestor = (investorId) => {
    const newInvestors = investors.filter(inv => inv.investorId !== investorId)
    saveInvestors(newInvestors)
  }

  const addPitch = (pitch) => {
    const newPitch = {
      ...pitch,
      pitchId: `pitch_${Date.now()}`,
      userId: user.userId,
      createdAt: new Date().toISOString(),
      generatedOn: new Date().toISOString(),
      status: 'draft'
    }
    const newPitches = [...pitches, newPitch]
    savePitches(newPitches)
    return newPitch
  }

  const updatePitch = (pitchId, updates) => {
    const newPitches = pitches.map(pitch => 
      pitch.pitchId === pitchId ? { ...pitch, ...updates } : pitch
    )
    savePitches(newPitches)
  }

  const deletePitch = (pitchId) => {
    const newPitches = pitches.filter(pitch => pitch.pitchId !== pitchId)
    savePitches(newPitches)
  }

  const addFollowUp = (followUp) => {
    const newFollowUp = {
      ...followUp,
      followUpId: `followup_${Date.now()}`,
      userId: user.userId,
      status: 'pending'
    }
    const newFollowUps = [...followUps, newFollowUp]
    saveFollowUps(newFollowUps)
    return newFollowUp
  }

  const value = {
    investors,
    pitches,
    followUps,
    analytics,
    addInvestor,
    updateInvestor,
    deleteInvestor,
    addPitch,
    updatePitch,
    deletePitch,
    addFollowUp
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}