import { io } from 'socket.io-client';

export function createRealtimeClient(userId: string) {
  return io('/', {
    path: '/socket.io',
    query: { userId },
    transports: ['websocket'],
  });
}
