import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderGit2,
  Plus,
  Trash2,
  Edit,
  Copy,
  ArrowUp,
  ArrowDown,
  Save,
  Search,
  ExternalLink,
  Image,
  Star,
  Check,
  X
} from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import MediaPickerModal from '../../components/MediaPickerModal';
import ConfirmModal from '../../components/ConfirmModal';

const CATEGORIES = [
  'Graphic Design',
  'UI/UX',
  '2D',
  '3D',
  'Animation',
  'Videos',
  'Branding',
  'Company Works'
];

const emptyProject = () => ({
  id: Date.now(),
  slug: `project-${Date.now()}`,
  title: 'New Creative Project',
  category: 'Graphic Design',
  year: new Date().getFullYear().toString(),
  client: 'Studio Client',
  duration: '3 Weeks',
  role: 'Lead Designer',
  industry: 'Digital Arts',
  tech: ['Adobe Photoshop', 'Adobe Illustrator'],
  coverImage: ['/assets/banner.jpg'],
  description: 'A brief summary of this creative project showcasing visual storytelling, digital craft and precision.',
  overview: 'Detailed project overview explaining background goals, aesthetic intent, and creative direction.',
  gallery: [],
  liveUrl: ''
});

const ProjectsEditor = () => {
  const { data, updateData, saveDraft, isSaving } = usePortfolio();

  const projects = data?.projects || [];
  const projectsSection = data?.sections?.projects || { visible: true };

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [mediaPickerTarget, setMediaPickerTarget] = useState(null); // 'cover' or 'gallery'

  // Filter projects list
  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCategory === 'All' || p.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingProject) return;

    updateData((prev) => {
      const nextProjects = [...(prev.projects || [])];
      const existingIdx = nextProjects.findIndex((p) => p.id === editingProject.id);

      if (existingIdx >= 0) {
        nextProjects[existingIdx] = editingProject;
      } else {
        nextProjects.unshift(editingProject);
      }

      return {
        ...prev,
        projects: nextProjects
      };
    });

    setEditingProject(null);
  };

  const handleDuplicate = (project) => {
    const clone = {
      ...JSON.parse(JSON.stringify(project)),
      id: Date.now(),
      slug: `${project.slug}-copy-${Date.now()}`,
      title: `${project.title} (Copy)`
    };

    updateData((prev) => ({
      ...prev,
      projects: [clone, ...(prev.projects || [])]
    }));
  };

  const handleDelete = (id) => {
    updateData((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => p.id !== id)
    }));
    setDeleteConfirmId(null);
  };

  const moveProject = (index, direction) => {
    updateData((prev) => {
      const next = [...(prev.projects || [])];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return { ...prev, projects: next };
    });
  };

  const toggleVisibility = () => {
    updateData((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        projects: {
          ...prev.sections?.projects,
          visible: !prev.sections?.projects?.visible
        }
      }
    }));
  };

  // Helper for cover image string/array
  const getCoverImageStr = (coverImage) => {
    if (Array.isArray(coverImage)) return coverImage[0] || '';
    return coverImage || '';
  };

  return (
    <div className="space-y-6">
      {/* Top Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Content Editor</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Selected Projects Gallery</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            PROJECTS &amp; CASE STUDIES
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVisibility}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 ${
              projectsSection.visible !== false
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-white/5 border-white/10 text-white/40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${projectsSection.visible !== false ? 'bg-green-400' : 'bg-white/30'}`} />
            <span>{projectsSection.visible !== false ? 'Section Visible' : 'Section Hidden'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditingProject(emptyProject())}
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus size={16} className="text-[#FF7A00]" />
            <span>Create Project</span>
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

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search projects by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-white/40 uppercase tracking-wider mr-1">Filter:</span>
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                filterCategory === cat
                  ? 'bg-[#FF7A00] text-white shadow-sm'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table / Cards List */}
      <div className="glass-card rounded-3xl border border-white/10 overflow-hidden">
        <div className="p-5 border-b border-white/5 flex items-center justify-between">
          <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
            Total Projects: {filteredProjects.length} of {projects.length}
          </span>
          <span className="text-[11px] text-white/40 font-mono">
            Click edit to update details, images &amp; tags
          </span>
        </div>

        <div className="divide-y divide-white/5">
          {filteredProjects.map((project, idx) => {
            const cover = getCoverImageStr(project.coverImage);
            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                {/* Thumbnail & Title */}
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 rounded-xl overflow-hidden bg-black/50 border border-white/10 shrink-0 relative">
                    <img
                      src={cover}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#FF7A00]/15 border border-[#FF7A00]/30 text-[#FF7A00] text-[9px] font-semibold uppercase tracking-wider">
                        {project.category}
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">
                        {project.year || '2026'}
                      </span>
                    </div>

                    <h4 className="font-bebas text-xl text-white tracking-wide truncate" title={project.title}>
                      {project.title}
                    </h4>

                    <p className="text-[11px] text-white/50 truncate max-w-md font-light">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => moveProject(idx, -1)}
                    disabled={idx === 0}
                    className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors"
                    title="Move Up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProject(idx, 1)}
                    disabled={idx === projects.length - 1}
                    className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors"
                    title="Move Down"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(project)}
                    className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
                    title="Duplicate Project"
                  >
                    <Copy size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProject(JSON.parse(JSON.stringify(project)))}
                    className="p-2 rounded-lg bg-[#FF7A00]/15 text-[#FF7A00] hover:bg-[#FF7A00] hover:text-white transition-colors"
                    title="Edit Project"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(project.id)}
                    className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredProjects.length === 0 && (
            <div className="py-16 text-center text-white/40 text-xs">
              No projects found matching current filter or search query.
            </div>
          )}
        </div>
      </div>

      {/* Project Edit / Add Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div
            onClick={() => setEditingProject(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-4xl bg-[#141414] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div>
                <span className="text-[10px] text-[#FF7A00] font-semibold uppercase tracking-widest block mb-0.5">
                  Case Study Editor
                </span>
                <h3 className="font-bebas text-3xl text-white tracking-wide">
                  {editingProject.id ? `EDIT: ${editingProject.title}` : 'CREATE NEW PROJECT'}
                </h3>
              </div>
              <button
                onClick={() => setEditingProject(null)}
                className="p-2 text-white/40 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProject.title}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Category *
                  </label>
                  <select
                    value={editingProject.category}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Slug / URL Key *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProject.slug}
                    onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Year
                  </label>
                  <input
                    type="text"
                    value={editingProject.year || '2026'}
                    onChange={(e) => setEditingProject({ ...editingProject, year: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={editingProject.client || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, client: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Cover Image URL / Path *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={getCoverImageStr(editingProject.coverImage)}
                    onChange={(e) => setEditingProject({ ...editingProject, coverImage: [e.target.value] })}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaPickerTarget('cover')}
                    className="px-4 py-2.5 rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00] hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <Image size={15} />
                    <span>Browse Assets</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Short Card Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingProject.description || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00] resize-none"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Detailed Case Study Overview
                </label>
                <textarea
                  rows={4}
                  value={editingProject.overview || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, overview: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00] resize-none"
                />
              </div>

              {/* Tools & Tech Badges */}
              <div>
                <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                  Software &amp; Tools Used (Comma Separated)
                </label>
                <input
                  type="text"
                  value={(editingProject.tech || []).join(', ')}
                  onChange={(e) => setEditingProject({
                    ...editingProject,
                    tech: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                  })}
                  placeholder="Adobe Photoshop, Figma, Blender, Adobe Illustrator"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Live / External URL
                  </label>
                  <input
                    type="url"
                    value={editingProject.liveUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest font-semibold text-white/70 block mb-2">
                    Behance Case Study URL
                  </label>
                  <input
                    type="url"
                    value={editingProject.behance_url || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, behance_url: e.target.value })}
                    placeholder="https://behance.net/gallery/..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-5 py-2.5 rounded-xl text-white/60 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-base tracking-wider hover:bg-[#FF8A1F] shadow-orange-glow"
                >
                  Save Project to Draft
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={Boolean(mediaPickerTarget)}
        onClose={() => setMediaPickerTarget(null)}
        onSelect={(url) => {
          if (mediaPickerTarget === 'cover' && editingProject) {
            setEditingProject({ ...editingProject, coverImage: [url] });
          }
          setMediaPickerTarget(null);
        }}
        title="Choose Project Cover Image"
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteConfirmId)}
        title="Delete Project?"
        message="Are you sure you want to delete this project? It will be removed from your portfolio projects gallery upon saving/publishing."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        isDanger={true}
        onConfirm={() => handleDelete(deleteConfirmId)}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};

export default ProjectsEditor;
