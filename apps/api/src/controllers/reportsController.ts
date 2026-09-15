/**
 * @fileoverview SECUREGUARD Reports Controller
 * Compiles security post-mortems, compliance posture reports, and formats exports.
 */

import { Response } from 'express';
import { generateReportSchema, queryParamsSchema } from '@secureguard/validation';
import { ReportingService } from '@secureguard/reporting-service';
import { AuditService } from '@secureguard/audit-service';
import { AuditAction, ReportFormat } from '@secureguard/types';
import { exportToCSV, exportToJSON } from '@secureguard/utilities';
import { AuthenticatedRequest } from '../middleware/auth';

export class ReportsController {
  public static async getReports(req: AuthenticatedRequest, res: Response): Promise<void> {
    const params = queryParamsSchema.parse(req.query);
    const result = ReportingService.getReports(params);
    res.status(200).json({ success: true, data: result, timestamp: new Date().toISOString() });
  }

  public static async getReportById(req: AuthenticatedRequest, res: Response): Promise<void> {
    const report = ReportingService.getReportById(String(req.params.id));
    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found' });
      return;
    }
    res.status(200).json({ success: true, data: report, timestamp: new Date().toISOString() });
  }

  public static async generateReport(req: AuthenticatedRequest, res: Response): Promise<void> {
    const parsed = generateReportSchema.parse(req.body);

    const report = await ReportingService.generateReport({
      title: parsed.title,
      type: parsed.type,
      format: parsed.format,
      generatedById: req.user!.userId,
      generatedByName: req.user!.email,
      dateRangeStart: parsed.dateRangeStart,
      dateRangeEnd: parsed.dateRangeEnd
    });

    await AuditService.log({
      userId: req.user!.userId,
      userName: req.user!.email,
      userRole: req.user!.role,
      action: AuditAction.REPORT_GENERATE,
      module: 'REPORTS',
      targetId: report.id,
      description: `Generated [${report.type}] report (${report.format})`
    });

    res.status(201).json({ success: true, data: report, message: 'Report generated successfully' });
  }

  public static async downloadReport(req: AuthenticatedRequest, res: Response): Promise<void> {
    const report = ReportingService.getReportById(String(req.params.id));
    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found' });
      return;
    }

    const filename = `${report.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${report.id.substring(0, 8)}`;

    if (report.format === ReportFormat.CSV) {
      const csv = exportToCSV([report.summaryData || {}], Object.keys(report.summaryData || {}).map(k => ({ key: k, header: k })));
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      res.send(csv);
    } else {
      const json = exportToJSON(report);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      res.send(json);
    }
  }

  public static async deleteReport(req: AuthenticatedRequest, res: Response): Promise<void> {
    const success = ReportingService.deleteReport(String(req.params.id));
    if (!success) {
      res.status(404).json({ success: false, error: 'Report not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Report deleted successfully' });
  }
}

