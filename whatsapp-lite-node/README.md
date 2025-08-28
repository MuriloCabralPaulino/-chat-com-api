# WhatsApp Lite (Node.js + Express + Socket.IO + MongoDB)

Um chat em tempo real estilo WhatsApp (MVP) com autenticação JWT, lista de usuários, conversas 1:1, status online, indicador de digitando e histórico de mensagens.

## Requisitos
- Node.js LTS (>= 18)
- npm
- MongoDB (local ou Docker)
  - Docker opcional: `docker run -d --name mongo -p 27017:27017 mongo:7`

## Como rodar (passo a passo)
1. **Baixe e extraia este projeto**.
2. Dentro da pasta, crie o arquivo `.env` (você pode copiar de `.env.example` e ajustar as variáveis):
   - `PORT=3000`
   - `MONGO_URI=mongodb://localhost:27017/whatsapp_lite` (ou sua URI Atlas)
   - `JWT_SECRET` (coloque um valor forte)
   - `CLIENT_ORIGIN=http://localhost:3000`
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Suba o MongoDB:
   - Local: instale e rode o serviço **ou**
   - Docker: `docker run -d --name mongo -p 27017:27017 mongo:7`
5. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run dev
   ```
6. Acesse o front-end: abra `http://localhost:3000` no navegador.

## Rotas principais (REST)
- `POST /api/auth/register` — body: `{ "username": "murilo", "name": "Murilo", "password": "123456" }`
- `POST /api/auth/login` — body: `{ "username": "murilo", "password": "123456" }` → retorna `{ token, user }`
- `GET /api/users` — header: `Authorization: Bearer <token>` → lista outros usuários
- `GET /api/messages/:userId` — header: `Authorization: Bearer <token>` → histórico da conversa com `userId`

## Eventos Socket.IO
- Cliente envia `auth: { token }` na conexão.
- `message:send` → `{ to, content }`
- `typing:start` → `{ to }`
- `typing:stop` → `{ to }`
- Broadcasts recebidos:
  - `presence:online` / `presence:offline` — `{ userId, lastSeen? }`
  - `message:new` — nova mensagem recebida
  - `typing` — `{ from, isTyping }`

## Estrutura
```
/src
  index.js
  config/db.js
  models/User.js
  models/Message.js
  middleware/auth.js
  controllers/*.js
  routes/*.js
  sockets/chat.js
/public
  index.html
  styles.css
  app.js
```

## Observação
Este é um MVP didático. Para produção: validações mais robustas, refresh tokens, paginação de mensagens, upload de mídia, etc.
