import React from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useAppContext } from '../store/appContext'
import Navigation from '../components/Navigation'

const NotificationsPage = () => {
  const { topics } = useAppContext()
  const navigate = useNavigate()

  const unlockedTopics = topics.filter((topic) => topic.status !== 'LOCKED')
  const ready = unlockedTopics.filter((topic) => topic.label === 'READY')
  const critical = unlockedTopics.filter((topic) => topic.label !== 'READY' && topic.retentionScore < 30)
  const intermediate = unlockedTopics.filter((topic) => topic.retentionScore >= 30 && topic.retentionScore < 70)
  const normal = unlockedTopics.filter((topic) => topic.retentionScore >= 70)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />

      <main style={{ flex: 1, padding: '24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '32px' }} className="title-gradient animate-fade-in">Notifications</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <section className="animate-fade-in delay-100">
            <h3 style={{ fontSize: '1.2rem', color: 'var(--accent-ready)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <AlertTriangle /> Ready To Start
            </h3>
            {ready.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No newly unlocked topics right now.</p> : null}
            <div style={{ display: 'grid', gap: '16px' }}>
              {ready.map((topic) => (
                <div key={topic.id} onClick={() => navigate(`/topic/${topic.id}`)} className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid var(--accent-ready)', cursor: 'pointer', background: 'rgba(34, 211, 238, 0.08)' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{topic.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>This topic is unlocked and ready for its first attempt.</div>
                </div>
              ))}
            </div>
          </section>

          <section className="animate-fade-in delay-200">
            <h3 style={{ fontSize: '1.2rem', color: 'var(--accent-critical)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <AlertCircle /> Critical Retention
            </h3>
            {critical.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No critical topics right now.</p> : null}
            <div style={{ display: 'grid', gap: '16px' }}>
              {critical.map((topic) => (
                <div key={topic.id} onClick={() => navigate(`/topic/${topic.id}`)} className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid var(--accent-critical)', cursor: 'pointer', background: 'rgba(239, 68, 68, 0.05)' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{topic.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Retention dropped to {Math.round(topic.retentionScore)}%. Immediate review recommended!</div>
                </div>
              ))}
            </div>
          </section>

          <section className="animate-fade-in delay-300">
            <h3 style={{ fontSize: '1.2rem', color: 'var(--accent-intermediate)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <AlertTriangle /> Intermediate
            </h3>
            {intermediate.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No intermediate topics.</p> : null}
            <div style={{ display: 'grid', gap: '16px' }}>
              {intermediate.map((topic) => (
                <div key={topic.id} onClick={() => navigate(`/topic/${topic.id}`)} className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid var(--accent-intermediate)', cursor: 'pointer', background: 'rgba(245, 158, 11, 0.05)' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{topic.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Retention is {Math.round(topic.retentionScore)}%. Consider reviewing soon.</div>
                </div>
              ))}
            </div>
          </section>

          <section className="animate-fade-in delay-300">
            <h3 style={{ fontSize: '1.2rem', color: 'var(--accent-normal)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <CheckCircle2 /> Normal (Healthy)
            </h3>
            {normal.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No healthy topics.</p> : null}
            <div style={{ display: 'grid', gap: '16px' }}>
              {normal.map((topic) => (
                <div key={topic.id} className="glass-panel" style={{ padding: '16px', borderLeft: '4px solid var(--accent-normal)', opacity: 0.7 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{topic.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Retention is {Math.round(topic.retentionScore)}%. In good shape.</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default NotificationsPage
