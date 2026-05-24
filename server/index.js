import express from 'express';
import { createServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: {
    origin: '*',
  },
});

app.use(express.json());
app.use((_, response, next) => {
  response.header('Access-Control-Allow-Origin', '*');
  response.header('Access-Control-Allow-Headers', 'Content-Type');
  response.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  next();
});

const users = [
  { id: 'u1', name: 'Satang', tag: '2405', avatar: 'S', status: 'online', role: 'Frontend Lead', activity: 'Building the finals demo' },
  { id: 'u2', name: 'Milo', tag: '1907', avatar: 'M', status: 'idle', role: 'Motion Designer', activity: 'Reviewing landing hero copy' },
  { id: 'u3', name: 'Ari', tag: '8812', avatar: 'A', status: 'dnd', role: 'Backend Engineer', activity: 'Syncing socket events' },
  { id: 'u4', name: 'June', tag: '1120', avatar: 'J', status: 'online', role: 'Community Mod', activity: 'Hosting voice huddle' },
  { id: 'u5', name: 'Nova', tag: '4451', avatar: 'N', status: 'online', role: 'QA Tester', activity: 'Checking responsive layout' },
];

const servers = [
  {
    id: 's1',
    name: 'Pulsecord HQ',
    shortName: 'P',
    description: 'Core collaboration space for the competition demo.',
    iconGradient: 'linear-gradient(135deg, #6d7cff 0%, #43e7ad 100%)',
    inviteCode: 'PULSE-HQ',
    memberIds: ['u1', 'u2', 'u3', 'u4'],
    groups: [
      { id: 'g1', title: 'Highlights', channels: [{ id: 'c1', name: 'announcements', kind: 'text' }, { id: 'c2', name: 'launch-plan', kind: 'text', unread: 8 }] },
      { id: 'g2', title: 'Build', channels: [{ id: 'c3', name: 'general-chat', kind: 'text' }, { id: 'c4', name: 'ui-feedback', kind: 'text' }, { id: 'c5', name: 'dev-huddle', kind: 'voice' }, { id: 'c6', name: 'stream-room', kind: 'video' }] },
    ],
    activities: [
      { id: 'a1', title: 'Realtime Messaging', description: 'Socket-ready chat architecture with edit, delete, search, and pagination-ready layout.', participants: '4 live now' },
      { id: 'a2', title: 'Voice / Video Ready', description: 'Room indicators, connect buttons, and member presence blocks are ready for WebRTC.', participants: '2 in huddle' },
    ],
  },
  {
    id: 's2',
    name: 'Final Round Squad',
    shortName: 'F',
    unread: 3,
    description: 'Sprint room for fast iteration during the finals.',
    iconGradient: 'linear-gradient(135deg, #ff7a59 0%, #ffd166 100%)',
    inviteCode: 'FINAL-2026',
    memberIds: ['u1', 'u3', 'u5'],
    groups: [
      { id: 'g3', title: 'Coordination', channels: [{ id: 'c7', name: 'war-room', kind: 'text' }, { id: 'c8', name: 'judge-qna', kind: 'text' }] },
      { id: 'g4', title: 'Calls', channels: [{ id: 'c9', name: 'final-voice', kind: 'voice' }, { id: 'c10', name: 'screen-share', kind: 'video' }] },
    ],
    activities: [{ id: 'a3', title: 'Invite Join Flow', description: 'Server join confirmation with code entry and summary preview for a clean demo path.', participants: '3 members' }],
  },
  {
    id: 's3',
    name: 'Design Review',
    shortName: 'D',
    description: 'Space for UI review, references, and fast polish.',
    iconGradient: 'linear-gradient(135deg, #a855f7 0%, #4cc9f0 100%)',
    inviteCode: 'DESIGN-ROOM',
    memberIds: ['u1', 'u2', 'u4', 'u5'],
    groups: [
      { id: 'g5', title: 'Feedback', channels: [{ id: 'c11', name: 'mockups', kind: 'text' }, { id: 'c12', name: 'typography', kind: 'text' }] },
      { id: 'g6', title: 'Live Review', channels: [{ id: 'c13', name: 'review-stage', kind: 'voice' }] },
    ],
    activities: [{ id: 'a4', title: 'Responsive QA', description: 'Tablet and mobile layout checks, spacing cleanup, and visual priority review.', participants: '4 designers' }],
  },
];

