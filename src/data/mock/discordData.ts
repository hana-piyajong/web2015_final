import type {
  AppUser,
  ChannelGroup,
  InvitePreview,
  MessageItem,
  RoomActivity,
  ServerDetails,
  ServerSummary,
} from '../../types/discord';

export const users: AppUser[] = [
  {
    id: 'u1',
    name: 'Satang',
    tag: '2405',
    avatar: 'S',
    status: 'online',
    role: 'Frontend Lead',
    activity: 'Building the finals demo',
  },
  {
    id: 'u2',
    name: 'Milo',
    tag: '1907',
    avatar: 'M',
    status: 'idle',
    role: 'Motion Designer',
    activity: 'Reviewing landing hero copy',
  },
  {
    id: 'u3',
    name: 'Ari',
    tag: '8812',
    avatar: 'A',
    status: 'dnd',
    role: 'Backend Engineer',
    activity: 'Syncing socket events',
  },
  {
    id: 'u4',
    name: 'June',
    tag: '1120',
    avatar: 'J',
    status: 'online',
    role: 'Community Mod',
    activity: 'Hosting voice huddle',
  },
  {
    id: 'u5',
    name: 'Nova',
    tag: '4451',
    avatar: 'N',
    status: 'online',
    role: 'QA Tester',
    activity: 'Checking responsive layout',
  },
];

export const currentUserId = 'u1';

export const serverSummaries: ServerSummary[] = [
  { id: 's1', name: 'Pulsecord HQ', shortName: 'P' },
  { id: 's2', name: 'Final Round Squad', shortName: 'F', unread: 3 },
  { id: 's3', name: 'Design Review', shortName: 'D' },
];

export const serverDetails: ServerDetails[] = [
  {
    id: 's1',
    name: 'Pulsecord HQ',
    shortName: 'P',
    description: 'Core collaboration space for the competition demo.',
    iconGradient: 'linear-gradient(135deg, #6d7cff 0%, #43e7ad 100%)',
    inviteCode: 'PULSE-HQ',
    memberIds: ['u1', 'u2', 'u3', 'u4'],
    groups: [
      {
        id: 'g1',
        title: 'Highlights',
        channels: [
          { id: 'c1', name: 'announcements', kind: 'text' },
          { id: 'c2', name: 'launch-plan', kind: 'text', unread: 8 },
        ],
      },
      {
        id: 'g2',
        title: 'Build',
        channels: [
          { id: 'c3', name: 'general-chat', kind: 'text' },
          { id: 'c4', name: 'ui-feedback', kind: 'text' },
          { id: 'c5', name: 'dev-huddle', kind: 'voice' },
          { id: 'c6', name: 'stream-room', kind: 'video' },
        ],
      },
    ],
    activities: [
      {
        id: 'a1',
        title: 'Realtime Messaging',
        description:
          'Socket-ready chat architecture with edit, delete, search, and pagination-ready layout.',
        participants: '4 live now',
      },
      {
        id: 'a2',
        title: 'Voice / Video Ready',
        description:
          'Room indicators, connect buttons, and member presence blocks are ready for WebRTC later.',
        participants: '2 in huddle',
      },
    ],
  },
  {
    id: 's2',
    name: 'Final Round Squad',
    shortName: 'F',
    description: 'Sprint room for fast iteration during the finals.',
    iconGradient: 'linear-gradient(135deg, #ff7a59 0%, #ffd166 100%)',
    inviteCode: 'FINAL-2026',
    memberIds: ['u1', 'u3', 'u5'],
    groups: [
      {
        id: 'g3',
        title: 'Coordination',
        channels: [
          { id: 'c7', name: 'war-room', kind: 'text' },
          { id: 'c8', name: 'judge-qna', kind: 'text' },
        ],
      },
      {
        id: 'g4',
        title: 'Calls',
        channels: [
          { id: 'c9', name: 'final-voice', kind: 'voice' },
          { id: 'c10', name: 'screen-share', kind: 'video' },
        ],
      },
    ],
    activities: [
      {
        id: 'a3',
        title: 'Invite Join Flow',
        description:
          'Server join confirmation with code entry and summary preview for a clean demo path.',
        participants: '3 members',
      },
    ],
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
      {
        id: 'g5',
        title: 'Feedback',
        channels: [
          { id: 'c11', name: 'mockups', kind: 'text' },
          { id: 'c12', name: 'typography', kind: 'text' },
        ],
      },
      {
        id: 'g6',
        title: 'Live Review',
        channels: [{ id: 'c13', name: 'review-stage', kind: 'voice' }],
      },
    ],
    activities: [
      {
        id: 'a4',
        title: 'Responsive QA',
        description:
          'Tablet and mobile layout checks, spacing cleanup, and visual priority review.',
        participants: '4 designers',
      },
    ],
  },
  {
    id: 's4',
    name: 'Secret Playtest',
    shortName: 'S',
    description: 'Private invite-only space for hidden testing and late-round demos.',
    iconGradient: 'linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)',
    inviteCode: '1111',
    memberIds: ['u2', 'u3', 'u5'],
    groups: [
      {
        id: 'g7',
        title: 'Secret Ops',
        channels: [
          { id: 'c14', name: 'control-room', kind: 'text' },
          { id: 'c15', name: 'private-brief', kind: 'text' },
        ],
      },
      {
        id: 'g8',
        title: 'Hidden Calls',
        channels: [
          { id: 'c16', name: 'silent-voice', kind: 'voice' },
          { id: 'c17', name: 'vault-cam', kind: 'video' },
        ],
      },
    ],
    activities: [
      {
        id: 'a5',
        title: 'Invite-only Workspace',
        description:
          'This server stays hidden until a member joins with the private invite code.',
        participants: '3 members',
      },
    ],
  },
];

