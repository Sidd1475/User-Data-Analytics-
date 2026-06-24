'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Flame, ExternalLink, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function DashboardSidebar() {
  const pathname = usePathname();

  const navigation = [
    { name: 'Overview', href: '/overview', icon: LayoutDashboard },
    { name: 'Sessions', href: '/sessions', icon: Users },
    { name: 'Heatmap', href: '/heatmap', icon: Flame },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-dark-border h-screen sticky top-0 flex flex-col z-20">
      {/* Brand Header */}
      <div className="p-6 border-b border-dark-border flex items-center gap-3">
        <div className="bg-indigo-600/20 p-2 rounded-lg border border-indigo-500/30">
          <BarChart3 className="w-6 h-6 text-brand-primary" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
            FlowLens
          </h1>
          <span className="text-xs text-dark-muted font-medium">User Analytics</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium",
                isActive
                  ? "bg-indigo-600/15 text-indigo-400 border-l-2 border-brand-primary"
                  : "text-dark-muted hover:text-dark-text hover:bg-slate-800/30"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 transition-transform duration-200 group-hover:scale-110",
                isActive ? "text-indigo-400" : "text-dark-muted group-hover:text-dark-text"
              )} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Demo Link */}
      <div className="p-4 border-t border-dark-border">
        <Link
          href="/demo"
          target="_blank"
          className="flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold glass-button-secondary text-center group"
        >
          <span>Test Tracking (Demo)</span>
          <ExternalLink className="w-3.5 h-3.5 text-dark-muted group-hover:text-dark-text transition-colors" />
        </Link>
        <p className="text-[10px] text-dark-muted text-center mt-3">
          Version 1.0.0 (JS/JSX)
        </p>
      </div>
    </aside>
  );
}
