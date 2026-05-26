'use client'
import { createContext, useContext, useState, useCallback } from 'react'
import { api } from '@/utils/api'

const AppContext = createContext({
  todayQuestions: [],
  currentSubject: 'physics',
  setCurrentSubject: () => {},
  dashboardData: null,
  leaderboard: [],
  progress: null,
  uploadHistory: [],
  leaderStats: null,
  isLoading: false,
  fetchTodayQuestions: async () => {},
  fetchDashboard: async () => {},
  fetchLeaderboard: async () => {},
  fetchProgress: async () => {},
  fetchUploadHistory: async () => {},
  fetchLeaderStats: async () => {},
})

export function AppProvider({ children }) {
  const [todayQuestions, setTodayQuestions] = useState([])
  const [currentSubject, setCurrentSubject] = useState('physics')
  const [dashboardData, setDashboardData] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [progress, setProgress] = useState(null)
  const [uploadHistory, setUploadHistory] = useState([])
  const [leaderStats, setLeaderStats] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchTodayQuestions = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await api.getTodayQuestions()
      setTodayQuestions(data)
      return data
    } catch (err) {
      console.error('Error fetching questions:', err)
      return []
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await api.getDashboard()
      setDashboardData(data)
      return data
    } catch (err) {
      console.error('Error fetching dashboard:', err)
      return null
    }
  }, [])

  const fetchLeaderboard = useCallback(async () => {
    try {
      const data = await api.getLeaderboard()
      setLeaderboard(data)
      return data
    } catch (err) {
      console.error('Error fetching leaderboard:', err)
      return []
    }
  }, [])

  const fetchProgress = useCallback(async () => {
    try {
      const data = await api.getProgress()
      setProgress(data)
      return data
    } catch (err) {
      console.error('Error fetching progress:', err)
      return null
    }
  }, [])

  const fetchUploadHistory = useCallback(async () => {
    try {
      const data = await api.getUploadHistory()
      setUploadHistory(data)
      return data
    } catch (err) {
      console.error('Error fetching upload history:', err)
      return []
    }
  }, [])

  const fetchLeaderStats = useCallback(async () => {
    try {
      const data = await api.getLeaderStats()
      setLeaderStats(data)
      return data
    } catch (err) {
      console.error('Error fetching leader stats:', err)
      return null
    }
  }, [])

  return (
    <AppContext.Provider
      value={{
        todayQuestions,
        setTodayQuestions,
        currentSubject,
        setCurrentSubject,
        dashboardData,
        leaderboard,
        progress,
        uploadHistory,
        leaderStats,
        isLoading,
        fetchTodayQuestions,
        fetchDashboard,
        fetchLeaderboard,
        fetchProgress,
        fetchUploadHistory,
        fetchLeaderStats,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
export default AppContext
