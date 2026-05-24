import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  arrayRemove,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import {
  currentUserId,
  messagesByChannel,
  serverDetails,
  users as seedUsers,
} from '../../data/mock/discordData';
import type { AppUser, InvitePreview, MessageItem, ServerDetails, UserStatus } from '../../types/discord';
import { firestore } from './client';

const usersCollection = collection(firestore, 'users');
const serversCollection = collection(firestore, 'servers');
const messagesCollection = collection(firestore, 'messages');

interface BootstrapPayload {
  currentUser: AppUser;
  currentServerId: string;
  currentChannelId: string;
  users: AppUser[];
  servers: ServerDetails[];
  messagesByChannel: Record<string, MessageItem[]>;
  joinedServerIds: string[];
}

const SEED_DAY = '2026-05-24';

function toMessageSortValue(message: MessageItem, fallbackIndex: number) {
  if (typeof message.createdAt === 'number') {
    return message.createdAt;
  }

  const derived = deriveCreatedAtFromSentAt(message.sentAt, fallbackIndex);
  return derived ?? fallbackIndex;
}

function sortMessages(messages: MessageItem[]) {
  return [...messages].sort((left, right) => {
    const delta =
      toMessageSortValue(left, 0) - toMessageSortValue(right, 0);

    if (delta !== 0) {
      return delta;
    }

    return left.id.localeCompare(right.id);
  });
}

function groupMessages(messages: MessageItem[]) {
  const grouped = messages.reduce<Record<string, MessageItem[]>>((accumulator, message) => {
    accumulator[message.channelId] = [...(accumulator[message.channelId] ?? []), message];
    return accumulator;
  }, {});

  return Object.fromEntries(
    Object.entries(grouped).map(([channelId, channelMessages]) => [
      channelId,
      sortMessages(channelMessages),
    ]),
  );
}

function deriveCreatedAtFromSentAt(sentAt: string, fallbackIndex: number) {
  const [hours, minutes] = sentAt.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return Date.parse(`${SEED_DAY}T00:00:00Z`) + fallbackIndex;
  }

  return Date.parse(`${SEED_DAY}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00Z`) + fallbackIndex;
}

function buildSeedMessageMap() {
  const seedEntries = Object.values(messagesByChannel).flatMap((channelMessages) =>
    channelMessages.map((message, index) => [
      message.id,
      {
        ...message,
        createdAt:
          message.createdAt ?? deriveCreatedAtFromSentAt(message.sentAt, index) ?? Date.now() + index,
      },
    ] as const),
  );

  return new Map(seedEntries);
}

export async function ensureWorkspaceSeeded() {
  const [userSnapshot, serverSnapshot, messageSnapshot] = await Promise.all([
    getDocs(usersCollection),
    getDocs(serversCollection),
    getDocs(messagesCollection),
  ]);

  const existingUserIds = new Set(userSnapshot.docs.map((snapshot) => snapshot.id));
  const existingServerIds = new Set(serverSnapshot.docs.map((snapshot) => snapshot.id));
  const existingMessageIds = new Set(messageSnapshot.docs.map((snapshot) => snapshot.id));
  const seedMessageMap = buildSeedMessageMap();

  const batch = writeBatch(firestore);
  let hasChanges = false;

  for (const user of seedUsers) {
    if (!existingUserIds.has(user.id)) {
      batch.set(doc(firestore, 'users', user.id), user);
      hasChanges = true;
    }
  }

  for (const server of serverDetails) {
    if (!existingServerIds.has(server.id)) {
      batch.set(doc(firestore, 'servers', server.id), server);
      hasChanges = true;
    }
  }

  for (const message of Object.values(messagesByChannel).flat()) {
    if (!existingMessageIds.has(message.id)) {
      batch.set(doc(firestore, 'messages', message.id), seedMessageMap.get(message.id) ?? message);
      hasChanges = true;
    }
  }

  for (const [index, snapshot] of messageSnapshot.docs.entries()) {
    const data = snapshot.data() as MessageItem;
    if (typeof data.createdAt === 'number') {
      continue;
    }

    const seeded = seedMessageMap.get(snapshot.id);
    batch.update(snapshot.ref, {
      createdAt:
        seeded?.createdAt ??
        deriveCreatedAtFromSentAt(data.sentAt, index) ??
        Date.now() + index,
    });
    hasChanges = true;
  }

  if (hasChanges) {
    await batch.commit();
  }
}

