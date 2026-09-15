/**
 * @fileoverview 3. INCIDENT RESPONSE DASHBOARD
 * MTTR / MTTD metrics, containment funnel, analyst resolution velocity, and severity distribution.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard } from '@secureguard/ui';
import { Flame, Clock, CheckCircle2, ShieldCheck, AlertOctagon, TrendingDown, Users } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export const IncidentResponseDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/analytics/incident-response');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load incident response metrics', err);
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

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Incident Response & Containment</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Mean Time to Resolution (MTTR), active containment funnel, and analyst operational metrics.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Open Incidents Queue"
          value={data.openIncidents}
          change="New & Assigned"
          icon={<Flame className="h-5 w-5 text-red-400" />}
          subtitle="Awaiting active containment"
          accentColor="border-red-500/30"
        />
        <StatCard
          title="Mean Time To Resolve (MTTR)"
          value={`${data.averageResolutionHours} hrs`}
          change="-22% vs last quarter"
          isPositive={true}
          icon={<Clock className="h-5 w-5 text-emerald-400" />}
          subtitle="From triage to post-remediation"
          accentColor="border-emerald-500/30"
        />
        <StatCard
          title="Mean Time To Detect (MTTD)"
          value={`${data.averageDetectionMinutes} mins`}
          change="-4 mins"
          isPositive={true}
          icon={<TrendingDown className="h-5 w-5 text-blue-400" />}
          subtitle="Automated sensor correlation"
          accentColor="border-blue-500/30"
        />
        <StatCard
          title="Resolved & Contained"
          value={data.resolvedIncidents}
          change="98.2% containment rate"
          isPositive={true}
          icon={<CheckCircle2 className="h-5 w-5 text-purple-400" />}
          subtitle="Across current operational cycle"
          accentColor="border-purple-500/30"
        />
      </div>

      {/* Incident Funnel Progress Bar */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
        <h3 className="font-semibold text-white text-base mb-3">Active Incident Lifecycle Funnel</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">1. New / Assigned</div>
            <div className="text-xl font-bold text-white mt-1">{data.openIncidents}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">2. Investigating</div>
            <div className="text-xl font-bold text-amber-400 mt-1">{data.investigatingIncidents}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">3. Contained</div>
            <div className="text-xl font-bold text-blue-400 mt-1">{data.containedIncidents}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">4. Resolved & Closed</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">{data.resolvedIncidents}</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Opened vs Closed */}
        <div className="lg:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-base">Weekly Incident Velocity</h3>
              <p className="text-xs text-slate-400">Comparison of newly opened vs closed and verified incidents</p>
            </div>
            <span className="text-xs font-mono text-emerald-400">Net Resolution Velocity: +14%</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.incidentTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="week" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="opened" fill="#ef4444" radius={[4, 4, 0, 0]} name="Incidents Opened" />
                <Bar dataKey="closed" fill="#10b981" radius={[4, 4, 0, 0]} name="Incidents Closed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <h3 className="font-semibold text-white text-base">Severity Breakdown</h3>
          <p className="text-xs text-slate-400 mb-4">Proportion of incidents by severity</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.severityDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {data.severityDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Distribution & Lead Responder Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <h3 className="font-semibold text-white text-base">Incidents by Attack Category</h3>
          <p className="text-xs text-slate-400 mb-4">Initial access vector and payload classification</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryDistribution} layout="vertical" margin={{ top: 10, right: 20, left: 30, bottom: 0 }}>
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="category" stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Responder Leaderboard */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-400" />
              <h3 className="font-semibold text-white text-base">Incident Responder MTTR Leaderboard</h3>
            </div>
            <span className="text-xs font-mono text-slate-500">Tier 2/3 SIRT</span>
          </div>
          <div className="space-y-3">
            {data.analystPerformance?.map((lead: any) => (
              <div key={lead.analyst} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-white">{lead.analyst}</div>
                  <div className="text-xs text-slate-400">Total Contained: <span className="text-blue-400 font-semibold">{lead.resolvedCount} tickets</span></div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-emerald-400">{lead.avgHours} hrs MTTR</div>
                  <div className="text-[11px] text-slate-500">Top Responder</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default IncidentResponseDashboard;
