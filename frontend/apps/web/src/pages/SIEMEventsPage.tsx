/**
 * @fileoverview SIEM & SECURITY EVENTS FEED PAGE
 * High-velocity event log streaming, category filtering, action tracing, and raw JSON payload inspection.
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Badge, Button, Modal } from '@secureguard/ui';
import { 
  Terminal, 
  Search, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  ShieldCheck, 
  ShieldAlert,
  Activity
} from 'lucide-react';

export const SIEMEventsPage: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);

  // Inspector Modal
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isInspectOpen, setIsInspectOpen] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, [page, search, categoryFilter, actionFilter]);

  // Periodic polling for live stream simulation
  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = setInterval(() => {
      fetchEvents(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [isLiveStreaming, page, search, categoryFilter, actionFilter]);

  const fetchEvents = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (actionFilter) params.actionTaken = actionFilter;

      const res = await api.get('/events', { params });
      setEvents(res.data.data.data || []);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch events', err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SIEM Telemetry & Event Stream</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time normalized event stream across endpoints, firewalls, cloud identity, and network sensors.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLiveStreaming(!isLiveStreaming)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              isLiveStreaming
                ? 'bg-emerald-950/80 border-emerald-800 text-emerald-400 hover:bg-emerald-900'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isLiveStreaming ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Live Feed Active</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-slate-400" />
                <span>Resume Feed</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search events by IP, hostname, username, signature..."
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
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            <option value="Authentication">Authentication</option>
            <option value="Network">Network Traffic</option>
            <option value="Endpoint">Endpoint Process</option>
            <option value="Cloud">Cloud Activity</option>
            <option value="DNS">DNS Query</option>
          </select>

          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Actions</option>
            <option value="BLOCKED">Blocked</option>
            <option value="ALLOWED">Allowed</option>
            <option value="ALERTED">Alerted</option>
            <option value="LOGGED">Logged</option>
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">Category & Source</th>
                <th className="px-6 py-3.5">Source IP → Destination</th>
                <th className="px-6 py-3.5">Action Taken</th>
                <th className="px-6 py-3.5">Message / Signature</th>
                <th className="px-6 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-xs font-mono">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No telemetry events matched the query
                  </td>
                </tr>
              ) : (
                events.map((evt: any) => (
                  <tr key={evt.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3 text-slate-400 font-sans">
                      {new Date(evt.timestamp || evt.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="px-6 py-3 font-sans">
                      <div className="font-semibold text-white text-xs">{evt.category}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{evt.sourceDevice || 'Sensor-01'}</div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="text-cyan-400">{evt.sourceIp || '10.0.0.12'}</div>
                      <div className="text-slate-400 text-[10px]">→ {evt.destinationIp || '10.0.0.80'}</div>
                    </td>
                    <td className="px-6 py-3 font-sans">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                        evt.actionTaken === 'BLOCKED' ? 'bg-red-950/80 text-red-400 border border-red-800' :
                        evt.actionTaken === 'ALERTED' ? 'bg-amber-950/80 text-amber-400 border border-amber-800' :
                        'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                      }`}>
                        {evt.actionTaken || 'LOGGED'}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-sans text-slate-300 max-w-sm truncate">
                      {evt.message || evt.details || 'Event logged successfully'}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedEvent(evt);
                          setIsInspectOpen(true);
                        }}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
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
            <span className="font-semibold text-white">{total}</span> events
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

      {/* Raw JSON Inspector Modal */}
      {selectedEvent && (
        <Modal
          isOpen={isInspectOpen}
          onClose={() => setIsInspectOpen(false)}
          title={`Raw SIEM Telemetry Payload - ${selectedEvent.id}`}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-800/80 rounded-lg border border-slate-700 text-xs">
              <div>
                <span className="text-slate-400">Category:</span>
                <span className="ml-2 font-semibold text-white">{selectedEvent.category}</span>
              </div>
              <div>
                <span className="text-slate-400">Action:</span>
                <span className="ml-2 font-semibold text-emerald-400">{selectedEvent.actionTaken}</span>
              </div>
              <div>
                <span className="text-slate-400">Time:</span>
                <span className="ml-2 font-mono text-slate-300">{new Date(selectedEvent.timestamp).toISOString()}</span>
              </div>
            </div>

            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Normalized JSON Record
              </h5>
              <pre className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto max-h-80">
                {JSON.stringify(selectedEvent, null, 2)}
              </pre>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <Button variant="secondary" onClick={() => setIsInspectOpen(false)}>
                Close Payload Inspector
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default SIEMEventsPage;
