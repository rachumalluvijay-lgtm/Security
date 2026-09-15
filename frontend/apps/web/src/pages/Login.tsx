/**
 * @fileoverview SECUREGUARD Enterprise Authentication Page
 * Soft mint green pastel human-designed enterprise login portal with 1-click multi-role demo switcher.
 * High-contrast, crystal-clear typography for 100% visibility on light background.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ShieldAlert, Lock, Mail, ArrowRight, KeyRound, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('admin@secureguard.io');
  const [password, setPassword] = useState('Password@123');
  const { login, isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) {
      navigate('/dashboards/executive');
    }
  };

  const demoAccounts = [
    { role: 'Super Admin', email: 'admin@secureguard.io', desc: 'Full governance, security config, all CRUD' },
    { role: 'SOC Manager', email: 'soc.manager@secureguard.io', desc: 'Alert triage, team workload, SLAs' },
    { role: 'SOC Analyst', email: 'soc.analyst@secureguard.io', desc: 'Incident response, event telemetry' },
    { role: 'Incident Responder', email: 'ir.lead@secureguard.io', desc: 'Incident containment & playbooks' },
    { role: 'Vulnerability Manager', email: 'vuln.manager@secureguard.io', desc: 'CVSS v3.1, patch management' },
    { role: 'Compliance Officer', email: 'compliance@secureguard.io', desc: 'ISO 27001, NIST, SOC 2, GDPR' },
    { role: 'Risk Manager', email: 'risk.manager@secureguard.io', desc: '5x5 risk heatmaps, mitigations' },
    { role: 'Threat Intel Analyst', email: 'threat.intel@secureguard.io', desc: 'IOC tracking, adversary profiles' },
    { role: 'Auditor', email: 'auditor@secureguard.io', desc: 'Read-only immutable audit trail' },
    { role: 'Viewer', email: 'viewer@secureguard.io', desc: 'High-level dashboard visibility' }
  ];

  const quickSwitch = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password@123');
  };

  return (
    <div className="min-h-screen bg-[#f5f9f6] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle mint pastel ambient background glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-400/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-300/4 rounded-full blur-3xl pointer-events-none" />

      {/* Top-Left Corner Login Logo */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 via-teal-50 to-emerald-50 border border-emerald-300 shadow-2xs ring-2 ring-emerald-100/60">
          <ShieldAlert className="h-5 w-5 text-emerald-700" />
        </div>
        <div>
          <span className="font-extrabold tracking-wider text-[#0f172a] text-sm block leading-tight">SECUREGUARD</span>
          <span className="block text-[9px] font-mono font-bold tracking-widest text-emerald-700 uppercase">
            Enterprise SOC
          </span>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 via-teal-50 to-emerald-50 border border-emerald-300 shadow-sm ring-4 ring-emerald-100/60">
            <ShieldAlert className="h-9 w-9 text-emerald-700" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold text-[#0f172a] tracking-tight">
          SECUREGUARD
        </h2>
        <p className="mt-1 text-center text-xs font-bold text-emerald-800 tracking-wide">
          Enterprise Cyber Security Platform • SOC & Threat Intelligence
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl relative z-10">
        <div className="bg-white border border-slate-300 py-8 px-6 shadow-xl rounded-2xl sm:px-10">
          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-xl bg-rose-50 border border-rose-300 p-4 text-sm text-rose-800 font-medium">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1e293b]">
                Corporate Email Address
              </label>
              <div className="mt-1.5 relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50/80 border border-slate-300 rounded-xl text-sm text-[#0f172a] font-semibold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                  placeholder="analyst@secureguard.io"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1e293b]">
                Password
              </label>
              <div className="mt-1.5 relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50/80 border border-slate-300 rounded-xl text-sm text-[#0f172a] font-semibold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-[#10b981] hover:bg-[#059669] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition-all cursor-pointer active:scale-[0.99]"
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Platform</span>
                  <ArrowRight className="h-4 w-4 text-white" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <KeyRound className="h-4 w-4 text-emerald-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1e293b]">
                1-Click Role Switcher (Select to Pre-fill)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => quickSwitch(acc.email)}
                  className={`flex flex-col text-left p-2.5 rounded-xl border text-xs transition-all duration-150 cursor-pointer ${
                    email === acc.email
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm ring-2 ring-emerald-300'
                      : 'bg-white border-slate-300 text-[#1e293b] hover:bg-emerald-50/40 hover:border-emerald-400 shadow-2xs'
                  }`}
                >
                  <span className="font-bold text-[#0f172a] text-xs leading-tight">{acc.role}</span>
                  <span className="text-[11px] text-[#475569] font-medium truncate mt-0.5">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;
