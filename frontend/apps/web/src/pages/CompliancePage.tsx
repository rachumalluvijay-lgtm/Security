/**
 * @fileoverview GRC COMPLIANCE CONTROLS PAGE
 * Multi-framework control matrix, audit verification, status updates, and compliance evidence logging.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  FileCheck, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  Edit2, 
  UploadCloud,
  FileText
} from 'lucide-react';

export const CompliancePage: React.FC = () => {
  const [controls, setControls] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [frameworkFilter, setFrameworkFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal
  const [selectedControl, setSelectedControl] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState('COMPLIANT');
  const [evidenceNotes, setEvidenceNotes] = useState('');

  useEffect(() => {
    fetchControls();
  }, [page, search, frameworkFilter, statusFilter]);

  const fetchControls = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (frameworkFilter) params.framework = frameworkFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/compliance/controls', { params });
      setControls(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch compliance controls', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedControl) return;
    try {
      await api.put(`/compliance/controls/${selectedControl.id}`, {
        status: editStatus,
        evidenceNotes
      });
      setIsEditModalOpen(false);
      fetchControls();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update control');
    }
  };

  const openAuditModal = (ctrl: any) => {
    setSelectedControl(ctrl);
    setEditStatus(ctrl.status || 'COMPLIANT');
    setEvidenceNotes(ctrl.evidenceNotes || '');
    setIsEditModalOpen(true);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Regulatory Compliance Controls</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            ISO 27001:2022, NIST CSF 2.0, SOC 2 Type II, GDPR, and PCI DSS v4.0 continuous auditing.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search controls by code, title, framework standard..."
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
            value={frameworkFilter}
            onChange={(e) => {
              setFrameworkFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Frameworks</option>
            <option value="ISO/IEC 27001:2022">ISO 27001</option>
            <option value="NIST Cybersecurity Framework 2.0">NIST CSF 2.0</option>
            <option value="SOC 2 Type II">SOC 2 Type II</option>
            <option value="General Data Protection Regulation">GDPR</option>
            <option value="PCI DSS v4.0">PCI DSS v4.0</option>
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
            <option value="COMPLIANT">Compliant</option>
            <option value="PARTIALLY_COMPLIANT">Partially Compliant</option>
            <option value="NON_COMPLIANT">Non-Compliant</option>
            <option value="UNDER_REVIEW">Under Review</option>
          </select>
        </div>
      </div>

      {/* Controls Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Control ID</th>
                <th className="px-6 py-3.5">Framework Standard</th>
                <th className="px-6 py-3.5">Control Title & Category</th>
                <th className="px-6 py-3.5">Adherence Status</th>
                <th className="px-6 py-3.5">Responsible Owner</th>
                <th className="px-6 py-3.5 text-right">Audit Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </td>
                </tr>
              ) : controls.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No compliance controls found
                  </td>
                </tr>
              ) : (
                controls.map((ctrl: any) => (
                  <tr key={ctrl.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-cyan-400">
                      {ctrl.controlId || `CTRL-${ctrl.id.slice(0, 5)}`}
                    </td>
                    <td className="px-6 py-4 font-sans font-medium text-white">
                      {ctrl.framework}
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-semibold text-white text-sm truncate">{ctrl.title || ctrl.name}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">{ctrl.category || 'Information Security Policy'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          ctrl.status === 'COMPLIANT' ? 'green' :
                          ctrl.status === 'NON_COMPLIANT' ? 'red' :
                          ctrl.status === 'PARTIALLY_COMPLIANT' ? 'yellow' : 'blue'
                        }
                        size="sm"
                      >
                        {ctrl.status?.replace('_', ' ') || 'COMPLIANT'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-sans text-slate-400">
                      {ctrl.owner || 'Compliance Officer'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openAuditModal(ctrl)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition-colors"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-blue-400" />
                        <span>Audit / Verify</span>
                      </button>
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
            <span className="font-semibold text-white">{total}</span> controls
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

      {/* Audit Review Modal */}
      {selectedControl && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={`Control Audit Verification - ${selectedControl.controlId || selectedControl.id}`}
          maxWidth="lg"
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
              <div className="text-sm font-semibold text-white">{selectedControl.title || selectedControl.name}</div>
              <div className="text-xs text-slate-400 mt-1">{selectedControl.framework} • {selectedControl.category}</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Compliance Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="COMPLIANT">Compliant</option>
                <option value="PARTIALLY_COMPLIANT">Partially Compliant</option>
                <option value="NON_COMPLIANT">Non-Compliant</option>
                <option value="UNDER_REVIEW">Under Review</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Evidence & Justification Notes</label>
              <textarea
                rows={4}
                value={evidenceNotes}
                onChange={(e) => setEvidenceNotes(e.target.value)}
                placeholder="Reference automated scan reports, MFA policy enforcements, or AWS IAM audit logs..."
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Submit Audit Verification</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
export default CompliancePage;
