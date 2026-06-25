import React from 'react';
import { formatDistanceToNow } from 'date-fns';

const getOtherParticipant = (chat, currentUserId) =>
  chat.participants?.find((p) => p._id !== currentUserId);

const AvatarDisplay = ({ item, type, currentUserId }) => {
  const other = type === 'chat' ? getOtherParticipant(item, currentUserId) : null;
  const name = type === 'chat' ? other?.name : item.name;
  const avatar = type === 'chat' ? other?.avatar : item.avatar;
  const online = type === 'chat' ? other?.online : false;

  return (
    <div className="avatar-online-wrapper">
      {avatar
        ? <img src={avatar} alt={name} className="avatar" />
        : <div className="avatar">{name?.[0]?.toUpperCase() || '?'}</div>
      }
      {online && <div className="online-dot" />}
    </div>
  );
};

const ChatList = ({ items, type, activeId, currentUserId, onSelect }) => {
  if (!items?.length) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>
          {type === 'group' ? '👥' : '💬'}
        </div>
        <div style={{ fontSize: 14 }}>
          {type === 'group' ? 'No groups yet. Create one!' : 'No chats yet. Search for someone!'}
        </div>
      </div>
    );
  }

  return (
    <div>
      {items.map((item) => {
        const other = type === 'chat' ? getOtherParticipant(item, currentUserId) : null;
        const displayName = type === 'chat' ? other?.name : item.name;
        const lastMsg = item.lastMessage;
        const isActive = item._id === activeId;

        let previewText = 'Start a conversation';
        if (lastMsg) {
          if (lastMsg.type === 'image') previewText = '📷 Photo';
          else if (lastMsg.type === 'file') previewText = '📎 File';
          else if (lastMsg.type === 'audio') previewText = '🎵 Audio';
          else previewText = lastMsg.content || '';
        }

        const timeLabel = item.updatedAt
          ? formatDistanceToNow(new Date(item.updatedAt), { addSuffix: false })
              .replace('about ', '')
              .replace('less than a minute', 'now')
          : '';

        return (
          <div
            key={item._id}
            className={`chat-item ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(item)}
          >
            <AvatarDisplay item={item} type={type} currentUserId={currentUserId} />
            <div className="chat-item-info">
              <div className="chat-item-header">
                <span className="chat-item-name">{displayName}</span>
                <span className="chat-item-time">{timeLabel}</span>
              </div>
              <div className="chat-item-preview">{previewText}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ChatList;
