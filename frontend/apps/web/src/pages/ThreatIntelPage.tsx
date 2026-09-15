/**
 * @fileoverview THREAT INTELLIGENCE & IOC REPOSITORY PAGE
 * IOC feed curation, reputation scores, threat actor profiling, and STIX 2.1 taxonomy.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Radio, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  ShieldAlert, 
  Globe, 
  Hash, 
  ExternalLink 
} from 'lucide-react';

export const ThreatIntelPage: React.FC = () => {
  const [iocs, setIocs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    value: '194.26.29.112',
    type: 'IPv4/IPv6 Address',
    threatType: 'C2 Server',
    confidenceScore: 92,
    threatActor: 'APT28 (Fancy Bear)',
    description: 'Command and control server observed delivering wiper binaries in active campaigns.'
  });

  useEffect(() => {
    fetchIocs();
  }, [page, search, typeFilter]);

  const fetchIocs = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (typeFilter) params.type = typeFilter;

      const res = await api.get('/intel/indicators', { params });
      setIocs(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch threat indicators', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/intel/indicators', formData);
      setIsModalOpen(false);
      fetchIocs();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to record threat indicator');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this indicator from the intelligence repository?')) return;
    try {
      await api.delete(`/intel/indicators/${id}`);
      fetchIocs();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete indicator');
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Threat Indicators & IOC Repository</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            STIX 2.1 Indicators of Compromise (IOCs), adversary attribution, and confidence scoring.
          </p>
        </div>
        <Button
          onClick={() => {
            setFormData({
              value: '',
              type: 'IPv4/IPv6 Address',
              threatType: 'C2 Server',
              confidenceScore: 85,
              threatActor: 'APT29',
              description: ''
            });
            setIsModalOpen(true);
          }}
          leftIcon={<Plus className="h-4 w-4" />}
          variant="primary"
        >
          Add Indicator
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search indicators by IP, domain, hash, actor attribution..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">All Indicator Types</option>
          <option value="IPv4/IPv6 Address">IP Address</option>
          <option value="Domain Name">Domain Name</option>
          <option value="SHA-256 Hash">SHA-256 Hash</option>
          <option value="URL">Malicious URL</option>
        </select>
      </div>

      {/* IOC Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Indicator Value</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Threat Classification</th>
                <th className="px-6 py-3.5">Confidence</th>
                <th className="px-6 py-3.5">Attributed Adversary</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </td>
                </tr>
              ) : iocs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No threat indicators matching query criteria
                  </td>
                </tr>
              ) : (
                iocs.map((ioc: any) => (
                  <tr key={ioc.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-cyan-400 max-w-sm truncate">
                      {ioc.value}
                    </td>
                    <td className="px-6 py-4 font-sans">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px]">
                        {ioc.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-sans font-medium text-white">
                      {ioc.threatType || 'C2 Node'}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold">
                      <span className={ioc.confidenceScore >= 80 ? 'text-red-400' : 'text-amber-400'}>
                        {ioc.confidenceScore || 85}%
                      </span>
                    </td>
                    <td className="px-6 py-4 font-sans text-purple-400 font-medium">
                      {ioc.threatActor || 'Lazarus Group'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(ioc.id)}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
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
            <span className="font-semibold text-white">{total}</span> indicators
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
        title="Add Indicator of Compromise (IOC)"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Indicator Value</label>
            <input
              type="text"
              required
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              placeholder="IP address, domain, or SHA256 hash"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Indicator Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="IPv4/IPv6 Address">IPv4/IPv6 Address</option>
                <option value="Domain Name">Domain Name</option>
                <option value="SHA-256 Hash">SHA-256 Hash</option>
                <option value="URL">Malicious URL</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Threat Type</label>
              <input
                type="text"
                value={formData.threatType}
                onChange={(e) => setFormData({ ...formData, threatType: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Confidence Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.confidenceScore}
                onChange={(e) => setFormData({ ...formData, confidenceScore: parseInt(e.target.value) || 80 })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Threat Actor Attribution</label>
              <input
                type="text"
                value={formData.threatActor}
                onChange={(e) => setFormData({ ...formData, threatActor: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Context & Intelligence Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add Indicator</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default ThreatIntelPage;
