import React, { useState } from 'react';
import { Search, Globe, Share2, Save, Image as ImageIcon } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import MediaPickerModal from '../components/MediaPickerModal';

const SeoPage = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const seo = data?.seo || {
    title: 'Aravind Ramesh | UI/UX Designer & Graphic Artist',
    description: 'Portfolio of Aravind Ramesh, UI/UX Designer and Graphic Artist specializing in modern digital experiences, 3D graphics, and branding.',
    keywords: 'UI/UX Designer, Graphic Artist, 3D Modeling, Blender, Figma, Bengaluru, Portfolio',
    ogTitle: 'Aravind Ramesh • Creative Portfolio',
    ogDescription: 'I design beautiful digital experiences, modern interfaces, 3D graphics, and branding.',
    ogImage: '/assets/portrait.png',
    canonicalUrl: 'https://aravindramesh.design'
  };

  const handleChange = (field, val) => {
    updateData((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [field]: val
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Discovery</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Search Engines &amp; Social Previews</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            SEO &amp; SOCIAL METADATA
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              PRIMARY SEARCH ENGINE TAGS
            </h3>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Page Title Tag (Recommended: 50-60 chars)
              </label>
              <input
                type="text"
                value={seo.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
              <span className="text-[10px] text-white/40 block mt-1">
                Current character count: {seo.title?.length || 0}
              </span>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Meta Description (Recommended: 120-160 chars)
              </label>
              <textarea
                rows={3}
                value={seo.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00] resize-none leading-relaxed"
              />
              <span className="text-[10px] text-white/40 block mt-1">
                Current character count: {seo.description?.length || 0}
              </span>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Keywords (Comma Separated)
              </label>
              <input
                type="text"
                value={seo.keywords}
                onChange={(e) => handleChange('keywords', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Canonical URL
              </label>
              <input
                type="url"
                value={seo.canonicalUrl || ''}
                onChange={(e) => handleChange('canonicalUrl', e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          {/* Social Open Graph */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              SOCIAL MEDIA SHARING (OPEN GRAPH)
            </h3>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Open Graph Title
              </label>
              <input
                type="text"
                value={seo.ogTitle || seo.title}
                onChange={(e) => handleChange('ogTitle', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Open Graph Description
              </label>
              <textarea
                rows={2}
                value={seo.ogDescription || seo.description}
                onChange={(e) => handleChange('ogDescription', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00] resize-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Open Graph Social Share Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={seo.ogImage || '/assets/portrait.png'}
                  onChange={(e) => handleChange('ogImage', e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
                />
                <button
                  type="button"
                  onClick={() => setMediaPickerOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00] hover:text-white text-xs font-semibold shrink-0"
                >
                  Browse
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Previews */}
        <div className="lg:col-span-5 space-y-6">
          {/* Google Search Snippet Mockup */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-3">
            <span className="text-[11px] uppercase tracking-wider text-[#FF7A00] font-semibold flex items-center gap-1.5">
              <Search size={14} /> Google Search Preview
            </span>

            <div className="p-4 rounded-2xl bg-[#202124] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-[11px] text-[#bdc1c6]">
                <Globe size={13} className="text-[#8ab4f8]" />
                <span className="truncate">{seo.canonicalUrl || 'https://aravindramesh.design'}</span>
              </div>
              <h4 className="text-base text-[#8ab4f8] hover:underline cursor-pointer font-medium leading-snug line-clamp-1">
                {seo.title}
              </h4>
              <p className="text-xs text-[#bdc1c6] line-clamp-2 leading-relaxed font-light">
                {seo.description}
              </p>
            </div>
          </div>

          {/* Social Card Mockup */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-3">
            <span className="text-[11px] uppercase tracking-wider text-[#FF7A00] font-semibold flex items-center gap-1.5">
              <Share2 size={14} /> Social Share Preview
            </span>

            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#16181c]">
              <div className="aspect-[16/9] w-full bg-black/60 relative overflow-hidden">
                <img
                  src={seo.ogImage || '/assets/portrait.png'}
                  alt="OG Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4 space-y-1">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
                  {new URL(seo.canonicalUrl || 'https://aravindramesh.design').hostname}
                </span>
                <h5 className="text-sm font-semibold text-white truncate">
                  {seo.ogTitle || seo.title}
                </h5>
                <p className="text-xs text-white/60 line-clamp-2 font-light">
                  {seo.ogDescription || seo.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(url) => handleChange('ogImage', url)}
        title="Select Social Share Image"
      />
    </div>
  );
};

export default SeoPage;
