import { io, Socket } from "socket.io-client";

// Replace with your actual server URL if hosted elsewhere
const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || `https://${window.location.hostname}:3000`;

class SocketService {
  public socket: Socket;

  constructor() {
    this.socket = io(SERVER_URL, {
      autoConnect: false,
    });
  }

  connect() {
    this.socket.connect();
  }

  disconnect() {
    this.socket.disconnect();
  }
}

export const socketService = new SocketService();
export const socket = socketService.socket;
