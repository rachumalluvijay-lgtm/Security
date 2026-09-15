/**
 * @fileoverview SECUREGUARD Enterprise Collapsible Navigation Sidebar
 * Soft mint green pastel sidebar navigation across all 8 dashboards and operational modules.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  Radio,
  Flame,
  Bug,
  Globe2,
  FileCheck,
  AlertTriangle,
  Server,
  Activity,
  Bell,
  Cpu,
  FileText,
  FileSpreadsheet,
  Users,
  History,
  Lock,
  ChevronDown
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const dashboards = [
    { to: '/dashboards/executive', label: 'Executive Security', icon: LayoutDashboard },
    { to: '/dashboards/soc', label: 'SOC Operations', icon: Radio, live: true },
    { to: '/dashboards/incident-response', label: 'Incident Response', icon: Flame },
    { to: '/dashboards/vulnerabilities', label: 'Vulnerabilities', icon: Bug },
    { to: '/dashboards/threat-intel', label: 'Threat Intelligence', icon: Globe2 },
    { to: '/dashboards/compliance', label: 'Compliance & Audit', icon: FileCheck },
    { to: '/dashboards/risk', label: 'Risk Management', icon: AlertTriangle },
    { to: '/dashboards/assets', label: 'Asset Security', icon: Server }
  ];

  const operations = [
    { to: '/incidents', label: 'Incidents', icon: Flame },
    { to: '/threats', label: 'Threats', icon: ShieldAlert },
    { to: '/vulnerabilities', label: 'Vulnerabilities', icon: Bug },
    { to: '/assets', label: 'Assets Inventory', icon: Server },
    { to: '/alerts', label: 'Security Alerts', icon: Bell },
    { to: '/events', label: 'SIEM Events', icon: Activity, live: true }
  ];

  const intelligence = [
    { to: '/intel', label: 'Threat Intel & IOCs', icon: Globe2 },
    { to: '/compliance', label: 'Compliance Controls', icon: FileCheck },
    { to: '/policies', label: 'Security Policies', icon: FileText },
    { to: '/risks', label: 'Risk Register', icon: AlertTriangle },
    { to: '/reports', label: 'Reports Center', icon: FileSpreadsheet },
    { to: '/audit', label: 'Audit Trail', icon: History }
  ];

  const admin = [
    { to: '/users', label: 'Users & Roles', icon: Users }
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
      isActive
        ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-2xs border-l-2 border-emerald-600'
        : 'text-slate-600 hover:text-emerald-950 hover:bg-emerald-50/50 font-medium'
    }`;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-200 bg-white flex flex-col justify-between overflow-hidden shadow-xs">
      {/* Brand Header */}
      <div>
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 via-teal-50 to-emerald-50 border border-emerald-200/80 shadow-2xs ring-2 ring-emerald-100/60">
            <ShieldAlert className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <span className="font-extrabold tracking-wider text-slate-900 text-base block leading-tight">SECUREGUARD</span>
            <span className="block text-[10px] font-mono font-semibold tracking-widest text-emerald-600 uppercase">
              Enterprise SOC
            </span>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav className="h-[calc(100vh-8rem)] overflow-y-auto px-3 py-4 space-y-6">
          {/* 8 Dashboards */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Security Dashboards (8)
            </div>
            <div className="space-y-1">
              {dashboards.map(item => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.live && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Core Operations */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Team Workflows
            </div>
            <div className="space-y-1">
              {operations.map(item => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.live && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Intelligence & Governance */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Intelligence & Governance
            </div>
            <div className="space-y-1">
              {intelligence.map(item => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>

          {/* Administration */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Organization
            </div>
            <div className="space-y-1">
              {admin.map(item => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>
      </div>

      {/* Footer Version Info */}
      <div className="border-t border-slate-200 p-4 text-[11px] font-mono text-slate-500 flex items-center justify-between bg-emerald-50/20">
        <span>v2.4.0-Enterprise</span>
        <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Engine Online
        </span>
      </div>
    </aside>
  );
};
