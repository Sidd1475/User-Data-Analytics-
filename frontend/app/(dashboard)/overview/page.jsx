'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  MousePointerClick, 
  Globe, 
  Chrome, 
  Smartphone, 
  Monitor, 
  Laptop,
  ArrowUpRight 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart, 
  Bar,
  Legend
} from 'recharts';
import { getStats } from '../../../services/api';

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const stats = await getStats();
      setData(stats);
      setError(false);
    } catch (err) {
      console.error('Failed to load overview data:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (!isMounted) return null;

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* KPI Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-800/40 border border-dark-border rounded-2xl" />
          ))}
        </div>
        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-slate-800/40 border border-dark-border rounded-2xl" />
          <div className="h-96 bg-slate-800/40 border border-dark-border rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] glass-panel rounded-2xl p-8 max-w-xl mx-auto border border-brand-danger/20">
        <div className="p-4 bg-brand-danger/10 rounded-full text-brand-danger mb-4">
          <Activity className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-dark-text mb-2">Failed to load analytics data</h3>
        <p className="text-sm text-dark-muted text-center mb-6">
          Please make sure the Express backend server is running and the database connection is established.
        </p>
        <button 
          onClick={fetchStats}
          className="glass-button-primary px-6 py-2 rounded-xl"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { summary, eventsPerDay, mostVisitedPages, browsers, devices, countries } = data;

  const kpis = [
    {
      title: 'Total Sessions',
      value: summary.totalSessions,
      icon: Users,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      description: 'Unique visiting session IDs',
    },
    {
      title: 'Total Events',
      value: summary.totalEvents,
      icon: Activity,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      description: 'Page view and click events log',
    },
    {
      title: 'Total Clicks',
      value: summary.totalClicks,
      icon: MousePointerClick,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      description: 'Registered coordinate interactions',
    },
    {
      title: 'Pages Tracked',
      value: summary.pagesTracked,
      icon: Globe,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      description: 'Distinct URLs logged by script',
    },
  ];

  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-4 rounded-xl border border-dark-border text-xs">
          <p className="font-bold text-dark-text mb-2">{label}</p>
          {payload.map((item, idx) => (
            <p key={idx} style={{ color: item.color }} className="flex justify-between gap-6 py-0.5">
              <span>{item.name}:</span>
              <span className="font-semibold">{item.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Overview
        </h1>
        <p className="text-sm text-dark-muted">Real-time statistics across all connected pages</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.title} className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-dark-muted uppercase tracking-wider">{kpi.title}</p>
                  <h3 className="text-2xl font-bold mt-2 text-dark-text">{kpi.value}</h3>
                </div>
                <div className={`p-3 rounded-xl border ${kpi.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-dark-muted mt-4 border-t border-dark-border/40 pt-2">
                {kpi.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Events Volume Over Time */}
        <div className="glass-panel p-6 rounded-2xl border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-dark-text">Daily Traffic & Interactions</h3>
              <p className="text-xs text-dark-muted">Volume of page views and clicks over time</p>
            </div>
          </div>
          <div className="h-72 w-full">
            {eventsPerDay.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-dark-muted">
                No activity records found
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={eventsPerDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPageViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="date" stroke="#4B5563" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4B5563" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#9CA3AF' }} />
                  <Area type="monotone" name="Page Views" dataKey="pageViews" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorPageViews)" />
                  <Area type="monotone" name="Clicks" dataKey="clicks" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorClicks)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Most Visited Pages */}
        <div className="glass-panel p-6 rounded-2xl border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-dark-text">Popular Pages</h3>
              <p className="text-xs text-dark-muted">Page views and click counts by path</p>
            </div>
          </div>
          <div className="h-72 w-full">
            {mostVisitedPages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-dark-muted">
                No page visit records found
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mostVisitedPages} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="url" stroke="#4B5563" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4B5563" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#9CA3AF' }} />
                  <Bar name="Visits" dataKey="visits" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  <Bar name="Clicks" dataKey="clicks" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Breakdowns Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Geographic Distribution */}
        <div className="glass-panel p-6 rounded-2xl border border-dark-border flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-dark-text mb-4 flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400" /> Geographic Origin
            </h4>
            <div className="space-y-4">
              {countries.length === 0 ? (
                <p className="text-xs text-dark-muted py-4 text-center">No location records</p>
              ) : (
                countries.map((c, i) => {
                  const max = countries[0]?.count || 1;
                  const pct = Math.round((c.count / max) * 100);
                  return (
                    <div key={c.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-dark-text">{c.name}</span>
                        <span className="text-dark-muted font-bold">{c.count}</span>
                      </div>
                      <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-primary h-full rounded-full" 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Browser Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-dark-border flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-dark-text mb-4 flex items-center gap-2">
              <Chrome className="w-4 h-4 text-blue-400" /> Browsers
            </h4>
            <div className="space-y-4">
              {browsers.length === 0 ? (
                <p className="text-xs text-dark-muted py-4 text-center">No browser records</p>
              ) : (
                browsers.map((b, i) => {
                  const max = browsers[0]?.count || 1;
                  const pct = Math.round((b.count / max) * 100);
                  return (
                    <div key={b.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-dark-text">{b.name}</span>
                        <span className="text-dark-muted font-bold">{b.count}</span>
                      </div>
                      <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-secondary h-full rounded-full" 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Devices Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-dark-border flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-dark-text mb-4 flex items-center gap-2">
              <Laptop className="w-4 h-4 text-emerald-400" /> Device Type
            </h4>
            <div className="space-y-4">
              {devices.length === 0 ? (
                <p className="text-xs text-dark-muted py-4 text-center">No device records</p>
              ) : (
                devices.map((d, i) => {
                  const max = devices[0]?.count || 1;
                  const pct = Math.round((d.count / max) * 100);
                  
                  // Device icons
                  let DeviceIcon = Monitor;
                  if (d.name.toLowerCase() === 'mobile') DeviceIcon = Smartphone;
                  if (d.name.toLowerCase() === 'tablet') DeviceIcon = Laptop;

                  return (
                    <div key={d.name} className="space-y-1">
                      <div className="flex justify-between text-xs items-center">
                        <span className="font-medium text-dark-text flex items-center gap-1.5">
                          <DeviceIcon className="w-3.5 h-3.5 text-dark-muted" />
                          {d.name}
                        </span>
                        <span className="text-dark-muted font-bold">{d.count}</span>
                      </div>
                      <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-accent h-full rounded-full" 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
