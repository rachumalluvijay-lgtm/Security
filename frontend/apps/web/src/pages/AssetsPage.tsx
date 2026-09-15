/**
 * @fileoverview ENTERPRISE ASSET INVENTORY PAGE
 * Discovered nodes, cloud resources, critical infrastructure, and endpoint protection posture.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Server, 
  Search, 
  Plus, 
  ShieldCheck, 
  ShieldAlert, 
  ChevronLeft, 
  ChevronRight,
  Edit2,
  Trash2,
  Cpu
} from 'lucide-react';

export const AssetsPage: React.FC = () => {
  const [assets, setAssets] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [criticalityFilter, setCriticalityFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: 'k8s-ingress-prod-01',
    ipAddress: '10.200.4.15',
    type: 'SERVER',
    os: 'Ubuntu Linux 24.04 LTS',
    criticality: 'TIER_1_MISSION_CRITICAL',
    owner: 'DevOps & SRE',
    isProtected: true,
    securityScore: 92
  });

  useEffect(() => {
    fetchAssets();
  }, [page, search, typeFilter, criticalityFilter]);

  const fetchAssets = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (typeFilter) params.type = typeFilter;
      if (criticalityFilter) params.criticality = criticalityFilter;

      const res = await api.get('/assets', { params });
      setAssets(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch assets', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && selectedAsset) {
        await api.put(`/assets/${selectedAsset.id}`, formData);
      } else {
        await api.post('/assets', formData);
      }
      setIsModalOpen(false);
      fetchAssets();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save asset');
    }
  };

  const handleToggleProtect = async (asset: any) => {
    try {
      await api.put(`/assets/${asset.id}`, { isProtected: !asset.isProtected });
      fetchAssets();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update protection status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this asset from inventory?')) return;
    try {
      await api.delete(`/assets/${id}`);
      fetchAssets();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete asset');
    }
  };

  const openCreate = () => {
    setIsEditing(false);
    setSelectedAsset(null);
    setFormData({
      name: '',
      ipAddress: '192.168.1.100',
      type: 'SERVER',
      os: 'Ubuntu Linux 22.04 LTS',
      criticality: 'TIER_2_BUSINESS_CRITICAL',
      owner: 'Infrastructure Team',
      isProtected: true,
      securityScore: 88
    });
    setIsModalOpen(true);
  };

  const openEdit = (asset: any) => {
    setIsEditing(true);
    setSelectedAsset(asset);
    setFormData({
      name: asset.name,
      ipAddress: asset.ipAddress,
      type: asset.type,
      os: asset.os,
      criticality: asset.criticality,
      owner: asset.owner || 'SecOps Team',
      isProtected: asset.isProtected ?? true,
      securityScore: asset.securityScore || 85
    });
    setIsModalOpen(true);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Enterprise Asset Inventory</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Hardware, cloud workloads, virtual appliances, and endpoint protection coverage.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} variant="primary">
          Register Node
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search assets by hostname, IP address, OS, owner..."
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
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="SERVER">Server</option>
            <option value="DATABASE">Database</option>
            <option value="FIREWALL">Firewall</option>
            <option value="ROUTER">Router</option>
            <option value="CLOUD_RESOURCE">Cloud VM</option>
            <option value="CONTAINER">Container</option>
            <option value="WORKSTATION">Workstation</option>
          </select>

          <select
            value={criticalityFilter}
            onChange={(e) => {
              setCriticalityFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Criticalities</option>
            <option value="TIER_1_MISSION_CRITICAL">Tier 1 Mission Critical</option>
            <option value="TIER_2_BUSINESS_CRITICAL">Tier 2 Business Critical</option>
            <option value="TIER_3_OPERATIONAL">Tier 3 Operational</option>
            <option value="TIER_4_NON_CRITICAL">Tier 4 Non Critical</option>
          </select>
        </div>
      </div>

      {/* Assets Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Hostname</th>
                <th className="px-6 py-3.5">IP Address</th>
                <th className="px-6 py-3.5">Type & Platform</th>
                <th className="px-6 py-3.5">Health Score</th>
                <th className="px-6 py-3.5">Criticality Tier</th>
                <th className="px-6 py-3.5">EDR Agent</th>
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
              ) : assets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No enterprise nodes match specified filters
                  </td>
                </tr>
              ) : (
                assets.map((asset: any) => (
                  <tr key={asset.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-2">
                      <Server className="h-4 w-4 text-blue-400" />
                      <div>
                        <div className="font-semibold text-sm">{asset.name}</div>
                        <div className="text-[11px] text-slate-400">{asset.owner || 'SecOps'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-cyan-400">{asset.ipAddress}</td>
                    <td className="px-6 py-4">
                      <div className="font-sans font-medium text-white">{asset.type}</div>
                      <div className="text-[11px] text-slate-400">{asset.os}</div>
                    </td>
                    <td className="px-6 py-4 font-sans font-bold">
                      <span className={asset.securityScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}>
                        {asset.securityScore}/100
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          asset.criticality?.includes('TIER_1') ? 'red' :
                          asset.criticality?.includes('TIER_2') ? 'yellow' : 'blue'
                        }
                        size="sm"
                      >
                        {asset.criticality?.replace(/_/g, ' ') || 'TIER 3'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleProtect(asset)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                          asset.isProtected
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800 hover:bg-emerald-900'
                            : 'bg-red-950/80 text-red-400 border border-red-800 hover:bg-red-900'
                        }`}
                      >
                        {asset.isProtected ? (
                          <>
                            <ShieldCheck className="h-3 w-3" />
                            Active Agent
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="h-3 w-3" />
                            Unprotected
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(asset)}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(asset.id)}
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
            <span className="font-semibold text-white">{total}</span> assets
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
        title={isEditing ? 'Edit Enterprise Asset' : 'Register New Enterprise Node'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Hostname / Label</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">IP Address</label>
              <input
                type="text"
                required
                value={formData.ipAddress}
                onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Asset Classification</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="SERVER">Server</option>
                <option value="DATABASE">Database</option>
                <option value="FIREWALL">Firewall</option>
                <option value="ROUTER">Router</option>
                <option value="CLOUD_RESOURCE">Cloud Resource</option>
                <option value="CONTAINER">Container</option>
                <option value="WORKSTATION">Workstation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">OS / Platform</label>
              <input
                type="text"
                value={formData.os}
                onChange={(e) => setFormData({ ...formData, os: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Criticality Tier</label>
              <select
                value={formData.criticality}
                onChange={(e) => setFormData({ ...formData, criticality: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="TIER_1_MISSION_CRITICAL">Tier 1 Mission Critical</option>
                <option value="TIER_2_BUSINESS_CRITICAL">Tier 2 Business Critical</option>
                <option value="TIER_3_OPERATIONAL">Tier 3 Operational</option>
                <option value="TIER_4_NON_CRITICAL">Tier 4 Non Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Hardening Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.securityScore}
                onChange={(e) => setFormData({ ...formData, securityScore: parseInt(e.target.value) || 80 })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">System Owner</label>
            <input
              type="text"
              value={formData.owner}
              onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Asset</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default AssetsPage;
