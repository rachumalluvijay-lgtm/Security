/**
 * @fileoverview 1. EXECUTIVE SECURITY DASHBOARD
 * Enterprise security posture, risk indices, compliance trends, and incident severities.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard } from '@secureguard/ui';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Flame, 
  Bug, 
  FileCheck, 
  Server, 
  TrendingUp,
  Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

export const ExecutiveDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/analytics/executive');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load executive metrics', err);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Executive Security Posture</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Enterprise-wide cybersecurity health, threat exposure, and regulatory compliance readiness.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMetrics}
            className="flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Security Health Score"
          value={`${data.securityScore}/100`}
          change="+4 pts"
          isPositive={true}
          icon={<ShieldCheck className="h-5 w-5 text-emerald-400" />}
          subtitle="Calculated across 220 enterprise nodes"
          accentColor="border-emerald-500/30"
        />
        <StatCard
          title="Composite Risk Index"
          value={`${data.riskScore}/100`}
          change="-2 pts"
          isPositive={true}
          icon={<AlertTriangle className="h-5 w-5 text-amber-400" />}
          subtitle="Residual vulnerability & threat risk"
          accentColor="border-amber-500/30"
        />
        <StatCard
          title="Active Uncontained Threats"
          value={data.activeThreatsCount}
          change="+3 new"
          isPositive={false}
          icon={<Flame className="h-5 w-5 text-red-400" />}
          subtitle="Targeting perimeter & cloud assets"
          accentColor="border-red-500/30"
        />
        <StatCard
          title="Compliance Readiness"
          value={`${data.complianceScore}%`}
          change="+1.5%"
          isPositive={true}
          icon={<FileCheck className="h-5 w-5 text-blue-400" />}
          subtitle="ISO 27001, NIST CSF, SOC 2, GDPR"
          accentColor="border-blue-500/30"
        />
      </div>

      {/* Secondary Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-slate-400">Critical Incidents</div>
            <div className="text-2xl font-bold text-red-400 mt-1">{data.criticalIncidentsCount}</div>
            <div className="text-[11px] text-slate-500">Tier 1 Incident Response active</div>
          </div>
          <Flame className="h-8 w-8 text-red-500/30" />
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-slate-400">Open Vulnerabilities</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">{data.openVulnerabilitiesCount}</div>
            <div className="text-[11px] text-slate-500">CVSS v3.1 evaluated CVEs</div>
          </div>
          <Bug className="h-8 w-8 text-amber-500/30" />
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase text-slate-400">Protected Assets</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {data.protectedAssetsCount} / {data.totalAssetsCount}
            </div>
            <div className="text-[11px] text-slate-500">EDR & Firewall coverage active</div>
          </div>
          <Server className="h-8 w-8 text-emerald-500/30" />
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-base">Security Score & Incident Trajectory</h3>
              <p className="text-xs text-slate-400">6-Month rolling trend comparing security posture against incidents</p>
            </div>
            <span className="text-xs font-mono text-emerald-400">↑ 8.5% Net Improvement</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.securityTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="secScoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#secScoreGrad)" name="Security Score" />
                <Area type="monotone" dataKey="incidents" stroke="#ef4444" strokeWidth={2} fillOpacity={0} name="Incidents" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Breakdown Pie Chart */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <h3 className="font-semibold text-white text-base">Incident Severity Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Current open incident landscape by impact</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.incidentSeverityBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.incidentSeverityBreakdown.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Threat Distribution & Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Types Bar Chart */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <h3 className="font-semibold text-white text-base">Active Threats by Classification</h3>
          <p className="text-xs text-slate-400 mb-4">Breakdown of active threats detected across network sensors</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.threatTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Active Threats" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Audit Feed */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <h3 className="font-semibold text-white text-base">Executive Audit Log Stream</h3>
          <p className="text-xs text-slate-400 mb-4">Real-time trail of administrative actions and incident mutations</p>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {data.recentActivities?.map((log: any) => (
              <div key={log.id} className="flex items-start justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-slate-200 truncate">{log.description}</div>
                  <div className="text-slate-500 text-[11px]">{log.userName} • {log.ipAddress}</div>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ExecutiveDashboard;
