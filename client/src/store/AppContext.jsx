import React, { useCallback, useEffect, useState } from 'react'
import { api } from '../api/mockApi'
import { AppContext } from './appContext'

const AUTH_STORAGE_KEY = 'smart-retention-auth'

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    try {
      const storedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY)
      if (storedAuth) {
        const parsedAuth = JSON.parse(storedAuth)
        setUser(parsedAuth.user ?? null)
        setSession(parsedAuth.session ?? null)
      }
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    } finally {
      setAuthReady(true)
    }
  }, [])

  useEffect(() => {
    if (!authReady) return

    if (user) {
      window.localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ user, session }),
      )
      return
    }

    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  }, [authReady, session, user])

  const loadData = useCallback(async (userId) => {
    const activeUserId = userId ?? user?.id
    if (!activeUserId) return []

    try {
      setLoading(true)
      setError('')
      const data = await api.getTopicsData(activeUserId)
      setTopics(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load topics'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (user?.id) {
      loadData(user.id).catch(() => {})
    }
  }, [loadData, user?.id])

  const login = async (email, password) => {
    const response = await api.login(email, password)
    setUser(response.user)
    setSession(response.session ?? null)
    return response.user
  }

  const signup = async ({ name, email, password }) => {
    const response = await api.signup({ name, email, password })
    setUser(response.user)
    setSession(response.session ?? null)
    return response.user
  }

  const logout = () => {
    setUser(null)
    setSession(null)
    setTopics([])
    setError('')
  }

  const startTopic = async (topicId) => {
    if (!user?.id) return
    await api.startTopic(user.id, topicId)
    await loadData(user.id)
  }

  const submitMCQ = async (topicId, answers) => {
    if (!user?.id) {
      throw new Error('You must be logged in to submit answers')
    }

    const result = await api.submitTopicMCQ(user.id, topicId, answers)
    await loadData(user.id)
    return result
  }

  return (
    <AppContext.Provider
      value={{
        user,
        session,
        authReady,
        topics,
        loading,
        error,
        login,
        signup,
        logout,
        loadData,
        startTopic,
        submitMCQ,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
