/**
 * @fileoverview SOC Performance & Triage SLA Metrics Calculator
 * Measures Mean Time to Detect (MTTD), Mean Time to Respond (MTTR),
 * Alert Triage Velocity, and Tier-1 Analyst Utilization.
 */

export interface IncidentTimelineEvent {
  incidentId: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  occurredAt: Date;
  detectedAt: Date;
  acknowledgedAt: Date;
  containedAt: Date;
  resolvedAt: Date;
  analystId: string;
}

export interface SocMetricsSummary {
  mttdMinutes: number;
  mttaMinutes: number;
  mttcHours: number;
  mttrHours: number;
  incidentCount: number;
  criticalIncidentCount: number;
  slaBreachCount: number;
  slaComplianceRate: number;
  analystWorkloadDistribution: Record<string, number>;
}

export class SocPerformanceCalculator {
  public calculateMetrics(events: IncidentTimelineEvent[]): SocMetricsSummary {
    if (!events || events.length === 0) {
      return {
        mttdMinutes: 0,
        mttaMinutes: 0,
        mttcHours: 0,
        mttrHours: 0,
        incidentCount: 0,
        criticalIncidentCount: 0,
        slaBreachCount: 0,
        slaComplianceRate: 100,
        analystWorkloadDistribution: {}
      };
    }

    let totalMttdMs = 0;
    let totalMttaMs = 0;
    let totalMttcMs = 0;
    let totalMttrMs = 0;
    let criticalCount = 0;
    let breachCount = 0;
    const analystCounts: Record<string, number> = {};

    for (const ev of events) {
      const mttd = Math.max(0, ev.detectedAt.getTime() - ev.occurredAt.getTime());
      const mtta = Math.max(0, ev.acknowledgedAt.getTime() - ev.detectedAt.getTime());
      const mttc = Math.max(0, ev.containedAt.getTime() - ev.detectedAt.getTime());
      const mttr = Math.max(0, ev.resolvedAt.getTime() - ev.detectedAt.getTime());

      totalMttdMs += mttd;
      totalMttaMs += mtta;
      totalMttcMs += mttc;
      totalMttrMs += mttr;

      if (ev.severity === 'Critical') {
        criticalCount++;
        // SLA breach if critical not contained in 2 hours
        if (mttc > 2 * 3600 * 1000) breachCount++;
      } else if (ev.severity === 'High') {
        // SLA breach if high not contained in 4 hours
        if (mttc > 4 * 3600 * 1000) breachCount++;
      }

      const analyst = ev.analystId || 'Unassigned';
      analystCounts[analyst] = (analystCounts[analyst] || 0) + 1;
    }

    const n = events.length;
    const complianceRate = Number((((n - breachCount) / n) * 100).toFixed(1));

    return {
      mttdMinutes: Number((totalMttdMs / (n * 60000)).toFixed(1)),
      mttaMinutes: Number((totalMttaMs / (n * 60000)).toFixed(1)),
      mttcHours: Number((totalMttcMs / (n * 3600000)).toFixed(2)),
      mttrHours: Number((totalMttrMs / (n * 3600000)).toFixed(2)),
      incidentCount: n,
      criticalIncidentCount: criticalCount,
      slaBreachCount: breachCount,
      slaComplianceRate: complianceRate,
      analystWorkloadDistribution: analystCounts
    };
  }

  public getSlaStatus(mttcHours: number, severity: string): 'Compliant' | 'At Risk' | 'Breached' {
    const limits: Record<string, number> = {
      Critical: 2,
      High: 4,
      Medium: 12,
      Low: 24
    };
    const target = limits[severity] || 12;
    if (mttcHours <= target * 0.75) return 'Compliant';
    if (mttcHours <= target) return 'At Risk';
    return 'Breached';
  }
}

export const socPerformanceCalculator = new SocPerformanceCalculator();
