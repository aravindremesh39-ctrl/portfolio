import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Upload, Search, Check, X, File, Video } from 'lucide-react';
import { uploadMediaFile } from '../../utils/uploadMediaHelper';
import { isVideoUrl } from '../../utils/mediaUtils';

const MediaPickerModal = ({ isOpen, onClose, onSelect, title = 'Select Media Asset' }) => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setUploadError(null);
    fetchMedia();
  }, [isOpen]);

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
      console.error('Failed to fetch media:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      const token = localStorage.getItem('admin_token');
      const savedFile = await uploadMediaFile(file, token, (pct) => {
        setUploadProgress(pct);
      });

      setMedia((prev) => [savedFile, ...prev.filter((f) => f.name !== savedFile.name)]);
      setSelectedItem(savedFile.path || savedFile.url);
      setSelectedPreviewUrl(savedFile.previewUrl || savedFile.url);
      await fetchMedia();
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const filteredMedia = media.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-4xl bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[85vh] z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#A020F0]/15 text-[#A020F0] flex items-center justify-center border border-[#A020F0]/30 shrink-0">
                <Image size={20} />
              </div>
              <div>
                <h3 className="font-bebas text-2xl text-white tracking-wide leading-tight">
                  {title}
                </h3>
                <p className="text-[11px] text-white/50">
                  Select an image or video asset, or upload a new file (up to 65MB)
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Controls: Search, Filter & Upload */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 my-4">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="Search media by filename..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-xs focus:outline-none focus:border-[#A020F0]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {['all', 'image', 'video'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`px-3 py-2 rounded-xl text-[10px] font-semibold uppercase tracking-wider transition-all ${
                    filterType === t
                      ? 'bg-[#A020F0] text-white'
                      : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <label className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#A020F0]/15 border border-[#A020F0]/40 text-[#A020F0] hover:bg-[#A020F0] hover:text-white text-xs font-semibold transition-colors shadow-sm shrink-0 ${isUploading ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}>
              <Upload size={15} />
              <span>{isUploading ? `Uploading ${uploadProgress}%` : 'Upload Asset'}</span>
              <input
                type="file"
                accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.ogg"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>

          {uploadError && (
            <div className="mb-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {uploadError}
            </div>
          )}

          {/* Media Grid */}
          <div className="flex-1 overflow-y-auto pr-1 min-h-[280px]">
            {loading ? (
              <div className="flex items-center justify-center h-52 text-white/40 text-xs">
                <span className="w-5 h-5 rounded-full border-2 border-[#A020F0] border-t-transparent animate-spin mr-2" />
                Loading media library...
              </div>
            ) : filteredMedia.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-52 text-white/40 text-xs">
                <File size={32} className="mb-2 opacity-40" />
                <span>No media found matching current filter</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {filteredMedia.map((item) => {
                  const targetPath = item.path || item.url;
                  const src = item.previewUrl || item.url;
                  const isSelected = selectedItem === targetPath || selectedItem === item.url;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedItem(targetPath);
                        setSelectedPreviewUrl(src);
                      }}
                      className={`group relative rounded-2xl overflow-hidden border cursor-pointer transition-all aspect-square flex flex-col justify-end bg-black/40 ${
                        isSelected
                          ? 'border-[#A020F0] ring-2 ring-[#A020F0]/40 scale-[0.98]'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      {item.type === 'video' ? (
                        <>
                          <video
                            src={src}
                            muted
                            playsInline
                            preload="metadata"
                            className="absolute inset-0 w-full h-full object-cover bg-black"
                          />
                          <div className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-[#A020F0]/90 text-white text-[8px] font-bold uppercase tracking-wider flex items-center gap-1">
                            <Video size={9} />
                            <span>VID</span>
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

                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

                      <div className="relative z-10 p-2.5">
                        <p className="text-[10px] text-white/90 font-medium truncate" title={item.name}>
                          {item.name}
                        </p>
                        <p className="text-[9px] text-white/40 font-mono">
                          {item.sizeFormatted} • {item.extension}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#A020F0] text-white flex items-center justify-center shadow-md z-20">
                          <Check size={14} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 pt-4 mt-3 border-t border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              {selectedPreviewUrl && (
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-black border border-white/15 shrink-0">
                  {isVideoUrl(selectedItem) ? (
                    <video src={selectedPreviewUrl} muted playsInline autoPlay loop className="w-full h-full object-cover" />
                  ) : (
                    <img src={selectedPreviewUrl} alt="Selected" className="w-full h-full object-cover" />
                  )}
                </div>
              )}
              <span className="text-[11px] text-white/50 truncate max-w-xs sm:max-w-sm font-mono">
                {selectedItem ? selectedItem : 'Select an image or video above'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-white/60 hover:text-white text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedItem}
                onClick={() => {
                  if (selectedItem) {
                    onSelect(selectedItem);
                    onClose();
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-[#A020F0] text-white font-bebas text-sm tracking-wider hover:bg-[#B84DFF] transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-orange-glow"
              >
                Choose Asset
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MediaPickerModal;
