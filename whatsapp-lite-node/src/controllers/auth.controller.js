import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function register(req, res) {
  try {
    const { username, name, password } = req.body;
    if (!username || !name || !password) {
      return res.status(400).json({ error: 'username, name e password são obrigatórios' });
    }
    const exists = await User.findOne({ username });
    if (exists) return res.status(409).json({ error: 'Usuário já existe' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, name, passwordHash });
    return res.status(201).json({ id: user._id, username: user.username, name: user.name });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao registrar' });
  }
}

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Credenciais inválidas' });
    const token = jwt.sign({ sub: user._id.toString(), username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      token,
      user: { id: user._id, username: user.username, name: user.name }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao autenticar' });
  }
}
