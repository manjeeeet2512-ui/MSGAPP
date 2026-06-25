const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  avatar: { type: String, default: '' },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  inviteCode: { type: String, unique: true },
}, { timestamps: true });

groupSchema.index({ members: 1 });
groupSchema.index({ name: 'text' });

module.exports = mongoose.model('Group', groupSchema);
