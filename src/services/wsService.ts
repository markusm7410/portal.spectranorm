/**
 * Native WebSocket service — replaces socket.io-client.
 *
 * Message wire format (JSON text frames):
 *   Pi → frontend: { "event": "<name>", "data": <any> }
 *   frontend → Pi: { "event": "<name>", "data": <any> }
 *
 * Compatible with FastAPI native WebSocket (python-fastapi WebSocket).
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EventHandler = (data?: any) => void;

export class SpectraSocket {
  private ws: WebSocket | null = null;
  private readonly handlers = new Map<string, Set<EventHandler>>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private _connected = false;

  constructor(private readonly url: string) {
    this._connect();
  }

  private _connect(): void {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this._connected = true;
        if (this.reconnectTimer !== null) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
        this._dispatch('connect', undefined);
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            event: string;
            data?: unknown;
          };
          if (msg.event) this._dispatch(msg.event, msg.data);
        } catch {
          // Ignore non-JSON or malformed frames
        }
      };

      this.ws.onclose = () => {
        this._connected = false;
        this._dispatch('disconnect', undefined);
        // Auto-reconnect after 3 s
        this.reconnectTimer = setTimeout(() => this._connect(), 3000);
      };

      this.ws.onerror = () => {
        // onclose fires after onerror; reconnect happens there
      };
    } catch {
      this.reconnectTimer = setTimeout(() => this._connect(), 3000);
    }
  }

  /** Register an event listener. */
  on(event: string, handler: EventHandler): void {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler);
  }

  /** Remove one or all listeners for an event. */
  off(event: string, handler?: EventHandler): void {
    if (!handler) {
      this.handlers.delete(event);
    } else {
      this.handlers.get(event)?.delete(handler);
    }
  }

  /** Send an event with optional data to the backend. */
  emit(event: string, data?: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ event, data }));
    }
  }

  /** Close the connection and stop reconnection attempts. */
  close(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
  }

  get connected(): boolean {
    return this._connected;
  }

  private _dispatch(event: string, data: unknown): void {
    this.handlers.get(event)?.forEach((h) => h(data));
  }
}
