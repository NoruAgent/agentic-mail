import type { WebSocket } from 'ws';
import type { FastifyRequest } from 'fastify';
import { childLogger } from '../utils/logger.js';
import type { WSMessage } from '../types/index.js';

const log = childLogger('websocket');

let manager: WebSocketManager | null = null;

export class WebSocketManager {
  private clients: Set<WebSocket> = new Set();

  addClient(socket: WebSocket): void {
    this.clients.add(socket);
    log.info({ count: this.clients.size }, 'WebSocket client connected');

    socket.on('close', () => {
      this.clients.delete(socket);
      log.info({ count: this.clients.size }, 'WebSocket client disconnected');
    });

    socket.on('error', (err) => {
      log.warn({ err }, 'WebSocket error');
      this.clients.delete(socket);
    });

    // Send welcome
    this.send(socket, { type: 'stats_updated', payload: { message: 'Connected' } });
  }

  broadcast(message: WSMessage): void {
    const data = JSON.stringify(message);
    for (const client of this.clients) {
      if (client.readyState === 1) {
        // OPEN
        try {
          client.send(data);
        } catch {
          this.clients.delete(client);
        }
      }
    }
  }

  private send(socket: WebSocket, message: WSMessage): void {
    if (socket.readyState === 1) {
      try {
        socket.send(JSON.stringify(message));
      } catch {
        // ignore
      }
    }
  }

  getClientCount(): number {
    return this.clients.size;
  }
}

export function initWebSocketManager(): WebSocketManager {
  if (!manager) {
    manager = new WebSocketManager();
    log.info('WebSocket manager initialized');
  }
  return manager;
}

export function getWebSocketManager(): WebSocketManager | null {
  return manager;
}
