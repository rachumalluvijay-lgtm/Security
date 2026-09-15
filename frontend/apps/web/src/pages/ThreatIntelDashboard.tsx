/**
 * @fileoverview 5. THREAT INTELLIGENCE DASHBOARD
 * IOC indicators, threat actor profiles, campaign telemetry, and targeted sector trends.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard, Badge } from '@secureguard/ui';
import { 
  Globe, 
  Crosshair, 
  Binary, 
  Radio, 
  Activity, 
  ShieldAlert, 
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

export const ThreatIntelDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/analytics/threat-intel');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load threat intel metrics', err);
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

  const PIE_COLORS = ['#ef4444', '#f97316', '#a855f7', '#3b82f6', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Cyber Threat Intelligence (CTI)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Global adversary tracking, high-fidelity IOC telemetry, and automated campaign correlation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMetrics}
            className="flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span>Poll CTI Feeds</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monitored Threat Actors"
          value={data.threatActorsCount}
          change="Nation-State & Organized"
          isPositive={false}
          icon={<Crosshair className="h-5 w-5 text-rose-400" />}
          subtitle="APT28, APT29, Lazarus, FIN7, LockBit"
          accentColor="border-rose-500/30"
        />
        <StatCard
          title="Active Malware Signatures"
          value={data.malwareFamiliesCount}
          change="+4 variants this week"
          isPositive={false}
          icon={<Binary className="h-5 w-5 text-amber-400" />}
          subtitle="Ransomware, infostealers & C2 loaders"
          accentColor="border-amber-500/30"
        />
        <StatCard
          title="Correlated IOCs"
          value={data.totalIocCount}
          change="STIX 2.1 Standardized"
          isPositive={true}
          icon={<Radio className="h-5 w-5 text-cyan-400" />}
          subtitle={`${data.maliciousIpsCount} IPs | ${data.maliciousDomainsCount} Domains`}
          accentColor="border-cyan-500/30"
        />
        <StatCard
          title="Targeted Sector Campaigns"
          value="Financial & Energy"
          change="High Alert"
          isPositive={false}
          icon={<Globe className="h-5 w-5 text-purple-400" />}
          subtitle="Correlated with enterprise telemetry"
          accentColor="border-purple-500/30"
        />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feed Ingestion & Correlation Trend */}
        <div className="lg:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Threat Feed Ingestion vs Internal Correlated Alerts</h3>
              <p className="text-xs text-slate-400">Daily volume of newly ingested indicators vs detections triggered in enterprise logs</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.threatFeedTrends}>
                <defs>
                  <linearGradient id="colorIoc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Area type="monotone" dataKey="newIOCs" name="New Ingested IOCs" stroke="#06b6d4" fillOpacity={1} fill="url(#colorIoc)" />
                <Area type="monotone" dataKey="correlatedAlerts" name="Internal Correlated Hits" stroke="#ef4444" fillOpacity={1} fill="url(#colorAlerts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Threat Type Breakdown */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Threat Category Share</h3>
              <p className="text-xs text-slate-400">Distribution by weaponized payload type</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.threatDistributionByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="type"
                >
                  {data.threatDistributionByType.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  formatter={(val: any, name: any) => [`${val} Detected`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Targeted Sectors & Active Adversaries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Targeted Sectors */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Top Targeted Industry Verticals</h3>
              <p className="text-xs text-slate-400">Target frequency observed across external intelligence sharing communities</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topTargetedSectors} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis dataKey="sector" type="category" stroke="#64748b" tick={{ fontSize: 11 }} width={130} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Bar dataKey="attackCount" name="Global Incidents" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Threat Actors Dossiers */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-lg backdrop-blur-sm">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Monitored Adversary Dossiers</h3>
              <p className="text-xs text-slate-400">High-priority threat actor groups actively operating</p>
            </div>
            <a href="/intel" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
              View All Groups →
            </a>
          </div>
          <div className="divide-y divide-slate-800/60 max-h-64 overflow-y-auto">
            {data.activeThreatActors && data.activeThreatActors.length > 0 ? (
              data.activeThreatActors.map((actor: any, idx: number) => (
                <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-sm">{actor.name}</span>
                      {actor.countryOfOrigin && (
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700">
                          {actor.countryOfOrigin}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {actor.motivation || 'Espionage & Financial Disruption'}
                    </p>
                  </div>
                  <Badge color={actor.sophistication === 'ADVANCED' ? 'red' : 'purple'} size="sm">
                    {actor.sophistication || 'APT'}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-sm text-slate-400">No threat actors actively tracked</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ThreatIntelDashboard;
