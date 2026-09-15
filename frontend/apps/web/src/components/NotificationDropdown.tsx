/**
 * @fileoverview SECUREGUARD Notifications Drawer
 * Soft mint green pastel real-time alert notifications feed, unread status toggling, and action links.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Trash2, ShieldAlert, Flame, Bug, CheckCheck, X } from 'lucide-react';
import api from '../services/api';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: any[];
  onRefresh: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
  notifications,
  onRefresh
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.post(`/notifications/${id}/read`);
      onRefresh();
    } catch (err) {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/mark-all-read');
      onRefresh();
    } catch (err) {
      // ignore
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      onRefresh();
    } catch (err) {
      // ignore
    }
  };

  const handleClick = (notif: any) => {
    if (!notif.isRead) {
      api.post(`/notifications/${notif.id}/read`).catch(() => {});
      onRefresh();
    }
    onClose();
    if (notif.actionLink) {
      navigate(notif.actionLink);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs animate-fadeIn">
      <div className="h-full w-full max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-base">Notifications Center</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-slate-600 hover:text-emerald-900 hover:bg-emerald-50 border border-slate-200 transition-colors"
              title="Mark all as read"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              No notifications yet. You're completely caught up!
            </div>
          ) : (
            notifications.map(n => (
              <div
                key={n.id}
                onClick={() => handleClick(n)}
                className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                  n.isRead
                    ? 'bg-slate-50/50 border-slate-200 text-slate-600 hover:border-emerald-200 hover:bg-white'
                    : 'bg-emerald-50/70 border-emerald-200 text-slate-900 shadow-2xs hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!n.isRead && (
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                      {n.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 hover:opacity-100">
                    {!n.isRead && (
                      <button
                        onClick={(e) => handleMarkAsRead(n.id, e)}
                        className="p-1 text-slate-400 hover:text-emerald-600"
                        title="Mark as read"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => handleDelete(n.id, e)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-1.5 font-semibold text-sm text-slate-900">
                  {n.title}
                </div>
                <div className="mt-1 text-xs text-slate-500 line-clamp-2">
                  {n.message}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
export default NotificationDropdown;
