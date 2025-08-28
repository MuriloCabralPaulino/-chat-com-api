import Message from '../models/Message.js';

export async function getConversation(req, res) {
  const me = req.user.id;
  const other = req.params.userId;

  // Corrigido: Verifica se os IDs existem para evitar o crash
  if (!me || !other) {
    return res.status(400).json({ error: 'IDs de remetente ou destinatário ausentes.' });
  }

  const limit = Math.min(parseInt(req.query.limit || '50'), 200);
  const messages = await Message.find({
    $or: [
      { from: me, to: other },
      { from: other, to: me }
    ]
  }).sort({ createdAt: -1 }).limit(limit);

  return res.json(messages.reverse().map(m => ({
    id: m._id,
    from: m.from,
    to: m.to,
    content: m.content,
    createdAt: m.createdAt,
    readAt: m.readAt
  })));
}