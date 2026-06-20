const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080';

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

export const connectWebSocket = (
  path: string = '/ws/leaderboard',
  onMessage?: (message: { type: string; data: unknown }) => void,
): WebSocket => {
  if (socket?.readyState === WebSocket.OPEN) {
    return socket;
  }

  socket = new WebSocket(`${WS_URL}${path}`);

  socket.onopen = () => {
    console.log('WebSocket connected');
  };

  socket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      onMessage?.(message);
    } catch (error) {
      console.error('Invalid WebSocket message:', error);
    }
  };

  socket.onclose = () => {
    console.log('WebSocket disconnected');
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(() => connectWebSocket(path, onMessage), 1500);
  };

  socket.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  return socket;
};

export const disconnectWebSocket = () => {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = null;
  if (socket) {
    socket.close();
    socket = null;
  }
};

export const getSocket = (): WebSocket | null => socket;
