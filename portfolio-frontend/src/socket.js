import { io } from 'socket.io-client';

// Use production API URL if provided, otherwise gracefully fallback
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Export a single, shared socket instance for the entire application
// autoConnect is false so we can connect it when the app actually mounts
export const socket = io(SOCKET_URL, { autoConnect: false });
