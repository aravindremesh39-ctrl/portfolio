import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Image, Sparkles, Save, Eye, Check } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import MediaPickerModal from '../../components/MediaPickerModal';

const HeroEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const personalInfo = data?.personalInfo || {};
  const stats = data?.stats || [{ value: 3, label: 'Years Experience' }, { value: 40, label: 'Projects Completed' }];
  const heroSection = data?.sections?.hero || { visible: true };

  const handlePersonalChange = (field, val) => {
    updateData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: val
      }
    }));
  };

  const handleStatChange = (index, field, val) => {
    updateData((prev) => {
      const nextStats = [...(prev.stats || [])];
      nextStats[index] = {
        ...nextStats[index],
        [field]: field === 'value' ? parseInt(val, 10) || 0 : val
      };
      return {
        ...prev,
        stats: nextStats
      };
    });
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        hero: {
          ...prev.sections?.hero,
          visible: !prev.sections?.hero?.visible
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Landing Section</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            HERO SECTION SETTINGS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Section Visibility Toggle */}
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              heroSection.visible !== false
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${heroSection.visible !== false ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{heroSection.visible !== false ? 'Section Visible' : 'Section Hidden'}</span>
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

      {/* Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Headings & Text */}
        <div className="lg:col-span-8 space-y-6">
          {/* Headline & Name */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-5">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              HEADLINES &amp; BRAND NAME
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Script Greeting Text
                </label>
                <input
                  type="text"
                  value={personalInfo.greeting || "Hello, I'm"}
                  onChange={(e) => handlePersonalChange('greeting', e.target.value)}
                  placeholder="e.g. Hello, I'm"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Full Display Name
                </label>
                <input
                  type="text"
                  value={personalInfo.name || 'ARAVIND RAMESH'}
                  onChange={(e) => handlePersonalChange('name', e.target.value)}
                  placeholder="e.g. ARAVIND RAMESH"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Left Header Label
                </label>
                <input
                  type="text"
                  value={personalInfo.title || 'UI/UX DESIGNER & GRAPHIC ARTIST'}
                  onChange={(e) => handlePersonalChange('title', e.target.value)}
                  placeholder="e.g. UI/UX DESIGNER & GRAPHIC ARTIST"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Right Subheading Label
                </label>
                <input
                  type="text"
                  value={personalInfo.subheading || 'CREATIVE PORTFOLIO'}
                  onChange={(e) => handlePersonalChange('subheading', e.target.value)}
                  placeholder="e.g. CREATIVE PORTFOLIO"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                Hero Description Paragraph
              </label>
              <textarea
                rows={3}
                value={personalInfo.tagline || ''}
                onChange={(e) => handlePersonalChange('tagline', e.target.value)}
                placeholder="I design beautiful digital experiences, modern interfaces, 3D graphics, and branding with strategic visual excellence."
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0] leading-relaxed resize-none"
              />
            </div>
          </div>

          {/* CTA Buttons & Floating Pill */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              CALL TO ACTION &amp; FLOATING BADGE
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={personalInfo.ctaText || 'VIEW PORTFOLIO'}
                  onChange={(e) => handlePersonalChange('ctaText', e.target.value)}
                  placeholder="VIEW PORTFOLIO"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Primary Button Target Link
                </label>
                <input
                  type="text"
                  value={personalInfo.ctaLink || '#projects'}
                  onChange={(e) => handlePersonalChange('ctaLink', e.target.value)}
                  placeholder="#projects"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                Floating Aesthetic Pill Text
              </label>
              <input
                type="text"
                value={personalInfo.floatingBadge || 'Turning ideas into powerful digital experiences.'}
                onChange={(e) => handlePersonalChange('floatingBadge', e.target.value)}
                placeholder="Turning ideas into powerful digital experiences."
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Portrait Asset & Stats */}
        <div className="lg:col-span-4 space-y-6">
          {/* Portrait Image Selection */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              HERO PORTRAIT IMAGE
            </h3>

            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 border border-white/10 group">
              <img
                src={personalInfo.avatar || '/assets/img01.png'}
                alt="Hero Portrait Preview"
                className="w-full h-full object-cover filter brightness-95"
              />
              <div
                onClick={() => setMediaPickerOpen(true)}
                className="absolute inset-0 bg-black/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer p-4 text-center"
              >
                <Image size={28} className="text-[#A020F0] mb-2" />
                <span className="text-xs font-semibold text-white">Click to Change Image</span>
                <span className="text-[10px] text-white/50 mt-1">Select from media library</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider font-semibold text-white/60 block mb-1.5">
                Image Path URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={personalInfo.avatar || '/assets/img01.png'}
                  onChange={(e) => handlePersonalChange('avatar', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#A020F0]"
                />
                <button
                  type="button"
                  onClick={() => setMediaPickerOpen(true)}
                  className="px-3 py-2 rounded-xl bg-[#A020F0]/15 text-[#A020F0] border border-[#A020F0]/30 hover:bg-[#A020F0] hover:text-white text-xs transition-colors shrink-0"
                >
                  Browse
                </button>
              </div>
            </div>
          </div>

          {/* Statistics Counters */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              STATISTICS COUNTERS
            </h3>

            {stats.map((stat, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                <span className="text-[10px] uppercase font-mono tracking-wider text-white/40 block">
                  Counter #{idx + 1}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <label className="text-[9px] uppercase tracking-wider text-white/60 block mb-1">
                      Value
                    </label>
                    <input
                      type="number"
                      value={stat.value}
                      onChange={(e) => handleStatChange(idx, 'value', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#A020F0]"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[9px] uppercase tracking-wider text-white/60 block mb-1">
                      Label Text
                    </label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => handleStatChange(idx, 'label', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(url) => handlePersonalChange('avatar', url)}
        title="Select Hero Portrait Image"
      />
    </div>
  );
};

export default HeroEditor;
