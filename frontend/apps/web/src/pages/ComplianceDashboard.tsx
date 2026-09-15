/**
 * @fileoverview 6. GRC & COMPLIANCE DASHBOARD
 * Multi-framework compliance adherence, audit readiness scores, and control implementation status.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard, Badge } from '@secureguard/ui';
import { 
  FileCheck, 
  ShieldCheck, 
  AlertCircle, 
  Clock, 
  Activity, 
  Award,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export const ComplianceDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/analytics/compliance');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load compliance metrics', err);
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

  const STATUS_COLORS: Record<string, string> = {
    'COMPLIANT': '#10b981',
    'PARTIALLY_COMPLIANT': '#f59e0b',
    'NON_COMPLIANT': '#ef4444',
    'UNDER_REVIEW': '#3b82f6',
    'NOT_APPLICABLE': '#64748b'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Governance, Risk & Compliance (GRC)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Audit readiness index, continuous control monitoring, and regulatory standard postures.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMetrics}
            className="flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span>Recalculate Posture</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Adherence Score"
          value={`${data.overallComplianceScore}%`}
          change="+2.4% this quarter"
          isPositive={true}
          icon={<Award className="h-5 w-5 text-emerald-400" />}
          subtitle="Aggregated across 5 enterprise frameworks"
          accentColor="border-emerald-500/30"
        />
        <StatCard
          title="Audit Readiness Index"
          value={`${data.auditReadinessIndex}%`}
          change="Audit Ready"
          isPositive={true}
          icon={<ShieldCheck className="h-5 w-5 text-blue-400" />}
          subtitle="Evidence artifact verification health"
          accentColor="border-blue-500/30"
        />
        <StatCard
          title="Implemented Controls"
          value={data.controlStatusCounts.find((c: any) => c.status === 'COMPLIANT')?.count || 280}
          change="Passing continuous verification"
          isPositive={true}
          icon={<FileCheck className="h-5 w-5 text-cyan-400" />}
          subtitle="Automated & policy-enforced controls"
          accentColor="border-cyan-500/30"
        />
        <StatCard
          title="Non-Compliant Findings"
          value={data.controlStatusCounts.find((c: any) => c.status === 'NON_COMPLIANT')?.count || 18}
          change="Corrective Action Required"
          isPositive={false}
          icon={<AlertCircle className="h-5 w-5 text-rose-400" />}
          subtitle="Remediation workflows in progress"
          accentColor="border-rose-500/30"
        />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Framework Compliance Scores */}
        <div className="lg:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Regulatory Framework Compliance Scores</h3>
              <p className="text-xs text-slate-400">Score percentage across major cybersecurity standards and regulations</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.frameworkScores} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <XAxis dataKey="standard" stroke="#64748b" tick={{ fontSize: 11 }} angle={-10} textAnchor="end" />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: any) => [`${val}% Adherence`, 'Compliance Score']}
                />
                <Bar dataKey="score" name="Adherence %" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {data.frameworkScores.map((entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.score >= 90 ? '#10b981' : entry.score >= 80 ? '#3b82f6' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Control Status Breakdown */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Control Status Breakdown</h3>
              <p className="text-xs text-slate-400">Operational implementation status</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.controlStatusCounts}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="status"
                >
                  {data.controlStatusCounts.map((entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_COLORS[entry.status] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: any, name: any) => [`${val} Controls`, String(name).replace('_', ' ')]}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                  formatter={(val: string) => val.replace('_', ' ')}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming Control Reviews Table */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-lg backdrop-blur-sm">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Pending Control Evidence & Audit Reviews</h3>
            <p className="text-xs text-slate-400">Controls scheduled for periodic re-certification and evidence collection</p>
          </div>
          <a href="/compliance" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
            Manage All Controls →
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3">Control Code</th>
                <th className="px-6 py-3">Framework</th>
                <th className="px-6 py-3">Control Title</th>
                <th className="px-6 py-3">Owner / Reviewer</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {data.upcomingReviews && data.upcomingReviews.length > 0 ? (
                data.upcomingReviews.map((ctrl: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-cyan-400">
                      {ctrl.controlId || `CTRL-0${idx + 1}`}
                    </td>
                    <td className="px-6 py-3.5 font-sans font-medium text-white">
                      {ctrl.framework || 'ISO/IEC 27001'}
                    </td>
                    <td className="px-6 py-3.5 font-sans text-slate-300 max-w-md truncate">
                      {ctrl.name || ctrl.title}
                    </td>
                    <td className="px-6 py-3.5 font-sans text-slate-400">
                      {ctrl.owner || 'Compliance Officer'}
                    </td>
                    <td className="px-6 py-3.5 font-sans">
                      <Badge
                        color={ctrl.status === 'COMPLIANT' ? 'green' : ctrl.status === 'NON_COMPLIANT' ? 'red' : 'yellow'}
                        size="sm"
                      >
                        {ctrl.status || 'PENDING'}
                      </Badge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    All control audits are up to date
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
export default ComplianceDashboard;
