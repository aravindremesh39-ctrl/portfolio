import React from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';

const AboutEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const about = data?.about || { bio: [] };
  const aboutSection = data?.sections?.about || { visible: true };

  const handleParagraphChange = (index, value) => {
    updateData((prev) => {
      const nextBio = [...(prev.about?.bio || [])];
      nextBio[index] = value;
      return {
        ...prev,
        about: {
          ...prev.about,
          bio: nextBio
        }
      };
    });
  };

  const addParagraph = () => {
    updateData((prev) => ({
      ...prev,
      about: {
        ...prev.about,
        bio: [...(prev.about?.bio || []), '']
      }
    }));
  };

  const removeParagraph = (index) => {
    updateData((prev) => {
      const nextBio = [...(prev.about?.bio || [])];
      nextBio.splice(index, 1);
      return {
        ...prev,
        about: {
          ...prev.about,
          bio: nextBio
        }
      };
    });
  };

  const moveParagraph = (index, direction) => {
    updateData((prev) => {
      const nextBio = [...(prev.about?.bio || [])];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= nextBio.length) return prev;
      const temp = nextBio[index];
      nextBio[index] = nextBio[targetIndex];
      nextBio[targetIndex] = temp;
      return {
        ...prev,
        about: {
          ...prev.about,
          bio: nextBio
        }
      };
    });
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        about: {
          ...prev.sections?.about,
          visible: !prev.sections?.about?.visible
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Story & Biography</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            BIOGRAPHY / ABOUT ME
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              aboutSection.visible !== false
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${aboutSection.visible !== false ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{aboutSection.visible !== false ? 'Section Visible' : 'Section Hidden'}</span>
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

      {/* Paragraphs Manager */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div>
            <h3 className="font-bebas text-2xl text-white tracking-wide">
              BIOGRAPHY PARAGRAPHS
            </h3>
            <p className="text-xs text-white/50 font-light">
              Edit the central biography statement paragraphs displayed inside the frosted glass card.
            </p>
          </div>

          <button
            type="button"
            onClick={addParagraph}
            className="px-4 py-2 rounded-xl bg-[#A020F0]/15 border border-[#A020F0]/40 text-[#A020F0] hover:bg-[#A020F0] hover:text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus size={15} />
            <span>Add Paragraph</span>
          </button>
        </div>

        <div className="space-y-4">
          {(about.bio || []).map((paragraph, index) => (
            <div
              key={index}
              className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#A020F0] font-semibold">
                  Paragraph #{index + 1}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveParagraph(index, -1)}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors"
                    title="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveParagraph(index, 1)}
                    disabled={index === (about.bio.length - 1)}
                    className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors"
                    title="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeParagraph(index)}
                    className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete paragraph"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <textarea
                rows={4}
                value={paragraph}
                onChange={(e) => handleParagraphChange(index, e.target.value)}
                placeholder="Enter paragraph text..."
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs sm:text-sm font-light leading-relaxed focus:outline-none focus:border-[#A020F0] resize-none"
              />
            </div>
          ))}

          {(!about.bio || about.bio.length === 0) && (
            <div className="py-12 text-center text-white/40 text-xs">
              No biography paragraphs currently added. Click "Add Paragraph" above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AboutEditor;
