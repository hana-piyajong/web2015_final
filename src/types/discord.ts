export type UserStatus = 'online' | 'idle' | 'dnd' | 'offline';

export interface AppUser {
  id: string;
  name: string;
  tag: string;
  avatar: string;
  status: UserStatus;
  role?: string;
  activity?: string;
}

export interface ServerSummary {
  id: string;
  name: string;
  shortName: string;
  unread?: number;
}

export interface ChannelItem {
  id: string;
  name: string;
  kind: 'text' | 'voice' | 'video';
  unread?: number;
}

export interface ChannelGroup {
  id: string;
  title: string;
  channels: ChannelItem[];
}

export interface MessageItem {
  id: string;
  channelId: string;
  authorId: string;
  sentAt: string;
  createdAt?: number;
  content: string;
  isEdited?: boolean;
}

export interface RoomActivity {
  id: string;
  title: string;
  description: string;
  participants: string;
}

export interface ServerDetails extends ServerSummary {
  description: string;
  iconGradient: string;
  inviteCode: string;
  memberIds: string[];
  groups: ChannelGroup[];
  activities: RoomActivity[];
}

export interface InvitePreview {
  code: string;
  serverId: string;
  name: string;
  iconLetter: string;
  iconGradient?: string;
  memberCount: number;
  alreadyMember?: boolean;
}

export interface ActivityLogItem {
  id: string;
  kind: 'message' | 'edit' | 'delete' | 'voice' | 'join-server' | 'status';
  label: string;
  detail: string;
  time: string;
}
