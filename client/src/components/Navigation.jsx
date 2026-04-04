import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../store/appContext';
import { BookOpen, Bell, User, LogOut } from 'lucide-react';

const Navigation = () => {
  const { logout, topics } = useAppContext();
  const navigate = useNavigate();
  const hasNotifications = topics.some((topic) => (
    ['READY', 'CRITICAL', 'DUE_TODAY', 'UPCOMING'].includes(topic.label)
  ));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 32px', margin: '24px', alignItems: 'center' }}>
      <div style={{ fontSize: '1.2rem', fontWeight: '800' }} className="title-gradient">
        SmartRetention
      </div>
      
      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        <NavLink 
          to="/dashboard" 
          style={({isActive}) => ({
            color: isActive ? 'var(--primary)' : 'var(--text-main)',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '600'
          })}
        >
          <BookOpen size={18} /> Topics
        </NavLink>
        
        <NavLink 
          to="/notifications" 
          style={({isActive}) => ({
            color: isActive ? 'var(--secondary)' : 'var(--text-main)',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '600',
            position: 'relative'
          })}
        >
          {hasNotifications ? (
            <span
              style={{
                position: 'absolute',
                top: '-4px',
                left: '12px',
                width: '10px',
                height: '10px',
                borderRadius: '999px',
                background: 'var(--accent-critical)',
                boxShadow: '0 0 12px rgba(239, 68, 68, 0.9)',
              }}
            />
          ) : null}
          <Bell size={18} /> Alerts
        </NavLink>
        
        <NavLink 
          to="/profile" 
          style={({isActive}) => ({
            color: isActive ? 'var(--accent-unlocked)' : 'var(--text-main)',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '600'
          })}
        >
          <User size={18} /> Profile
        </NavLink>
        
        <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
