/**
 * @fileoverview MAIN APPLICATION LAYOUT
 * Soft mint green pastel enterprise container integrating TopNav, Collapsible Sidebar, Global Search (⌘K), and Notifications.
 */

import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { GlobalSearchModal } from './GlobalSearchModal';
import { NotificationDropdown } from './NotificationDropdown';
import api from '../services/api';

export const Layout: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  // Global keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications?limit=20');
      const list = res.data.data.data || [];
      setNotifications(list);
      setUnreadCount(list.filter((n: any) => !n.isRead).length);
    } catch (err) {
      // Ignore background notification fetch errors
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f9f6] text-slate-800 flex relative overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">
      {/* Subtle mint pastel ambient lighting glow */}
      <div className="fixed top-0 left-64 right-0 h-96 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 right-1/4 w-96 h-96 bg-emerald-400/8 rounded-full blur-3xl" />
        <div className="absolute -top-32 left-1/4 w-80 h-80 bg-teal-400/6 rounded-full blur-3xl" />
        <div className="absolute -top-20 left-1/2 w-80 h-80 bg-orange-300/4 rounded-full blur-3xl" />
      </div>

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-w-0 z-10">
        <TopNav
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(prev => !prev)}
          unreadNotificationsCount={unreadCount}
        />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Modals & Drawers */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <NotificationDropdown
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onRefresh={fetchNotifications}
      />
    </div>
  );
};
export default Layout;
