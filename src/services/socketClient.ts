import { io, type Socket } from 'socket.io-client';
import { appEnv } from '@/constants/env';

let activeSocket: Socket | null = null;

export function connectRealtimeSocket(token: string): Socket | null {
  if (appEnv.useMockData || !token) {
    return null;
  }

  if (activeSocket?.connected) {
    return activeSocket;
  }

  if (activeSocket) {
    activeSocket.disconnect();
  }

  activeSocket = io(appEnv.socketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnectionAttempts: 5,
  });

  return activeSocket;
}

export function getActiveSocket(): Socket | null {
  return activeSocket;
}

export function subscribeToGroupDealRoom(campaignId: string): void {
  if (activeSocket?.connected && campaignId) {
    activeSocket.emit('subscribe:group', campaignId);
  }
}

export function subscribeToOrderRoom(orderId: string): void {
  if (activeSocket?.connected && orderId) {
    activeSocket.emit('subscribe:order', orderId);
  }
}

export function disconnectRealtimeSocket(): void {
  if (activeSocket) {
    activeSocket.disconnect();
    activeSocket = null;
  }
}
