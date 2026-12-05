import React from 'react';
import { Wand2, Save, Check, RotateCcw, ArrowRight, Sparkles, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { DEFAULT_DESIGN, getThemeCssVars, shadeHexColor } from '../../utils/themeUtils';

const THEME_PRESETS = [
  {
    name: 'Signature Luxury Purple',
    primaryColor: '#A020F0',
    brightColor: '#B84DFF',
    darkColor: '#7312B5',
    bgColor: '#050505',
    cardBg: '#111111'
  },
  {
    name: 'Signature Luxury Orange',
    primaryColor: '#FF7A00',
    brightColor: '#FF8A1F',
    darkColor: '#C95F00',
    bgColor: '#0B0B0B',
    cardBg: '#151515'
  },
  {
    name: 'Cyberpunk Electric Cyan',
    primaryColor: '#06B6D4',
    brightColor: '#22D3EE',
    darkColor: '#0E7490',
    bgColor: '#050505',
    cardBg: '#111111'
  },
  {
    name: 'Crimson Ember',
    primaryColor: '#E11D48',
    brightColor: '#F43F5E',
    darkColor: '#9F1239',
    bgColor: '#0A0A0A',
    cardBg: '#111111'
  }
];

const DesignCustomizationPage = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const design = {
    ...DEFAULT_DESIGN,
    ...(data?.design || {})
  };

  const handleColorChange = (field, color) => {
    updateData((prev) => {
      const nextDesign = {
        ...DEFAULT_DESIGN,
        ...(prev.design || {}),
        [field]: color,
        themePreset: 'Custom Palette'
      };

      // When primary accent updates, automatically keep bright/dark companions coherent if valid hex
      if (field === 'primaryColor' && /^#[0-9A-Fa-f]{6}$/.test(color)) {
        nextDesign.brightColor = shadeHexColor(color, 15);
        nextDesign.darkColor = shadeHexColor(color, -22);
      }

      return {
        ...prev,
        design: nextDesign
      };
    });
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

  const previewCssVars = getThemeCssVars(design);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Visual Identity</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Theme &amp; Effects</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            DESIGN CUSTOMIZATION
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => applyPreset(THEME_PRESETS[0])}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Restore default Purple + Black palette"
          >
            <RotateCcw size={14} />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={() => saveDraft()}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-[#A020F0] text-white font-bebas text-sm tracking-wider hover:bg-[#B84DFF] transition-all flex items-center gap-2 shadow-orange-glow disabled:opacity-50"
          >
            <Save size={15} />
            <span>{isSaving ? 'SAVING...' : 'SAVE CHANGES'}</span>
          </button>
        </div>
      </div>

      {/* Live Interactive Color Preview */}
      <div
        className="p-6 sm:p-8 rounded-3xl border border-white/15 relative overflow-hidden transition-colors duration-300"
        style={{
          ...previewCssVars,
          backgroundColor: design.bgColor
        }}
      >
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-[110px] pointer-events-none opacity-30"
          style={{ backgroundColor: design.primaryColor }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold"
              style={{
                backgroundColor: `rgba(${previewCssVars['--theme-primary-commas']}, 0.15)`,
                border: `1px solid rgba(${previewCssVars['--theme-primary-commas']}, 0.35)`,
                color: design.primaryColor
              }}
            >
              <Sparkles size={11} />
              <span>LIVE PUBLIC THEME PREVIEW • {design.themePreset}</span>
            </div>

            <h3 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
              PORTFOLIO <span style={{ color: design.primaryColor }}>COLOR PREVIEW</span>
            </h3>
            <p className="text-xs text-white/65 font-light leading-relaxed">
              This card previews how buttons, badges, glowing halos, glass panels, and deep background shades will render across your public portfolio when saved or published.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className="px-5 py-3 rounded-2xl border border-white/10 text-xs text-white/80"
              style={{ backgroundColor: design.cardBg }}
            >
              Card Surface ({design.cardBg})
            </div>

            <button
              type="button"
              className="px-6 py-3 rounded-full text-white font-bebas text-base tracking-widest flex items-center gap-2 transition-transform hover:scale-105"
              style={{
                background: `linear-gradient(to right, ${design.primaryColor}, ${design.darkColor})`,
                boxShadow: `0 0 28px rgba(${previewCssVars['--theme-primary-commas']}, 0.4)`
              }}
            >
              <span>PRIMARY CTA</span>
              <ArrowRight size={15} />
            </button>

            <Link
              to="/admin/preview"
              className="px-4 py-3 rounded-full bg-white/5 border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10 transition-colors"
            >
              <Eye size={14} />
              <span>Preview Full Site</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Theme Presets */}
      <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <Wand2 size={18} className="text-[#A020F0]" />
          <h3 className="font-bebas text-2xl text-white tracking-wide">
            COLOR PALETTE PRESETS
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {THEME_PRESETS.map((preset) => {
            const isSelected = design.primaryColor?.toUpperCase() === preset.primaryColor.toUpperCase() && design.bgColor?.toUpperCase() === preset.bgColor.toUpperCase();
            return (
              <div
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#A020F0] bg-white/[0.04] ring-1 ring-[#A020F0]/50'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-white">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#A020F0] text-white flex items-center justify-center">
                      <Check size={12} />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.primaryColor }} title="Primary" />
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.brightColor }} title="Bright" />
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.darkColor }} title="Dark" />
                  <span className="w-6 h-6 rounded-lg border border-white/20 shadow-sm" style={{ backgroundColor: preset.bgColor }} title="Background" />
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
                value={design.primaryColor || '#A020F0'}
                onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.primaryColor || '#A020F0'}
                onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#A020F0]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
              Bright Hover Accent
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.brightColor || '#B84DFF'}
                onChange={(e) => handleColorChange('brightColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.brightColor || '#B84DFF'}
                onChange={(e) => handleColorChange('brightColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#A020F0]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
              Deep Gradient Accent
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.darkColor || '#7312B5'}
                onChange={(e) => handleColorChange('darkColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.darkColor || '#7312B5'}
                onChange={(e) => handleColorChange('darkColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#A020F0]"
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
                value={design.bgColor || '#050505'}
                onChange={(e) => handleColorChange('bgColor', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.bgColor || '#050505'}
                onChange={(e) => handleColorChange('bgColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#A020F0]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
              Glass Card Tint Base
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.cardBg || '#111111'}
                onChange={(e) => handleColorChange('cardBg', e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
              />
              <input
                type="text"
                value={design.cardBg || '#111111'}
                onChange={(e) => handleColorChange('cardBg', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#A020F0]"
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
                design.enableGalaxyAnimation ? 'bg-[#A020F0]' : 'bg-white/20'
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
                design.enableCustomCursor ? 'bg-[#A020F0]' : 'bg-white/20'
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
                design.enableGrainOverlay ? 'bg-[#A020F0]' : 'bg-white/20'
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
