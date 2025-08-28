import User from '../models/User.js';

export async function listUsers(req, res) {
  const me = req.user.id;
  const users = await User.find({ _id: { $ne: me } }, { passwordHash: 0 }).sort({ online: -1, name: 1 });
  return res.json(users.map(u => ({
    id: u._id,
    username: u.username,
    name: u.name,
    avatarUrl: u.avatarUrl,
    online: u.online,
    lastSeen: u.lastSeen
  })));
}
