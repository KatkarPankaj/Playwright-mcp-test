import WebSocket from 'ws';

export class MpcClient {
  ws: WebSocket;
  private nextId = 1;
  private pending = new Map<number, (value: any) => void>();

  constructor(private url = 'ws://localhost:8888') {
    this.ws = new WebSocket(this.url);
    this.ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.id && this.pending.has(Number(msg.id))) {
          const cb = this.pending.get(Number(msg.id))!;
          cb(msg.result ?? msg.error);
          this.pending.delete(Number(msg.id));
        }
      } catch (e) {
        // ignore
      }
    });
  }

  async connect(timeout = 5000) {
    if (this.ws.readyState === this.ws.OPEN) return;
    await new Promise<void>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('connect timeout')), timeout);
      this.ws.on('open', () => { clearTimeout(t); resolve(); });
    });
  }

  async call(method: string, params?: any) {
    const id = this.nextId++;
    const payload = JSON.stringify({ id, method, params });
    return await new Promise<any>((resolve, reject) => {
      this.pending.set(id, resolve);
      this.ws.send(payload, (err) => { if (err) reject(err); });
      setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); reject(new Error('rpc timeout')); } }, 10000);
    });
  }

  close() {
    try { this.ws.close(); } catch (e) {}
  }
}