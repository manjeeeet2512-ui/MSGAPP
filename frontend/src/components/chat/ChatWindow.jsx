import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { useCall } from '../../context/CallContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import ChatHeader from './ChatHeader';

const ChatWindow = ({ onBack }) => {
  const { activeChat, messages, typingUsers, loading, hasMore, loadMoreMessages } = useChat();
  const { user } = useAuth();
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Scroll to bottom on new message
  useEffect(() => {
    if (autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, autoScroll]);

  // Detect scroll to top for infinite load
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (el.scrollTop < 60 && hasMore && !loading) loadMoreMessages();
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    setAutoScroll(isNearBottom);
  }, [hasMore, loading, loadMoreMessages]);

  const chatKey = activeChat?.data?._id;
  const typingInChat = typingUsers[chatKey] || {};
  const typingNames = Object.values(typingInChat).filter(Boolean);

  const getOtherUser = () => {
    if (activeChat?.type !== 'chat') return null;
    return activeChat.data.participants?.find((p) => p._id !== user?._id);
  };

  const otherUser = getOtherUser();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <ChatHeader
        activeChat={activeChat}
        otherUser={otherUser}
        onBack={onBack}
      />

      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        style={{
          flex: 1, overflowY: 'auto', padding: '12px 0',
          display: 'flex', flexDirection: 'column', gap: 2,
        }}
      >
        {/* Load more indicator */}
        {loading && (
          <div style={{ textAlign: 'center', padding: 12 }}>
            <div style={{ display: 'inline-flex', gap: 4 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: 'var(--primary)', opacity: 0.6,
                  animation: `typingBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}

        {hasMore && !loading && (
          <div style={{ textAlign: 'center', padding: 8 }}>
            <button
              onClick={loadMoreMessages}
              style={{
                padding: '6px 16px', borderRadius: 999,
                background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12,
              }}
            >Load earlier messages</button>
          </div>
        )}

        {messages.length === 0 && !loading && (
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 12,
            color: 'var(--text-muted)', padding: 32, marginTop: 40,
          }}>
            <div style={{ fontSize: 48 }}>👋</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Say hello! Manjeet
            </div>
            <div style={{ fontSize: 13 }}>
              {activeChat?.type === 'chat'
                ? `Start your conversation with ${otherUser?.name}`
                : `Welcome to ${activeChat?.data?.name}`}
            </div>
          </div>
        )}

        {messages.map((msg, i) => {
          const isOwn = msg.sender?._id === user?._id || msg.sender === user?._id;
          const prevMsg = messages[i - 1];
          const showAvatar = !isOwn && (
            !prevMsg ||
            (prevMsg.sender?._id || prevMsg.sender) !== (msg.sender?._id || msg.sender)
          );

          return (
            <MessageBubble
              key={msg._id}
              message={msg}
              isOwn={isOwn}
              showAvatar={showAvatar && activeChat?.type === 'group'}
            />
          );
        })}

        {/* Typing indicator */}
        {typingNames.length > 0 && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span /><span /><span />
            </div>
            <span>
              {typingNames.join(', ')} {typingNames.length === 1 ? 'is' : 'are'} typing…
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatWindow;
