/**
 * @fileoverview 8. ASSET SECURITY & ATTACK SURFACE DASHBOARD
 * Hardware/cloud asset inventory, security health index, Tier-1 criticality, and EDR agent coverage.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard, Badge } from '@secureguard/ui';
import { 
  Server, 
  ShieldCheck, 
  AlertOctagon, 
  Cpu, 
  Activity, 
  HardDrive,
  Database,
  Cloud,
  CheckCircle,
  XCircle,
  ExternalLink
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export const AssetSecurityDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [assets, setAssets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const [resMetrics, resAssets] = await Promise.all([
        api.get('/analytics/assets'),
        api.get('/assets?limit=6')
      ]);
      setData(resMetrics.data.data);
      setAssets(resAssets.data.data?.data || []);
    } catch (err) {
      console.error('Failed to load asset security metrics', err);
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

  const TYPE_COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];
  const CRITICALITY_COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Asset Inventory & Attack Surface</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Continuous discovery, endpoint protection coverage, and mission-critical infrastructure health.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMetrics}
            className="flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span>Rescan Attack Surface</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monitored Infrastructure"
          value={data.totalAssets}
          change="100% Discovered"
          isPositive={true}
          icon={<Server className="h-5 w-5 text-blue-400" />}
          subtitle="Servers, cloud VMs, databases & firewalls"
          accentColor="border-blue-500/30"
        />
        <StatCard
          title="Average Health Score"
          value={`${data.averageHealthScore}/100`}
          change="+1.8 pts"
          isPositive={true}
          icon={<ShieldCheck className="h-5 w-5 text-emerald-400" />}
          subtitle="Calculated endpoint hardening posture"
          accentColor="border-emerald-500/30"
        />
        <StatCard
          title="Tier-1 Mission Critical"
          value={data.criticalAssets}
          change="Strict Monitoring"
          isPositive={true}
          icon={<Cpu className="h-5 w-5 text-purple-400" />}
          subtitle="High availability core systems"
          accentColor="border-purple-500/30"
        />
        <StatCard
          title="Exposed with Flaws"
          value={data.vulnerableAssets}
          change="Patch Priority"
          isPositive={false}
          icon={<AlertOctagon className="h-5 w-5 text-rose-400" />}
          subtitle="Assets with unpatched CVEs"
          accentColor="border-rose-500/30"
        />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assets by Type */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Asset Type Distribution</h3>
              <p className="text-xs text-slate-400">Inventory breakdown across infrastructure classifications</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.assetsByType} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <XAxis dataKey="type" stroke="#64748b" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                  {data.assetsByType.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={TYPE_COLORS[index % TYPE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Assets by Criticality Tier */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Criticality Tier Segmentation</h3>
              <p className="text-xs text-slate-400">Classification by enterprise operational importance</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.assetsByCriticality}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="criticality"
                >
                  {data.assetsByCriticality.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={CRITICALITY_COLORS[index % CRITICALITY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: any, name: any) => [`${val} Nodes`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Real Assets Inventory Preview Table */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-lg backdrop-blur-sm">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Discovered Infrastructure Sample</h3>
            <p className="text-xs text-slate-400">Live health telemetry from deployed enterprise nodes</p>
          </div>
          <a href="/assets" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
            View Complete Inventory ({data.totalAssets}) →
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3">Hostname</th>
                <th className="px-6 py-3">IP Address</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">OS / Platform</th>
                <th className="px-6 py-3">Health Score</th>
                <th className="px-6 py-3">Criticality</th>
                <th className="px-6 py-3 text-right">EDR Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {assets.map((asset: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-white flex items-center gap-2">
                    <Server className="h-4 w-4 text-blue-400" />
                    {asset.name}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-cyan-400">{asset.ipAddress}</td>
                  <td className="px-6 py-3.5 font-sans">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px]">
                      {asset.type}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-sans text-slate-400">{asset.os}</td>
                  <td className="px-6 py-3.5 font-sans font-bold">
                    <span className={asset.securityScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}>
                      {asset.securityScore}/100
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-sans">
                    <Badge
                      color={
                        asset.criticality?.includes('TIER_1')
                          ? 'red'
                          : asset.criticality?.includes('TIER_2')
                          ? 'yellow'
                          : 'blue'
                      }
                      size="sm"
                    >
                      {asset.criticality || 'OPERATIONAL'}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 text-right font-sans">
                    {asset.isProtected ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-semibold">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-400 text-xs font-semibold">
                        <XCircle className="h-3.5 w-3.5" />
                        Unprotected
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default AssetSecurityDashboard;
