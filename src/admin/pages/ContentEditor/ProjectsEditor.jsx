import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Trash2,
  Edit,
  Copy,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Save,
  Search,
  Image,
  Video,
  Upload,
  Sparkles,
  Star,
  Loader2,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../../context/PortfolioContext';
import MediaPickerModal from '../../components/MediaPickerModal';
import ConfirmModal from '../../components/ConfirmModal';
import { getCoverList, getCoverUrl, isVideoProject, isVideoUrl } from '../../../utils/mediaUtils';
import { uploadMediaFile } from '../../../utils/uploadMediaHelper';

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
  type: 'image',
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

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64) || `project-${Date.now()}`;
}

const ProjectsEditor = () => {
  const { data, updateData, saveDraft, isSaving, showNotification } = usePortfolio();

  const projects = data?.projects || [];
  const projectsSection = data?.sections?.projects || { visible: true };

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [mediaPickerTarget, setMediaPickerTarget] = useState(null); // 'cover' | 'gallery'

  // Multi-image upload state inside modal
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // AI generation state
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState('');

  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCategory === 'All' || p.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingProject) return;

    const coverUrl = getCoverUrl(editingProject.coverImage);
    const resolvedType = editingProject.type === 'video' || isVideoUrl(coverUrl) ? 'video' : 'image';

    const finalized = {
      ...editingProject,
      type: resolvedType,
      coverImage: Array.isArray(editingProject.coverImage)
        ? editingProject.coverImage
        : (editingProject.coverImage ? [editingProject.coverImage] : [])
    };

    updateData((prev) => {
      const nextProjects = [...(prev.projects || [])];
      const existingIdx = nextProjects.findIndex((p) => p.id === finalized.id);

      if (existingIdx >= 0) {
        nextProjects[existingIdx] = finalized;
      } else {
        nextProjects.unshift(finalized);
      }

      return {
        ...prev,
        projects: nextProjects
      };
    });

    setEditingProject(null);
    setAiError('');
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

  const handleCoverUrlChange = (url) => {
    if (!editingProject) return;
    const detectedType = isVideoUrl(url) ? 'video' : 'image';
    setEditingProject({
      ...editingProject,
      coverImage: [url],
      type: detectedType
    });
  };

  // Multi-image / video upload directly inside Project Modal
  const handleMultiFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || !editingProject) return;

    setIsUploadingMedia(true);
    setUploadProgress(0);
    const token = localStorage.getItem('admin_token');

    const uploadedUrls = [];
    const errors = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const saved = await uploadMediaFile(file, token, (pct) => {
          const overall = Math.round(((i + pct / 100) / files.length) * 100);
          setUploadProgress(overall);
        });
        uploadedUrls.push(saved.path || saved.url);
      } catch (err) {
        errors.push(`${file.name}: ${err.message}`);
      }
    }

    setIsUploadingMedia(false);
    setUploadProgress(0);

    if (uploadedUrls.length > 0) {
      setEditingProject((prev) => {
        if (!prev) return prev;
        const currentCover = getCoverUrl(prev.coverImage);
        const currentGallery = [...(prev.gallery || [])];

        // If cover is default placeholder or empty, promote first uploaded file to main cover!
        const isDefaultPlaceholder = !currentCover || currentCover === '/assets/banner.jpg';
        let nextCover = prev.coverImage;
        let nextType = prev.type;
        let remaining = uploadedUrls;

        if (isDefaultPlaceholder) {
          nextCover = [uploadedUrls[0]];
          nextType = isVideoUrl(uploadedUrls[0]) ? 'video' : 'image';
          remaining = uploadedUrls.slice(1);
        }

        const nextGallery = [...currentGallery, ...remaining.filter((u) => !currentGallery.includes(u))];
        return {
          ...prev,
          coverImage: nextCover,
          type: nextType,
          gallery: nextGallery
        };
      });

      showNotification(`Uploaded ${uploadedUrls.length} media file(s) to project!`, 'success');
    }

    if (errors.length > 0) {
      showNotification(`Upload error: ${errors[0]}`, 'error');
    }
  };

  const handleSetAsCover = (galleryIdx) => {
    if (!editingProject) return;
    const oldCover = getCoverUrl(editingProject.coverImage);
    const gallery = [...(editingProject.gallery || [])];
    const newCover = gallery[galleryIdx];
    if (!newCover) return;

    // Swap selected gallery item with current cover
    const nextGallery = gallery.filter((_, idx) => idx !== galleryIdx);
    if (oldCover && oldCover !== newCover) {
      nextGallery.unshift(oldCover);
    }

    setEditingProject({
      ...editingProject,
      coverImage: [newCover],
      type: isVideoUrl(newCover) ? 'video' : 'image',
      gallery: nextGallery
    });
  };

  const handleMoveGalleryItem = (index, direction) => {
    if (!editingProject) return;
    const next = [...(editingProject.gallery || [])];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setEditingProject({ ...editingProject, gallery: next });
  };

  const handleRemoveGalleryItem = (idx) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      gallery: (editingProject.gallery || []).filter((_, i) => i !== idx)
    });
  };

  const handleGenerateWithAi = async () => {
    if (!editingProject) return;
    setAiError('');
    setIsGeneratingAi(true);

    try {
      const coverList = getCoverList(editingProject.coverImage);
      const galleryList = editingProject.gallery || [];
      const allImages = [...coverList, ...galleryList].filter((u) => u && !isVideoUrl(u));

      if (allImages.length === 0) {
        throw new Error('Please upload or select at least one project image first so AI can inspect it.');
      }

      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/ai/analyze-project', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          imageUrls: allImages,
          hintTitle: editingProject.title !== 'New Creative Project' ? editingProject.title : ''
        })
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success || !json.generated) {
        throw new Error(json.error || 'AI generation failed.');
      }

      const g = json.generated;
      setEditingProject((prev) => {
        if (!prev) return prev;
        const isAutoSlug = !prev.slug || prev.slug.startsWith('project-');
        return {
          ...prev,
          title: g.title || prev.title,
          slug: isAutoSlug ? slugify(g.title) : prev.slug,
          description: g.description || prev.description,
          overview: g.overview || prev.overview,
          category: g.category || prev.category,
          tech: Array.isArray(g.tech) && g.tech.length > 0 ? g.tech : prev.tech
        };
      });

      showNotification('AI generated title, description, category & tags! Review & edit before saving.', 'success');
    } catch (err) {
      setAiError(err.message);
      showNotification(`AI Error: ${err.message}`, 'error');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const editCoverUrl = editingProject ? getCoverUrl(editingProject.coverImage) : '';
  const editIsVideo = editingProject ? (editingProject.type === 'video' || isVideoUrl(editCoverUrl)) : false;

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
            onClick={() => { setAiError(''); setEditingProject(emptyProject()); }}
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
            Click edit to manage images, videos, AI descriptions &amp; tags
          </span>
        </div>

        <div className="divide-y divide-white/5">
          {filteredProjects.map((project, idx) => {
            const cover = getCoverUrl(project.coverImage);
            const isVid = isVideoProject(project);
            const extraCount = (project.gallery || []).length;
            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                {/* Thumbnail & Title */}
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 rounded-xl overflow-hidden bg-black/50 border border-white/10 shrink-0 relative flex items-center justify-center">
                    {isVid ? (
                      <>
                        <video
                          src={cover}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-1 right-1 px-1 rounded bg-[#FF7A00]/90 text-[7px] font-bold text-white uppercase">
                          VID
                        </div>
                      </>
                    ) : (
                      <img
                        src={cover}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-[#FF7A00]/15 border border-[#FF7A00]/30 text-[#FF7A00] text-[9px] font-semibold uppercase tracking-wider">
                        {project.category}
                      </span>
                      {isVid && (
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[9px] font-semibold uppercase tracking-wider flex items-center gap-1">
                          <Video size={9} /> Video
                        </span>
                      )}
                      {extraCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-[9px] font-mono">
                          +{extraCount} gallery
                        </span>
                      )}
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
                    onClick={() => {
                      setAiError('');
                      setEditingProject(JSON.parse(JSON.stringify(project)));
                    }}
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
            {/* Modal Header + Generate with AI CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10 mb-6">
              <div>
                <span className="text-[10px] text-[#FF7A00] font-semibold uppercase tracking-widest block mb-0.5">
                  Case Study &amp; Multi-Media Editor
                </span>
                <h3 className="font-bebas text-3xl text-white tracking-wide">
                  {editingProject.id ? `EDIT: ${editingProject.title}` : 'CREATE NEW PROJECT'}
                </h3>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleGenerateWithAi}
                  disabled={isGeneratingAi}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#C95F00] text-white text-xs font-semibold flex items-center gap-2 shadow-orange-glow hover:opacity-95 transition-all disabled:opacity-50"
                >
                  {isGeneratingAi ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Analyzing Images...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Generate with AI</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="p-2 text-white/40 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {aiError && (
              <div className="mb-5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>{aiError}</span>
                {aiError.includes('GEMINI_API_KEY') && (
                  <Link
                    to="/admin/settings"
                    onClick={() => setEditingProject(null)}
                    className="text-[#FF7A00] underline font-semibold shrink-0"
                  >
                    Configure Gemini Key in Settings →
                  </Link>
                )}
              </div>
            )}

            <form onSubmit={handleSaveModal} className="space-y-6">
              {/* Multiple Image / Video Upload & Cover Section */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="text-xs uppercase tracking-widest font-semibold text-white/80 block">
                      Project Images &amp; Videos
                    </label>
                    <p className="text-[11px] text-white/45 mt-0.5">
                      Upload multiple images at once, choose main cover, reorder, or click <strong>Generate with AI</strong> above.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className={`px-3.5 py-2 rounded-xl bg-[#FF7A00] text-white hover:bg-[#FF8A1F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-orange-glow ${isUploadingMedia ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}>
                      <Upload size={14} />
                      <span>{isUploadingMedia ? `Uploading ${uploadProgress}%` : 'Upload Multiple Images'}</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.ogg"
                        onChange={handleMultiFileUpload}
                        disabled={isUploadingMedia}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('gallery')}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Image size={14} className="text-[#FF7A00]" />
                      <span>Add from Library</span>
                    </button>
                  </div>
                </div>

                {/* Main Cover Preview & Manual URL */}
                <div className="flex flex-col sm:flex-row gap-4 items-start pt-2 border-t border-white/5">
                  <div className="w-full sm:w-52 aspect-video rounded-xl overflow-hidden bg-black/60 border-2 border-[#FF7A00]/60 shrink-0 relative flex items-center justify-center">
                    {editCoverUrl ? (
                      editIsVideo ? (
                        <video
                          key={editCoverUrl}
                          src={editCoverUrl}
                          controls
                          muted
                          playsInline
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <img
                          src={editCoverUrl}
                          alt="Main Cover preview"
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <span className="text-[10px] text-white/30">No cover selected</span>
                    )}
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#FF7A00] text-white text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow">
                      <Star size={9} fill="currentColor" /> Main Cover
                    </span>
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold block">
                      Main Cover Image / Video URL *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={editCoverUrl}
                        onChange={(e) => handleCoverUrlChange(e.target.value)}
                        placeholder="/assets/image.jpg or /assets/video.mp4"
                        className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget('cover')}
                        className="px-3.5 py-2.5 rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00] hover:text-white text-xs font-semibold transition-colors shrink-0"
                      >
                        Change Cover
                      </button>
                    </div>
                  </div>
                </div>

                {/* Gallery Preview Grid with Set Cover, Reorder & Delete */}
                <div className="pt-2 border-t border-white/5 space-y-2">
                  <span className="text-[11px] uppercase tracking-wider text-white/60 font-semibold block">
                    Additional Project Gallery ({(editingProject.gallery || []).length})
                  </span>

                  {(editingProject.gallery || []).length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {(editingProject.gallery || []).map((gUrl, gIdx) => {
                        const gVid = isVideoUrl(gUrl);
                        return (
                          <div key={`${gUrl}-${gIdx}`} className="relative aspect-video rounded-xl overflow-hidden bg-black/60 border border-white/10 group">
                            {gVid ? (
                              <video src={gUrl} muted playsInline preload="metadata" className="w-full h-full object-cover" />
                            ) : (
                              <img src={gUrl} alt={`Gallery ${gIdx + 1}`} className="w-full h-full object-cover" />
                            )}

                            {/* Overlay controls */}
                            <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => handleSetAsCover(gIdx)}
                                  className="px-2 py-1 rounded-lg bg-[#FF7A00] text-white text-[9px] font-semibold flex items-center gap-1 hover:bg-[#FF8A1F]"
                                  title="Make this the Main Cover Image"
                                >
                                  <Star size={9} /> Set Cover
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveGalleryItem(gIdx)}
                                  className="p-1 rounded-lg bg-red-600/90 text-white hover:bg-red-500"
                                  title="Delete from gallery"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>

                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => handleMoveGalleryItem(gIdx, -1)}
                                  disabled={gIdx === 0}
                                  className="p-1 rounded bg-white/15 text-white disabled:opacity-25"
                                  title="Move Left"
                                >
                                  <ArrowLeft size={11} />
                                </button>
                                <span className="text-[9px] font-mono text-white/60">#{gIdx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() => handleMoveGalleryItem(gIdx, 1)}
                                  disabled={gIdx === (editingProject.gallery || []).length - 1}
                                  className="p-1 rounded bg-white/15 text-white disabled:opacity-25"
                                  title="Move Right"
                                >
                                  <ArrowRight size={11} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-white/35">
                      No additional gallery images yet. Use "Upload Multiple Images" or "Add from Library" above.
                    </p>
                  )}
                </div>
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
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

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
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
                    Media Type
                  </label>
                  <select
                    value={editIsVideo ? 'video' : 'image'}
                    onChange={(e) => setEditingProject({ ...editingProject, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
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
          if (mediaPickerTarget === 'cover') {
            handleCoverUrlChange(url);
          } else if (mediaPickerTarget === 'gallery') {
            setEditingProject((prev) => prev ? {
              ...prev,
              gallery: (prev.gallery || []).includes(url) ? prev.gallery : [...(prev.gallery || []), url]
            } : prev);
          }
          setMediaPickerTarget(null);
        }}
        title={mediaPickerTarget === 'gallery' ? 'Add Gallery Image or Video' : 'Choose Project Cover Image / Video'}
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
