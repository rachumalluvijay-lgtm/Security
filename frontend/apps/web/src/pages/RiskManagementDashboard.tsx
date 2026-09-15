/**
 * @fileoverview 7. RISK MANAGEMENT DASHBOARD
 * Enterprise 5x5 Likelihood/Impact Heatmap, mitigation burndown, and critical risk registers.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard, Badge } from '@secureguard/ui';
import { 
  AlertTriangle, 
  Flame, 
  ShieldAlert, 
  TrendingDown, 
  Activity, 
  CheckCircle2,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';

export const RiskManagementDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCell, setSelectedCell] = useState<{ likelihood: number; impact: number; count: number } | null>(null);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/analytics/risk');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load risk metrics', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  // 5x5 Heatmap cell background helper
  const getCellColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score >= 18) return 'bg-red-950/80 border-red-700/60 hover:bg-red-900/90 text-red-300';
    if (score >= 12) return 'bg-amber-950/80 border-amber-700/60 hover:bg-amber-900/90 text-amber-300';
    if (score >= 6) return 'bg-yellow-950/60 border-yellow-700/50 hover:bg-yellow-900/70 text-yellow-300';
    return 'bg-emerald-950/60 border-emerald-700/50 hover:bg-emerald-900/70 text-emerald-300';
  };

  const getCellRiskCount = (l: number, i: number) => {
    const cell = data.riskMatrix5x5?.find((c: any) => c.likelihood === l && c.impact === i);
    return cell ? cell.count : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Enterprise Risk Management (ERM)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            5x5 Risk Heatmap, residual risk scoring, and strategic mitigation velocity tracking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMetrics}
            className="flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span>Recalculate Heatmap</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Composite Risk Score"
          value={`${data.enterpriseRiskScore}/100`}
          change="-3.1 pts (Improved)"
          isPositive={true}
          icon={<AlertTriangle className="h-5 w-5 text-amber-400" />}
          subtitle="Residual exposure across all business units"
          accentColor="border-amber-500/30"
        />
        <StatCard
          title="Critical Tier Risks"
          value={data.criticalRisksCount}
          change="Board Escalation"
          isPositive={false}
          icon={<Flame className="h-5 w-5 text-red-500" />}
          subtitle="Score >= 18 on 5x5 scale"
          accentColor="border-red-500/30"
        />
        <StatCard
          title="High Priority Risks"
          value={data.highRisksCount}
          change="Active Treatment"
          isPositive={false}
          icon={<ShieldAlert className="h-5 w-5 text-orange-400" />}
          subtitle="Requires quarterly risk committee review"
          accentColor="border-orange-500/30"
        />
        <StatCard
          title="Treated / Mitigated"
          value={`${data.mediumRisksCount + data.lowRisksCount}`}
          change="Within Tolerance"
          isPositive={true}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          subtitle="Residual risks within enterprise appetite"
          accentColor="border-emerald-500/30"
        />
      </div>

      {/* 5x5 Heatmap & Mitigation Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interactive 5x5 Risk Heatmap */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">5x5 Risk Likelihood vs Impact Matrix</h3>
              <p className="text-xs text-slate-400">Click any grid coordinate to filter active risk scenarios</p>
            </div>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded">
              ISO 31000 Standard
            </span>
          </div>

          <div className="flex gap-4 items-center">
            {/* Y-Axis Label */}
            <div className="flex flex-col justify-between items-center h-64 py-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 -rotate-90 origin-center tracking-wider">
                Likelihood →
              </span>
            </div>

            {/* 5x5 Grid */}
            <div className="flex-1">
              <div className="grid grid-rows-5 gap-1.5 h-64">
                {[5, 4, 3, 2, 1].map((likelihood) => (
                  <div key={likelihood} className="grid grid-cols-5 gap-1.5 items-center">
                    {[1, 2, 3, 4, 5].map((impact) => {
                      const count = getCellRiskCount(likelihood, impact);
                      const isSelected = selectedCell?.likelihood === likelihood && selectedCell?.impact === impact;
                      return (
                        <button
                          key={`${likelihood}-${impact}`}
                          onClick={() => setSelectedCell({ likelihood, impact, count })}
                          className={`h-11 rounded border flex flex-col items-center justify-center transition-all cursor-pointer ${getCellColor(
                            likelihood,
                            impact
                          )} ${isSelected ? 'ring-2 ring-white scale-105 z-10' : ''}`}
                        >
                          <span className="font-mono text-xs font-bold">{count}</span>
                          <span className="text-[8px] opacity-60">L{likelihood}×I{impact}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* X-Axis Label */}
              <div className="mt-2 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Impact (Severity) →
                </span>
              </div>
            </div>
          </div>

          {/* Matrix Legend */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-red-500" />
              <span className="text-slate-400">Critical (18-25)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-amber-500" />
              <span className="text-slate-400">High (12-16)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-yellow-500" />
              <span className="text-slate-400">Medium (6-10)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
              <span className="text-slate-400">Low (1-5)</span>
            </div>
          </div>
        </div>

        {/* Mitigation Progress Summary */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Risk Mitigation Plan Execution</h3>
              <p className="text-xs text-slate-400">Treatment completion rate across operational categories</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.mitigationProgressSummary} layout="vertical" margin={{ top: 10, right: 30, left: 30, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis dataKey="category" type="category" stroke="#64748b" tick={{ fontSize: 11 }} width={130} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: any) => [`${val}% Remediated`, 'Mitigation Progress']}
                />
                <Bar dataKey="avgProgress" name="Mitigation Progress %" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-right">
            <a href="/risks" className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1">
              <span>Open Risk Treatment Registry</span>
              <ArrowRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Top Critical Risks Table */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-lg backdrop-blur-sm">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Top Enterprise Risk Scenarios</h3>
            <p className="text-xs text-slate-400">Scenarios posing highest operational, regulatory, or financial impact</p>
          </div>
          <Badge color="red" size="sm" dot>Executive Escalation</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3">Risk ID</th>
                <th className="px-6 py-3">Scenario Title</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Likelihood × Impact</th>
                <th className="px-6 py-3">Inherent Level</th>
                <th className="px-6 py-3 text-right">Treatment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {data.topRisks && data.topRisks.length > 0 ? (
                data.topRisks.map((risk: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-cyan-400">
                      {risk.riskId || `RSK-0${idx + 1}`}
                    </td>
                    <td className="px-6 py-3.5 font-sans font-medium text-white max-w-sm truncate">
                      {risk.title}
                    </td>
                    <td className="px-6 py-3.5 font-sans text-slate-400">
                      {risk.category || 'Operational'}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-center font-bold">
                      {risk.likelihood} × {risk.impact} = {risk.likelihood * risk.impact}
                    </td>
                    <td className="px-6 py-3.5 font-sans">
                      <Badge
                        color={risk.riskLevel === 'CRITICAL' ? 'red' : risk.riskLevel === 'HIGH' ? 'yellow' : 'blue'}
                        size="sm"
                      >
                        {risk.riskLevel}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right font-sans">
                      <span className="inline-block px-2.5 py-0.5 rounded text-[11px] bg-slate-800 text-slate-300 border border-slate-700">
                        {risk.treatmentStrategy || 'Mitigate'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No critical risk scenarios active
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default RiskManagementDashboard;
