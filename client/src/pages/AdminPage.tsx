import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';

const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#fdfaf7', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Plus Jakarta Sans', sans-serif"
    }}>
      <div style={{ 
        background: 'white', 
        padding: '3rem', 
        borderRadius: '24px', 
        boxShadow: '0 20px 50px rgba(0,0,0,0.05)',
        textAlign: 'center',
        maxWidth: '400px',
        width: '90%'
      }}>
        <div style={{ 
          background: '#1e1b4b', 
          width: '64px', 
          height: '64px', 
          borderRadius: '16px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          color: 'white'
        }}>
          <ShieldCheck size={32} />
        </div>
        <h1 style={{ color: '#1e1b4b', fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Admin Dashboard
        </h1>
        <p style={{ color: '#64748b', marginBottom: '2rem' }}>
          Welcome, {user.name || 'Administrator'}. This area is currently under development.
        </p>
        <button 
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '12px',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '12px',
            color: '#475569',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default AdminPage;
