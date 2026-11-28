import React, { useState, useEffect } from 'react';
import {
  Upload,
  Search,
  Trash2,
  Copy,
  Check,
  Eye,
  Film,
  File,
  RefreshCw,
  Video
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import { usePortfolio } from '../../context/PortfolioContext';
import { uploadMediaFile } from '../../utils/uploadMediaHelper';

const MediaLibraryPage = () => {
  const { showNotification } = usePortfolio();

  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/media', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMedia(data.files || []);
      }
    } catch (err) {
      console.error('Failed to load media:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // Reset input so re-selecting the same file works cleanly
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    const token = localStorage.getItem('admin_token');

    const uploaded = [];
    const failures = [];

    for (const file of files) {
      setUploadingFileName(file.name);
      setUploadProgress(0);
      try {
        const savedFile = await uploadMediaFile(file, token, (pct) => {
          setUploadProgress(pct);
        });
        uploaded.push(savedFile);
      } catch (err) {
        failures.push({ name: file.name, message: err.message });
      }
    }

    setIsUploading(false);
    setUploadingFileName('');
    setUploadProgress(0);

    if (uploaded.length > 0) {
      // Prepend newly uploaded files immediately and refresh full list from server
      setMedia((prev) => {
        const uploadedNames = new Set(uploaded.map((f) => f.name));
        return [...uploaded, ...prev.filter((f) => !uploadedNames.has(f.name))];
      });
      await fetchMedia();
    }

    if (failures.length === 0 && uploaded.length > 0) {
      showNotification(
        uploaded.length === 1
          ? `Uploaded "${uploaded[0].name}" successfully!`
          : `${uploaded.length} media files uploaded successfully!`,
        'success'
      );
    } else if (uploaded.length > 0 && failures.length > 0) {
      showNotification(
        `Uploaded ${uploaded.length} file(s), but ${failures.length} failed: ${failures[0].message}`,
        'warning'
      );
    } else if (failures.length > 0) {
      showNotification(`Upload failed: ${failures[0].message}`, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`/api/admin/media/${encodeURIComponent(deleteTarget.name)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to delete file');
      }

      showNotification(`Deleted ${deleteTarget.name}`, 'info');
      setDeleteTarget(null);
      await fetchMedia();
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  const copyPath = (path, id) => {
    navigator.clipboard.writeText(path);
    setCopiedId(id);
    showNotification(`Copied path: ${path}`, 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredMedia = media.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Media Center</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">public/assets Library (Images &amp; Videos up to 65MB)</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            IMAGE &amp; VIDEO ASSETS
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchMedia}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white transition-colors"
            title="Refresh Media"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>

          <label className={`px-5 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm tracking-wider hover:bg-[#FF8A1F] transition-all flex items-center gap-2 shadow-orange-glow ${isUploading ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}>
            <Upload size={16} />
            <span>{isUploading ? `UPLOADING ${uploadProgress}%` : 'UPLOAD IMAGE OR VIDEO'}</span>
            <input
              type="file"
              multiple
              accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.ogg"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Upload Progress Banner */}
      {isUploading && (
        <div className="glass-card p-4 rounded-2xl border border-[#FF7A00]/40 bg-[#FF7A00]/10 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white font-medium truncate pr-4">
              Uploading &amp; verifying: <strong className="text-[#FF7A00]">{uploadingFileName}</strong>
            </span>
            <span className="font-mono text-[#FF7A00] font-bold">{uploadProgress}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-black/50 overflow-hidden">
            <div
              className="h-full bg-[#FF7A00] transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="glass-card p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search assets by file name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {['all', 'image', 'video'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                filterType === type
                  ? 'bg-[#FF7A00] text-white shadow-sm'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
              }`}
            >
              {type === 'all' ? 'All Files' : type === 'image' ? 'Images' : 'Videos'}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-white/40 text-xs">
            <span className="w-5 h-5 rounded-full border-2 border-[#FF7A00] border-t-transparent animate-spin mr-2" />
            Loading asset directory...
          </div>
        ) : filteredMedia.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-white/40 text-xs">
            <File size={36} className="mb-2 opacity-30" />
            <span>No media found matching current filter</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredMedia.map((item) => {
              const src = item.previewUrl || item.url;
              return (
                <div
                  key={item.id}
                  className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-[#FF7A00]/50 bg-black/40 aspect-square flex flex-col justify-end transition-all"
                >
                  {/* Real Media Preview (Thumbnail frame for Video, Image for Photos) */}
                  {item.type === 'video' ? (
                    <>
                      <video
                        src={src}
                        muted
                        playsInline
                        preload="metadata"
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 bg-black"
                      />
                      <div className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-[#FF7A00]/90 text-white text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md">
                        <Video size={10} />
                        <span>VIDEO</span>
                      </div>
                    </>
                  ) : (
                    <img
                      src={src}
                      alt={item.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  )}

                  {/* Dark Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

                  {/* Hover Action Overlay */}
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2 z-20">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                      title={item.type === 'video' ? 'Play Video' : 'Quick Preview'}
                    >
                      <Eye size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => copyPath(item.path, item.id)}
                      className="p-2 rounded-xl bg-[#FF7A00]/20 hover:bg-[#FF7A00] text-white transition-colors"
                      title="Copy Asset Path"
                    >
                      {copiedId === item.id ? <Check size={15} /> : <Copy size={15} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-2 rounded-xl bg-red-500/20 hover:bg-red-500 text-white transition-colors"
                      title="Delete File"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* Bottom Details Tag */}
                  <div className="relative z-10 p-3 pointer-events-none">
                    <p className="text-[11px] font-medium text-white truncate" title={item.name}>
                      {item.name}
                    </p>
                    <p className="text-[9px] text-white/50 font-mono mt-0.5">
                      {item.sizeFormatted} • {item.extension}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div onClick={() => setPreviewItem(null)} className="fixed inset-0 bg-black/90 backdrop-blur-xl" />

          <div className="relative max-w-3xl w-full bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl z-10 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <div>
                <h4 className="font-bebas text-xl text-white tracking-wide">
                  {previewItem.name}
                </h4>
                <p className="text-[10px] text-white/50 font-mono">
                  {previewItem.path} • {previewItem.sizeFormatted}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyPath(previewItem.path, previewItem.id)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs flex items-center gap-1.5"
                >
                  <Copy size={13} />
                  <span>Copy Path</span>
                </button>
                <button
                  onClick={() => setPreviewItem(null)}
                  className="p-1.5 text-white/40 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-2 overflow-hidden bg-black/50 rounded-2xl">
              {previewItem.type === 'video' ? (
                <video
                  src={previewItem.previewUrl || previewItem.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[60vh] max-w-full rounded-xl"
                />
              ) : (
                <img
                  src={previewItem.previewUrl || previewItem.url}
                  alt={previewItem.name}
                  className="max-h-[60vh] max-w-full object-contain rounded-xl"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Media File?"
        message={`Are you sure you want to delete ${deleteTarget?.name}? Any project or page referencing this file path will no longer display it.`}
        confirmText="Delete File"
        isDanger={true}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default MediaLibraryPage;
