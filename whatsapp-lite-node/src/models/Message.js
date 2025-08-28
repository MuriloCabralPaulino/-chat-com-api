import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  content: { type: String, required: true },
  readAt: { type: Date }
}, { timestamps: true });

messageSchema.index({ createdAt: -1 });

export default mongoose.model('Message', messageSchema);