const invites = [
  { code: 'PULSE-HQ', serverId: 's1', name: 'Pulsecord HQ', iconLetter: 'P', memberCount: 4 },
  { code: 'FINAL-2026', serverId: 's2', name: 'Final Round Squad', iconLetter: 'F', memberCount: 3 },
  { code: 'DESIGN-ROOM', serverId: 's3', name: 'Design Review', iconLetter: 'D', memberCount: 4 },
];

const messagesByChannel = {
  c3: [
    { id: 'm1', channelId: 'c3', authorId: 'u2', sentAt: '09:10', content: 'Hero section is looking much cleaner. I pushed a lighter contrast treatment for the cards.' },
    { id: 'm2', channelId: 'c3', authorId: 'u3', sentAt: '09:12', content: 'Socket events are mapped for message:create, message:update, and member:presence. We can wire the real backend next.', isEdited: true },
    { id: 'm3', channelId: 'c3', authorId: 'u1', sentAt: '09:15', content: 'Perfect. Let us keep the dashboard demo-ready first, then we can attach database persistence and invite flows.' },
    { id: 'm4', channelId: 'c3', authorId: 'u4', sentAt: '09:18', content: 'Voice room is open if anyone wants to test the connection badge and online member list.' },
  ],
  c4: [{ id: 'm5', channelId: 'c4', authorId: 'u2', sentAt: '09:20', content: 'Try slightly larger radius on the cards. It feels more modern on desktop.' }],
  c7: [{ id: 'm6', channelId: 'c7', authorId: 'u5', sentAt: '09:22', content: 'Checklist is ready: landing, dashboard, invite modal, and search demo path.' }],
  c8: [{ id: 'm7', channelId: 'c8', authorId: 'u3', sentAt: '09:25', content: 'Prepare a clear explanation for which features are frontend-only for now.' }],
  c11: [{ id: 'm8', channelId: 'c11', authorId: 'u4', sentAt: '09:28', content: 'Reference board updated. The darker surface helps the accent colors pop more.' }],
};

const joinedServersByUser = {
  u1: ['s1', 's2', 's3'],
  u2: ['s1', 's3'],
  u3: ['s1', 's2'],
  u4: ['s1', 's3'],
  u5: ['s2', 's3'],
};

const voicePresenceByChannel = {};
const socketUsers = new Map();

function createTimestamp() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

function findUser(userId) {
  return users.find((user) => user.id === userId);
}

function findServer(serverId) {
  return servers.find((server) => server.id === serverId);
}

function emitVoiceParticipants(channelId) {
  io.to(`voice:${channelId}`).emit('voice:participants', {
    channelId,
    participants: [...(voicePresenceByChannel[channelId] ?? [])],
  });
}

app.get('/api/bootstrap', (request, response) => {
  const userId = String(request.query.userId ?? 'u1');
  const currentUser = findUser(userId) ?? users[0];
  const serverIds = joinedServersByUser[userId] ?? ['s1'];
  response.json({
    currentUser,
    currentServerId: serverIds[0],
    currentChannelId: 'c3',
    servers: servers.filter((server) => serverIds.includes(server.id)),
    users,
    messagesByChannel,
    joinedServerIds: serverIds,
    voicePresenceByChannel,
  });
});

app.get('/api/search', (request, response) => {
  const serverId = String(request.query.serverId ?? '');
  const query = String(request.query.q ?? '').toLowerCase().trim();
  const server = findServer(serverId);
  if (!server || !query) {
    response.json({ channels: [], messages: [] });
    return;
  }

  const channelIds = server.groups.flatMap((group) => group.channels.map((channel) => channel.id));
  const channels = server.groups
    .flatMap((group) => group.channels)
    .filter((channel) => channel.name.toLowerCase().includes(query));
  const messages = channelIds.flatMap((channelId) => messagesByChannel[channelId] ?? []).filter((message) => {
    const author = findUser(message.authorId);
    return message.content.toLowerCase().includes(query) || author?.name.toLowerCase().includes(query);
  });

  response.json({ channels, messages });
});

