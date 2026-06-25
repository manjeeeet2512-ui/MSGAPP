import React, { useState } from 'react';
import { format } from 'date-fns';

const MessageBubble = ({ message, isOwn, showAvatar }) => {
  const [imageOpen, setImageOpen] = useState(false);

  const time = message.createdAt ? format(new Date(message.createdAt), 'HH:mm') : '';
  const sender = message.sender;

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div>
            <img
              src={message.fileUrl}
              alt="Image"
              style={{
                maxWidth: 280, maxHeight: 280, borderRadius: 10,
                cursor: 'zoom-in', display: 'block', objectFit: 'cover',
              }}
              onClick={() => setImageOpen(true)}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            {message.content && (
              <div style={{ marginTop: 6, fontSize: 14 }}>{message.content}</div>
            )}
          </div>
        );
      case 'file':
        return (
          <a
            href={message.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="message-file"
          >
            <span style={{ fontSize: 28 }}>📎</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
                {message.fileName || 'File'}
              </div>
              {message.fileSize && (
                <div style={{ fontSize: 11, opacity: 0.7 }}>
                  {(message.fileSize / 1024).toFixed(1)} KB
                </div>
              )}
            </div>
            <span style={{ marginLeft: 'auto', fontSize: 18 }}>⬇</span>
          </a>
        );
      case 'audio':
        return (
          <audio controls style={{ width: 220, height: 36 }}>
            <source src={message.fileUrl} />
          </audio>
        );
      case 'system':
        return (
          <div style={{
            textAlign: 'center', fontSize: 12, color: 'var(--text-muted)',
            fontStyle: 'italic', padding: '4px 12px',
          }}>{message.content}</div>
        );
      default:
        return (
          <div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
            {message.content}
          </div>
        );
    }
  };

  if (message.type === 'system') {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', padding: '4px 16px',
      }}>
        <div style={{
          background: 'var(--bg-tertiary)', borderRadius: 999, padding: '4px 14px',
          fontSize: 12, color: 'var(--text-muted)',
        }}>{message.content}</div>
      </div>
    );
  }

  return (
    <>
      <div className={`message-row ${isOwn ? 'own' : ''}`}>
        {/* Avatar (group chats) */}
        {showAvatar && !isOwn ? (
          <div className="avatar-online-wrapper">
            {sender?.avatar
              ? <img src={sender.avatar} alt={sender.name} className="avatar avatar-sm" />
              : <div className="avatar avatar-sm">{sender?.name?.[0]}</div>
            }
          </div>
        ) : !isOwn && showAvatar === false ? (
          <div style={{ width: 32, flexShrink: 0 }} />
        ) : null}

        <div style={{ maxWidth: '65%' }}>
          {/* Sender name in group */}
          {showAvatar && !isOwn && (
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--primary-light)', marginBottom: 3, paddingLeft: 2 }}>
              {sender?.name}
            </div>
          )}

          <div className={`message-bubble ${isOwn ? 'outgoing' : 'incoming'}`}>
            {renderContent()}
            <div className="message-meta">
              <span>{time}</span>
              {isOwn && (
                <span style={{ fontSize: 13 }}>
                  {message.seen ? '✓✓' : message.delivered ? '✓✓' : '✓'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image preview modal */}
      {imageOpen && (
        <div className="image-preview-modal" onClick={() => setImageOpen(false)}>
          <img src={message.fileUrl} alt="Preview" />
        </div>
      )}
    </>
  );
};

export default MessageBubble;
