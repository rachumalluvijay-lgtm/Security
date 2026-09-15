/**
 * @fileoverview VULNERABILITIES & CVE MANAGEMENT PAGE
 * CVE inventory, CVSS v3.1 calculation, patch SLA tracking, and remediation workflows.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Bug, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  ExternalLink
} from 'lucide-react';

export const VulnerabilitiesPage: React.FC = () => {
  const [vulns, setVulns] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedVuln, setSelectedVuln] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    cveId: 'CVE-2024-3094',
    title: 'XZ Utils Backdoor Ingestion',
    description: 'Malicious backdoor code injected in upstream tarballs allowing unauthorized SSH authentication bypass.',
    severity: 'CRITICAL',
    cvssScore: 10.0,
    status: 'OPEN',
    affectedAsset: 'prod-gateway-01',
    dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchVulns();
  }, [page, search, severityFilter, statusFilter]);

  const fetchVulns = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (severityFilter) params.severity = severityFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/vulnerabilities', { params });
      setVulns(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch vulnerabilities', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && selectedVuln) {
        await api.put(`/vulnerabilities/${selectedVuln.id}`, formData);
      } else {
        await api.post('/vulnerabilities', formData);
      }
      setIsModalOpen(false);
      fetchVulns();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save vulnerability');
    }
  };

  const handleTogglePatch = async (vuln: any) => {
    const newStatus = vuln.status === 'PATCHED' ? 'OPEN' : 'PATCHED';
    try {
      await api.put(`/vulnerabilities/${vuln.id}`, { status: newStatus });
      fetchVulns();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update patch status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this vulnerability record?')) return;
    try {
      await api.delete(`/vulnerabilities/${id}`);
      fetchVulns();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete vulnerability');
    }
  };

  const openCreate = () => {
    setIsEditing(false);
    setSelectedVuln(null);
    setFormData({
      cveId: `CVE-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      title: '',
      description: '',
      severity: 'HIGH',
      cvssScore: 7.8,
      status: 'OPEN',
      affectedAsset: 'core-database-01',
      dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const openEdit = (vuln: any) => {
    setIsEditing(true);
    setSelectedVuln(vuln);
    setFormData({
      cveId: vuln.cveId,
      title: vuln.title,
      description: vuln.description || '',
      severity: vuln.severity,
      cvssScore: vuln.cvssScore || 7.5,
      status: vuln.status,
      affectedAsset: vuln.affectedAsset || '',
      dueDate: vuln.dueDate ? vuln.dueDate.split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Vulnerability & CVE Management</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            CVSS v3.1 metrics, asset exposure mapping, and automated SLA remediation enforcement.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} variant="primary">
          Log Vulnerability
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by CVE-ID, package, advisory, asset..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="PATCHED">Patched</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {/* Vulnerabilities Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">CVE Identifier</th>
                <th className="px-6 py-3.5">Advisory Title</th>
                <th className="px-6 py-3.5">CVSS v3.1</th>
                <th className="px-6 py-3.5">Severity</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Target Host</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </td>
                </tr>
              ) : vulns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No vulnerabilities matching current search filter
                  </td>
                </tr>
              ) : (
                vulns.map((vuln: any) => (
                  <tr key={vuln.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-cyan-400">
                      {vuln.cveId}
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-semibold text-white text-sm truncate">{vuln.title}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">{vuln.description}</div>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold">
                      <span className={`px-2 py-0.5 rounded ${
                        vuln.cvssScore >= 9.0 ? 'bg-red-950/80 text-red-400 border border-red-800' :
                        vuln.cvssScore >= 7.0 ? 'bg-amber-950/80 text-amber-400 border border-amber-800' :
                        'bg-blue-950/80 text-blue-400 border border-blue-800'
                      }`}>
                        {Number(vuln.cvssScore || 0).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          vuln.severity === 'CRITICAL' ? 'red' :
                          vuln.severity === 'HIGH' ? 'yellow' :
                          vuln.severity === 'MEDIUM' ? 'cyan' : 'gray'
                        }
                        size="sm"
                      >
                        {vuln.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleTogglePatch(vuln)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                          vuln.status === 'PATCHED'
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800 hover:bg-emerald-900'
                            : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {vuln.status === 'PATCHED' ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Patched
                          </>
                        ) : (
                          <>
                            <Bug className="h-3 w-3 text-amber-400" />
                            {vuln.status}
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-300">
                      {vuln.affectedAsset || 'core-gw'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(vuln)}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(vuln.id)}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Showing <span className="font-semibold text-white">{(page - 1) * limit + 1}</span> to{' '}
            <span className="font-semibold text-white">{Math.min(page * limit, total)}</span> of{' '}
            <span className="font-semibold text-white">{total}</span> CVEs
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-slate-200 px-2">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditing ? 'Edit Vulnerability Record' : 'Record New Vulnerability'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">CVE Identifier</label>
              <input
                type="text"
                required
                value={formData.cveId}
                onChange={(e) => setFormData({ ...formData, cveId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">CVSS v3.1 Score</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={formData.cvssScore}
                onChange={(e) => {
                  const score = parseFloat(e.target.value);
                  let sev = 'LOW';
                  if (score >= 9.0) sev = 'CRITICAL';
                  else if (score >= 7.0) sev = 'HIGH';
                  else if (score >= 4.0) sev = 'MEDIUM';
                  setFormData({ ...formData, cvssScore: score, severity: sev });
                }}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Advisory Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Remediation Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="PATCHED">Patched</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Remediation Due</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Affected Asset / System</label>
            <input
              type="text"
              value={formData.affectedAsset}
              onChange={(e) => setFormData({ ...formData, affectedAsset: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Impact Summary</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Vulnerability</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default VulnerabilitiesPage;
