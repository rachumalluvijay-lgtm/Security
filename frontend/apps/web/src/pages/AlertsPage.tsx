/**
 * @fileoverview ALERTS TRIAGE PAGE
 * SOC alert ingestion, severity classification, status updates, and 1-click escalation to incident.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Bell, 
  Search, 
  AlertTriangle, 
  Flame, 
  CheckCircle, 
  ArrowUpRight, 
  ChevronLeft, 
  ChevronRight,
  Eye
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Selected Alert for Details Modal
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, [page, search, severityFilter, statusFilter]);

  const fetchAlerts = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (severityFilter) params.severity = severityFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/alerts', { params });
      setAlerts(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch alerts', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await api.put(`/alerts/${id}`, { status: newStatus });
      fetchAlerts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update alert');
    }
  };

  const handleEscalateToIncident = async (alertItem: any) => {
    try {
      const res = await api.post('/incidents', {
        title: `[ESCALATED ALERT] ${alertItem.title}`,
        description: alertItem.description || `Escalated from SIEM Detection: ${alertItem.signature || alertItem.source}`,
        severity: alertItem.severity,
        status: 'NEW',
        category: alertItem.category || 'Security Alert Escalation',
        impactScope: alertItem.impactScope || 'Correlated Host',
        assignedTo: 'Alex Rivera'
      });
      alert(`Alert escalated successfully to Incident #${res.data.data?.incidentNumber || res.data.data?.id}`);
      await handleStatusUpdate(alertItem.id, 'Investigating');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to escalate alert');
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Security Alerts & Detection Stream</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time SIEM, EDR, and IDS alerts with automated correlation and incident escalation.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search alerts by title, source, signature..."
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
            <option value="New">New</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Investigating">Investigating</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Alerts Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Severity</th>
                <th className="px-6 py-3.5">Alert Details</th>
                <th className="px-6 py-3.5">Source & Category</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5 text-right">Triage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </td>
                </tr>
              ) : alerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No detection alerts matching current criteria
                  </td>
                </tr>
              ) : (
                alerts.map((alertItem: any) => (
                  <tr key={alertItem.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          alertItem.severity === 'CRITICAL'
                            ? 'red'
                            : alertItem.severity === 'HIGH'
                            ? 'yellow'
                            : alertItem.severity === 'MEDIUM'
                            ? 'cyan'
                            : 'gray'
                        }
                        size="sm"
                        dot={alertItem.severity === 'CRITICAL'}
                      >
                        {alertItem.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-semibold text-white text-sm truncate">{alertItem.title}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">{alertItem.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-cyan-400 text-xs">{alertItem.source || 'Suricata-NIDS'}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">{alertItem.category || 'Network Anomaly'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                        alertItem.status === 'New' ? 'bg-red-950/60 text-red-300 border border-red-800' :
                        alertItem.status === 'Investigating' ? 'bg-amber-950/60 text-amber-300 border border-amber-800' :
                        'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {alertItem.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-sans text-slate-400">
                      {new Date(alertItem.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedAlert(alertItem);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                          title="View Telemetry"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {alertItem.status === 'New' && (
                          <button
                            onClick={() => handleStatusUpdate(alertItem.id, 'Acknowledged')}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 border border-slate-700"
                          >
                            Ack
                          </button>
                        )}
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleEscalateToIncident(alertItem)}
                          leftIcon={<ArrowUpRight className="h-3 w-3" />}
                        >
                          Escalate
                        </Button>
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
            <span className="font-semibold text-white">{total}</span> alerts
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

      {/* Details Modal */}
      {selectedAlert && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Alert Telemetry Inspector - ${selectedAlert.id}`}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <div>
              <h4 className="text-base font-semibold text-white">{selectedAlert.title}</h4>
              <p className="text-xs text-slate-400 mt-1">{selectedAlert.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-slate-800/60 border border-slate-700 text-xs">
              <div>
                <span className="text-slate-400">Severity:</span>
                <span className="ml-2 font-semibold text-white">{selectedAlert.severity}</span>
              </div>
              <div>
                <span className="text-slate-400">Source:</span>
                <span className="ml-2 font-mono text-cyan-400">{selectedAlert.source}</span>
              </div>
              <div>
                <span className="text-slate-400">Category:</span>
                <span className="ml-2 text-white">{selectedAlert.category}</span>
              </div>
              <div>
                <span className="text-slate-400">Current Status:</span>
                <span className="ml-2 text-emerald-400">{selectedAlert.status}</span>
              </div>
            </div>

            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Raw Event Payload & Indicators
              </h5>
              <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto max-h-48">
                {JSON.stringify(selectedAlert.metadata || selectedAlert, null, 2)}
              </pre>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setIsDetailModalOpen(false)}>
                Close Inspector
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  handleEscalateToIncident(selectedAlert);
                  setIsDetailModalOpen(false);
                }}
                leftIcon={<ArrowUpRight className="h-4 w-4" />}
              >
                Escalate to Incident
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default AlertsPage;
