'use client';

import Script from 'next/script';
import { useState, useEffect } from 'react';
import { 
  Terminal, 
  Settings, 
  Sparkles, 
  Layers, 
  ChevronRight, 
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle,
  Menu
} from 'lucide-react';

export default function DemoPage() {
  const [clickedCount, setClickedCount] = useState(0);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  useEffect(() => {
    // Detect if loaded inside iframe (e.g. on heatmap page)
    if (typeof window !== 'undefined' && window.self !== window.top) {
      setIsPreviewMode(true);
    }
  }, []);

  const handleGlobalClickCount = () => {
    setClickedCount(prev => prev + 1);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!emailInput) return;
    setSubscribed(true);
    setEmailInput('');
  };

  return (
    <div 
      onClick={handleGlobalClickCount}
      className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30 overflow-x-hidden"
    >
      {/* Analytics Script - Don't track if in preview mode (iframe) */}
      {!isPreviewMode && (
        <Script 
          src="/tracker.js" 
          data-api-url="http://localhost:5000/api/events"
          strategy="afterInteractive"
        />
      )}

      {/* Floating Info Indicator for Demo Testing */}
      {!isPreviewMode && (
        <div className="fixed bottom-6 right-6 bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-2xl max-w-xs z-50 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <h4 className="text-xs font-bold text-slate-100">FlowLens Tracker Active</h4>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Every click is being recorded relative to the document. Clicks registered this session: <strong className="text-indigo-400 font-mono text-xs">{clickedCount}</strong>.
          </p>
        </div>
      )}

      {/* 1. Header/Navigation */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white group-hover:rotate-12 transition-transform">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white group-hover:text-indigo-400 transition-colors">
              NovaFlow Systems
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <span className="hover:text-white cursor-pointer transition-colors">Features</span>
            <span className="hover:text-white cursor-pointer transition-colors">Pricing</span>
            <span className="hover:text-white cursor-pointer transition-colors">Docs</span>
            <span className="hover:text-white cursor-pointer transition-colors">Contact</span>
          </nav>

          <div className="flex items-center gap-4">
            <button className="hidden sm:inline-block text-sm text-slate-400 hover:text-white transition-colors px-4 py-2">
              Sign In
            </button>
            <button className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-600/20 active:translate-y-0.5 transition-all">
              Start Free Trial
            </button>
            <Menu className="w-6 h-6 md:hidden text-slate-400 cursor-pointer" />
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative px-6 py-20 md:py-32 overflow-hidden border-b border-slate-900">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-semibold text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Generation Development Orchestration</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Orchestrate Your Stack <br />
            <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
              With Absolute Autonomy
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            NovaFlow empowers developers to build, test, and deploy full-stack architecture configurations in minutes. No complex manifests, no cold starts, just code.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-medium text-sm px-6 py-3 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all">
              Deploy Instantly <ArrowRight className="w-4 h-4" />
            </button>
            <button className="w-full sm:w-auto bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 font-medium text-sm px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all">
              Book a Demo
            </button>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section className="px-6 py-20 max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Full Suite Capabilities</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Everything your engineering team needs to streamline deployments and monitor operations.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-6 space-y-4 hover:border-slate-800 hover:bg-slate-900 transition-all cursor-pointer group">
            <div className="bg-indigo-600/10 p-3 rounded-xl text-indigo-400 w-fit">
              <Terminal className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">Unified Command Interface</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Define environments dynamically using our unified config schema. Instantly spin up database layers and middleware components.
            </p>
            <span className="text-[11px] font-bold text-indigo-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Learn More <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-6 space-y-4 hover:border-slate-800 hover:bg-slate-900 transition-all cursor-pointer group">
            <div className="bg-blue-600/10 p-3 rounded-xl text-blue-400 w-fit">
              <Settings className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">Microservices Scaling</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Autoscale your Docker clusters and serverless layers according to request volume. Includes isolated networks and secure certificates.
            </p>
            <span className="text-[11px] font-bold text-blue-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Learn More <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-6 space-y-4 hover:border-slate-800 hover:bg-slate-900 transition-all cursor-pointer group">
            <div className="bg-teal-600/10 p-3 rounded-xl text-teal-400 w-fit">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors">Data Replication Pipeline</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Stream database collections and sync objects across nodes. Native support for MongoDB replication, Redis caches, and S3 file locks.
            </p>
            <span className="text-[11px] font-bold text-teal-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Learn More <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </section>

      {/* 4. CTA and Newsletter Section */}
      <section className="bg-slate-900/40 border-y border-slate-900 px-6 py-20">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold text-white">Join the Beta Phase</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get early access to our serverless clusters. We will send you set-up docs, API schemas, and sandbox invite keys. No spam, unsubscribe anytime.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <div className="flex gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-slate-350">14-day full platform access</span>
              </div>
              <div className="flex gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-slate-350">GDPR & SOC2 Ready</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Subscribe to Newsletter</h3>
            {subscribed ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold text-center">
                Subscription Successful! Check your inbox.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors"
                >
                  Request Invite Link
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="px-6 py-12 border-t border-slate-900 bg-slate-950 text-slate-500">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 text-xs">
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-300 uppercase">Product</h4>
            <ul className="space-y-2">
              <li className="hover:text-slate-300 cursor-pointer">Beta CLI</li>
              <li className="hover:text-slate-300 cursor-pointer">Pricing Packages</li>
              <li className="hover:text-slate-300 cursor-pointer">SLA Status</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-300 uppercase">Resources</h4>
            <ul className="space-y-2">
              <li className="hover:text-slate-300 cursor-pointer">API Schemas</li>
              <li className="hover:text-slate-300 cursor-pointer">Tutorials</li>
              <li className="hover:text-slate-300 cursor-pointer">Changelog</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-300 uppercase">Company</h4>
            <ul className="space-y-2">
              <li className="hover:text-slate-300 cursor-pointer">About Us</li>
              <li className="hover:text-slate-300 cursor-pointer">Careers</li>
              <li className="hover:text-slate-300 cursor-pointer">Newsroom</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-300 uppercase">Legal</h4>
            <ul className="space-y-2">
              <li className="hover:text-slate-300 cursor-pointer">Privacy Policy</li>
              <li className="hover:text-slate-300 cursor-pointer">Terms of Service</li>
              <li className="hover:text-slate-300 cursor-pointer">Cookie Settings</li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center border-t border-slate-900/60 pt-6 text-[10px] gap-4">
          <p>© {new Date().getFullYear()} NovaFlow Systems, Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-300 cursor-pointer">Security Portal</span>
            <span className="hover:text-slate-300 cursor-pointer">Compliance Seals</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
