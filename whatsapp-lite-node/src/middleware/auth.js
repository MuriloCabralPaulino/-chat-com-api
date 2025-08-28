import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export default async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      console.log('Autenticação falhou: Token ausente');
      return res.status(401).json({ error: 'Token ausente' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);

    if (!user) {
      console.log('Autenticação falhou: Usuário não encontrado');
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    req.user = { id: user._id, username: user.username, name: user.name };
    next();

  } catch (err) {
    // Isso captura erros como token expirado ou inválido
    console.log('Autenticação falhou: Token inválido ou expirado', err.message);
    return res.status(401).json({ error: 'Token inválido' });
  }
}