/**
 * @fileoverview 2. SOC OPERATIONS DASHBOARD
 * Live event stream, attack origins map, analyst workloads, and active alert queues.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatCard } from '@secureguard/ui';
import { 
  Radio, 
  ShieldAlert, 
  AlertOctagon, 
  Activity, 
  Globe2, 
  Users, 
  Pause, 
  Play,
  Flame
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

export const SOCDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);
  const [liveEvents, setLiveEvents] = useState<any[]>([]);

  useEffect(() => {
    fetchMetrics();
    
    // Connect WebSocket for live event stream
    let ws: WebSocket | null = null;
    try {
      const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
      ws = new WebSocket(wsUrl);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'SECURITY_EVENT_INGESTED' || msg.type === 'ALERT_TRIGGERED') {
            if (isLiveStreaming) {
              setLiveEvents(prev => [msg.data, ...prev.slice(0, 19)]);
            }
          }
        } catch (e) {}
      };
    } catch (e) {}

    return () => {
      if (ws) ws.close();
    };
  }, [isLiveStreaming]);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/analytics/soc');
      setData(res.data.data);
      setLiveEvents(res.data.data.latestEvents || []);
    } catch (err) {
      console.error('Failed to load SOC metrics', err);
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
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">Security Operations Center (SOC)</h1>
            <span className="flex items-center gap-1.5 rounded-full bg-red-950/80 border border-red-800/80 px-2.5 py-0.5 text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest animate-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              Live Operations
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time telemetry, threat correlation engine, and active analyst triage queue.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLiveStreaming(!isLiveStreaming)}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors border ${
              isLiveStreaming
                ? 'bg-amber-950/40 text-amber-300 border-amber-800/60 hover:bg-amber-900/50'
                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/50'
            }`}
          >
            {isLiveStreaming ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isLiveStreaming ? 'Pause Stream' : 'Resume Stream'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Triage Alerts"
          value={data.activeAlertsCount}
          change="12 awaiting assignment"
          icon={<ShieldAlert className="h-5 w-5 text-amber-400" />}
          subtitle="T1 and T2 analyst queue"
          accentColor="border-amber-500/30"
        />
        <StatCard
          title="Critical Severity Alerts"
          value={data.criticalAlertsCount}
          change="Immediate action needed"
          isPositive={false}
          icon={<AlertOctagon className="h-5 w-5 text-red-400" />}
          subtitle="Potential breach or lateral movement"
          accentColor="border-red-500/30"
        />
        <StatCard
          title="Blocked Attacks (24h)"
          value={data.blockedAttacks24h.toLocaleString()}
          change="+18% vs yesterday"
          isPositive={true}
          icon={<Radio className="h-5 w-5 text-blue-400" />}
          subtitle="WAF, Firewall & EDR containment"
          accentColor="border-blue-500/30"
        />
        <StatCard
          title="Failed Logins / Brute Force"
          value={data.failedLogins24h}
          change="4 accounts locked"
          isPositive={false}
          icon={<Users className="h-5 w-5 text-purple-400" />}
          subtitle="Active Directory & SSH telemetry"
          accentColor="border-purple-500/30"
        />
      </div>

      {/* Events Per Minute Line Chart & Alerts By Severity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-base">Telemetry Ingestion Rate (Events/Min)</h3>
              <p className="text-xs text-slate-400">High-speed event ingestion across firewall, endpoint and proxy sensors</p>
            </div>
            <span className="text-xs font-mono text-blue-400">Avg 480 eps</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.eventsPerMinute} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="events" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Total Telemetry" />
                <Line type="monotone" dataKey="blocked" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Blocked Attacks" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <h3 className="font-semibold text-white text-base">Active Alerts by Severity</h3>
          <p className="text-xs text-slate-400 mb-4">Severity breakdown across unclosed alerts</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.alertsBySeverity} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="severity" stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} name="Alert Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Global Attack Origins & Analyst Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attack Origin Table */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-blue-400" />
              <h3 className="font-semibold text-white text-base">Top Attack Origin Geographies</h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">Last 24 Hours</span>
          </div>
          <div className="space-y-2.5">
            {data.attackOrigins?.map((origin: any) => (
              <div key={origin.code} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-blue-400 w-6">{origin.code}</span>
                  <span className="text-sm text-slate-200">{origin.country}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-red-500 h-full rounded-full" style={{ width: `${Math.min(100, (origin.attacks / 1500) * 100)}%` }} />
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-300 w-12 text-right">
                    {origin.attacks.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analyst Workload Queue */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-400" />
              <h3 className="font-semibold text-white text-base">SOC Shift Queue & Analyst Workload</h3>
            </div>
            <span className="text-xs text-emerald-400 font-medium">Shift 1 (Active)</span>
          </div>
          <div className="space-y-3">
            {data.analystWorkload?.map((item: any) => (
              <div key={item.name} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-white">{item.name}</div>
                  <div className="text-xs text-slate-400">Assigned Queue: <span className="text-amber-400 font-semibold">{item.assigned} alerts</span></div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-emerald-400">{item.resolved} resolved</div>
                  <div className="text-[11px] text-slate-500">100% SLA compliance</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Streaming Security Events Feed */}
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-400 animate-pulse" />
            <h3 className="font-semibold text-white text-base">Live Streaming SOC Telemetry Feed</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Ingesting via WebSocket</span>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto font-mono text-xs pr-1">
          {liveEvents.map((evt, idx) => (
            <div key={evt.id || idx} className="p-2.5 rounded bg-slate-950/80 border border-slate-800/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 truncate">
                <span className="text-slate-500">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  evt.actionTaken === 'BLOCKED' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-blue-950 text-blue-400 border border-blue-800'
                }`}>
                  {evt.actionTaken || 'ALERT'}
                </span>
                <span className="text-slate-300 font-semibold">{evt.hostName || 'node-edge'}</span>
                <span className="text-slate-400 truncate">{evt.message || evt.title}</span>
              </div>
              <div className="text-slate-500 shrink-0 text-right">
                {evt.sourceIp || '10.0.0.1'} → {evt.destinationIp || '10.0.0.2'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default SOCDashboard;
