/**
 * @fileoverview IAM & RBAC USER MANAGEMENT PAGE
 * Granular enterprise access control, 13 security roles, account lockout controls, and credential management.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Users, 
  Search, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Lock, 
  Unlock, 
  Edit2, 
  Trash2, 
  ShieldCheck, 
  Key
} from 'lucide-react';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: 'Password@123',
    firstName: '',
    lastName: '',
    role: 'SOC Analyst',
    department: 'Security Operations Center',
    isActive: true
  });

  useEffect(() => {
    fetchUsers();
  }, [page, search, roleFilter]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;

      const res = await api.get('/users', { params });
      setUsers(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && selectedUser) {
        await api.put(`/users/${selectedUser.id}`, formData);
      } else {
        await api.post('/users', formData);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleToggleLock = async (user: any) => {
    try {
      await api.put(`/users/${user.id}`, { isLocked: !user.isLocked });
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle account lock');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Revoke and delete this enterprise user account?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const openCreate = () => {
    setIsEditing(false);
    setSelectedUser(null);
    setFormData({
      username: '',
      email: '',
      password: 'Password@123',
      firstName: '',
      lastName: '',
      role: 'SOC Analyst',
      department: 'Security Operations Center',
      isActive: true
    });
    setIsModalOpen(true);
  };

  const openEdit = (user: any) => {
    setIsEditing(true);
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      department: user.department || 'Security Operations Center',
      isActive: user.isActive ?? true
    });
    setIsModalOpen(true);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Identity & Access Governance (IAM)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Role-Based Access Control (RBAC), multi-tiered permissions, and credential security.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} variant="primary">
          Provision User
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name, email, department..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">All 13 Security Roles</option>
          <option value="Super Admin">Super Admin</option>
          <option value="SOC Manager">SOC Manager</option>
          <option value="SOC Analyst">SOC Analyst</option>
          <option value="Security Analyst">Security Analyst</option>
          <option value="Incident Responder">Incident Responder</option>
          <option value="Vulnerability Manager">Vulnerability Manager</option>
          <option value="Compliance Officer">Compliance Officer</option>
          <option value="Auditor">Auditor</option>
          <option value="IT Administrator">IT Administrator</option>
          <option value="Risk Manager">Risk Manager</option>
          <option value="Threat Intel Analyst">Threat Intel Analyst</option>
          <option value="Viewer">Viewer</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">User Profile</th>
                <th className="px-6 py-3.5">Email Address</th>
                <th className="px-6 py-3.5">Assigned Role</th>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Account State</th>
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
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No enterprise users match criteria
                  </td>
                </tr>
              ) : (
                users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center font-bold text-blue-300 text-xs">
                        {user.firstName ? user.firstName[0] : 'U'}
                        {user.lastName ? user.lastName[0] : ''}
                      </div>
                      <div>
                        <div className="font-semibold text-white">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-slate-400 text-[11px] font-mono">{user.username}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-cyan-400">{user.email}</td>
                    <td className="px-6 py-4">
                      <Badge
                        color={
                          user.role === 'Super Admin' ? 'red' :
                          user.role?.includes('Manager') ? 'purple' :
                          user.role?.includes('Analyst') ? 'blue' : 'gray'
                        }
                        size="sm"
                      >
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-sans text-slate-400">{user.department || 'SOC'}</td>
                    <td className="px-6 py-4">
                      {user.isLocked ? (
                        <span className="inline-flex items-center gap-1 text-red-400 text-xs font-semibold">
                          <Lock className="h-3.5 w-3.5" />
                          Locked Out
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-semibold">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleLock(user)}
                          className={`p-1.5 rounded transition-colors ${
                            user.isLocked
                              ? 'text-red-400 hover:bg-slate-800 hover:text-emerald-400'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-red-400'
                          }`}
                          title={user.isLocked ? 'Unlock User Account' : 'Lock User Account'}
                        >
                          {user.isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => openEdit(user)}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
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
            <span className="font-semibold text-white">{total}</span> users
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
        title={isEditing ? 'Modify User Profile & RBAC' : 'Provision Enterprise User'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">First Name</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Corporate Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {!isEditing && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Temporary Password</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned Security Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="Super Admin">Super Admin</option>
                <option value="SOC Manager">SOC Manager</option>
                <option value="SOC Analyst">SOC Analyst</option>
                <option value="Security Analyst">Security Analyst</option>
                <option value="Incident Responder">Incident Responder</option>
                <option value="Vulnerability Manager">Vulnerability Manager</option>
                <option value="Compliance Officer">Compliance Officer</option>
                <option value="Auditor">Auditor</option>
                <option value="IT Administrator">IT Administrator</option>
                <option value="Risk Manager">Risk Manager</option>
                <option value="Threat Intel Analyst">Threat Intel Analyst</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Organizational Unit</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save User</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default UsersPage;
