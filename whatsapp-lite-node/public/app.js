let token = null;
let me = null;
let currentPeer = null;
let socket = null;

const $ = (sel) => document.querySelector(sel);
const userList = $("#userList");
const messagesEl = $("#messages");
const typingEl = $("#typing");
const chatHeader = $("#chatHeader");

async function register() {
  const username = $("#username").value.trim();
  const name = $("#name").value.trim();
  const password = $("#password").value;
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, name, password })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.error || 'Erro ao registrar');
  alert('Registrado! Agora faça login.');
}

async function login() {
  const username = $("#username").value.trim();
  const password = $("#password").value;
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.error || 'Erro ao logar');
  
  token = data.token;
  me = data.user;
  $("#me").textContent = `Logado como: ${me.name} (@${me.username})`;
  
  await loadUsers();
  connectSocket();
  
  $("#messageInput").disabled = false;
  $("#sendBtn").disabled = false;
}

async function loadUsers() {
  const res = await fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } });
  const users = await res.json();
  userList.innerHTML = '';
  for (const u of users) {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="user-info">
        <span class="status-dot ${u.online ? 'online-dot' : 'offline-dot'}"></span>
        <div>
          <div><strong>${u.name}</strong> @${u.username}</div>
          <div class="${u.online ? 'online' : 'offline'}">
            ${u.online ? 'online' : (u.lastSeen ? ('visto ' + new Date(u.lastSeen).toLocaleString()) : 'offline')}
          </div>
        </div>
      </div>
    `;
    li.onclick = () => openChat(u);
    userList.appendChild(li);
  }
}

async function openChat(user) {
  currentPeer = user;
  chatHeader.textContent = `Conversando com ${user.name} (@${user.username})`;

  if (!token) {
    console.error('Token ausente, não é possível carregar a conversa.');
    alert('Você não está logado ou a sessão expirou.');
    return;
  }
  
  const res = await fetch(`/api/messages/${user._id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const msgs = await res.json();
  messagesEl.innerHTML = '';
  for (const m of msgs) renderMessage(m);
}

function connectSocket() {
  socket = io('/', { auth: { token } });

  socket.on('connect', () => console.log('socket conectado'));

  socket.on('presence:online', ({ userId }) => updatePresence(userId, true));
  socket.on('presence:offline', ({ userId, lastSeen }) => updatePresence(userId, false, lastSeen));

  socket.on('message:new', (m) => {
    if (currentPeer && (m.from === currentPeer._id)) {
      renderMessage(m);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  });

  socket.on('typing', ({ from, isTyping }) => {
    if (currentPeer && from === currentPeer._id) {
      typingEl.textContent = isTyping ? `${currentPeer.name} está digitando...` : '';
    }
  });
}

function updatePresence() {
  loadUsers();
}

function renderMessage(m) {
  const div = document.createElement('div');
  const mine = (m.from === me.id);
  div.className = 'msg ' + (mine ? 'me' : 'other');
  const time = new Date(m.createdAt).toLocaleTimeString();
  div.textContent = `[${time}] ${m.content}`;
  messagesEl.appendChild(div);
}

$("#btnRegister").onclick = register;
$("#btnLogin").onclick = login;

$("#sendBtn").onclick = async () => {
  const text = $("#messageInput").value;
  if (!text || !currentPeer) return;
  socket.emit('message:send', { to: currentPeer._id, content: text }, (ack) => {
    if (ack?.ok) {
      renderMessage({
        id: ack.id,
        from: me.id,
        to: currentPeer._id,
        content: text,
        createdAt: ack.createdAt
      });
      $("#messageInput").value = '';
      typingEl.textContent = '';
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  });
};

let typingTimeout = null;
$("#messageInput").addEventListener('input', () => {
  if (!currentPeer) return;
  socket.emit('typing:start', { to: currentPeer._id });
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => socket.emit('typing:stop', { to: currentPeer._id }), 800);
});