const jwt = require('jsonwebtoken');
const User = require('../models/User');

const onlineUsers = new Map(); // userId -> socketId

const initSocket = (io) => {
  // Auth middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('No token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Auth failed'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);

    // Update online status
    await User.findByIdAndUpdate(userId, { online: true, socketId: socket.id });
    socket.broadcast.emit('user:online', { userId, online: true });

    console.log(`🟢 ${socket.user.name} connected [${socket.id}]`);

    // ─── Join chat rooms ─────────────────────────────────────────
    socket.on('join:chat', (chatId) => {
      socket.join(chatId);
    });

    socket.on('leave:chat', (chatId) => {
      socket.leave(chatId);
    });

    socket.on('join:group', (groupId) => {
      socket.join(groupId);
    });

    // ─── 1:1 Messaging ──────────────────────────────────────────
    socket.on('message:send', async (data) => {
      const { chatId, message } = data;
      // Deliver to everyone in the chat room
      socket.to(chatId).emit('message:receive', { chatId, message });

      // Mark delivered if recipient is online
      const chat = message.sender;
      io.to(chatId).emit('message:delivered', { chatId, messageId: message._id });
    });

    socket.on('message:seen', (data) => {
      const { chatId, messageId, seenBy } = data;
      socket.to(chatId).emit('message:seen', { chatId, messageId, seenBy });
    });

    socket.on('message:delete', (data) => {
      const { chatId, messageId } = data;
      io.to(chatId).emit('message:delete', { chatId, messageId });
    });

    // ─── Group Messaging ─────────────────────────────────────────
    socket.on('group:message', (data) => {
      const { groupId, message } = data;
      socket.to(groupId).emit('group:message', { groupId, message });
    });

    // ─── Typing Indicators ───────────────────────────────────────
    socket.on('typing:start', (data) => {
      socket.to(data.chatId || data.groupId).emit('typing:start', {
        userId,
        name: socket.user.name,
        chatId: data.chatId,
        groupId: data.groupId,
      });
    });

    socket.on('typing:stop', (data) => {
      socket.to(data.chatId || data.groupId).emit('typing:stop', {
        userId,
        chatId: data.chatId,
        groupId: data.groupId,
      });
    });

    // ─── WebRTC Signaling ─────────────────────────────────────────
    socket.on('call:initiate', (data) => {
      const { targetUserId, callType, offer, callerInfo } = data;
      const targetSocketId = onlineUsers.get(targetUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('call:incoming', {
          callerId: userId,
          callerInfo: { ...callerInfo, name: socket.user.name, avatar: socket.user.avatar },
          callType,
          offer,
        });
      } else {
        socket.emit('call:unavailable', { targetUserId });
      }
    });

    socket.on('call:accept', (data) => {
      const { callerId, answer } = data;
      const callerSocket = onlineUsers.get(callerId);
      if (callerSocket) io.to(callerSocket).emit('call:accepted', { answer, acceptedBy: userId });
    });

    socket.on('call:reject', (data) => {
      const { callerId } = data;
      const callerSocket = onlineUsers.get(callerId);
      if (callerSocket) io.to(callerSocket).emit('call:rejected', { rejectedBy: userId });
    });

    socket.on('call:end', (data) => {
      const { targetUserId } = data;
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) io.to(targetSocket).emit('call:ended', { endedBy: userId });
    });

    socket.on('call:ice-candidate', (data) => {
      const { targetUserId, candidate } = data;
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) io.to(targetSocket).emit('call:ice-candidate', { candidate, from: userId });
    });

    // ─── Disconnection ───────────────────────────────────────────
    socket.on('disconnect', async () => {
      onlineUsers.delete(userId);
      await User.findByIdAndUpdate(userId, { online: false, lastSeen: new Date(), socketId: '' });
      socket.broadcast.emit('user:offline', { userId, lastSeen: new Date() });
      console.log(`🔴 ${socket.user.name} disconnected`);
    });
  });
};

module.exports = initSocket;
