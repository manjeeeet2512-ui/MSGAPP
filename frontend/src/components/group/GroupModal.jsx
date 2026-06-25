import React, { useState, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const GroupModal = ({ onClose }) => {
  const { createGroup, selectChat } = useChat();
  const [step, setStep] = useState(1); // 1: details, 2: members
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!searchQ.trim()) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      const { data } = await api.get(`/users/search?q=${searchQ}`);
      setSearchResults(data.users);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQ]);

  const toggleMember = (u) => {
    setSelectedMembers((prev) =>
      prev.find((m) => m._id === u._id) ? prev.filter((m) => m._id !== u._id) : [...prev, u]
    );
  };

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Group name required');
    setCreating(true);
    try {
      const group = await createGroup({
        name,
        description,
        members: selectedMembers.map((m) => m._id),
      });
      if (group) {
        await selectChat('group', group);
        toast.success(`Group "${name}" created!`);
        onClose();
      }
    } catch {
      toast.error('Failed to create group');
    }
    setCreating(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">
            {step === 1 ? 'New Group' : 'Add Members'}
          </span>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        {step === 1 ? (
          <div>
            {/* Group icon placeholder */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div className="avatar avatar-xl" style={{ margin: '0 auto', fontSize: 36, cursor: 'pointer' }}>
                👥
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>Group Icon</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Group Name *</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Team Alpha, Family, Friends" />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Description</label>
                <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's this group about?" rows={2} style={{ resize: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => name.trim() ? setStep(2) : toast.error('Name required')}>
                Next: Add Members
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Selected members */}
            {selectedMembers.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                {selectedMembers.map((m) => (
                  <div key={m._id} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'var(--bg-glass-light)', border: '1px solid var(--border-active)',
                    borderRadius: 999, padding: '4px 10px', fontSize: 13,
                  }}>
                    {m.avatar
                      ? <img src={m.avatar} alt={m.name} style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }} />
                      : <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'white' }}>{m.name[0]}</div>
                    }
                    {m.name}
                    <span style={{ cursor: 'pointer', color: 'var(--text-muted)', fontSize: 12 }} onClick={() => toggleMember(m)}>✕</span>
                  </div>
                ))}
              </div>
            )}

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
              <input className="input" style={{ paddingLeft: 38 }} placeholder="Search people to add…" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
            </div>

            <div style={{ maxHeight: 240, overflowY: 'auto' }}>
              {searchResults.map((u) => {
                const selected = selectedMembers.find((m) => m._id === u._id);
                return (
                  <div
                    key={u._id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '8px',
                      borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      background: selected ? 'var(--bg-glass-light)' : 'transparent',
                      border: selected ? '1px solid var(--border-active)' : '1px solid transparent',
                      marginBottom: 4, transition: 'all 0.15s',
                    }}
                    onClick={() => toggleMember(u)}
                  >
                    {u.avatar
                      ? <img src={u.avatar} alt={u.name} className="avatar avatar-sm" />
                      : <div className="avatar avatar-sm">{u.name[0]}</div>
                    }
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.email}</div>
                    </div>
                    <div style={{
                      width: 22, height: 22, borderRadius: '50%',
                      background: selected ? 'var(--primary)' : 'var(--bg-tertiary)',
                      border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, color: 'white', transition: 'all 0.15s',
                    }}>
                      {selected ? '✓' : ''}
                    </div>
                  </div>
                );
              })}
              {!searchQ && (
                <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>
                  Search to find people
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCreate} disabled={creating}>
                {creating ? 'Creating…' : `Create Group${selectedMembers.length ? ` (${selectedMembers.length})` : ''}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupModal;
