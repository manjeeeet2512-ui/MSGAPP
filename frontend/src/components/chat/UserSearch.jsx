import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';

const UserSearch = ({ onClose, onSelectUser }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!query.trim()) { setResults([]); return; }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
        setResults(data.users);
      } catch {}
      setLoading(false);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">New Conversation</span>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div style={{ position: 'relative', marginBottom: 16 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
          <input
            ref={inputRef}
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Search by name or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div style={{ maxHeight: 320, overflowY: 'auto' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>Searching…</div>
          )}
          {!loading && results.length === 0 && query && (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
              No users found for "{query}"
            </div>
          )}
          {results.map((u) => (
            <div
              key={u._id}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 8px', borderRadius: 'var(--radius-md)',
                cursor: 'pointer', transition: 'background var(--transition)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-glass-light)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              onClick={() => onSelectUser(u)}
            >
              <div className="avatar-online-wrapper">
                {u.avatar
                  ? <img src={u.avatar} alt={u.name} className="avatar" />
                  : <div className="avatar">{u.name[0]}</div>
                }
                {u.online && <div className="online-dot" />}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 11, color: u.online ? 'var(--success)' : 'var(--text-muted)' }}>
                {u.online ? '● Online' : 'Offline'}
              </div>
            </div>
          ))}
          {!query && (
            <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>👤</div>
              <div>Search for someone to chat with</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserSearch;
