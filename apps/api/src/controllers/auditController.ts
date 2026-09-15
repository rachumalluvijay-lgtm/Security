/**
 * @fileoverview SECUREGUARD Audit Trail Controller
 * Read-only inspection of immutable security audit logs with deep filtering.
 */

import { Response } from 'express';
import { queryParamsSchema } from '@secureguard/validation';
import { AuditService } from '@secureguard/audit-service';
import { AuthenticatedRequest } from '../middleware/auth';

export class AuditController {
  public static async getLogs(req: AuthenticatedRequest, res: Response): Promise<void> {
    const params = queryParamsSchema.parse(req.query);
    const result = AuditService.getLogs(params);
    res.status(200).json({ success: true, data: result, timestamp: new Date().toISOString() });
  }

  public static async getLogById(req: AuthenticatedRequest, res: Response): Promise<void> {
    const log = AuditService.getLogById(String(req.params.id));
    if (!log) {
      res.status(404).json({ success: false, error: 'Audit record not found' });
      return;
    }
    res.status(200).json({ success: true, data: log, timestamp: new Date().toISOString() });
  }
}

