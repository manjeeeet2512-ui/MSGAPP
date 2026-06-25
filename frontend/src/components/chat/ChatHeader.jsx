import React, { useState } from 'react';
import { useCall } from '../../context/CallContext';
import { formatDistanceToNow } from 'date-fns';

const ChatHeader = ({ activeChat, otherUser, onBack }) => {
  const { initiateCall } = useCall();
  const [showInfo, setShowInfo] = useState(false);

  if (!activeChat) return null;

  const isGroup = activeChat.type === 'group';
  const group = activeChat.data;

  const name = isGroup ? group.name : otherUser?.name;
  const avatar = isGroup ? group.avatar : otherUser?.avatar;
  const online = !isGroup && otherUser?.online;
  const memberCount = isGroup ? group.members?.length : null;

  const statusText = isGroup
    ? `${memberCount} member${memberCount !== 1 ? 's' : ''}`
    : online
    ? 'Online'
    : otherUser?.lastSeen
    ? `Last seen ${formatDistanceToNow(new Date(otherUser.lastSeen), { addSuffix: true })}`
    : 'Offline';

  return (
    <div className="chat-header">
      {/* Mobile back button */}
      <button
        className="btn-icon"
        onClick={onBack}
        style={{ display: 'none' }}
        id="mobile-back"
      >←</button>

      {/* Avatar */}
      <div className="avatar-online-wrapper" style={{ cursor: 'pointer' }} onClick={() => setShowInfo(!showInfo)}>
        {avatar
          ? <img src={avatar} alt={name} className="avatar" />
          : <div className="avatar">{name?.[0]?.toUpperCase()}</div>
        }
        {online && <div className="online-dot" />}
      </div>

      {/* Name + status */}
      <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => setShowInfo(!showInfo)}>
        <div style={{ fontWeight: 700, fontSize: 15 }} className="truncate">{name}</div>
        <div style={{
          fontSize: 12,
          color: online ? 'var(--success)' : 'var(--text-muted)',
        }}>{statusText}</div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 4 }}>
        {!isGroup && (
          <>
            <button
              className="btn-icon"
              title="Voice call"
              onClick={() => initiateCall(otherUser, 'voice')}
              style={{ fontSize: 18 }}
            >📞</button>
            <button
              className="btn-icon"
              title="Video call"
              onClick={() => initiateCall(otherUser, 'video')}
              style={{ fontSize: 18 }}
            >📹</button>
          </>
        )}
        <button className="btn-icon" title="Search messages" style={{ fontSize: 18 }}>🔍</button>
        <button className="btn-icon" title="More options" style={{ fontSize: 20 }}>⋮</button>
      </div>

      {/* Info panel */}
      {showInfo && (
        <div style={{
          position: 'absolute', top: '100%', right: 16, zIndex: 20,
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 20, minWidth: 260,
          boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            {avatar
              ? <img src={avatar} alt={name} className="avatar avatar-xl" style={{ margin: '0 auto 12px' }} />
              : <div className="avatar avatar-xl" style={{ margin: '0 auto 12px' }}>{name?.[0]}</div>
            }
            <div style={{ fontWeight: 700, fontSize: 16 }}>{name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {isGroup ? `${memberCount} members` : otherUser?.email}
            </div>
          </div>
          {isGroup && (
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Members</div>
              {group.members?.slice(0, 5).map(m => (
                <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  {m.avatar
                    ? <img src={m.avatar} alt={m.name} className="avatar avatar-sm" />
                    : <div className="avatar avatar-sm">{m.name?.[0]}</div>
                  }
                  <span style={{ fontSize: 13 }}>{m.name}</span>
                  {m._id === group.admin?._id && (
                    <span style={{ fontSize: 10, background: 'var(--primary)', color: 'white', borderRadius: 4, padding: '1px 6px' }}>Admin</span>
                  )}
                </div>
              ))}
            </div>
          )}
          <button
            style={{ position: 'absolute', top: 10, right: 10 }}
            className="btn-icon"
            onClick={() => setShowInfo(false)}
          >✕</button>
        </div>
      )}
    </div>
  );
};

export default ChatHeader;
