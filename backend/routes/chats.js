const express = require('express');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/chats - Get all chats for current user
router.get('/', protect, async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user._id })
      .populate('participants', 'name email avatar online lastSeen')
      .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'name avatar' } })
      .sort({ updatedAt: -1 });

    res.json({ success: true, chats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/chats - Create or get existing chat
router.post('/', protect, async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId required' });

    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, userId], $size: 2 },
    })
      .populate('participants', 'name email avatar online lastSeen')
      .populate('lastMessage');

    if (chat) return res.json({ success: true, chat });

    chat = await Chat.create({ participants: [req.user._id, userId] });
    chat = await Chat.findById(chat._id)
      .populate('participants', 'name email avatar online lastSeen')
      .populate('lastMessage');

    res.status(201).json({ success: true, chat });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/chats/:id - Clear chat messages
router.delete('/:id/messages', protect, async (req, res) => {
  try {
    await Message.deleteMany({ chatId: req.params.id });
    res.json({ success: true, message: 'Chat cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
