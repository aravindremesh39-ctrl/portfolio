import React from 'react';
import { Eye, EyeOff, Save, ArrowUp, ArrowDown } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const DEFAULT_SECTION_METADATA = [
  { key: 'hero', name: 'Hero / Landing', desc: 'Main headline, portrait, greetings and key statistics', defaultVisible: true, defaultOrder: 1 },
  { key: 'about', name: 'About / Biography', desc: 'Centred personal story statement within frosted glass card', defaultVisible: true, defaultOrder: 2 },
  { key: 'skills', name: 'Skills & Toolkit', desc: 'Categorized proficiency badges and creative software icons', defaultVisible: true, defaultOrder: 3 },
  { key: 'experience', name: 'Work Experience', desc: 'Career history and studio roles timeline', defaultVisible: true, defaultOrder: 4 },
  { key: 'services', name: 'Services Offered', desc: 'What I offer grid with feature lists', defaultVisible: false, defaultOrder: 5 },
  { key: 'process', name: 'Design Process', desc: 'Philosophy and 4-step creative methodology', defaultVisible: false, defaultOrder: 6 },
  { key: 'projects', name: 'Selected Projects', desc: 'Two-level interactive category gallery & case studies', defaultVisible: true, defaultOrder: 7 },
  { key: 'testimonials', name: 'Testimonials & Reviews', desc: 'Client endorsements with star ratings', defaultVisible: false, defaultOrder: 8 },
  { key: 'contact', name: 'Contact & Socials', desc: 'Direct mail inquiry form and social channels', defaultVisible: true, defaultOrder: 9 }
];

const SectionManagementPage = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const sections = data?.sections || {};

  const orderedMetadata = [...DEFAULT_SECTION_METADATA].sort((a, b) => {
    const orderA = sections[a.key]?.order ?? a.defaultOrder;
    const orderB = sections[b.key]?.order ?? b.defaultOrder;
    return orderA - orderB;
  });

  const handleToggle = (key) => {
    const defaultVis = DEFAULT_SECTION_METADATA.find(s => s.key === key)?.defaultVisible;
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [key]: {
          ...(prev.sections?.[key] || {}),
          visible: !(prev.sections?.[key]?.visible ?? defaultVis)
        }
      }
    }));
  };

  const handleTitleChange = (key, title) => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [key]: {
          ...(prev.sections?.[key] || {}),
          title
        }
      }
    }));
  };

  const moveSection = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= orderedMetadata.length) return;

    const currentKey = orderedMetadata[index].key;
    const swapKey = orderedMetadata[targetIdx].key;

    updateData((prev) => {
      const nextSections = { ...(prev.sections || {}) };
      orderedMetadata.forEach((m, idx) => {
        nextSections[m.key] = {
          visible: prev.sections?.[m.key]?.visible ?? m.defaultVisible,
          title: prev.sections?.[m.key]?.title || m.name,
          order: idx + 1
        };
      });
      nextSections[currentKey].order = targetIdx + 1;
      nextSections[swapKey].order = index + 1;

      return { ...prev, sections: nextSections };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Page Architecture</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Section Controls</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            SECTION VISIBILITY &amp; ORDER
          </h2>
        </div>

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

      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-4">
        <div className="border-b border-white/5 pb-4">
          <h3 className="font-bebas text-2xl text-white tracking-wide">
            PORTFOLIO SECTION TOGGLES &amp; ORDERING
          </h3>
          <p className="text-xs text-white/50 font-light mt-0.5">
            Reorder sections or turn them on and off on your live website. Disabled sections remain safely hidden without deleting underlying data.
          </p>
        </div>

        <div className="space-y-3">
          {orderedMetadata.map((meta, idx) => {
            const secData = sections[meta.key] || {};
            const isVisible = secData.visible ?? meta.defaultVisible;

            return (
              <div
                key={meta.key}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  isVisible
                    ? 'bg-white/[0.03] border-white/10'
                    : 'bg-black/40 border-white/5 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center font-mono text-xs text-white/50 shrink-0 mt-0.5">
                    {idx + 1}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bebas text-xl text-white tracking-wide">
                        {meta.name}
                      </h4>
                      <span
                        className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isVisible
                            ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                            : 'bg-white/5 text-white/40 border border-white/10'
                        }`}
                      >
                        {isVisible ? 'Active' : 'Hidden'}
                      </span>
                    </div>

                    <p className="text-[11px] text-white/50 font-light mt-0.5">
                      {meta.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white disabled:opacity-20 transition-colors"
                    title="Move Section Up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === orderedMetadata.length - 1}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white disabled:opacity-20 transition-colors"
                    title="Move Section Down"
                  >
                    <ArrowDown size={13} />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-white/40 font-mono hidden md:inline">
                      Title:
                    </span>
                    <input
                      type="text"
                      value={secData.title || meta.name}
                      onChange={(e) => handleTitleChange(meta.key, e.target.value)}
                      placeholder="Custom Section Title"
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs w-36 sm:w-40 focus:outline-none focus:border-[#A020F0]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggle(meta.key)}
                    className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isVisible
                        ? 'bg-[#A020F0]/15 text-[#A020F0] border-[#A020F0]/30 hover:bg-[#A020F0] hover:text-white'
                        : 'bg-white/5 text-white/40 border-white/10 hover:text-white'
                    }`}
                  >
                    {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                    <span>{isVisible ? 'Visible' : 'Hidden'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SectionManagementPage;
