import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const ProfileModal = ({ onClose }) => {
  const { user, updateUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', { name, bio });
      updateUser(data.user);
      toast.success('Profile updated!');
      onClose();
    } catch {
      toast.error('Failed to update profile');
    }
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Your Profile</span>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* Avatar */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div className="avatar-online-wrapper" style={{ display: 'inline-block', position: 'relative' }}>
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} className="avatar avatar-xl" />
              : <div className="avatar avatar-xl">{user?.name?.[0]}</div>
            }
            <div className="online-dot" style={{ width: 14, height: 14, border: '3px solid var(--bg-secondary)' }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
        </div>

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Display Name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Bio</label>
            <textarea
              className="input"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself..."
              rows={3}
              style={{ resize: 'none' }}
              maxLength={200}
            />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right' }}>{bio.length}/200</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

        <button
          className="btn btn-danger"
          style={{ width: '100%', marginTop: 12 }}
          onClick={() => { logout(); onClose(); }}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default ProfileModal;
