import React from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle, Lock, PlayCircle, Unlock } from 'lucide-react'
import { useAppContext } from '../store/appContext'
import Navigation from '../components/Navigation'

function getDifficultyLabel(difficulty) {
  return {
    1: 'Easy',
    2: 'Medium',
    3: 'Hard',
  }[difficulty] || `Level ${difficulty}`
}

const Dashboard = () => {
  const { topics, loading, error } = useAppContext()
  const navigate = useNavigate()

  if (loading) {
    return <div style={{ padding: '48px', textAlign: 'center' }}>Loading topics...</div>
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />

      <main style={{ flex: 1, padding: '24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '32px' }} className="title-gradient animate-fade-in">Pathways</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {error ? (
            <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent-critical)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', color: 'var(--accent-critical)' }}>
                <AlertTriangle size={20} />
                <strong>Unable to load dashboard</strong>
              </div>
              <p style={{ color: 'var(--text-muted)' }}>{error}</p>
            </div>
          ) : null}

          {topics.map((topic, index) => {
            const status = topic.status || 'LOCKED'
            const label = topic.label || status
            const score = topic.retentionScore || 0
            const isLocked = status === 'LOCKED'
            const isCompleted = status === 'STUDIED'
            const isReviewing = status === 'REVIEWING'
            const isReady = label === 'READY'

            let accentColor = 'var(--accent-locked)'
            if (isCompleted) accentColor = 'var(--accent-normal)'
            else if (isReviewing) accentColor = 'var(--accent-critical)'
            else if (isReady) accentColor = 'var(--accent-ready)'
            else if (!isLocked) accentColor = 'var(--accent-unlocked)'

            return (
              <div
                key={topic.id}
                className={`glass-panel animate-fade-in delay-${index * 100}`}
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  borderLeft: `4px solid ${accentColor}`,
                  opacity: isLocked ? 0.6 : 1,
                  transition: 'transform 0.2s',
                  cursor: isLocked ? 'not-allowed' : 'pointer',
                  transform: 'scale(1)',
                }}
                onClick={() => !isLocked && navigate(`/topic/${topic.id}`)}
                onMouseEnter={(event) => {
                  if (!isLocked) event.currentTarget.style.transform = 'scale(1.02) translateY(-2px)'
                }}
                onMouseLeave={(event) => {
                  if (!isLocked) event.currentTarget.style.transform = 'scale(1)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ color: accentColor }}>
                      {isLocked ? <Lock size={24} /> : isCompleted ? <CheckCircle size={24} /> : <Unlock size={24} />}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{topic.name}</h3>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Difficulty: {getDifficultyLabel(topic.difficulty)}
                      </div>
                    </div>
                  </div>

                  {!isLocked ? (
                    <button className="btn" style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '50%' }}>
                      <PlayCircle size={24} />
                    </button>
                  ) : null}
                </div>

                {!isLocked ? (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-muted)' }}>
                      <span>Retention Rate</span>
                      <span style={{ color: score < 30 ? 'var(--accent-critical)' : 'white' }}>{score.toFixed(0)}%</span>
                    </div>
                    <div className="progress-container">
                      <div
                        className={`progress-fill ${isReady ? 'progress-ready' : score < 30 ? 'progress-critical' : score < 70 ? 'progress-intermediate' : 'progress-normal'}`}
                        style={{ width: `${isReady ? 100 : score}%` }}
                      />
                    </div>
                    {isReady ? (
                      <div style={{ fontSize: '0.8rem', color: 'var(--accent-ready)', marginTop: '8px', fontWeight: 'bold' }}>
                        Ready to start.
                      </div>
                    ) : null}
                    {isReviewing ? (
                      <div style={{ fontSize: '0.8rem', color: 'var(--accent-critical)', marginTop: '8px', fontWeight: 'bold' }}>
                        Due for review! Your retention is dropping.
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
