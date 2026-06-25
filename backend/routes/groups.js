const express = require('express');
const Group = require('../models/Group');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const crypto = require('crypto');

const router = express.Router();

// GET /api/groups - Get my groups
router.get('/', protect, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('members', 'name avatar online')
      .populate('admin', 'name avatar')
      .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'name avatar' } })
      .sort({ updatedAt: -1 });
    res.json({ success: true, groups });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/groups - Create group
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });

    const allMembers = [...new Set([...( members || []), req.user._id.toString()])];
    const inviteCode = crypto.randomBytes(8).toString('hex');

    const group = await Group.create({
      name,
      description,
      admin: req.user._id,
      members: allMembers,
      inviteCode,
    });

    const populated = await Group.findById(group._id)
      .populate('members', 'name avatar online')
      .populate('admin', 'name avatar');

    res.status(201).json({ success: true, group: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/groups/:id/messages
router.get('/:id/messages', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 30;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ groupId: req.params.id })
      .populate('sender', 'name avatar')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments({ groupId: req.params.id });

    res.json({
      success: true,
      messages: messages.reverse(),
      hasMore: skip + messages.length < total,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/groups/:id/messages
router.post('/:id/messages', protect, async (req, res) => {
  try {
    const { content, type = 'text', fileUrl, fileName, fileSize } = req.body;

    const message = await Message.create({
      sender: req.user._id,
      groupId: req.params.id,
      content,
      type,
      fileUrl,
      fileName,
      fileSize,
    });

    await Group.findByIdAndUpdate(req.params.id, { lastMessage: message._id, updatedAt: new Date() });

    const populated = await Message.findById(message._id).populate('sender', 'name avatar');
    res.status(201).json({ success: true, message: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/groups/:id - Update group
router.put('/:id', protect, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can update' });
    }

    const { name, description, avatar } = req.body;
    const updated = await Group.findByIdAndUpdate(
      req.params.id,
      { name, description, avatar },
      { new: true }
    ).populate('members', 'name avatar online').populate('admin', 'name avatar');

    res.json({ success: true, group: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/groups/:id/members - Add member
router.post('/:id/members', protect, async (req, res) => {
  try {
    const { userId } = req.body;
    const updated = await Group.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: userId } },
      { new: true }
    ).populate('members', 'name avatar online').populate('admin', 'name avatar');
    res.json({ success: true, group: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/groups/:id/members/:userId - Remove member
router.delete('/:id/members/:userId', protect, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (group.admin.toString() !== req.user._id.toString() && req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Group.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: req.params.userId } },
      { new: true }
    ).populate('members', 'name avatar online').populate('admin', 'name avatar');
    res.json({ success: true, group: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
