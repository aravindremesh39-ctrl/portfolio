import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit, Star, Image, MessageSquare } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import MediaPickerModal from '../../components/MediaPickerModal';
import ConfirmModal from '../../components/ConfirmModal';

const emptyTestimonial = () => ({
  id: Date.now(),
  name: 'Client Name',
  designation: 'Design Lead',
  company: 'Studio Brand',
  content: 'Exceptional work, delivered on schedule with breathtaking visual quality and precision.',
  rating: 5,
  avatar: '/assets/portrait.png',
  visible: true
});

const TestimonialsEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const testimonials = data?.testimonials || [];
  const testimonialsSection = data?.sections?.testimonials || { visible: false };

  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingTestimonial) return;

    updateData((prev) => {
      const next = [...(prev.testimonials || [])];
      const existingIdx = next.findIndex((t) => t.id === editingTestimonial.id);
      if (existingIdx >= 0) {
        next[existingIdx] = editingTestimonial;
      } else {
        next.unshift(editingTestimonial);
      }
      return { ...prev, testimonials: next };
    });
    setEditingTestimonial(null);
  };

  const handleDelete = (id) => {
    updateData((prev) => ({
      ...prev,
      testimonials: (prev.testimonials || []).filter((t) => t.id !== id)
    }));
    setDeleteConfirmId(null);
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        testimonials: {
          ...prev.sections?.testimonials,
          visible: !prev.sections?.testimonials?.visible
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Client Endorsements</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            CLIENT TESTIMONIALS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              testimonialsSection.visible
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${testimonialsSection.visible ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{testimonialsSection.visible ? 'Section Enabled' : 'Section Disabled'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditingTestimonial(emptyTestimonial())}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus size={16} className="text-[#A020F0]" />
            <span>Add Testimonial</span>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="glass-card p-6 rounded-3xl border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 text-[#A020F0]">
                  {Array.from({ length: t.rating || 5 }).map((_, i) => (
                    <Star key={i} size={15} fill="#A020F0" />
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingTestimonial({ ...t })}
                    className="p-1.5 rounded-lg text-white/40 hover:text-white transition-colors"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(t.id)}
                    className="p-1.5 rounded-lg text-white/40 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-white/80 font-light italic leading-relaxed mb-6">
                "{t.content}"
              </p>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-white/5">
              <img
                src={t.avatar || '/assets/portrait.png'}
                alt={t.name}
                className="w-10 h-10 rounded-full object-cover border border-[#A020F0]/40 shrink-0"
              />
              <div className="min-w-0">
                <h4 className="font-bebas text-lg text-white tracking-wide truncate">
                  {t.name}
                </h4>
                <p className="text-[10px] text-white/50 truncate">
                  {t.designation} • {t.company}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingTestimonial && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div onClick={() => setEditingTestimonial(null)} className="fixed inset-0 bg-black/85 backdrop-blur-md" />

          <div className="relative w-full max-w-xl bg-[#111111] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bebas text-2xl text-white tracking-wide mb-4 pb-3 border-b border-white/10">
              {editingTestimonial.name ? `EDIT: ${editingTestimonial.name}` : 'ADD TESTIMONIAL'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTestimonial.name}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Designation / Title
                  </label>
                  <input
                    type="text"
                    value={editingTestimonial.designation}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={editingTestimonial.company}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Star Rating (1 - 5)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={editingTestimonial.rating || 5}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, rating: parseInt(e.target.value, 10) || 5 })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Testimonial Quote
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingTestimonial.content}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#A020F0] resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Avatar Photo Path
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingTestimonial.avatar}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, avatar: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#A020F0]"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen(true)}
                    className="px-3 py-2 rounded-xl bg-[#A020F0]/15 text-[#A020F0] border border-[#A020F0]/30 hover:bg-[#A020F0] hover:text-white text-xs font-semibold shrink-0"
                  >
                    Browse
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingTestimonial(null)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#A020F0] text-white font-bebas text-sm tracking-wider hover:bg-[#B84DFF]"
                >
                  Save Testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(url) => {
          if (editingTestimonial) {
            setEditingTestimonial({ ...editingTestimonial, avatar: url });
          }
        }}
        title="Choose Client Avatar Photo"
      />

      <ConfirmModal
        isOpen={Boolean(deleteConfirmId)}
        title="Delete Testimonial?"
        message="Are you sure you want to remove this client testimonial?"
        confirmText="Delete"
        isDanger={true}
        onConfirm={() => handleDelete(deleteConfirmId)}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};

export default TestimonialsEditor;
