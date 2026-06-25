const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  avatar: { type: String, default: '' },
  googleId: { type: String, unique: true, sparse: true },
  online: { type: Boolean, default: false },
  lastSeen: { type: Date, default: Date.now },
  bio: { type: String, default: '', maxlength: 200 },
  socketId: { type: String, default: '' },
}, { timestamps: true });

userSchema.index({ email: 1 });
userSchema.index({ name: 'text' });

module.exports = mongoose.model('User', userSchema);
