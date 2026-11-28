import React, { useState } from 'react';
import {
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  RefreshCw,
  ExternalLink,
  Eye,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const DEVICES = [
  { id: 'desktop', name: 'Desktop (Wide)', width: '100%', icon: Monitor, res: '1920 × 1080' },
  { id: 'laptop', name: 'Laptop', width: '1024px', icon: Laptop, res: '1024 × 768' },
  { id: 'tablet', name: 'Tablet', width: '768px', icon: Tablet, res: '768 × 1024' },
  { id: 'mobile', name: 'Mobile', width: '375px', icon: Smartphone, res: '375 × 812' },
];

const LivePreviewPage = () => {
  const { data } = usePortfolio();
  const [device, setDevice] = useState('desktop');
  const [key, setKey] = useState(1);

  const activeDevice = DEVICES.find((d) => d.id === device) || DEVICES[0];

  const handleRefresh = () => {
    setKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Live Sandbox</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Draft Viewport Simulation</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            INTERACTIVE LIVE PREVIEW
          </h2>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/5 border border-white/10 self-start sm:self-auto">
          {DEVICES.map((d) => {
            const Icon = d.icon;
            const isSelected = device === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wider transition-all ${
                  isSelected
                    ? 'bg-[#FF7A00] text-white shadow-orange-glow'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                title={d.res}
              >
                <Icon size={14} />
                <span className="hidden md:inline">{d.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:text-[#FF7A00] transition-colors"
            title="Reload Preview Frame"
          >
            <RefreshCw size={16} />
          </button>

          <a
            href="/?preview=true"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <span>Open in Tab</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* Frame Container */}
      <div className="w-full flex flex-col items-center justify-center p-3 sm:p-6 rounded-3xl bg-[#080808] border border-white/10 overflow-hidden shadow-inner">
        <div className="mb-2 text-[10px] text-white/40 font-mono flex items-center gap-2">
          <span>Viewport Mode: <strong className="text-white">{activeDevice.name}</strong></span>
          <span>•</span>
          <span>Simulation Target: {activeDevice.res}</span>
        </div>

        <div
          style={{ width: activeDevice.width, maxWidth: '100%' }}
          className="relative transition-all duration-300 rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-[#0B0B0B]"
        >
          {/* Mock Browser Header Bar */}
          <div className="h-8 bg-[#181818] border-b border-white/10 px-3 flex items-center justify-between text-[11px] text-white/40">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
            </div>
            <span className="font-mono text-[10px] truncate max-w-xs">
              {typeof window !== 'undefined' ? `${window.location.origin}/?preview=true` : '/?preview=true'} (Active Draft)
            </span>
            <span className="text-[10px] text-[#FF7A00] font-semibold">PREVIEW MODE</span>
          </div>

          <iframe
            key={key}
            src="/?preview=true"
            title="Portfolio Website Live Preview"
            className="w-full h-[78vh] border-0 bg-[#0B0B0B]"
          />
        </div>
      </div>
    </div>
  );
};

export default LivePreviewPage;
