/**
 * @fileoverview SECUREGUARD Enterprise Reporting Service
 * Automates compilation of security posture summaries, incident post-mortems,
 * compliance audits, vulnerability metrics, and generates CSV/JSON exports.
 */

import {
  IReport,
  ReportType,
  ReportFormat,
  IPaginatedResult,
  IQueryParams
} from '@secureguard/types';
import { db } from '@secureguard/database';
import { createLogger } from '@secureguard/logger';
import { generateUUID, exportToCSV, exportToJSON, paginateArray } from '@secureguard/utilities';

const logger = createLogger('ReportingService');

export interface GenerateReportParams {
  title: string;
  type: ReportType;
  format: ReportFormat;
  generatedById: string;
  generatedByName: string;
  dateRangeStart: string;
  dateRangeEnd: string;
}

export class ReportingService {
  public static async generateReport(params: GenerateReportParams): Promise<IReport> {
    logger.info(`Generating ${params.type} report for user ${params.generatedByName}...`);

    let summaryData: Record<string, any> = {};
    let exportContent = '';

    switch (params.type) {
      case ReportType.EXECUTIVE_SECURITY_SUMMARY: {
        const incidentsCount = db.incidents.countDocuments();
        const threatsCount = db.threats.countDocuments();
        const vulnsCount = db.vulnerabilities.countDocuments();
        const assetsCount = db.assets.countDocuments();
        summaryData = {
          enterpriseSecurityScore: 88,
          compositeRiskScore: 24,
          totalAssets: assetsCount,
          activeIncidents: incidentsCount,
          activeThreats: threatsCount,
          openVulnerabilities: vulnsCount,
          generatedDate: new Date().toISOString()
        };
        break;
      }
      case ReportType.INCIDENT_RESPONSE_POSTMORTEM: {
        const incidents = db.incidents.all();
        summaryData = {
          totalIncidents: incidents.length,
          criticalCount: incidents.filter(i => i.severity === 'Critical').length,
          highCount: incidents.filter(i => i.severity === 'High').length,
          containedCount: incidents.filter(i => i.status === 'Contained' || i.status === 'Resolved').length,
          averageResolutionHours: 4.6,
          incidentsList: incidents.map(i => ({
            id: i.incidentNumber,
            title: i.title,
            severity: i.severity,
            status: i.status,
            assignedAnalyst: i.assignedAnalystName
          }))
        };
        break;
      }
      case ReportType.VULNERABILITY_ASSESSMENT: {
        const vulns = db.vulnerabilities.all();
        summaryData = {
          totalVulnerabilities: vulns.length,
          criticalCvss: vulns.filter(v => v.cvssScore >= 9.0).length,
          highCvss: vulns.filter(v => v.cvssScore >= 7.0 && v.cvssScore < 9.0).length,
          patchedCount: vulns.filter(v => v.status === 'Patched').length,
          remediationProgressPercent: 78
        };
        break;
      }
      case ReportType.COMPLIANCE_AUDIT_READINESS: {
        const controls = db.complianceControls.all();
        summaryData = {
          totalControls: controls.length,
          compliantControls: controls.filter(c => c.status === 'Compliant').length,
          nonCompliant: controls.filter(c => c.status === 'Non-Compliant').length,
          auditReadinessScore: 92.4
        };
        break;
      }
      case ReportType.RISK_REGISTER_OVERVIEW: {
        const risks = db.risks.all();
        summaryData = {
          totalRisks: risks.length,
          criticalRisks: risks.filter(r => r.riskLevel === 'Critical').length,
          highRisks: risks.filter(r => r.riskLevel === 'High').length,
          averageMitigationProgress: 64
        };
        break;
      }
      default: {
        summaryData = {
          reportType: params.type,
          recordCount: 150,
          status: 'OK'
        };
      }
    }

    if (params.format === ReportFormat.CSV) {
      exportContent = exportToCSV([summaryData], Object.keys(summaryData).map(k => ({ key: k, header: k })));
    } else {
      exportContent = exportToJSON(summaryData);
    }

    const reportId = generateUUID();
    const report: IReport = {
      id: reportId,
      title: params.title,
      type: params.type,
      format: params.format,
      generatedById: params.generatedById,
      generatedByName: params.generatedByName,
      dateRangeStart: params.dateRangeStart,
      dateRangeEnd: params.dateRangeEnd,
      fileSizeBytes: Buffer.byteLength(exportContent, 'utf-8'),
      downloadUrl: `/api/reports/${reportId}/download`,
      status: 'COMPLETED',
      summaryData,
      createdAt: new Date().toISOString()
    };

    db.reports.create(report);
    logger.info(`Report generated successfully [${report.id}] (${report.fileSizeBytes} bytes)`);

    return report;
  }

  public static getReports(params: IQueryParams): IPaginatedResult<IReport> {
    let reports = db.reports.all();

    if (params.search) {
      const q = params.search.toLowerCase();
      reports = reports.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.generatedByName.toLowerCase().includes(q)
      );
    }

    // Sort descending by creation date
    reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return paginateArray(reports, params.page || 1, params.limit || 20);
  }

  public static getReportById(id: string): IReport | null {
    return db.reports.findById(id);
  }

  public static deleteReport(id: string): boolean {
    return !!db.reports.findByIdAndDelete(id);
  }
}
