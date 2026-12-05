import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit, ArrowUp, ArrowDown, Briefcase } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import ConfirmModal from '../../components/ConfirmModal';

const emptyExperience = () => ({
  id: Date.now(),
  role: 'UI/UX & Graphic Designer',
  title: 'Creative Designer',
  company: 'Company Studio',
  location: 'Bengaluru, India',
  period: '2024 – Present',
  description: 'Designing intuitive user interfaces, visual brand identities, and 3D product visualizations.',
  tags: ['UI/UX', 'Graphic Design', 'Figma', '3D']
});

const ExperienceEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const experiences = data?.experiences || [];
  const expSection = data?.sections?.experience || { visible: true };

  const [editingExp, setEditingExp] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingExp) return;

    updateData((prev) => {
      const nextExp = [...(prev.experiences || [])];
      const existingIdx = nextExp.findIndex((item) => item.id === editingExp.id);
      if (existingIdx >= 0) {
        nextExp[existingIdx] = editingExp;
      } else {
        nextExp.unshift(editingExp);
      }
      return { ...prev, experiences: nextExp };
    });
    setEditingExp(null);
  };

  const handleDelete = (id) => {
    updateData((prev) => ({
      ...prev,
      experiences: (prev.experiences || []).filter((item) => item.id !== id)
    }));
    setDeleteConfirmId(null);
  };

  const moveExperience = (index, direction) => {
    updateData((prev) => {
      const next = [...(prev.experiences || [])];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return { ...prev, experiences: next };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Career History</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            WORK EXPERIENCE
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEditingExp(emptyExperience())}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus size={16} className="text-[#A020F0]" />
            <span>Add Work Experience</span>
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

      {/* Experience Entries List */}
      <div className="space-y-4">
        {experiences.map((exp, idx) => (
          <div
            key={exp.id || idx}
            className="glass-card p-6 rounded-3xl border border-white/10 hover:border-white/20 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#A020F0]/15 text-[#A020F0] flex items-center justify-center border border-[#A020F0]/30 shrink-0 mt-0.5">
                <Briefcase size={20} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#A020F0] uppercase tracking-wider">
                    {exp.role} {exp.title ? `(${exp.title})` : ''}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-white/60 font-mono">
                    {exp.period}
                  </span>
                </div>

                <h3 className="font-bebas text-2xl text-white tracking-wide">
                  {exp.company}
                </h3>
                <p className="text-xs text-white/60 font-light max-w-2xl leading-relaxed mt-1">
                  {exp.description}
                </p>

                {exp.tags && exp.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {exp.tags.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-white/50">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
              <button
                type="button"
                onClick={() => moveExperience(idx, -1)}
                disabled={idx === 0}
                className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors"
                title="Move up"
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                onClick={() => moveExperience(idx, 1)}
                disabled={idx === experiences.length - 1}
                className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors"
                title="Move down"
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                onClick={() => setEditingExp({ ...exp })}
                className="p-2 rounded-lg bg-[#A020F0]/15 text-[#A020F0] hover:bg-[#A020F0] hover:text-white transition-colors"
                title="Edit entry"
              >
                <Edit size={15} />
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(exp.id)}
                className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Delete entry"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}

        {experiences.length === 0 && (
          <div className="glass-card p-12 text-center text-white/40 text-xs rounded-3xl">
            No work experiences found. Click "Add Work Experience" above.
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingExp && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div onClick={() => setEditingExp(null)} className="fixed inset-0 bg-black/85 backdrop-blur-md" />

          <div className="relative w-full max-w-xl bg-[#111111] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bebas text-2xl text-white tracking-wide mb-4 pb-3 border-b border-white/10">
              {editingExp.company ? `EDIT: ${editingExp.company}` : 'ADD WORK EXPERIENCE'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingExp.company}
                    onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Job Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingExp.role}
                    onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Time Period (e.g. 2023 – Present)
                  </label>
                  <input
                    type="text"
                    value={editingExp.period}
                    onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Location (e.g. Bengaluru)
                  </label>
                  <input
                    type="text"
                    value={editingExp.location || ''}
                    onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Description of Responsibilities &amp; Impact
                </label>
                <textarea
                  rows={3}
                  value={editingExp.description}
                  onChange={(e) => setEditingExp({ ...editingExp, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0] resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Tags &amp; Skills (Comma separated)
                </label>
                <input
                  type="text"
                  value={(editingExp.tags || []).join(', ')}
                  onChange={(e) => setEditingExp({
                    ...editingExp,
                    tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                  })}
                  placeholder="UI/UX, Graphic Design, 3D Design, Figma"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingExp(null)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#A020F0] text-white font-bebas text-sm tracking-wider hover:bg-[#B84DFF]"
                >
                  Save Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteConfirmId)}
        title="Delete Experience Entry?"
        message="Are you sure you want to delete this career history entry?"
        confirmText="Delete Entry"
        isDanger={true}
        onConfirm={() => handleDelete(deleteConfirmId)}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};

export default ExperienceEditor;
