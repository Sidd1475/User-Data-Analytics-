'use client';

import { useState, useEffect } from 'react';
import { Eye, MousePointerClick, Activity, Fingerprint, RefreshCw } from 'lucide-react';
import { getStats } from '../services/api';

export default function DashboardHeader() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHeaderStats = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const data = await getStats();
      setStats(data.summary);
      setError(false);
    } catch (err) {
      console.error('Header stats error:', err);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHeaderStats();
    
    // Poll stats every 15 seconds to simulate real-time updates
    const interval = setInterval(() => {
      fetchHeaderStats(true);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="glass-panel border-b border-dark-border px-8 py-4 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-xl font-bold text-dark-text">Analytics Workspace</h2>
        <p className="text-xs text-dark-muted">Real-time behavior analytics dashboard</p>
      </div>

      <div className="flex items-center gap-6">
        {loading ? (
          <div className="flex gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 w-28 bg-slate-800 animate-pulse rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <span className="text-xs text-brand-danger">Error loading live metrics</span>
        ) : (
          <div className="flex items-center gap-6">
            {/* Live Metrics */}
            <div className="flex gap-6 border-r border-dark-border pr-6">
              {/* Sessions */}
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                  <Fingerprint className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-dark-muted font-semibold uppercase tracking-wider">Sessions</div>
                  <div className="text-sm font-bold text-dark-text">{stats?.totalSessions || 0}</div>
                </div>
              </div>

              {/* Total Events */}
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-dark-muted font-semibold uppercase tracking-wider">Events</div>
                  <div className="text-sm font-bold text-dark-text">{stats?.totalEvents || 0}</div>
                </div>
              </div>

              {/* Clicks */}
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                  <MousePointerClick className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-dark-muted font-semibold uppercase tracking-wider">Clicks</div>
                  <div className="text-sm font-bold text-dark-text">{stats?.totalClicks || 0}</div>
                </div>
              </div>
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => fetchHeaderStats(true)}
              disabled={refreshing}
              className="p-2 text-dark-muted hover:text-dark-text hover:bg-slate-800/30 rounded-lg transition-colors duration-200 border border-transparent hover:border-dark-border disabled:opacity-50"
              title="Refresh Stats"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-brand-primary' : ''}`} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
