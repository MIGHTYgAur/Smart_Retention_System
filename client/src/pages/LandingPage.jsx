import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '24px' }}>
      <div className="glass-panel animate-fade-in" style={{ padding: '64px', maxWidth: '600px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
        <h1 className="title-gradient" style={{ fontSize: '3rem', marginBottom: '8px' }}>
          Smart Retention
        </h1>
        <div style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '2px', color: 'var(--text-muted)' }}>
          OOPS & OS CONCEPTS
        </div>
        
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: '16px 0' }}>
          Stop guessing what to revise. Master your subjects with mathematical decay functions that ensure nothing slips away before it matters.
        </p>

        <button 
          className="btn btn-primary" 
          style={{ padding: '16px 48px', fontSize: '1.2rem', marginTop: '16px' }}
          onClick={() => navigate('/auth')}
        >
          <Zap size={20} fill="currentColor" /> Start Now
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
