import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('pitchperfect_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    // Simulate login - in real app, this would call an API
    const mockUser = {
      userId: 'user_1',
      email,
      subscriptionTier: 'pro',
      createdAt: new Date().toISOString()
    }
    
    setUser(mockUser)
    localStorage.setItem('pitchperfect_user', JSON.stringify(mockUser))
    return mockUser
  }

  const signup = async (email, password) => {
    // Simulate signup - in real app, this would call an API
    const mockUser = {
      userId: `user_${Date.now()}`,
      email,
      subscriptionTier: 'free',
      createdAt: new Date().toISOString()
    }
    
    setUser(mockUser)
    localStorage.setItem('pitchperfect_user', JSON.stringify(mockUser))
    return mockUser
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('pitchperfect_user')
  }

  const value = {
    user,
    login,
    signup,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}