app.post('/api/invites/resolve', (request, response) => {
  const code = String(request.body.code ?? '').toLowerCase();
  const invite = invites.find((item) => item.code.toLowerCase() === code) ?? null;
  response.json(invite);
});

app.post('/api/invites/join', (request, response) => {
  const code = String(request.body.code ?? '').toLowerCase();
  const userId = String(request.body.userId ?? 'u1');
  const invite = invites.find((item) => item.code.toLowerCase() === code);
  if (!invite) {
    response.status(404).json({ error: 'Invite not found' });
    return;
  }

  const list = joinedServersByUser[userId] ?? [];
  if (!list.includes(invite.serverId)) {
    list.push(invite.serverId);
    joinedServersByUser[userId] = list;
  }

  response.json({ invite, server: findServer(invite.serverId) });
});

app.post('/api/messages', (request, response) => {
  const { channelId, authorId, content } = request.body;
  const message = {
    id: crypto.randomUUID(),
    channelId,
    authorId,
    sentAt: createTimestamp(),
    content,
  };

  messagesByChannel[channelId] = [...(messagesByChannel[channelId] ?? []), message];
  io.emit('message:created', message);
  response.status(201).json(message);
});

app.patch('/api/messages/:id', (request, response) => {
  const { channelId, content } = request.body;
  const nextMessages = (messagesByChannel[channelId] ?? []).map((message) =>
    message.id === request.params.id ? { ...message, content, isEdited: true } : message,
  );
  const updated = nextMessages.find((message) => message.id === request.params.id);
  messagesByChannel[channelId] = nextMessages;
  io.emit('message:updated', updated);
  response.json(updated);
});

app.delete('/api/messages/:id', (request, response) => {
  const channelId = String(request.query.channelId ?? '');
  messagesByChannel[channelId] = (messagesByChannel[channelId] ?? []).filter(
    (message) => message.id !== request.params.id,
  );
  io.emit('message:deleted', { id: request.params.id, channelId });
  response.json({ success: true, id: request.params.id, channelId });
});

app.patch('/api/users/:id/status', (request, response) => {
  const user = findUser(request.params.id);
  if (!user) {
    response.status(404).json({ error: 'User not found' });
    return;
  }

  user.status = request.body.status;
  io.emit('status:updated', { userId: user.id, status: user.status });
  response.json(user);
});

io.on('connection', (socket) => {
  const userId = String(socket.handshake.query.userId ?? 'u1');
  socket.data.userId = userId;
  socketUsers.set(socket.id, userId);

  socket.on('voice:join', ({ channelId }) => {
    socket.join(`voice:${channelId}`);
    const set = new Set(voicePresenceByChannel[channelId] ?? []);
    set.add(userId);
    voicePresenceByChannel[channelId] = [...set];
    emitVoiceParticipants(channelId);
  });

  socket.on('voice:leave', ({ channelId }) => {
    socket.leave(`voice:${channelId}`);
    voicePresenceByChannel[channelId] = (voicePresenceByChannel[channelId] ?? []).filter((id) => id !== userId);
    emitVoiceParticipants(channelId);
  });

  socket.on('webrtc:offer', (payload) => {
    io.emit('webrtc:offer', payload);
  });

  socket.on('webrtc:answer', (payload) => {
    io.emit('webrtc:answer', payload);
  });

  socket.on('webrtc:ice-candidate', (payload) => {
    io.emit('webrtc:ice-candidate', payload);
  });

  socket.on('disconnect', () => {
    socketUsers.delete(socket.id);
    Object.keys(voicePresenceByChannel).forEach((channelId) => {
      const next = (voicePresenceByChannel[channelId] ?? []).filter((id) => id !== userId);
      if (next.length !== (voicePresenceByChannel[channelId] ?? []).length) {
        voicePresenceByChannel[channelId] = next;
        emitVoiceParticipants(channelId);
      }
    });
  });
});

httpServer.listen(3001, '127.0.0.1', () => {
  console.log('Realtime server listening on http://127.0.0.1:3001');
});
