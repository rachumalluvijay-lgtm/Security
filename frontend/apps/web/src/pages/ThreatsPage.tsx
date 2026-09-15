/**
 * @fileoverview THREAT CAMPAIGNS PAGE
 * Adversary tracking, kill chain stages, campaign vectors, and targeted telemetry.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Crosshair, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Edit2,
  Trash2,
  ExternalLink,
  Shield
} from 'lucide-react';

export const ThreatsPage: React.FC = () => {
  const [threats, setThreats] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedThreat, setSelectedThreat] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    actor: 'APT29 (Cozy Bear)',
    severity: 'HIGH',
    status: 'ACTIVE',
    killChainPhase: 'Initial Access',
    description: '',
    indicators: '185.220.101.5, malicious-domain.top'
  });

  useEffect(() => {
    fetchThreats();
  }, [page, search, severityFilter]);

  const fetchThreats = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (severityFilter) params.severity = severityFilter;

      const res = await api.get('/threats', { params });
      setThreats(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch threats', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        indicators: formData.indicators.split(',').map(s => s.trim()).filter(Boolean)
      };

      if (isEditing && selectedThreat) {
        await api.put(`/threats/${selectedThreat.id}`, payload);
      } else {
        await api.post('/threats', payload);
      }
      setIsModalOpen(false);
      fetchThreats();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save threat campaign');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this threat campaign?')) return;
    try {
      await api.delete(`/threats/${id}`);
      fetchThreats();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete threat campaign');
    }
  };

  const openCreate = () => {
    setIsEditing(false);
    setSelectedThreat(null);
    setFormData({
      title: '',
      actor: 'APT29 (Cozy Bear)',
      severity: 'HIGH',
      status: 'ACTIVE',
      killChainPhase: 'Initial Access',
      description: '',
      indicators: '185.220.101.5, malicious-domain.top'
    });
    setIsModalOpen(true);
  };

  const openEdit = (threat: any) => {
    setIsEditing(true);
    setSelectedThreat(threat);
    setFormData({
      title: threat.title,
      actor: threat.actor || 'APT28',
      severity: threat.severity,
      status: threat.status || 'ACTIVE',
      killChainPhase: threat.killChainPhase || 'Command and Control',
      description: threat.description || '',
      indicators: Array.isArray(threat.indicators) ? threat.indicators.join(', ') : ''
    });
    setIsModalOpen(true);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Active Threat Campaigns</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Targeted threat actor campaigns, tactics, techniques, and correlated IOCs.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} variant="primary">
          Register Threat Campaign
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns by name, actor, kill chain phase..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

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
      </div>

      {/* Threats Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Threat Campaign</th>
                <th className="px-6 py-3.5">Adversary / Actor</th>
                <th className="px-6 py-3.5">Severity</th>
                <th className="px-6 py-3.5">Kill Chain Stage</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </td>
                </tr>
              ) : threats.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No threat campaigns matching filter criteria
                  </td>
                </tr>
              ) : (
                threats.map((threat: any) => (
                  <tr key={threat.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-semibold text-white text-sm flex items-center gap-2">
                        <Crosshair className="h-4 w-4 text-red-400" />
                        {threat.title}
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">{threat.description}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-cyan-400">
                      {threat.actor || 'Unknown Threat Actor'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          threat.severity === 'CRITICAL'
                            ? 'red'
                            : threat.severity === 'HIGH'
                            ? 'yellow'
                            : 'blue'
                        }
                        size="sm"
                      >
                        {threat.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-300">
                      {threat.killChainPhase || 'Initial Access'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-800 text-slate-200 border border-slate-700">
                        {threat.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(threat)}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(threat.id)}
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
            <span className="font-semibold text-white">{total}</span> campaigns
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
        title={isEditing ? 'Edit Threat Campaign' : 'Register Threat Campaign'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Campaign Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Attributed Actor</label>
              <input
                type="text"
                value={formData.actor}
                onChange={(e) => setFormData({ ...formData, actor: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Kill Chain Stage</label>
              <input
                type="text"
                value={formData.killChainPhase}
                onChange={(e) => setFormData({ ...formData, killChainPhase: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="MONITORED">Monitored</option>
                <option value="CONTAINED">Contained</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Associated IOCs (Comma-separated)</label>
            <input
              type="text"
              value={formData.indicators}
              onChange={(e) => setFormData({ ...formData, indicators: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Summary</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Campaign</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default ThreatsPage;