export const messagesByChannel: Record<string, MessageItem[]> = {
  c3: [
    {
      id: 'm1',
      channelId: 'c3',
      authorId: 'u2',
      sentAt: '09:10',
      content:
        'Hero section is looking much cleaner. I pushed a lighter contrast treatment for the cards.',
    },
    {
      id: 'm2',
      channelId: 'c3',
      authorId: 'u3',
      sentAt: '09:12',
      content:
        'Socket events are mapped for message:create, message:update, and member:presence. We can wire the real backend next.',
      isEdited: true,
    },
    {
      id: 'm3',
      channelId: 'c3',
      authorId: 'u1',
      sentAt: '09:15',
      content:
        'Perfect. Let us keep the dashboard demo-ready first, then we can attach database persistence and invite flows.',
    },
    {
      id: 'm4',
      channelId: 'c3',
      authorId: 'u4',
      sentAt: '09:18',
      content:
        'Voice room is open if anyone wants to test the connection badge and online member list.',
    },
  ],
  c4: [
    {
      id: 'm5',
      channelId: 'c4',
      authorId: 'u2',
      sentAt: '09:20',
      content: 'Try slightly larger radius on the cards. It feels more modern on desktop.',
    },
  ],
  c7: [
    {
      id: 'm6',
      channelId: 'c7',
      authorId: 'u5',
      sentAt: '09:22',
      content: 'Checklist is ready: landing, dashboard, invite modal, and search demo path.',
    },
  ],
  c8: [
    {
      id: 'm7',
      channelId: 'c8',
      authorId: 'u3',
      sentAt: '09:25',
      content: 'Prepare a clear explanation for which features are frontend-only for now.',
    },
  ],
  c11: [
    {
      id: 'm8',
      channelId: 'c11',
      authorId: 'u4',
      sentAt: '09:28',
      content: 'Reference board updated. The darker surface helps the accent colors pop more.',
    },
  ],
  c14: [
    {
      id: 'm9',
      channelId: 'c14',
      authorId: 'u3',
      sentAt: '10:30',
      content: 'Secret playtest room is ready. Only invited members should see this server.',
    },
  ],
  c15: [
    {
      id: 'm10',
      channelId: 'c15',
      authorId: 'u2',
      sentAt: '10:31',
      content: 'Use invite code 1111 to unlock the server and reveal it in the sidebar.',
    },
  ],
};

export const inviteDirectory: InvitePreview[] = [
  {
    code: 'PULSE-HQ',
    serverId: 's1',
    name: 'Pulsecord HQ',
    iconLetter: 'P',
    memberCount: 4,
  },
  {
    code: 'FINAL-2026',
    serverId: 's2',
    name: 'Final Round Squad',
    iconLetter: 'F',
    memberCount: 3,
  },
  {
    code: 'DESIGN-ROOM',
    serverId: 's3',
    name: 'Design Review',
    iconLetter: 'D',
    memberCount: 4,
  },
];

export function findServerDetails(serverId: string) {
  return serverDetails.find((server) => server.id === serverId);
}

export function findChannel(groups: ChannelGroup[], channelId: string) {
  return groups.flatMap((group) => group.channels).find((channel) => channel.id === channelId);
}

export function findUser(userId: string) {
  return users.find((user) => user.id === userId);
}

export function findInviteByCode(code: string) {
  return inviteDirectory.find((invite) => invite.code.toLowerCase() === code.toLowerCase());
}

export function getActivities(serverId: string): RoomActivity[] {
  return findServerDetails(serverId)?.activities ?? [];
}
