import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import ChatList from './ChatList';
import UserSearch from './UserSearch';
import GroupModal from '../group/GroupModal';
import ProfileModal from './ProfileModal';
import SettingsModal from './SettingsModal';
import { formatDistanceToNow } from 'date-fns';

const Sidebar = ({ onChatSelect }) => {
  const { user, logout } = useAuth();
  const { chats, groups, selectChat, activeChat, startNewChat } = useChat();
  const [tab, setTab] = useState('chats'); // chats | groups
  const [showSearch, setShowSearch] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSelectChat = async (type, data) => {
    await selectChat(type, data);
    onChatSelect?.();
  };

  const handleStartChat = async (targetUser) => {
    const chat = await startNewChat(targetUser._id);
    if (chat) {
      await handleSelectChat('chat', chat);
      setShowSearch(false);
    }
  };

  const tabs = [
    { id: 'chats', label: 'Chats', icon: '💬', count: chats.length },
    { id: 'groups', label: 'Groups', icon: '👥', count: groups.length },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="logo">MSG APP</div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="btn-icon"
            title="New Chat"
            onClick={() => setShowSearch(true)}
            style={{ fontSize: 20 }}
          >🔍</button>
          <button
            className="btn-icon"
            title="New Group"
            onClick={() => setShowNewGroup(true)}
            style={{ fontSize: 20 }}
          >👥</button>
          <button
            className="btn-icon"
            title="Settings"
            onClick={() => setShowSettings(true)}
            style={{ fontSize: 20 }}
          >⚙️</button>
        </div>
      </div>

      {/* User profile bar */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 16px',
          borderBottom: '1px solid var(--border)',
          cursor: 'pointer',
          transition: 'background var(--transition)',
        }}
        onClick={() => setShowProfile(true)}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-glass-light)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <div className="avatar-online-wrapper">
          {user?.avatar
            ? <img src={user.avatar} alt={user.name} className="avatar avatar-sm" />
            : <div className="avatar avatar-sm">{user?.name?.[0]}</div>
          }
          <div className="online-dot" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }} className="truncate">{user?.name}</div>
          <div style={{ fontSize: 11, color: 'var(--success)' }}>● Online</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-nav">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span>{t.icon}</span>
            {t.label}
            {t.count > 0 && (
              <span style={{
                fontSize: 10, background: tab === t.id ? 'var(--primary)' : 'var(--bg-tertiary)',
                color: tab === t.id ? 'white' : 'var(--text-muted)',
                borderRadius: 10, padding: '1px 5px', fontWeight: 600,
              }}>{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Chat list */}
      <div className="scroll-list">
        {tab === 'chats' ? (
          <ChatList
            items={chats}
            type="chat"
            activeId={activeChat?.type === 'chat' ? activeChat.data._id : null}
            currentUserId={user?._id}
            onSelect={(chat) => handleSelectChat('chat', chat)}
          />
        ) : (
          <ChatList
            items={groups}
            type="group"
            activeId={activeChat?.type === 'group' ? activeChat.data._id : null}
            currentUserId={user?._id}
            onSelect={(group) => handleSelectChat('group', group)}
          />
        )}
      </div>

      {/* Modals */}
      {showSearch && (
        <UserSearch
          onClose={() => setShowSearch(false)}
          onSelectUser={handleStartChat}
        />
      )}
      {showNewGroup && (
        <GroupModal onClose={() => setShowNewGroup(false)} />
      )}
      {showProfile && (
        <ProfileModal onClose={() => setShowProfile(false)} />
      )}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
};

export default Sidebar;
