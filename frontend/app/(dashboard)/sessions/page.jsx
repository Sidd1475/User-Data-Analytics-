'use client';

import { useState, useEffect } from 'react';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  MousePointerClick, 
  Calendar, 
  ArrowUpDown, 
  Clock,
  Globe,
  Monitor,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { getSessions, getSessionJourney } from '../../../services/api';

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  // Search & Pagination & Sorting States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc' for last activity
  const itemsPerPage = 8;

  // Selected Session States
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [journeyEvents, setJourneyEvents] = useState([]);
  const [journeyLoading, setJourneyLoading] = useState(false);
  const [journeyError, setJourneyError] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await getSessions();
      setSessions(data);
      setError(false);
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSession = async (sessionId) => {
    setSelectedSessionId(sessionId);
    setJourneyLoading(true);
    setJourneyError(false);
    try {
      const journey = await getSessionJourney(sessionId);
      setJourneyEvents(journey);
    } catch (err) {
      console.error('Failed to fetch session journey:', err);
      setJourneyError(true);
    } finally {
      setJourneyLoading(false);
    }
  };

  // Helper to format date/time
  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatTimeOnly = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // CSV Export utility
  const exportToCSV = () => {
    if (sessions.length === 0) return;
    
    const headers = ['Session ID', 'Event Count', 'Last Activity', 'Browser', 'OS', 'Device', 'Country'];
    const rows = sessions.map(s => [
      s.session_id,
      s.event_count,
      s.last_activity,
      s.browser,
      s.os,
      s.device,
      s.country
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `flowlens_sessions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter & Sort Logic
  const filteredSessions = sessions
    .filter(s => 
      s.session_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.country && s.country.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.browser && s.browser.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      const dateA = new Date(a.last_activity);
      const dateB = new Date(b.last_activity);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredSessions.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSessions = filteredSessions.slice(indexOfFirstItem, indexOfLastItem);

  const toggleSort = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className="space-y-8">
      {/* Title section with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Sessions Log
          </h1>
          <p className="text-sm text-dark-muted">Drill down into individual user sessions and journeys</p>
        </div>
        
        <button
          onClick={exportToCSV}
          disabled={sessions.length === 0}
          className="glass-button-secondary px-4 py-2 rounded-xl text-sm flex items-center gap-2 disabled:opacity-50 self-start"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          Export CSV
        </button>
      </div>

      {/* Main Grid: Left is Table, Right is Timeline details (if selected) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sessions Table Container */}
        <div className={`glass-panel p-6 rounded-2xl border border-dark-border flex flex-col justify-between ${selectedSessionId ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="space-y-4">
            
            {/* Search and Filters */}
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-dark-muted" />
              <input
                type="text"
                placeholder="Search by session ID, browser, country..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm"
              />
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="py-20 space-y-4 animate-pulse">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-12 bg-slate-800/30 rounded-lg" />
                  ))}
                </div>
              ) : currentSessions.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-sm text-dark-muted">No sessions recorded yet.</p>
                  <p className="text-xs text-dark-muted mt-1">Visit the demo page or integrate your script to register events.</p>
                </div>
              ) : (
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-dark-border text-xs font-semibold text-dark-muted uppercase tracking-wider">
                      <th className="py-4 px-4">Session ID</th>
                      <th className="py-4 px-4 text-center">Events</th>
                      <th className="py-4 px-4 text-center">Device</th>
                      <th className="py-4 px-4 text-center">Country</th>
                      <th className="py-4 px-4 cursor-pointer select-none" onClick={toggleSort}>
                        <div className="flex items-center gap-1.5 justify-end">
                          Last Activity
                          <ArrowUpDown className="w-3.5 h-3.5" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {currentSessions.map((session) => {
                      const isSelected = selectedSessionId === session.session_id;
                      return (
                        <tr 
                          key={session.session_id}
                          onClick={() => handleSelectSession(session.session_id)}
                          className={`border-b border-dark-border/40 hover:bg-indigo-600/5 cursor-pointer transition-colors duration-150 ${isSelected ? 'bg-indigo-500/10 text-indigo-300 font-medium' : 'text-dark-text'}`}
                        >
                          <td className="py-4 px-4 font-mono text-xs max-w-[140px] truncate" title={session.session_id}>
                            {session.session_id}
                          </td>
                          <td className="py-4 px-4 text-center font-bold">
                            {session.event_count}
                          </td>
                          <td className="py-4 px-4 text-center text-xs text-dark-muted">
                            {session.device || 'Unknown'}
                          </td>
                          <td className="py-4 px-4 text-center text-xs">
                            {session.country || 'Unknown'}
                          </td>
                          <td className="py-4 px-4 text-right text-xs text-dark-muted">
                            {formatDateTime(session.last_activity)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Pagination Footer */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-dark-border/60 pt-4 mt-6">
              <span className="text-xs text-dark-muted">
                Showing page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg glass-button-secondary disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg glass-button-secondary disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Journey Timeline Panel (Right side) */}
        {selectedSessionId && (
          <div className="glass-panel p-6 rounded-2xl border border-dark-border h-fit lg:sticky lg:top-24 max-h-[80vh] flex flex-col">
            
            {/* Header of details panel */}
            <div className="flex items-start justify-between border-b border-dark-border/60 pb-4 mb-4">
              <div>
                <h3 className="text-base font-bold text-dark-text">Session Journey</h3>
                <p className="text-[10px] font-mono text-dark-muted truncate max-w-[200px] mt-0.5">
                  ID: {selectedSessionId}
                </p>
              </div>
              <button 
                onClick={() => setSelectedSessionId(null)}
                className="p-1 rounded-lg text-dark-muted hover:text-dark-text hover:bg-slate-800/40"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Details Panel content */}
            <div className="overflow-y-auto flex-1 pr-1 space-y-6">
              {journeyLoading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 animate-pulse">
                  <div className="h-6 w-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                  <span className="text-xs text-dark-muted">Loading journey logs...</span>
                </div>
              ) : journeyError ? (
                <div className="text-center py-10">
                  <p className="text-xs text-brand-danger">Error loading timeline</p>
                </div>
              ) : (
                <>
                  {/* Session Context Metrics */}
                  {journeyEvents.length > 0 && (
                    <div className="p-3 bg-slate-900/50 rounded-xl border border-dark-border/50 text-[11px] grid grid-cols-2 gap-2 text-dark-muted mb-4">
                      <div>
                        <span className="block text-[9px] uppercase tracking-wider font-semibold text-dark-muted/60">Location</span>
                        <span className="text-dark-text font-medium">{journeyEvents[0]?.country || 'Unknown'}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase tracking-wider font-semibold text-dark-muted/60">Device</span>
                        <span className="text-dark-text font-medium">{journeyEvents[0]?.device || 'Desktop'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="block text-[9px] uppercase tracking-wider font-semibold text-dark-muted/60">Browser / OS</span>
                        <span className="text-dark-text font-medium text-xs block truncate">
                          {journeyEvents[0]?.browser} ({journeyEvents[0]?.os})
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="block text-[9px] uppercase tracking-wider font-semibold text-dark-muted/60">IP Address</span>
                        <span className="text-dark-text font-mono font-medium">{journeyEvents[0]?.ip}</span>
                      </div>
                    </div>
                  )}

                  {/* Timeline UI */}
                  <div className="relative pl-6 border-l border-indigo-500/20 ml-2.5 py-2 space-y-6">
                    {journeyEvents.map((evt, idx) => {
                      const isPageView = evt.event_type === 'page_view';
                      return (
                        <div key={idx} className="relative">
                          {/* Timeline Dot Icon */}
                          <div className={`absolute -left-[35px] top-0.5 p-1 rounded-full border ${isPageView ? 'bg-blue-950 border-blue-500 text-blue-400' : 'bg-emerald-950 border-emerald-500 text-emerald-400'}`}>
                            {isPageView ? (
                              <Eye className="w-3 h-3" />
                            ) : (
                              <MousePointerClick className="w-3 h-3" />
                            )}
                          </div>

                          {/* Event details card */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className={`font-semibold uppercase tracking-wide ${isPageView ? 'text-blue-400' : 'text-emerald-400'}`}>
                                {isPageView ? 'Page View' : 'Click Interaction'}
                              </span>
                              <span className="text-dark-muted flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3" />
                                {formatTimeOnly(evt.timestamp)}
                              </span>
                            </div>
                            
                            <p className="text-xs text-dark-text font-medium font-mono break-all bg-slate-900/30 p-2 rounded-lg border border-dark-border/30">
                              {evt.page_url}
                            </p>

                            {!isPageView && evt.x !== null && evt.y !== null && (
                              <p className="text-[10px] text-dark-muted font-mono flex gap-3 pl-1">
                                <span>X: <strong className="text-dark-text">{evt.x}px</strong></span>
                                <span>Y: <strong className="text-dark-text">{evt.y}px</strong></span>
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
