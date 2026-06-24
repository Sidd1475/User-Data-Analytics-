'use client';

import { useState, useEffect, useRef } from 'react';
import { Flame, Info, MousePointer, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import { getStats, getHeatmapData } from '../../../services/api';

export default function HeatmapPage() {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState('');
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clicksLoading, setClicksLoading] = useState(false);
  const [zoom, setZoom] = useState(1); // Zoom level for preview scaling
  
  const containerRef = useRef(null);

  useEffect(() => {
    fetchPages();
  }, []);

  useEffect(() => {
    if (selectedPage) {
      fetchClicks(selectedPage);
    }
  }, [selectedPage]);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const stats = await getStats();
      const urls = stats.allPageUrls || [];
      setPages(urls);
      
      // Auto-select first page, or fallback to /demo
      if (urls.length > 0) {
        // Prefer /demo if available
        const demoPage = urls.find(u => u.includes('demo'));
        setSelectedPage(demoPage || urls[0]);
      } else {
        setSelectedPage('/demo');
      }
    } catch (err) {
      console.error('Error fetching page urls:', err);
      setSelectedPage('/demo');
    } finally {
      setLoading(false);
    }
  };

  const fetchClicks = async (url) => {
    try {
      setClicksLoading(true);
      const data = await getHeatmapData(url);
      setClicks(data);
    } catch (err) {
      console.error('Error fetching clicks for page:', err);
    } finally {
      setClicksLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Click Heatmap
          </h1>
          <p className="text-sm text-dark-muted">Visualize aggregate user engagement hotspots on pages</p>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 self-start">
          <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-dark-border">
            <button 
              onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.5))}
              className="p-2 text-dark-muted hover:text-dark-text rounded-lg hover:bg-slate-800/30 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs text-dark-text font-bold px-2 font-mono">{Math.round(zoom * 100)}%</span>
            <button 
              onClick={() => setZoom(prev => Math.min(prev + 0.1, 1.5))}
              className="p-2 text-dark-muted hover:text-dark-text rounded-lg hover:bg-slate-800/30 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => fetchClicks(selectedPage)}
            disabled={clicksLoading}
            className="p-2 bg-slate-900/60 text-dark-muted hover:text-dark-text rounded-xl border border-dark-border hover:bg-slate-800/30 transition-all disabled:opacity-50"
            title="Refresh heatmap coordinates"
          >
            <RefreshCw className={`w-4 h-4 ${clicksLoading ? 'animate-spin text-brand-primary' : ''}`} />
          </button>
        </div>
      </div>

      {/* Selector and Information banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        <div className="md:col-span-2 space-y-1">
          <label className="text-xs font-semibold text-dark-muted uppercase tracking-wider">Select Page Path</label>
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-sm cursor-pointer"
          >
            {pages.length === 0 ? (
              <option value="/demo">/demo (No tracked pages yet)</option>
            ) : (
              pages.map((url) => (
                <option key={url} value={url}>{url}</option>
              ))
            )}
          </select>
        </div>

        <div className="md:col-span-2 glass-panel p-4 rounded-xl border border-indigo-500/10 flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs text-dark-muted leading-relaxed">
            <strong className="text-dark-text font-semibold">Glow Accumulation:</strong> Clicks are rendered as overlapping gradient glow points. Darker/more saturated areas indicate higher interaction density. Coordinates are document-relative.
          </div>
        </div>
      </div>

      {/* Heatmap Canvas Area */}
      <div className="glass-panel p-4 rounded-2xl border border-dark-border overflow-auto max-h-[70vh] flex justify-center bg-slate-950/40">
        {selectedPage ? (
          <div 
            ref={containerRef}
            className="relative border border-dark-border/40 rounded-xl overflow-hidden shadow-2xl transition-transform duration-200 origin-top"
            style={{ 
              width: '1200px', 
              height: '1100px',
              transform: `scale(${zoom})`,
              marginBottom: `${(1 - zoom) * -1100}px`,
              marginRight: `${(1 - zoom) * -1200}px`,
            }}
          >
            {/* 1. Underlay Website Preview (Iframe loading the actual demo layout) */}
            <iframe
              src={`http://localhost:3000${selectedPage}?preview=true`}
              className="w-full h-full border-none select-none pointer-events-none"
              title="Page Preview"
            />

            {/* 2. Absolute overlay for coordinates mapping */}
            <div className="absolute inset-0 top-0 left-0 w-full h-full pointer-events-auto bg-transparent">
              {clicksLoading ? (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center gap-3">
                  <div className="h-6 w-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                  <span className="text-sm text-dark-muted font-medium">Mapping hot spots...</span>
                </div>
              ) : clicks.length === 0 ? (
                <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px] flex flex-col items-center justify-center gap-3">
                  <div className="p-3 bg-indigo-500/10 rounded-full text-indigo-400">
                    <MousePointer className="w-8 h-8" />
                  </div>
                  <h4 className="text-sm font-bold text-dark-text">No clicks recorded yet</h4>
                  <p className="text-xs text-dark-muted">Go to the demo page and click around to generate metrics.</p>
                </div>
              ) : (
                clicks.map((click, idx) => (
                  <div
                    key={idx}
                    className="absolute rounded-full pointer-events-auto group cursor-help heat-dot"
                    style={{
                      left: `${click.x - 15}px`, // Offset by half of dot width (30px)
                      top: `${click.y - 15}px`,
                      width: '30px',
                      height: '30px',
                      background: 'radial-gradient(circle, rgba(239,68,68,0.7) 0%, rgba(239,68,68,0.2) 50%, rgba(239,68,68,0) 100%)',
                    }}
                  >
                    {/* Hover coordinate label */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block glass-panel px-2.5 py-1.5 rounded-lg border border-dark-border text-[9px] font-mono font-bold text-dark-text whitespace-nowrap z-50 pointer-events-none shadow-xl">
                      Click #{idx + 1}
                      <span className="block text-[8px] text-dark-muted">X: {click.x}px | Y: {click.y}px</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="py-20 text-center text-xs text-dark-muted">
            Select a page above to display the canvas overlay.
          </div>
        )}
      </div>
    </div>
  );
}