export async function fetchWorkspaceBootstrap(userId: string): Promise<BootstrapPayload> {
  await ensureWorkspaceSeeded();

  const [usersSnapshot, serversSnapshot, messagesSnapshot] = await Promise.all([
    getDocs(usersCollection),
    getDocs(serversCollection),
    getDocs(messagesCollection),
  ]);

  const users = usersSnapshot.docs.map((snapshot) => snapshot.data() as AppUser);
  const servers = serversSnapshot.docs.map((snapshot) => snapshot.data() as ServerDetails);
  const messages = messagesSnapshot.docs.map((snapshot) => snapshot.data() as MessageItem);
  const joinedServers = servers.filter((server) => server.memberIds.includes(userId));
  const currentServer = joinedServers[0] ?? servers[0];
  const currentChannelId =
    currentServer?.groups.flatMap((group) => group.channels).find((channel) => channel.kind === 'text')
      ?.id ??
    currentServer?.groups.flatMap((group) => group.channels)[0]?.id ??
    'c3';

  return {
    currentUser:
      users.find((user) => user.id === userId) ??
      users.find((user) => user.id === currentUserId) ??
      seedUsers[0],
    currentServerId: currentServer?.id ?? 's1',
    currentChannelId,
    joinedServerIds: joinedServers.map((server) => server.id),
    messagesByChannel: groupMessages(messages),
    servers,
    users,
  };
}

export function subscribeUsers(listener: (users: AppUser[]) => void) {
  return onSnapshot(usersCollection, (snapshot) => {
    listener(snapshot.docs.map((docSnapshot) => docSnapshot.data() as AppUser));
  });
}

export function subscribeServers(listener: (servers: ServerDetails[]) => void) {
  return onSnapshot(serversCollection, (snapshot) => {
    listener(snapshot.docs.map((docSnapshot) => docSnapshot.data() as ServerDetails));
  });
}

export function subscribeMessages(listener: (messagesByChannel: Record<string, MessageItem[]>) => void) {
  return onSnapshot(messagesCollection, (snapshot) => {
    const messages = snapshot.docs.map((docSnapshot) => docSnapshot.data() as MessageItem);
    listener(groupMessages(messages));
  });
}

export async function resolveInviteFromStore(code: string): Promise<InvitePreview | null> {
  const serverQuery = query(serversCollection, where('inviteCode', '==', code.toUpperCase()));
  const snapshot = await getDocs(serverQuery);
  const server = snapshot.docs[0]?.data() as ServerDetails | undefined;

  if (!server) {
    return null;
  }

  return {
    code: server.inviteCode,
    serverId: server.id,
    name: server.name,
    iconLetter: server.shortName,
    iconGradient: server.iconGradient,
    memberCount: server.memberIds.length,
  };
}

export async function joinServerFromStore(code: string, userId: string) {
  const invite = await resolveInviteFromStore(code);
  if (!invite) {
    return null;
  }

  const existingServerQuery = await getDocs(query(serversCollection, where('id', '==', invite.serverId)));
  const existingServer = existingServerQuery.docs[0]?.data() as ServerDetails | undefined;
  const alreadyMember = existingServer?.memberIds.includes(userId) ?? false;

  if (!alreadyMember) {
    const serverRef = doc(firestore, 'servers', invite.serverId);
    await updateDoc(serverRef, {
      memberIds: arrayUnion(userId),
    });
  }

  const serverSnapshot = await getDocs(query(serversCollection, where('id', '==', invite.serverId)));
  const server = serverSnapshot.docs[0]?.data() as ServerDetails | undefined;

  return server ? { invite: { ...invite, alreadyMember }, server, alreadyMember } : null;
}

export async function createMessageInStore(channelId: string, authorId: string, content: string) {
  const messageRef = doc(messagesCollection);
  const createdAt = Date.now();
  const message: MessageItem = {
    id: messageRef.id,
    channelId,
    authorId,
    createdAt,
    sentAt: new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date()),
    content,
  };

  await setDoc(messageRef, message);
  return message;
}

export async function updateMessageInStore(messageId: string, content: string) {
  const messageRef = doc(firestore, 'messages', messageId);
  await updateDoc(messageRef, {
    content,
    isEdited: true,
  });
}

export async function deleteMessageInStore(messageId: string) {
  await deleteDoc(doc(firestore, 'messages', messageId));
}

export async function updateUserStatusInStore(userId: string, status: UserStatus) {
  await updateDoc(doc(firestore, 'users', userId), { status });
}

export async function leaveServerInStore(serverId: string, userId: string) {
  await updateDoc(doc(firestore, 'servers', serverId), {
    memberIds: arrayRemove(userId),
  });
}
