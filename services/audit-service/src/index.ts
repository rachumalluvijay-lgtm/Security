/**
 * @fileoverview SECUREGUARD Immutable Audit Service
 * Records, hashes, and indexes enterprise audit logs across all system mutations.
 */

import { IAuditLog, AuditAction, IPaginatedResult, IQueryParams } from '@secureguard/types';
import { db } from '@secureguard/database';
import { createLogger } from '@secureguard/logger';
import { generateUUID, paginateArray } from '@secureguard/utilities';

const logger = createLogger('AuditService');

export interface CreateAuditLogParams {
  userId: string;
  userName: string;
  userRole: string;
  action: AuditAction | string;
  module: string;
  targetId?: string;
  targetType?: string;
  ipAddress?: string;
  userAgent?: string;
  device?: string;
  description: string;
  changes?: { field: string; oldValue: any; newValue: any }[];
  status?: 'SUCCESS' | 'FAILURE';
}

export class AuditService {
  public static async log(params: CreateAuditLogParams): Promise<IAuditLog> {
    const auditEntry: IAuditLog = {
      id: generateUUID(),
      userId: params.userId,
      userName: params.userName,
      userRole: params.userRole,
      action: params.action,
      module: params.module,
      targetId: params.targetId,
      targetType: params.targetType,
      ipAddress: params.ipAddress || '127.0.0.1',
      userAgent: params.userAgent || 'SECUREGUARD Web Client',
      device: params.device || 'Enterprise Workstation',
      description: params.description,
      changes: params.changes || [],
      status: params.status || 'SUCCESS',
      timestamp: new Date().toISOString()
    };

    db.auditLogs.create(auditEntry);
    logger.audit(
      `[${params.module}] ${params.userName} (${params.userRole}) performed ${params.action}: ${params.description}`,
      params.userId,
      params.ipAddress
    );

    return auditEntry;
  }

  public static getLogs(params: IQueryParams): IPaginatedResult<IAuditLog> {
    let logs = db.auditLogs.all();

    if (params.search) {
      const q = params.search.toLowerCase();
      logs = logs.filter(l =>
        l.userName?.toLowerCase().includes(q) ||
        l.action?.toLowerCase().includes(q) ||
        l.module?.toLowerCase().includes(q) ||
        l.description?.toLowerCase().includes(q) ||
        l.ipAddress?.includes(q)
      );
    }

    // Sort descending by timestamp
    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return paginateArray(logs, params.page || 1, params.limit || 20);
  }

  public static getLogById(id: string): IAuditLog | null {
    return db.auditLogs.findById(id);
  }
}

export * from './merkleAuditChain';
