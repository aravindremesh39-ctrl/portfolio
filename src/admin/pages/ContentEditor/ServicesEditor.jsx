import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit, Layers } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import ConfirmModal from '../../components/ConfirmModal';

const AVAILABLE_ICONS = ['Figma', 'Layers', 'Palette', 'Film', 'Code', 'Sparkles'];

const emptyService = () => ({
  id: Date.now(),
  title: 'New Service',
  description: 'High-quality design solution tailored for digital product ecosystems and modern brands.',
  icon: 'Figma',
  features: ['Feature Point 1', 'Feature Point 2', 'Feature Point 3'],
  visible: true
});

const ServicesEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const services = data?.services || [];
  const servicesSection = data?.sections?.services || { visible: false };

  const [editingService, setEditingService] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingService) return;

    updateData((prev) => {
      const next = [...(prev.services || [])];
      const existingIdx = next.findIndex((s) => s.id === editingService.id);
      if (existingIdx >= 0) {
        next[existingIdx] = editingService;
      } else {
        next.unshift(editingService);
      }
      return { ...prev, services: next };
    });
    setEditingService(null);
  };

  const handleDelete = (id) => {
    updateData((prev) => ({
      ...prev,
      services: (prev.services || []).filter((s) => s.id !== id)
    }));
    setDeleteConfirmId(null);
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        services: {
          ...prev.sections?.services,
          visible: !prev.sections?.services?.visible
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Services & Solutions</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            SERVICES &amp; OFFERINGS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              servicesSection.visible
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${servicesSection.visible ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{servicesSection.visible ? 'Section Enabled' : 'Section Disabled'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditingService(emptyService())}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus size={16} className="text-[#FF7A00]" />
            <span>Add Service</span>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="glass-card p-6 rounded-3xl border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 rounded-full bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 text-[10px] uppercase tracking-wider font-semibold">
                  Icon: {srv.icon}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingService({ ...srv })}
                    className="p-1.5 rounded-lg text-white/40 hover:text-white transition-colors"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(srv.id)}
                    className="p-1.5 rounded-lg text-white/40 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <h3 className="font-bebas text-2xl text-white tracking-wide mb-1">
                {srv.title}
              </h3>
              <p className="text-xs text-white/60 font-light leading-relaxed mb-4">
                {srv.description}
              </p>

              {srv.features && srv.features.length > 0 && (
                <ul className="space-y-1.5 border-t border-white/5 pt-3">
                  {srv.features.map((f, i) => (
                    <li key={i} className="text-xs text-white/70 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>

      {editingService && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div onClick={() => setEditingService(null)} className="fixed inset-0 bg-black/85 backdrop-blur-md" />

          <div className="relative w-full max-w-xl bg-[#141414] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bebas text-2xl text-white tracking-wide mb-4 pb-3 border-b border-white/10">
              {editingService.title ? `EDIT: ${editingService.title}` : 'ADD SERVICE'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.title}
                    onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                    Icon Symbol
                  </label>
                  <select
                    value={editingService.icon}
                    onChange={(e) => setEditingService({ ...editingService, icon: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00] resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1">
                  Features / Deliverables (Comma separated)
                </label>
                <input
                  type="text"
                  value={(editingService.features || []).join(', ')}
                  onChange={(e) => setEditingService({
                    ...editingService,
                    features: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                  })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm tracking-wider hover:bg-[#FF8A1F]"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteConfirmId)}
        title="Delete Service?"
        message="Are you sure you want to remove this service offering?"
        confirmText="Delete"
        isDanger={true}
        onConfirm={() => handleDelete(deleteConfirmId)}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};

export default ServicesEditor;
