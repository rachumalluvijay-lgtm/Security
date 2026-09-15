/**
 * @fileoverview SECUREGUARD Analytics & Dashboards Controller
 * Dispatches calculated real-time telemetry metrics for all 8 enterprise dashboards.
 */

import { Response } from 'express';
import { AnalyticsService } from '@secureguard/analytics-service';
import { AuthenticatedRequest } from '../middleware/auth';

export class AnalyticsController {
  public static async getExecutiveMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getExecutiveDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getSOCMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getSOCDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getIncidentMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getIncidentDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getVulnerabilityMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getVulnerabilityDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getThreatIntelMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getThreatIntelDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getComplianceMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getComplianceDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getRiskMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getRiskDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }

  public static async getAssetMetrics(req: AuthenticatedRequest, res: Response): Promise<void> {
    const data = AnalyticsService.getAssetDashboard();
    res.status(200).json({ success: true, data, timestamp: new Date().toISOString() });
  }
}

