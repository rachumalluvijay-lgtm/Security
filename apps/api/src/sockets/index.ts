/**
 * @fileoverview SECUREGUARD Real-Time WebSocket Telemetry Server
 * Broadcasts live SOC alerts, telemetry events, and user notifications.
 */

import { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createLogger, logger as globalLogger } from '@secureguard/logger';
import { notificationService } from '@secureguard/notification-service';

const logger = createLogger('WebSocketServer');

export class SecureGuardWebSocketServer {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();

  public initialize(server: HttpServer, path: string = '/ws'): void {
    this.wss = new WebSocketServer({ server, path });

    this.wss.on('connection', (ws: WebSocket, req) => {
      this.clients.add(ws);
      const clientIp = req.socket.remoteAddress;
      logger.info(`WebSocket client connected from ${clientIp}. Total clients: ${this.clients.size}`);

      // Send welcome handshake
      ws.send(JSON.stringify({
        type: 'CONNECTION_ESTABLISHED',
        message: 'Connected to SECUREGUARD Enterprise Real-Time Telemetry Stream',
        timestamp: new Date().toISOString()
      }));

      ws.on('message', (data: string) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.type === 'PING') {
            ws.send(JSON.stringify({ type: 'PONG', timestamp: new Date().toISOString() }));
          }
        } catch (e) {
          // ignore invalid json ping
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
        logger.info(`WebSocket client disconnected. Total clients: ${this.clients.size}`);
      });

      ws.on('error', (err) => {
        logger.error('WebSocket client socket error', err);
        this.clients.delete(ws);
      });
    });

    // Subscribe to logger for real-time log event streaming
    globalLogger.subscribe((entry) => {
      this.broadcast({
        type: 'TELEMETRY_LOG',
        data: entry
      });
    });

    // Subscribe to notification service for live in-app notifications
    notificationService.on('new_notification', (notif) => {
      this.broadcast({
        type: 'NEW_NOTIFICATION',
        data: notif
      });
    });

    logger.info(`Initialized WebSocket server on path: ${path}`);
  }

  public broadcast(payload: { type: string; data?: any; timestamp?: string }): void {
    if (!this.wss || this.clients.size === 0) return;

    const message = JSON.stringify({
      ...payload,
      timestamp: payload.timestamp || new Date().toISOString()
    });

    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(message);
        } catch (err) {
          logger.error('Failed to send payload to WebSocket client', err);
        }
      }
    });
  }
}

export const socketServer = new SecureGuardWebSocketServer();
export default socketServer;
