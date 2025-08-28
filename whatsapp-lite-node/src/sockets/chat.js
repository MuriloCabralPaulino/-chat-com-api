import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Message from '../models/Message.js';

export default function attachChatSockets(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) {
        return next(new Error('Token ausente'));
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      
      if (!payload.sub) {
        return next(new Error('ID do usuário ausente no token.'));
      }
      
      socket.userId = payload.sub;
      next();
    } catch (err) {
      next(new Error('Token inválido ou autenticação falhou.'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    socket.join(userId);

    if (userId) {
      await User.findByIdAndUpdate(userId, { online: true });
      socket.broadcast.emit('presence:online', { userId });
      console.log(`Socket conectado: ${userId}`);
    } else {
      console.error('Tentativa de conexão com userId ausente.');
      socket.disconnect(true);
      return;
    }

    socket.on('message:send', async ({ to, content }, ack) => {
      if (!userId || !to || !content) {
        console.error('Dados de mensagem incompletos.');
        return typeof ack === 'function' && ack({ ok: false, error: 'Dados inválidos.' });
      }

      try {
        const msg = await Message.create({
          from: userId,
          to,
          content,
          createdAt: new Date()
        });

        io.to(to).emit('message:new', {
          id: msg._id,
          from: msg.from,
          to: msg.to,
          content: msg.content,
          createdAt: msg.createdAt
        });

        if (typeof ack === 'function') {
          ack({ ok: true, id: msg._id, createdAt: msg.createdAt });
        }
      } catch (err) {
        console.error('Erro ao salvar mensagem:', err);
        if (typeof ack === 'function') {
          ack({ ok: false, error: 'Erro ao salvar mensagem.' });
        }
      }
    });

    socket.on('typing:start', ({ to }) => {
      if (!to) return;
      io.to(to).emit('typing', { from: userId, isTyping: true });
    });

    socket.on('typing:stop', ({ to }) => {
      if (!to) return;
      io.to(to).emit('typing', { from: userId, isTyping: false });
    });

    socket.on('disconnect', async () => {
      if (userId) {
        await User.findByIdAndUpdate(userId, { online: false, lastSeen: new Date() });
        socket.broadcast.emit('presence:offline', { userId, lastSeen: new Date() });
        console.log(`Socket desconectado: ${userId}`);
      }
    });
  });
}