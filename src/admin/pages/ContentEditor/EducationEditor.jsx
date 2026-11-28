import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit, GraduationCap } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import ConfirmModal from '../../components/ConfirmModal';

const emptyEducation = () => ({
  id: Date.now(),
  degree: 'Higher Diploma in 3D Animation & Graphic Design',
  institution: 'Design Academy',
  location: 'Kerala, India',
  period: '2020 – 2023',
  description: 'Specialized training in 3D modeling, character animation, vector illustration, and digital design.',
  tags: ['3D Animation', 'Graphic Design', 'Maya', 'Photoshop']
});

const EducationEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const education = data?.education || [];
  const [editingEdu, setEditingEdu] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingEdu) return;

    updateData((prev) => {
      const next = [...(prev.education || [])];
      const existingIdx = next.findIndex((item) => item.id === editingEdu.id);
      if (existingIdx >= 0) {
        next[existingIdx] = editingEdu;
      } else {
        next.unshift(editingEdu);
      }
      return { ...prev, education: next };
    });
    setEditingEdu(null);
  };

  const handleDelete = (id) => {
    updateData((prev) => ({
      ...prev,
      education: (prev.education || []).filter((item) => item.id !== id)
    }));
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Academic Qualifications</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            EDUCATION &amp; DIPLOMAS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEditingEdu(emptyEducation())}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus size={16} className="text-[#FF7A00]" />
            <span>Add Education</span>
          </button>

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
      </div>

      <div className="space-y-4">
        {education.map((edu, idx) => (
          <div
            key={edu.id || idx}
            className="glass-card p-6 rounded-3xl border border-white/10 hover:border-white/20 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#FF7A00]/15 text-[#FF7A00] flex items-center justify-center border border-[#FF7A00]/30 shrink-0 mt-0.5">
                <GraduationCap size={20} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#FF7A00] uppercase tracking-wider">
                    {edu.institution} {edu.location ? `(${edu.location})` : ''}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-white/60 font-mono">
                    {edu.period}
                  </span>
                </div>

                <h3 className="font-bebas text-2xl text-white tracking-wide">
                  {edu.degree}
                </h3>
                <p className="text-xs text-white/60 font-light max-w-2xl leading-relaxed mt-1">
                  {edu.description}
                </p>

                {edu.tags && edu.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {edu.tags.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-white/50">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
              <button
                type="button"
                onClick={() => setEditingEdu({ ...edu })}
                className="p-2 rounded-lg bg-[#FF7A00]/15 text-[#FF7A00] hover:bg-[#FF7A00] hover:text-white transition-colors"
                title="Edit entry"
              >
                <Edit size={15} />
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(edu.id)}
                className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Delete entry"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingEdu && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div onClick={() => setEditingEdu(null)} className="fixed inset-0 bg-black/85 backdrop-blur-md" />

          <div className="relative w-full max-w-xl bg-[#141414] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bebas text-2xl text-white tracking-wide mb-4 pb-3 border-b border-white/10">
              {editingEdu.degree ? `EDIT: ${editingEdu.degree}` : 'ADD QUALIFICATION'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Degree / Diploma Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingEdu.degree}
                  onChange={(e) => setEditingEdu({ ...editingEdu, degree: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Institution / University *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingEdu.institution}
                    onChange={(e) => setEditingEdu({ ...editingEdu, institution: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editingEdu.location}
                    onChange={(e) => setEditingEdu({ ...editingEdu, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Time Period (e.g. 2020 – 2023)
                </label>
                <input
                  type="text"
                  value={editingEdu.period}
                  onChange={(e) => setEditingEdu({ ...editingEdu, period: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingEdu.description}
                  onChange={(e) => setEditingEdu({ ...editingEdu, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00] resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Tags (Comma separated)
                </label>
                <input
                  type="text"
                  value={(editingEdu.tags || []).join(', ')}
                  onChange={(e) => setEditingEdu({
                    ...editingEdu,
                    tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                  })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingEdu(null)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm tracking-wider hover:bg-[#FF8A1F]"
                >
                  Save Qualification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteConfirmId)}
        title="Delete Education Entry?"
        message="Are you sure you want to delete this qualification?"
        confirmText="Delete Entry"
        isDanger={true}
        onConfirm={() => handleDelete(deleteConfirmId)}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};

export default EducationEditor;
