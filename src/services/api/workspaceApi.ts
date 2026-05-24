import type { AppUser, ChannelItem, InvitePreview, MessageItem, ServerDetails, UserStatus } from '../../types/discord';
import { http } from './http';

export interface BootstrapResponse {
  currentUser: AppUser;
  currentServerId: string;
  currentChannelId: string;
  servers: ServerDetails[];
  users: AppUser[];
  messagesByChannel: Record<string, MessageItem[]>;
  joinedServerIds: string[];
  voicePresenceByChannel: Record<string, string[]>;
}

export interface SearchResponse {
  channels: ChannelItem[];
  messages: MessageItem[];
}

export function getBootstrap(userId: string) {
  return http<BootstrapResponse>(`/api/bootstrap?userId=${userId}`);
}

export function searchWorkspace(serverId: string, query: string) {
  return http<SearchResponse>(`/api/search?serverId=${serverId}&q=${encodeURIComponent(query)}`);
}

export function resolveInvite(code: string) {
  return http<InvitePreview | null>('/api/invites/resolve', {
    body: JSON.stringify({ code }),
    method: 'POST',
  });
}

export function joinInvite(code: string, userId: string) {
  return http<{ invite: InvitePreview; server: ServerDetails }>('/api/invites/join', {
    body: JSON.stringify({ code, userId }),
    method: 'POST',
  });
}

export function createMessage(channelId: string, authorId: string, content: string) {
  return http<MessageItem>('/api/messages', {
    body: JSON.stringify({ channelId, authorId, content }),
    method: 'POST',
  });
}

export function updateMessage(messageId: string, channelId: string, content: string) {
  return http<MessageItem>(`/api/messages/${messageId}`, {
    body: JSON.stringify({ channelId, content }),
    method: 'PATCH',
  });
}

export function removeMessage(messageId: string, channelId: string) {
  return http<{ success: boolean; id: string; channelId: string }>(
    `/api/messages/${messageId}?channelId=${channelId}`,
    { method: 'DELETE' },
  );
}

export function updateUserStatus(userId: string, status: UserStatus) {
  return http<AppUser>(`/api/users/${userId}/status`, {
    body: JSON.stringify({ status }),
    method: 'PATCH',
  });
}
