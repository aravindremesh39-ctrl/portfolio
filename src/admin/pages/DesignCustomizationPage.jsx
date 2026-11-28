import React from 'react';
import { Palette, Sparkles, Wand2, Save, Check } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const THEME_PRESETS = [
  {
    name: 'Signature Luxury Orange',
    primaryColor: '#FF7A00',
    brightColor: '#FF8A1F',
    darkColor: '#C95F00',
    bgColor: '#0B0B0B',
    cardBg: '#151515'
  },
  {
    name: 'Cyberpunk Neon Amber',
    primaryColor: '#FF9500',
    brightColor: '#FFAE19',
    darkColor: '#D47300',
    bgColor: '#080808',
    cardBg: '#121212'
  },
  {
    name: 'Warm Solar Gold',
    primaryColor: '#F59E0B',
    brightColor: '#FBBF24',
    darkColor: '#B45309',
    bgColor: '#0B0B0C',
    cardBg: '#161618'
  },
  {
    name: 'Crimson Ember',
    primaryColor: '#E11D48',
    brightColor: '#F43F5E',
    darkColor: '#9F1239',
    bgColor: '#0A0A0A',
    cardBg: '#141414'
  }
];

const DesignCustomizationPage = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const design = data?.design || {
    primaryColor: '#FF7A00',
    brightColor: '#FF8A1F',
    darkColor: '#C95F00',
    bgColor: '#0B0B0B',
    cardBg: '#151515',
    enableGalaxyAnimation: true,
    enableCustomCursor: true,
    enableGrainOverlay: true,
    starDensity: 'minimal',
    themePreset: 'Signature Luxury Orange'
  };

  const handleColorChange = (field, color) => {
    updateData((prev) => ({
      ...prev,
      design: {
        ...prev.design,
        [field]: color
      }
    }));
  };

  const handleToggle = (field) => {
    updateData((prev) => ({
      ...prev,
      design: {
        ...prev.design,
        [field]: !prev.design?.[field]
      }
    }));
  };

  const applyPreset = (preset) => {
    updateData((prev) => ({
      ...prev,
      design: {
        ...prev.design,
        ...preset,
        themePreset: preset.name
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Visual Identity</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Theme &amp; Effects</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            DESIGN CUSTOMIZATION
          </h2>
        </div>

        <button
          type="button"
          onClick={() => saveDraft()}
          disabled={isSaving}
          className="px-5 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm tracking-wider hover:bg-[#FF8A1F] transition-all flex items-center gap-2 shadow-orange-glow disabled:opacity-50"
        >
          <Save size={15} />
          <span>{isSaving ? 'SAVING...' : 'SAVE CHANGES'}</span>
        </button>
      </div>

      {/* Theme Presets */}
      <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <Wand2 size={18} className="text-[#FF7A00]" />
          <h3 className="font-bebas text-2xl text-white tracking-wide">
            COLOR PALETTE PRESETS
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {THEME_PRESETS.map((preset) => {
            const isSelected = design.themePreset === preset.name || design.primaryColor === preset.primaryColor;
            return (
              <div
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#FF7A00] bg-white/[0.04] ring-1 ring-[#FF7A00]/50'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-white">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#FF7A00] text-white flex items-center justify-center">
                      <Check size={12} />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.primaryColor }} />
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.brightColor }} />
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.bgColor }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Color Customizer */}
      <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
        <h3 className="font-bebas text-2xl text-white tracking-wide border-b border-white/5 pb-3">
          CUSTOM COLOR SYSTEM
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
              Primary Brand Accent
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.primaryColor || '#FF7A00'}
                onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.primaryColor || '#FF7A00'}
                onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
              Bright Highlight Accent
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.brightColor || '#FF8A1F'}
                onChange={(e) => handleColorChange('brightColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.brightColor || '#FF8A1F'}
                onChange={(e) => handleColorChange('brightColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
              Deep Background Tone
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.bgColor || '#0B0B0B'}
                onChange={(e) => handleColorChange('bgColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.bgColor || '#0B0B0B'}
                onChange={(e) => handleColorChange('bgColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Visual Effects & Animations */}
      <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
        <h3 className="font-bebas text-2xl text-white tracking-wide border-b border-white/5 pb-3">
          BACKGROUND VISUALS &amp; UI INTERACTION TOGGLES
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div>
              <h4 className="text-xs font-semibold text-white">Galaxy Cosmic Background</h4>
              <p className="text-[11px] text-white/50 font-light mt-0.5">
                Renders drifting starlight, subtle twinkling and mouse gravitational attraction
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggle('enableGalaxyAnimation')}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                design.enableGalaxyAnimation ? 'bg-[#FF7A00]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  design.enableGalaxyAnimation ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div>
              <h4 className="text-xs font-semibold text-white">Custom Smooth Glowing Cursor</h4>
              <p className="text-[11px] text-white/50 font-light mt-0.5">
                Fluid rAF interpolation trailing cursor ring with magnetic pull on buttons
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggle('enableCustomCursor')}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                design.enableCustomCursor ? 'bg-[#FF7A00]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  design.enableCustomCursor ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div>
              <h4 className="text-xs font-semibold text-white">Subtle Film Grain Overlay</h4>
              <p className="text-[11px] text-white/50 font-light mt-0.5">
                Atmospheric micro-noise texture for cinematic editorial depth
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggle('enableGrainOverlay')}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                design.enableGrainOverlay ? 'bg-[#FF7A00]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  design.enableGrainOverlay ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignCustomizationPage;
