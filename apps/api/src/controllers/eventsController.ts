/**
 * @fileoverview SECUREGUARD SIEM & Security Events Controller
 * High-speed telemetry ingestion, log search, multi-factor filtering, and live event querying.
 */

import { Response } from 'express';
import { db } from '@secureguard/database';
import { queryParamsSchema } from '@secureguard/validation';
import { ISecurityEvent } from '@secureguard/types';
import { generateUUID, paginateArray } from '@secureguard/utilities';
import { socketServer } from '../sockets';
import { AuthenticatedRequest } from '../middleware/auth';

export class EventsController {
  public static async getEvents(req: AuthenticatedRequest, res: Response): Promise<void> {
    const params = queryParamsSchema.parse(req.query);
    let items = db.securityEvents.all();

    const { category, severity, actionTaken, protocol } = req.query;
    if (category && category !== 'ALL') items = items.filter(e => e.category === category);
    if (severity && severity !== 'ALL') items = items.filter(e => e.severity === severity);
    if (actionTaken && actionTaken !== 'ALL') items = items.filter(e => e.actionTaken === actionTaken);
    if (protocol && protocol !== 'ALL') items = items.filter(e => e.protocol === protocol);

    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(e =>
        e.eventId.toLowerCase().includes(q) ||
        e.sourceIp.includes(q) ||
        e.destinationIp.includes(q) ||
        e.hostName.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q) ||
        e.userName?.toLowerCase().includes(q) ||
        e.processName?.toLowerCase().includes(q)
      );
    }

    // Sort descending by timestamp
    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const paginated = paginateArray(items, params.page, params.limit);
    res.status(200).json({ success: true, data: paginated, timestamp: new Date().toISOString() });
  }

  public static async getEventById(req: AuthenticatedRequest, res: Response): Promise<void> {
    const item = db.securityEvents.findById(String(req.params.id));
    if (!item) {
      res.status(404).json({ success: false, error: 'Event not found' });
      return;
    }
    res.status(200).json({ success: true, data: item, timestamp: new Date().toISOString() });
  }

  public static async ingestEvent(req: AuthenticatedRequest, res: Response): Promise<void> {
    const body = req.body;
    const newEvent: ISecurityEvent = {
      id: generateUUID(),
      eventId: `EVT-ING-${Math.floor(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      category: body.category || 'Endpoint Detection',
      severity: body.severity || 'Medium',
      sourceIp: body.sourceIp || '10.0.0.1',
      destinationIp: body.destinationIp || '10.0.0.2',
      sourcePort: body.sourcePort || 443,
      destinationPort: body.destinationPort || 443,
      protocol: body.protocol || 'TCP',
      hostName: body.hostName || 'edge-sensor-01',
      userName: body.userName,
      processName: body.processName,
      actionTaken: body.actionTaken || 'ALLOWED',
      message: body.message || 'Security event ingested',
      rawLog: body.rawLog || JSON.stringify(body)
    };

    db.securityEvents.create(newEvent);

    socketServer.broadcast({
      type: 'SECURITY_EVENT_INGESTED',
      data: newEvent
    });

    res.status(201).json({ success: true, data: newEvent, message: 'Event ingested' });
  }
}

