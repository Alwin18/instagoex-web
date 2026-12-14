export const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080/ws";

export type WSEventEnvelope = {
  event: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any;
};

type Listener = (ev: WSEventEnvelope) => void;

class SerambiWSClient {
  private socket: WebSocket | null = null;
  private listeners = new Set<Listener>();
  private token: string | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private activeRooms = new Set<string>();
  private shouldConnect = false;

  connect(accessToken: string) {
    if (typeof window === "undefined" || !accessToken) return;
    if (
      this.token === accessToken &&
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.shouldConnect = true;
    this.token = accessToken;
    this.closeSocketOnly();
    this.openSocket();
  }

  disconnect() {
    this.shouldConnect = false;
    this.token = null;
    this.activeRooms.clear();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.closeSocketOnly();
  }

  private closeSocketOnly() {
    if (this.socket) {
      try {
        this.socket.onopen = null;
        this.socket.onmessage = null;
        this.socket.onclose = null;
        this.socket.onerror = null;
        this.socket.close();
      } catch {
        // ignore close errors
      }
      this.socket = null;
    }
  }

  private openSocket() {
    if (!this.shouldConnect || !this.token) return;
    const url = `${WS_BASE_URL}?token=${encodeURIComponent(this.token)}`;
    const ws = new WebSocket(url);
    this.socket = ws;

    ws.onopen = () => {
      for (const room of this.activeRooms) {
        this.sendRaw("room.join", { room });
      }
    };

    ws.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(String(msg.data)) as WSEventEnvelope;
        if (!parsed?.event || parsed.event === "ping") return;
        for (const listener of this.listeners) {
          listener(parsed);
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      this.socket = null;
      if (this.shouldConnect && this.token && !this.reconnectTimer) {
        this.reconnectTimer = setTimeout(() => {
          this.reconnectTimer = null;
          this.openSocket();
        }, 2500);
      }
    };
  }

  private sendRaw(event: string, payload: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ event, payload }));
    }
  }

  joinRoom(room: string) {
    this.activeRooms.add(room);
    this.sendRaw("room.join", { room });
  }

  leaveRoom(room: string) {
    this.activeRooms.delete(room);
    this.sendRaw("room.leave", { room });
  }

  send(event: string, payload: unknown) {
    this.sendRaw(event, payload);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const serambiWS = new SerambiWSClient();
