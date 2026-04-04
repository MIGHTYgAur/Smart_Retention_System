import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './store/AppContext.jsx';
import { useAppContext } from './store/appContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import NotificationsPage from './pages/NotificationsPage';
import TopicContent from './pages/TopicContent';
import ProfilePage from './pages/ProfilePage';
import './index.css'; // global styles

// Guarded Route component
const PrivateRoute = ({ children }) => {
  const { user, authReady } = useAppContext();
  if (!authReady) return <div style={{ padding: '48px', textAlign: 'center' }}>Restoring session...</div>;
  if (!user) return <Navigate to="/auth" />;
  return children;
};

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />
        <Route path="/topic/:id" element={<PrivateRoute><TopicContent /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
