/**
 * @fileoverview SECUREGUARD Threat Intelligence & IOC Ingestion Engine
 * Handles reputation scoring, MITRE ATT&CK mapping, and threat actor correlations.
 */

import {
  IThreatIndicator,
  IThreatActor,
  IOCType,
  ThreatType,
  IPaginatedResult,
  IQueryParams
} from '@secureguard/types';
import { db } from '@secureguard/database';
import { createLogger } from '@secureguard/logger';
import { generateUUID, paginateArray } from '@secureguard/utilities';

const logger = createLogger('ThreatIntelService');

export class ThreatIntelligenceService {
  public static matchIndicator(value: string): IThreatIndicator | null {
    const trimmed = value.trim().toLowerCase();
    const all = db.threatIndicators.all();
    return all.find(i => i.value.toLowerCase() === trimmed) || null;
  }

  public static addIndicator(data: Partial<IThreatIndicator>): IThreatIndicator {
    const iocCode = `IOC-${(db.threatIndicators.countDocuments() + 1).toString().padStart(4, '0')}`;
    const indicator: IThreatIndicator = {
      id: generateUUID(),
      iocCode,
      value: data.value!,
      type: data.type || IOCType.IP_ADDRESS,
      threatType: data.threatType || ThreatType.MALWARE,
      threatScore: data.threatScore || 75,
      confidenceScore: data.confidenceScore || 85,
      threatActor: data.threatActor,
      malwareFamily: data.malwareFamily,
      source: data.source || 'SECUREGUARD Threat Feed',
      description: data.description || 'Observed malicious activity',
      isActive: true,
      firstSeen: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      mitreTechniques: data.mitreTechniques || [],
      tags: data.tags || ['malicious', 'c2'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.threatIndicators.create(indicator);
    logger.info(`Added new IOC indicator [${iocCode}] ${indicator.value} (Threat Score: ${indicator.threatScore})`);
    return indicator;
  }

  public static getIndicators(params: IQueryParams): IPaginatedResult<IThreatIndicator> {
    let list = db.threatIndicators.all();

    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(i =>
        i.value.toLowerCase().includes(q) ||
        i.iocCode.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.threatActor?.toLowerCase().includes(q) ||
        i.malwareFamily?.toLowerCase().includes(q)
      );
    }

    // Sort descending by date
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return paginateArray(list, params.page || 1, params.limit || 20);
  }

  public static getThreatActors(): IThreatActor[] {
    return db.threatActors.all();
  }

  public static getThreatActorByCode(actorCode: string): IThreatActor | null {
    const actors = db.threatActors.all();
    return actors.find(a => a.actorCode.toLowerCase() === actorCode.toLowerCase()) || null;
  }
}

export * from './iocEnricher';
