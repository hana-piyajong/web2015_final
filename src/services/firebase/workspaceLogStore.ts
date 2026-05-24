import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { firestore } from './client';

interface BaseLogPayload {
  userId: string;
  userName: string;
  serverId: string;
  serverName: string;
  channelId?: string | null;
  channelName?: string | null;
}

interface MessageLogPayload extends BaseLogPayload {
  content: string;
  messageId: string;
}

async function safeWrite(collectionName: string, payload: object) {
  try {
    await addDoc(collection(firestore, collectionName), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(`Firestore write failed for ${collectionName}`, error);
  }
}

export function logServerJoin(payload: BaseLogPayload & { inviteCode: string }) {
  return safeWrite('server_join_logs', payload);
}

export function logMessageEntry(payload: MessageLogPayload) {
  return safeWrite('message_entries', payload);
}

export function logMessageEdit(payload: MessageLogPayload) {
  return safeWrite('message_edits', payload);
}

export function logMessageDelete(payload: BaseLogPayload & { messageId: string }) {
  return safeWrite('message_deletes', payload);
}

export function logRoomConnection(
  payload: BaseLogPayload & { mediaMode: 'voice' | 'video'; action: 'join' | 'leave' },
) {
  return safeWrite('room_connection_logs', payload);
}

export function logStatusChange(payload: BaseLogPayload & { status: string }) {
  return safeWrite('status_logs', payload);
}
