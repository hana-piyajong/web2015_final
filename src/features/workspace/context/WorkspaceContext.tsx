import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Socket } from 'socket.io-client';

import {
  logMessageDelete,
  logMessageEdit,
  logMessageEntry,
  logRoomConnection,
  logServerJoin,
  logStatusChange,
} from '../../../services/firebase/workspaceLogStore';
import {
  createMessageInStore,
  deleteMessageInStore,
  ensureWorkspaceSeeded,
  fetchWorkspaceBootstrap,
  joinServerFromStore,
  leaveServerInStore,
  resolveInviteFromStore,
  subscribeMessages,
  subscribeServers,
  subscribeUsers,
  updateMessageInStore,
  updateUserStatusInStore,
} from '../../../services/firebase/workspaceStore';
import { createRealtimeClient } from '../../../services/socket/realtimeClient';
import type {
  ActivityLogItem,
  AppUser,
  ChannelGroup,
  ChannelItem,
  InvitePreview,
  MessageItem,
  ServerDetails,
  UserStatus,
} from '../../../types/discord';

const CURRENT_USER_ID = 'u1';
const RTC_CONFIGURATION = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

interface WorkspaceContextValue {
  currentUserId: string;
  currentServer: ServerDetails;
  currentChannel: ChannelItem | null;
  visibleGroups: ChannelGroup[];
  currentChannelId: string;
  roomQuery: string;
  serverQuery: string;
  composerValue: string;
  editingMessageId: string | null;
  editingDraft: string;
  connectedRoomId: string | null;
  mediaMode: 'voice' | 'video' | null;
  voiceParticipants: AppUser[];
  currentUser: AppUser;
  users: AppUser[];
  servers: ServerDetails[];
  visibleServers: ServerDetails[];
  visibleMessages: MessageItem[];
  searchMessages: MessageItem[];
  activityLog: ActivityLogItem[];
  onlineMembers: AppUser[];
  localStream: MediaStream | null;
  remoteStreams: Record<string, MediaStream>;
  isHydrated: boolean;
  selectServer: (serverId: string) => void;
  openServerFromInvite: (serverId: string) => void;
  leaveCurrentServer: () => Promise<void>;
  selectChannel: (channelId: string) => void;
  setRoomQuery: (value: string) => void;
  setServerQuery: (value: string) => void;
  setComposerValue: (value: string) => void;
  sendMessage: () => Promise<void>;
  startEditing: (messageId: string) => void;
  setEditingDraft: (value: string) => void;
  saveEditing: () => Promise<void>;
  cancelEditing: () => void;
  deleteMessage: (messageId: string) => Promise<void>;
  joinVoiceRoom: (channelId: string, mode: 'voice' | 'video') => Promise<void>;
  leaveVoiceRoom: () => void;
  lookupInvite: (code: string) => Promise<InvitePreview | null>;
  joinServerByInvite: (code: string) => Promise<boolean>;
  getUserName: (userId: string) => string;
  isOwnMessage: (authorId: string) => boolean;
  setCurrentUserStatus: (status: UserStatus) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function createTimestamp() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

export function WorkspaceProvider({ children }: PropsWithChildren) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [servers, setServers] = useState<ServerDetails[]>([]);
  const [serverIds, setServerIds] = useState<string[]>([]);
  const [currentServerId, setCurrentServerId] = useState('s1');
  const [currentChannelId, setCurrentChannelId] = useState('c3');
  const [roomQuery, setRoomQuery] = useState('');
  const [serverQuery, setServerQuery] = useState('');
  const [composerValue, setComposerValue] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [connectedRoomId, setConnectedRoomId] = useState<string | null>(null);
  const [mediaMode, setMediaMode] = useState<'voice' | 'video' | null>(null);
  const [messages, setMessages] = useState<Record<string, MessageItem[]>>({});
  const [searchMessages, setSearchMessages] = useState<MessageItem[]>([]);
  const [dismissedUnread, setDismissedUnread] = useState<Record<string, boolean>>({});
  const [activityLog, setActivityLog] = useState<ActivityLogItem[]>([]);
  const [voicePresenceByChannel, setVoicePresenceByChannel] = useState<Record<string, string[]>>({});
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});

  const socketRef = useRef<Socket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());

  const currentUser = useMemo(() => {
    return (
      users.find((user) => user.id === CURRENT_USER_ID) ?? {
        id: CURRENT_USER_ID,
        name: 'Satang',
        tag: '2405',
        avatar: 'S',
        status: 'online' as UserStatus,
      }
    );
  }, [users]);

  const visibleServers = useMemo(
    () => servers.filter((server) => serverIds.includes(server.id)),
    [serverIds, servers],
  );

  const currentServer = useMemo(() => {
    return visibleServers.find((server) => server.id === currentServerId) ?? visibleServers[0];
  }, [currentServerId, visibleServers]);

  const currentChannel = useMemo(() => {
    return (
      currentServer?.groups
        .flatMap((group) => group.channels)
        .find((channel) => channel.id === currentChannelId) ?? null
    );
  }, [currentChannelId, currentServer]);

  const visibleMessages = useMemo(() => {
    if (!roomQuery.trim()) {
      return messages[currentChannelId] ?? [];
    }

    const query = roomQuery.trim().toLowerCase();
    return (messages[currentChannelId] ?? []).filter((message) => {
      const author = users.find((user) => user.id === message.authorId);
      return (
        message.content.toLowerCase().includes(query) ||
        author?.name.toLowerCase().includes(query)
      );
    });
  }, [currentChannelId, roomQuery, messages, users]);

  const visibleGroups = useMemo(() => {
    if (!currentServer) {
      return [];
    }

    const keyword = serverQuery.trim().toLowerCase();

    return currentServer.groups
      .map((group) => ({
        ...group,
        channels: group.channels
          .filter((channel) => {
            if (!keyword) {
              return true;
            }

            return (
              channel.name.toLowerCase().includes(keyword)
            );
          })
          .map((channel) => ({
            ...channel,
            unread: dismissedUnread[channel.id] ? 0 : channel.unread,
          })),
      }))
      .filter((group) => group.channels.length > 0);
  }, [serverQuery, currentServer, dismissedUnread]);

  const onlineMembers = useMemo(() => {
    if (!currentServer) {
      return [];
    }
    return currentServer.memberIds
      .map((memberId) => users.find((user) => user.id === memberId))
      .filter((member): member is AppUser => Boolean(member));
  }, [currentServer, users]);

  const voiceParticipants = useMemo(() => {
    if (!connectedRoomId) {
      return [];
    }
    return (voicePresenceByChannel[connectedRoomId] ?? [])
      .map((userId) => users.find((user) => user.id === userId))
      .filter((member): member is AppUser => Boolean(member));
  }, [connectedRoomId, users, voicePresenceByChannel]);

  function pushActivity(kind: ActivityLogItem['kind'], label: string, detail: string) {
    setActivityLog((previous) => [
      {
        id: crypto.randomUUID(),
        kind,
        label,
        detail,
        time: createTimestamp(),
      },
      ...previous,
    ]);
  }

  function getCurrentServerSummary() {
    return {
      serverId: currentServer?.id ?? currentServerId,
      serverName: currentServer?.name ?? 'Unknown Server',
    };
  }

  function getCurrentChannelSummary(channelId = currentChannelId) {
    const channel =
      currentServer?.groups.flatMap((group) => group.channels).find((item) => item.id === channelId) ??
      null;

    return {
      channelId: channel?.id ?? channelId,
      channelName: channel?.name ?? null,
    };
  }

  useEffect(() => {
    const unsubscribers: Array<() => void> = [];

    async function bootstrap() {
      await ensureWorkspaceSeeded();
      const payload = await fetchWorkspaceBootstrap(CURRENT_USER_ID);
      setUsers(payload.users);
      setServers(payload.servers);
      setServerIds(payload.joinedServerIds);
      setCurrentServerId(payload.currentServerId);
      setCurrentChannelId(payload.currentChannelId);
      setMessages(payload.messagesByChannel);
      setIsHydrated(true);
      pushActivity('join-server', 'Workspace booted', 'Realtime workspace connected to Firebase + socket.');

      unsubscribers.push(subscribeUsers(setUsers));
      unsubscribers.push(subscribeServers(setServers));
      unsubscribers.push(subscribeMessages(setMessages));
    }

    void bootstrap();

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  useEffect(() => {
    if (!servers.length) {
      return;
    }

    setServerIds(servers.filter((server) => server.memberIds.includes(CURRENT_USER_ID)).map((server) => server.id));
  }, [servers]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const socket = createRealtimeClient(CURRENT_USER_ID);
    socketRef.current = socket;

    socket.on(
      'voice:participants',
      ({ channelId, participants }: { channelId: string; participants: string[] }) => {
        setVoicePresenceByChannel((previous) => ({ ...previous, [channelId]: participants }));
      },
    );

    socket.on(
      'webrtc:offer',
      async ({
        fromUserId,
        toUserId,
        sdp,
      }: {
        fromUserId: string;
        toUserId: string;
        sdp: RTCSessionDescriptionInit;
      }) => {
        if (toUserId !== CURRENT_USER_ID || !localStreamRef.current) {
          return;
        }

        const pc = createPeerConnection(fromUserId);
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', {
          fromUserId: CURRENT_USER_ID,
          sdp: answer,
          toUserId: fromUserId,
        });
      },
    );

    socket.on(
      'webrtc:answer',
      async ({
        fromUserId,
        toUserId,
        sdp,
      }: {
        fromUserId: string;
        toUserId: string;
        sdp: RTCSessionDescriptionInit;
      }) => {
        if (toUserId !== CURRENT_USER_ID) {
          return;
        }
        const pc = peerConnectionsRef.current.get(fromUserId);
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        }
      },
    );

    socket.on(
      'webrtc:ice-candidate',
      async ({
        fromUserId,
        toUserId,
        candidate,
      }: {
        fromUserId: string;
        toUserId: string;
        candidate: RTCIceCandidateInit;
      }) => {
        if (toUserId !== CURRENT_USER_ID) {
          return;
        }

        const pc = peerConnectionsRef.current.get(fromUserId);
        if (pc) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      },
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isHydrated]);

  useEffect(() => {
    if (!connectedRoomId || !socketRef.current || !localStreamRef.current) {
      return;
    }

    for (const participant of voiceParticipants) {
      if (participant.id === CURRENT_USER_ID || peerConnectionsRef.current.has(participant.id)) {
        continue;
      }

      if (CURRENT_USER_ID < participant.id) {
        void createOfferForPeer(participant.id);
      }
    }

    for (const [peerId, pc] of peerConnectionsRef.current.entries()) {
      const stillPresent = voiceParticipants.some((participant) => participant.id === peerId);
      if (!stillPresent) {
        pc.close();
        peerConnectionsRef.current.delete(peerId);
        setRemoteStreams((previous) => {
          const next = { ...previous };
          delete next[peerId];
          return next;
        });
      }
    }
  }, [connectedRoomId, voiceParticipants]);

  useEffect(() => {
    if (!roomQuery.trim() || !currentServer) {
      setSearchMessages([]);
      return;
    }

    const timer = window.setTimeout(() => {
      const channelIds = new Set(
        currentServer.groups.flatMap((group) => group.channels.map((channel) => channel.id)),
      );
      const query = roomQuery.trim().toLowerCase();
      const results = Object.values(messages)
        .flat()
        .filter(
          (message) =>
            channelIds.has(message.channelId) &&
            (message.content.toLowerCase().includes(query) ||
              getUserName(message.authorId).toLowerCase().includes(query)),
        );
      setSearchMessages(results);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [roomQuery, currentServer, messages]);

  function selectServer(serverId: string) {
    const nextServer = visibleServers.find((server) => server.id === serverId);
    if (!nextServer) {
      return;
    }

    setCurrentServerId(serverId);
    setRoomQuery('');
    setServerQuery('');
    const fallbackChannel =
      nextServer.groups.flatMap((group) => group.channels).find((channel) => channel.kind === 'text')
        ?.id ?? nextServer.groups.flatMap((group) => group.channels)[0]?.id;

    if (fallbackChannel) {
      setCurrentChannelId(fallbackChannel);
    }

    pushActivity('join-server', `Switched to ${nextServer.name}`, nextServer.description);
  }

  function openServerFromInvite(serverId: string) {
    selectServer(serverId);
  }

  function selectChannel(channelId: string) {
    setCurrentChannelId(channelId);
    setDismissedUnread((previous) => ({ ...previous, [channelId]: true }));
    setRoomQuery('');
    const channel = currentServer?.groups.flatMap((group) => group.channels).find((item) => item.id === channelId);
    pushActivity('message', 'Channel opened', `Viewing ${channel?.name ?? 'selected room'}.`);
  }

  async function sendMessage() {
    const content = composerValue.trim();
    if (!content) {
      return;
    }

    const message = await createMessageInStore(currentChannelId, CURRENT_USER_ID, content);
    void logMessageEntry({
      ...getCurrentServerSummary(),
      ...getCurrentChannelSummary(),
      content: message.content,
      messageId: message.id,
      userId: CURRENT_USER_ID,
      userName: currentUser.name,
    });
    pushActivity('message', 'Message sent', `Posted in the current room at ${message.sentAt}.`);
    setComposerValue('');
  }

  function startEditing(messageId: string) {
    const message = (messages[currentChannelId] ?? []).find((item) => item.id === messageId);
    if (!message) {
      return;
    }

    setEditingMessageId(messageId);
    setEditingDraft(message.content);
  }

  async function saveEditing() {
    if (!editingMessageId || !editingDraft.trim()) {
      return;
    }

    const targetMessage = (messages[currentChannelId] ?? []).find(
      (message) => message.id === editingMessageId,
    );
    if (!targetMessage) {
      return;
    }

    await updateMessageInStore(editingMessageId, editingDraft.trim());
    void logMessageEdit({
      ...getCurrentServerSummary(),
      ...getCurrentChannelSummary(),
      content: editingDraft.trim(),
      messageId: editingMessageId,
      userId: CURRENT_USER_ID,
      userName: currentUser.name,
    });
    pushActivity('edit', 'Message edited', 'Updated one of your recent messages.');
    setEditingMessageId(null);
    setEditingDraft('');
  }

  function cancelEditing() {
    setEditingMessageId(null);
    setEditingDraft('');
  }

  async function deleteMessage(messageId: string) {
    await deleteMessageInStore(messageId);
    void logMessageDelete({
      ...getCurrentServerSummary(),
      ...getCurrentChannelSummary(),
      messageId,
      userId: CURRENT_USER_ID,
      userName: currentUser.name,
    });
    if (editingMessageId === messageId) {
      cancelEditing();
    }
    pushActivity('delete', 'Message deleted', 'Removed one of your own messages from the room.');
  }

  async function lookupInvite(code: string) {
    if (!code.trim()) {
      return null;
    }
    return resolveInviteFromStore(code);
  }

  async function joinServerByInvite(code: string) {
    const payload = await joinServerFromStore(code, CURRENT_USER_ID);
    if (!payload) {
      return false;
    }

    setServers((previous) =>
      previous.some((server) => server.id === payload.server.id)
        ? previous
        : [...previous, payload.server],
    );
    setServerIds((previous) =>
      previous.includes(payload.server.id) ? previous : [...previous, payload.server.id],
    );
    if (!payload.alreadyMember) {
      void logServerJoin({
        channelId: null,
        channelName: null,
        inviteCode: payload.invite.code,
        serverId: payload.server.id,
        serverName: payload.server.name,
        userId: CURRENT_USER_ID,
        userName: currentUser.name,
      });
    }
    selectServer(payload.server.id);
    pushActivity(
      'join-server',
      payload.alreadyMember ? `Opened ${payload.invite.name}` : `Joined ${payload.invite.name}`,
      payload.alreadyMember
        ? 'You were already a member, so the server was opened directly.'
        : `Invite code ${payload.invite.code} confirmed successfully.`,
    );
    return true;
  }

  async function leaveCurrentServer() {
    if (!currentServer) {
      return;
    }

    const leavingServerId = currentServer.id;
    const remainingServerIds = visibleServers
      .filter((server) => server.id !== leavingServerId)
      .map((server) => server.id);

    if (connectedRoomId) {
      const currentServerChannelIds = new Set(
        currentServer.groups.flatMap((group) => group.channels.map((channel) => channel.id)),
      );
      if (currentServerChannelIds.has(connectedRoomId)) {
        leaveVoiceRoom();
      }
    }

    await leaveServerInStore(leavingServerId, CURRENT_USER_ID);

    setServerIds(remainingServerIds);

    const fallbackServerId = remainingServerIds[0];
    if (fallbackServerId) {
      const fallbackServer = visibleServers.find((server) => server.id === fallbackServerId);
      const fallbackChannelId =
        fallbackServer?.groups
          .flatMap((group) => group.channels)
          .find((channel) => channel.kind === 'text')?.id ??
        fallbackServer?.groups.flatMap((group) => group.channels)[0]?.id;

      setCurrentServerId(fallbackServerId);
      if (fallbackChannelId) {
        setCurrentChannelId(fallbackChannelId);
      }
    }

    pushActivity('join-server', `Left ${currentServer.name}`, 'The server was removed from your sidebar.');
  }

  function getUserName(userId: string) {
    return users.find((user) => user.id === userId)?.name ?? 'Unknown';
  }

  function isOwnMessage(authorId: string) {
    return authorId === CURRENT_USER_ID;
  }

  async function setCurrentUserStatus(status: UserStatus) {
    await updateUserStatusInStore(CURRENT_USER_ID, status);
    void logStatusChange({
      ...getCurrentServerSummary(),
      ...getCurrentChannelSummary(),
      status,
      userId: CURRENT_USER_ID,
      userName: currentUser.name,
    });
    pushActivity('status', 'Status updated', `You are now marked as ${status}.`);
  }

  async function joinVoiceRoom(channelId: string, mode: 'voice' | 'video') {
    if (!socketRef.current) {
      return;
    }

    if (connectedRoomId && connectedRoomId !== channelId) {
      leaveVoiceRoom();
    }

    if (!localStreamRef.current || mediaMode !== mode) {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: mode === 'video',
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
    }

    setConnectedRoomId(channelId);
    setMediaMode(mode);
    socketRef.current.emit('voice:join', { channelId });
    void logRoomConnection({
      ...getCurrentServerSummary(),
      ...getCurrentChannelSummary(channelId),
      action: 'join',
      mediaMode: mode,
      userId: CURRENT_USER_ID,
      userName: currentUser.name,
    });
    pushActivity('voice', 'Room connected', `Connected to ${channelId} with ${mode} media.`);
  }

  function leaveVoiceRoom() {
    const leavingChannelId = connectedRoomId;
    const leavingMediaMode = mediaMode;
    if (connectedRoomId && socketRef.current) {
      socketRef.current.emit('voice:leave', { channelId: connectedRoomId });
    }
    for (const pc of peerConnectionsRef.current.values()) {
      pc.close();
    }
    peerConnectionsRef.current.clear();
    setRemoteStreams({});
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    setLocalStream(null);
    setConnectedRoomId(null);
    setMediaMode(null);
    if (leavingChannelId && leavingMediaMode) {
      void logRoomConnection({
        ...getCurrentServerSummary(),
        ...getCurrentChannelSummary(leavingChannelId),
        action: 'leave',
        mediaMode: leavingMediaMode,
        userId: CURRENT_USER_ID,
        userName: currentUser.name,
      });
    }
    pushActivity('voice', 'Room disconnected', 'Left the active voice/video room.');
  }

  function createPeerConnection(peerUserId: string) {
    const existing = peerConnectionsRef.current.get(peerUserId);
    if (existing) {
      return existing;
    }

    const pc = new RTCPeerConnection(RTC_CONFIGURATION);
    peerConnectionsRef.current.set(peerUserId, pc);

    localStreamRef.current?.getTracks().forEach((track) => {
      if (localStreamRef.current) {
        pc.addTrack(track, localStreamRef.current);
      }
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('webrtc:ice-candidate', {
          candidate: event.candidate.toJSON(),
          fromUserId: CURRENT_USER_ID,
          toUserId: peerUserId,
        });
      }
    };

    pc.ontrack = (event) => {
      const [stream] = event.streams;
      setRemoteStreams((previous) => ({ ...previous, [peerUserId]: stream }));
    };

    pc.onconnectionstatechange = () => {
      if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) {
        setRemoteStreams((previous) => {
          const next = { ...previous };
          delete next[peerUserId];
          return next;
        });
      }
    };

    return pc;
  }

  async function createOfferForPeer(peerUserId: string) {
    if (!socketRef.current) {
      return;
    }

    const pc = createPeerConnection(peerUserId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socketRef.current.emit('webrtc:offer', {
      fromUserId: CURRENT_USER_ID,
      sdp: offer,
      toUserId: peerUserId,
    });
  }

  const value = {
    currentUserId: CURRENT_USER_ID,
    currentServer,
    currentChannel,
    visibleGroups,
    currentChannelId,
    roomQuery,
    serverQuery,
    composerValue,
    editingMessageId,
    editingDraft,
    connectedRoomId,
    mediaMode,
    voiceParticipants,
    currentUser,
    users,
    servers,
    visibleServers,
    visibleMessages,
    searchMessages,
    activityLog,
    onlineMembers,
    localStream,
    remoteStreams,
    isHydrated,
    selectServer,
    openServerFromInvite,
    leaveCurrentServer,
    selectChannel,
    setRoomQuery,
    setServerQuery,
    setComposerValue,
    sendMessage,
    startEditing,
    setEditingDraft,
    saveEditing,
    cancelEditing,
    deleteMessage,
    joinVoiceRoom,
    leaveVoiceRoom,
    lookupInvite,
    joinServerByInvite,
    getUserName,
    isOwnMessage,
    setCurrentUserStatus,
  } satisfies WorkspaceContextValue;

  if (!currentServer) {
    return null;
  }

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }

  return context;
}
