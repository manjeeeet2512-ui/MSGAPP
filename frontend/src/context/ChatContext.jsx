import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getSocket } from '../utils/socket';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeChat, setActiveChat] = useState(null); // { type: 'chat'|'group', data: {...} }
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const typingTimers = useRef({});

  const fetchChats = useCallback(async () => {
    try {
      const [chatRes, groupRes] = await Promise.all([
        api.get('/chats'),
        api.get('/groups'),
      ]);
      setChats(chatRes.data.chats);
      setGroups(groupRes.data.groups);
    } catch {}
  }, []);

  useEffect(() => {
    if (user) fetchChats();
  }, [user, fetchChats]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user) return;

    const handlers = {
      'message:receive': ({ chatId, message }) => {
        if (activeChat?.type === 'chat' && activeChat.data._id === chatId) {
          setMessages((prev) => [...prev, message]);
        }
        updateChatLastMessage(chatId, message);
      },
      'group:message': ({ groupId, message }) => {
        if (activeChat?.type === 'group' && activeChat.data._id === groupId) {
          setMessages((prev) => [...prev, message]);
        }
        updateGroupLastMessage(groupId, message);
      },
      'message:delete': ({ chatId, messageId }) => {
        setMessages((prev) => prev.filter((m) => m._id !== messageId));
      },
      'typing:start': ({ userId, name, chatId, groupId }) => {
        const key = chatId || groupId;
        setTypingUsers((prev) => ({ ...prev, [key]: { ...prev[key], [userId]: name } }));
      },
      'typing:stop': ({ userId, chatId, groupId }) => {
        const key = chatId || groupId;
        setTypingUsers((prev) => {
          const updated = { ...prev[key] };
          delete updated[userId];
          return { ...prev, [key]: updated };
        });
      },
      'user:online': ({ userId }) => {
        setOnlineUsers((prev) => new Set([...prev, userId]));
        updateUserStatus(userId, true);
      },
      'user:offline': ({ userId, lastSeen }) => {
        setOnlineUsers((prev) => { const s = new Set(prev); s.delete(userId); return s; });
        updateUserStatus(userId, false, lastSeen);
      },
    };

    Object.entries(handlers).forEach(([evt, fn]) => socket.on(evt, fn));
    return () => Object.entries(handlers).forEach(([evt, fn]) => socket.off(evt, fn));
  }, [user, activeChat]);

  const updateChatLastMessage = (chatId, message) => {
    setChats((prev) =>
      prev.map((c) => c._id === chatId ? { ...c, lastMessage: message, updatedAt: new Date() } : c)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    );
  };

  const updateGroupLastMessage = (groupId, message) => {
    setGroups((prev) =>
      prev.map((g) => g._id === groupId ? { ...g, lastMessage: message, updatedAt: new Date() } : g)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    );
  };

  const updateUserStatus = (userId, online, lastSeen) => {
    setChats((prev) =>
      prev.map((c) => ({
        ...c,
        participants: c.participants.map((p) =>
          p._id === userId ? { ...p, online, lastSeen: lastSeen || p.lastSeen } : p
        ),
      }))
    );
  };

  const selectChat = useCallback(async (type, data, pg = 1) => {
    setLoading(true);
    setMessages([]);
    setPage(1);
    setActiveChat({ type, data });

    const socket = getSocket();
    if (socket) {
      if (type === 'chat') socket.emit('join:chat', data._id);
      else socket.emit('join:group', data._id);
    }

    try {
      const endpoint = type === 'chat' ? `/messages/${data._id}` : `/groups/${data._id}/messages`;
      const res = await api.get(endpoint, { params: { page: pg, limit: 30 } });
      setMessages(res.data.messages);
      setHasMore(res.data.hasMore);
    } catch {}
    setLoading(false);
  }, []);

  const loadMoreMessages = useCallback(async () => {
    if (!activeChat || !hasMore) return;
    const nextPage = page + 1;
    const endpoint = activeChat.type === 'chat'
      ? `/messages/${activeChat.data._id}`
      : `/groups/${activeChat.data._id}/messages`;
    try {
      const res = await api.get(endpoint, { params: { page: nextPage, limit: 30 } });
      setMessages((prev) => [...res.data.messages, ...prev]);
      setHasMore(res.data.hasMore);
      setPage(nextPage);
    } catch {}
  }, [activeChat, hasMore, page]);

  const sendMessage = useCallback(async (content, type = 'text', extras = {}) => {
    if (!activeChat) return;
    const socket = getSocket();

    try {
      let res;
      if (activeChat.type === 'chat') {
        res = await api.post('/messages', {
          chatId: activeChat.data._id,
          content, type, ...extras,
        });
        const msg = res.data.message;
        setMessages((prev) => [...prev, msg]);
        updateChatLastMessage(activeChat.data._id, msg);
        socket?.emit('message:send', { chatId: activeChat.data._id, message: msg });
      } else {
        res = await api.post(`/groups/${activeChat.data._id}/messages`, { content, type, ...extras });
        const msg = res.data.message;
        setMessages((prev) => [...prev, msg]);
        updateGroupLastMessage(activeChat.data._id, msg);
        socket?.emit('group:message', { groupId: activeChat.data._id, message: msg });
      }
    } catch (err) {
      console.error('Send message error:', err);
    }
  }, [activeChat]);

  const emitTyping = useCallback((isTyping) => {
    if (!activeChat) return;
    const socket = getSocket();
    const key = activeChat.type === 'chat' ? 'chatId' : 'groupId';
    socket?.emit(isTyping ? 'typing:start' : 'typing:stop', { [key]: activeChat.data._id });
  }, [activeChat]);

  const startNewChat = async (userId) => {
    try {
      const res = await api.post('/chats', { userId });
      const chat = res.data.chat;
      setChats((prev) => {
        const exists = prev.find((c) => c._id === chat._id);
        return exists ? prev : [chat, ...prev];
      });
      return chat;
    } catch {}
  };

  const createGroup = async (groupData) => {
    try {
      const res = await api.post('/groups', groupData);
      setGroups((prev) => [res.data.group, ...prev]);
      return res.data.group;
    } catch {}
  };

  return (
    <ChatContext.Provider value={{
      chats, groups, activeChat, messages, typingUsers, onlineUsers,
      loading, hasMore,
      fetchChats, selectChat, sendMessage, emitTyping,
      startNewChat, createGroup, loadMoreMessages,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be inside ChatProvider');
  return ctx;
};
