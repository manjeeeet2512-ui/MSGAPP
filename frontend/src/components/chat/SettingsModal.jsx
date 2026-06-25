import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const SettingsModal = ({ onClose }) => {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark');
  const [notifications, setNotifications] = useState(true);
  const [sounds, setSounds] = useState(true);

  const handleThemeChange = (t) => {
    setTheme(t);
    document.documentElement.setAttribute('data-theme', t === 'dark' ? '' : 'light');
    localStorage.setItem('connectx_theme', t);
  };

  useEffect(() => {
    const saved = localStorage.getItem('connectx_theme');
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute('data-theme', saved === 'dark' ? '' : 'light');
    }
  }, []);

  const Toggle = ({ value, onChange, label, desc }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
        {desc && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>}
      </div>
      <div
        onClick={() => onChange(!value)}
        style={{
          width: 44, height: 24, borderRadius: 999, cursor: 'pointer',
          background: value ? 'var(--primary)' : 'var(--bg-tertiary)',
          transition: 'background 0.2s', position: 'relative', flexShrink: 0,
        }}
      >
        <div style={{
          width: 18, height: 18, borderRadius: '50%', background: 'white',
          position: 'absolute', top: 3, transition: 'left 0.2s',
          left: value ? 23 : 3, boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
        }} />
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Settings</span>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* Theme */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Appearance</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {['dark', 'light'].map((t) => (
              <button
                key={t}
                onClick={() => handleThemeChange(t)}
                style={{
                  flex: 1, padding: '12px 8px', borderRadius: 'var(--radius-md)',
                  border: `2px solid ${theme === t ? 'var(--primary)' : 'var(--border)'}`,
                  background: theme === t ? 'var(--bg-glass-light)' : 'transparent',
                  cursor: 'pointer', color: 'var(--text)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  transition: 'all 0.2s', fontSize: 13, fontWeight: theme === t ? 600 : 400,
                }}
              >
                <span style={{ fontSize: 24 }}>{t === 'dark' ? '🌙' : '☀️'}</span>
                {t === 'dark' ? 'Dark' : 'Light'}
              </button>
            ))}
          </div>
        </div>

        {/* Notification settings */}
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Notifications</div>
          <Toggle
            label="Message notifications"
            desc="Browser notifications for new messages"
            value={notifications}
            onChange={setNotifications}
          />
          <Toggle
            label="Sound effects"
            desc="Play sounds for new messages"
            value={sounds}
            onChange={setSounds}
          />
        </div>

        {/* Account section */}
        <div style={{ marginTop: 20, padding: '16px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} className="avatar avatar-sm" />
              : <div className="avatar avatar-sm">{user?.name?.[0]}</div>
            }
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
            </div>
          </div>
          <button className="btn btn-danger" style={{ width: '100%' }} onClick={() => { logout(); onClose(); }}>
            Sign Out
          </button>
        </div>

        <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
          Connect With MSG APP ❤️
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
