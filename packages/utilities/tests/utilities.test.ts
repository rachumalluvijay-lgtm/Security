import { describe, it, expect } from 'vitest';
import {
  calculateCVSSv31,
  getCVSSSeverity,
  evaluateRisk,
  paginateArray,
  formatDurationHoursMinutes,
  hashStringSHA256
} from '../src/index';
import { VulnerabilitySeverity, RiskLevel } from '@secureguard/types';

describe('@secureguard/utilities core scoring and helpers', () => {
  it('calculates CVSS v3.1 score and maps severity levels', () => {
    const critical = calculateCVSSv31({
      attackVector: 'NETWORK',
      attackComplexity: 'LOW',
      privilegesRequired: 'NONE',
      userInteraction: 'NONE',
      scope: 'CHANGED',
      confidentialityImpact: 'HIGH',
      integrityImpact: 'HIGH',
      availabilityImpact: 'HIGH'
    });
    expect(critical.baseScore).toBe(10);
    expect(critical.vectorString).toBe('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H');
    expect(getCVSSSeverity(critical.baseScore)).toBe(VulnerabilitySeverity.CRITICAL);
    expect(getCVSSSeverity(0)).toBe(VulnerabilitySeverity.NONE);
  });

  it('evaluates 5x5 risk matrix with mitigation reduction', () => {
    const unmitigated = evaluateRisk(5, 5, 0);
    expect(unmitigated.inherentScore).toBe(25);
    expect(unmitigated.residualScore).toBe(25);
    expect(unmitigated.riskLevel).toBe(RiskLevel.CRITICAL);

    const mitigated = evaluateRisk(5, 4, 100);
    expect(mitigated.residualScore).toBe(6);
    expect(mitigated.riskLevel).toBe(RiskLevel.MEDIUM);
  });

  it('paginates arrays and formats durations and hashes deterministically', () => {
    const page = paginateArray([1, 2, 3, 4, 5], 2, 2);
    expect(page.items).toEqual([3, 4]);
    expect(page.pagination.hasNextPage).toBe(true);
    expect(page.pagination.hasPrevPage).toBe(true);
    expect(formatDurationHoursMinutes(125)).toBe('2h 5m');
    expect(formatDurationHoursMinutes(0)).toBe('0m');
    expect(hashStringSHA256('secureguard')).toHaveLength(64);
  });
});
