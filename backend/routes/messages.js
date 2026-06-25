const express = require('express');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/messages/:chatId
router.get('/:chatId', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ chatId: req.params.chatId })
      .populate('sender', 'name avatar')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments({ chatId: req.params.chatId });

    // Mark messages as seen
    await Message.updateMany(
      { chatId: req.params.chatId, sender: { $ne: req.user._id }, seen: false },
      { $set: { seen: true }, $addToSet: { seenBy: req.user._id } }
    );

    res.json({
      success: true,
      messages: messages.reverse(),
      hasMore: skip + messages.length < total,
      total,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/messages - Send a message
router.post('/', protect, async (req, res) => {
  try {
    const { chatId, content, type = 'text', fileUrl, fileName, fileSize, replyTo } = req.body;

    if (!chatId) return res.status(400).json({ message: 'chatId required' });

    const message = await Message.create({
      sender: req.user._id,
      chatId,
      content,
      type,
      fileUrl,
      fileName,
      fileSize,
      replyTo,
    });

    await Chat.findByIdAndUpdate(chatId, { lastMessage: message._id, updatedAt: new Date() });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name avatar')
      .populate('replyTo');

    res.status(201).json({ success: true, message: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/messages/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await message.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
