/**
 * @fileoverview ENTERPRISE RISK REGISTER PAGE
 * ISO 31000 risk register, likelihood vs impact assessment, treatment strategies, and ownership.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  AlertTriangle, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  Edit2, 
  Trash2, 
  ShieldCheck 
} from 'lucide-react';

export const RiskManagementPage: React.FC = () => {
  const [risks, setRisks] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: 'Cloud Infrastructure IAM Misconfiguration',
    category: 'Cloud Security',
    likelihood: 4,
    impact: 5,
    treatmentStrategy: 'Mitigate',
    owner: 'Cloud Security Architect',
    description: 'Permissive IAM roles assigned to automated CI/CD runners allow privilege escalation to root accounts.'
  });

  useEffect(() => {
    fetchRisks();
  }, [page, search, levelFilter]);

  const fetchRisks = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (levelFilter) params.riskLevel = levelFilter;

      const res = await api.get('/risks', { params });
      setRisks(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch risks', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const score = formData.likelihood * formData.impact;
      const riskLevel = score >= 18 ? 'CRITICAL' : score >= 12 ? 'HIGH' : score >= 6 ? 'MEDIUM' : 'LOW';

      const payload = {
        ...formData,
        riskScore: score,
        riskLevel
      };

      if (isEditing && selectedRisk) {
        await api.put(`/risks/${selectedRisk.id}`, payload);
      } else {
        await api.post('/risks', payload);
      }
      setIsModalOpen(false);
      fetchRisks();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save risk');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this risk scenario?')) return;
    try {
      await api.delete(`/risks/${id}`);
      fetchRisks();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete risk');
    }
  };

  const openCreate = () => {
    setIsEditing(false);
    setSelectedRisk(null);
    setFormData({
      title: '',
      category: 'Cloud Security',
      likelihood: 3,
      impact: 4,
      treatmentStrategy: 'Mitigate',
      owner: 'Risk Committee',
      description: ''
    });
    setIsModalOpen(true);
  };

  const openEdit = (risk: any) => {
    setIsEditing(true);
    setSelectedRisk(risk);
    setFormData({
      title: risk.title,
      category: risk.category || 'Operational',
      likelihood: risk.likelihood || 3,
      impact: risk.impact || 3,
      treatmentStrategy: risk.treatmentStrategy || 'Mitigate',
      owner: risk.owner || 'Risk Manager',
      description: risk.description || ''
    });
    setIsModalOpen(true);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Enterprise Risk Register</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            5x5 Likelihood and Impact risk quantification, mitigation plans, and risk appetite governance.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} variant="primary">
          Log Risk Scenario
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search risks by title, category, owner..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value);
            setPage(1);
          }}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">All Risk Levels</option>
          <option value="CRITICAL">Critical (18 - 25)</option>
          <option value="HIGH">High (12 - 16)</option>
          <option value="MEDIUM">Medium (6 - 10)</option>
          <option value="LOW">Low (1 - 5)</option>
        </select>
      </div>

      {/* Risks Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Risk ID</th>
                <th className="px-6 py-3.5">Scenario Title</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Likelihood × Impact</th>
                <th className="px-6 py-3.5">Level</th>
                <th className="px-6 py-3.5">Treatment Strategy</th>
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
              ) : risks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No risk scenarios match specified criteria
                  </td>
                </tr>
              ) : (
                risks.map((risk: any) => (
                  <tr key={risk.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-cyan-400">
                      {risk.riskId || `RSK-${risk.id.slice(0, 5)}`}
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-semibold text-white text-sm truncate">{risk.title}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">{risk.description}</div>
                    </td>
                    <td className="px-6 py-4 font-sans text-slate-300">
                      {risk.category || 'Operational'}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-200">
                      L{risk.likelihood} × I{risk.impact} = {risk.likelihood * risk.impact}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          risk.riskLevel === 'CRITICAL' ? 'red' :
                          risk.riskLevel === 'HIGH' ? 'yellow' :
                          risk.riskLevel === 'MEDIUM' ? 'blue' : 'green'
                        }
                        size="sm"
                      >
                        {risk.riskLevel}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-sans">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px]">
                        {risk.treatmentStrategy || 'Mitigate'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(risk)}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(risk.id)}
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
            <span className="font-semibold text-white">{total}</span> risk scenarios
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
        title={isEditing ? 'Edit Enterprise Risk' : 'Log New Risk Scenario'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Scenario Title</label>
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
              <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Treatment Strategy</label>
              <select
                value={formData.treatmentStrategy}
                onChange={(e) => setFormData({ ...formData, treatmentStrategy: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="Mitigate">Mitigate (Reduce Likelihood/Impact)</option>
                <option value="Transfer">Transfer (Cyber Insurance/Vendor)</option>
                <option value="Accept">Accept (Within Tolerance)</option>
                <option value="Avoid">Avoid (Discontinue Activity)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-slate-800/60 border border-slate-700">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Likelihood (1 to 5): <span className="text-cyan-400 font-bold">{formData.likelihood}</span>
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={formData.likelihood}
                onChange={(e) => setFormData({ ...formData, likelihood: parseInt(e.target.value) })}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 - Rare</span>
                <span>5 - Almost Certain</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Impact (1 to 5): <span className="text-cyan-400 font-bold">{formData.impact}</span>
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={formData.impact}
                onChange={(e) => setFormData({ ...formData, impact: parseInt(e.target.value) })}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 - Negligible</span>
                <span>5 - Catastrophic</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 flex items-center justify-between text-xs">
            <span className="text-slate-400">Calculated Inherent Risk Score:</span>
            <span className="font-mono font-bold text-white text-sm">
              {formData.likelihood * formData.impact} / 25
              {formData.likelihood * formData.impact >= 18 ? (
                <span className="text-red-400 ml-2 font-sans font-semibold">(CRITICAL)</span>
              ) : formData.likelihood * formData.impact >= 12 ? (
                <span className="text-amber-400 ml-2 font-sans font-semibold">(HIGH)</span>
              ) : (
                <span className="text-blue-400 ml-2 font-sans font-semibold">(MEDIUM/LOW)</span>
              )}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Owner</label>
            <input
              type="text"
              value={formData.owner}
              onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Scenario Description & Impact</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Risk Scenario</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default RiskManagementPage;
