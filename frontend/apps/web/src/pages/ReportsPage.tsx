/**
 * @fileoverview ENTERPRISE REPORTING & AUDIT EXPORT PAGE
 * Automated generation and on-demand exports for Executive, SOC, GRC, and Vulnerability assessments.
 */

import React, { useState } from 'react';
import api from '../services/api';
import { Badge, Button } from '@secureguard/ui';
import { 
  FileDown, 
  FileSpreadsheet, 
  FileCode, 
  ShieldCheck, 
  AlertTriangle, 
  Bug, 
  FileCheck, 
  Flame, 
  CheckCircle2,
  Clock
} from 'lucide-react';

interface ReportTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  endpoint: string;
  icon: React.ReactNode;
}

export const ReportsPage: React.FC = () => {
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [downloadHistory, setDownloadHistory] = useState<any[]>([
    {
      id: 'REP-0912-1',
      title: 'Monthly Executive Cybersecurity Briefing',
      type: 'Executive',
      format: 'JSON',
      generatedAt: new Date(Date.now() - 3600 * 1000).toLocaleTimeString(),
      status: 'Ready'
    },
    {
      id: 'REP-0912-2',
      title: 'ISO 27001 & NIST Continuous Audit Dossier',
      type: 'Compliance',
      format: 'CSV',
      generatedAt: new Date(Date.now() - 7200 * 1000).toLocaleTimeString(),
      status: 'Ready'
    }
  ]);

  const reportTemplates: ReportTemplate[] = [
    {
      id: 'executive',
      title: 'Executive Cybersecurity Posture Report',
      category: 'Executive & Board',
      description: 'Comprehensive overview of enterprise security score, composite risk indices, and active threat exposures.',
      endpoint: '/reports/export/executive',
      icon: <ShieldCheck className="h-6 w-6 text-emerald-400" />
    },
    {
      id: 'soc',
      title: 'SOC Operational Telemetry & Alert Summary',
      category: 'Security Operations',
      description: '24-hour event ingestion metrics, high-severity alert correlation, and analyst workload distribution.',
      endpoint: '/reports/export/soc',
      icon: <Clock className="h-6 w-6 text-blue-400" />
    },
    {
      id: 'incidents',
      title: 'Incident Response & Breach Containment Report',
      category: 'Incident Response',
      description: 'MTTR / MTTD analysis, containment velocities, affected perimeter scopes, and remediation action logs.',
      endpoint: '/reports/export/incidents',
      icon: <Flame className="h-6 w-6 text-red-400" />
    },
    {
      id: 'vulnerabilities',
      title: 'Vulnerability Remediation & CVSS Burndown',
      category: 'Vulnerability Management',
      description: 'CVSS v3.1 severity distribution, SLA compliance status, and mission-critical vulnerable assets.',
      endpoint: '/reports/export/vulnerabilities',
      icon: <Bug className="h-6 w-6 text-amber-400" />
    },
    {
      id: 'compliance',
      title: 'Regulatory Compliance & Audit Readiness Dossier',
      category: 'GRC & Governance',
      description: 'Cross-standard control adherence matrix across ISO 27001, NIST CSF 2.0, SOC 2 Type II, and GDPR.',
      endpoint: '/reports/export/compliance',
      icon: <FileCheck className="h-6 w-6 text-cyan-400" />
    },
    {
      id: 'risks',
      title: 'Enterprise 5x5 Risk Heatmap & Register',
      category: 'Risk Management',
      description: 'Inherent and residual risk quantification, treatment strategies, and executive escalation register.',
      endpoint: '/reports/export/risks',
      icon: <AlertTriangle className="h-6 w-6 text-purple-400" />
    }
  ];

  const handleGenerateReport = async (template: ReportTemplate) => {
    setGeneratingId(template.id);
    try {
      const res = await api.get(template.endpoint, {
        params: { format },
        responseType: format === 'csv' ? 'blob' : 'json'
      });

      // Trigger browser download
      let blob: Blob;
      let filename = `SecureGuard-${template.id}-Report.${format}`;

      if (format === 'csv') {
        blob = new Blob([res.data], { type: 'text/csv' });
      } else {
        const jsonString = JSON.stringify(res.data, null, 2);
        blob = new Blob([jsonString], { type: 'application/json' });
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Add to download history
      setDownloadHistory(prev => [
        {
          id: `REP-${Math.floor(1000 + Math.random() * 9000)}`,
          title: template.title,
          type: template.category,
          format: format.toUpperCase(),
          generatedAt: new Date().toLocaleTimeString(),
          status: 'Ready'
        },
        ...prev
      ]);
    } catch (err: any) {
      console.error('Failed to generate report', err);
      alert('Failed to generate report from endpoint');
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Enterprise Reporting & Intelligence Exports</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Audit-ready reporting pipelines with cryptographic integrity for compliance officers, SOC leads, and the board.
          </p>
        </div>

        {/* Format Selector */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-lg">
          <button
            onClick={() => setFormat('json')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              format === 'json'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="h-3.5 w-3.5" />
            <span>JSON Payload</span>
          </button>
          <button
            onClick={() => setFormat('csv')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              format === 'csv'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>CSV Spreadsheet</span>
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {reportTemplates.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/60">
                  {tpl.icon}
                </div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {tpl.category}
                </span>
              </div>

              <h3 className="text-base font-semibold text-white mt-4">{tpl.title}</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{tpl.description}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] font-mono text-cyan-400">
                Format: {format.toUpperCase()}
              </span>
              <Button
                size="sm"
                variant="primary"
                onClick={() => handleGenerateReport(tpl)}
                isLoading={generatingId === tpl.id}
                leftIcon={<FileDown className="h-3.5 w-3.5" />}
              >
                Export Report
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Generated Reports History */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">Recent Report Generation History</h3>
          <span className="text-xs text-slate-400">Session Exports</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Job ID</th>
                <th className="px-6 py-3.5">Report Title</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Format</th>
                <th className="px-6 py-3.5">Generated At</th>
                <th className="px-6 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {downloadHistory.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-3.5 font-mono text-cyan-400 font-bold">{item.id}</td>
                  <td className="px-6 py-3.5 font-medium text-white">{item.title}</td>
                  <td className="px-6 py-3.5 text-slate-400">{item.type}</td>
                  <td className="px-6 py-3.5 font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                      {item.format}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-sans text-slate-400">{item.generatedAt}</td>
                  <td className="px-6 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.status}
                    </span>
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
export default ReportsPage;
