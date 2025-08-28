import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  avatarUrl: { type: String },
  online: { type: Boolean, default: false },
  lastSeen: { type: Date }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
