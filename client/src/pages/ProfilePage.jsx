import React from 'react'
import { Activity, BookOpen, Mail, Trophy } from 'lucide-react'
import { useAppContext } from '../store/appContext'
import Navigation from '../components/Navigation'

const ProfilePage = () => {
  const { user, topics } = useAppContext()

  if (!user) return null

  const studiedCount = topics.filter((topic) => topic.status === 'STUDIED' || topic.status === 'REVIEWING').length
  const totalScore = topics.reduce((sum, topic) => sum + (topic.lastScore || 0), 0)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />

      <main style={{ flex: 1, padding: '24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '32px' }} className="title-gradient delay-100 animate-fade-in">Profile Overview</h2>

        <div className="glass-panel animate-fade-in delay-200" style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold' }}>
              {user.name.charAt(0)}
            </div>
            <div>
              <h3 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>{user.name}</h3>
              <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={16} /> {user.email}
              </p>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)' }} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            <div className="glass-panel" style={{ padding: '24px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--primary)', marginBottom: '16px' }}>
                <Trophy size={24} />
                <span style={{ fontWeight: '600' }}>Total Score</span>
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>{totalScore}</div>
            </div>

            <div className="glass-panel" style={{ padding: '24px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-unlocked)', marginBottom: '16px' }}>
                <Activity size={24} />
                <span style={{ fontWeight: '600' }}>Topics Enrolled</span>
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>{topics.length}</div>
            </div>

            <div className="glass-panel" style={{ padding: '24px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-normal)', marginBottom: '16px' }}>
                <BookOpen size={24} />
                <span style={{ fontWeight: '600' }}>Completed Topics</span>
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>{studiedCount}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ProfilePage
