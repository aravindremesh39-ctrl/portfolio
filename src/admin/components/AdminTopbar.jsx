import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Save,
  Send,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  RotateCcw
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import ConfirmModal from './ConfirmModal';

const AdminTopbar = ({ onToggleSidebar }) => {
  const location = useLocation();
  const {
    data,
    saveDraft,
    publish,
    revertDraft,
    hasUnsavedChanges,
    isSaving,
    isPublishing
  } = usePortfolio();

  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [revertModalOpen, setRevertModalOpen] = useState(false);

  const settings = data?.settings || {};
  const hasUnpublished = settings.hasUnpublishedChanges || hasUnsavedChanges;

  // Format date helper
  const formatDate = (isoStr) => {
    if (!isoStr) return 'Never';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (_) {
      return 'Recently';
    }
  };

  const handlePublishConfirm = async () => {
    try {
      await publish();
      setPublishModalOpen(false);
    } catch (_) {}
  };

  const handleRevertConfirm = async () => {
    try {
      await revertDraft();
      setRevertModalOpen(false);
    } catch (_) {}
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-20 bg-[#0E0E0E]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Mobile Toggle & Page Info */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle Navigation"
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:text-[#FF7A00] lg:hidden transition-colors"
          >
            <Menu size={20} />
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-bebas text-2xl text-white tracking-wide leading-none">
                CONTROL CENTER
              </span>

              {/* Status Badge */}
              <div
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                  hasUnpublished
                    ? 'bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 animate-pulse'
                    : 'bg-green-500/15 text-green-400 border border-green-500/30'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${hasUnpublished ? 'bg-[#FF7A00]' : 'bg-green-400'}`} />
                <span>{hasUnpublished ? 'Draft Changes Pending' : 'Live & In Sync'}</span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-4 text-[10px] text-white/40 mt-1 font-mono">
              <span className="flex items-center gap-1">
                <Clock size={11} /> Saved: {formatDate(settings.lastSaved)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <CheckCircle2 size={11} className="text-green-400" /> Published: {formatDate(settings.lastPublished)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Revert Button (only if draft changes exist) */}
          {hasUnpublished && (
            <button
              onClick={() => setRevertModalOpen(true)}
              title="Discard draft changes & revert to live published version"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 text-xs font-semibold transition-all"
            >
              <RotateCcw size={14} />
              <span className="hidden xl:inline">Revert</span>
            </button>
          )}

          {/* Live Preview Button */}
          <Link
            to="/admin/preview"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-white/10 text-xs font-semibold transition-all"
          >
            <Eye size={14} className="text-[#FF7A00]" />
            <span>Preview</span>
          </Link>

          {/* Save Draft Button */}
          <button
            onClick={() => saveDraft()}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 text-white text-xs font-semibold tracking-wider transition-all disabled:opacity-50"
          >
            <Save size={15} className={isSaving ? 'animate-spin' : 'text-[#FF7A00]'} />
            <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save Draft'}</span>
          </button>

          {/* Publish Website Button */}
          <button
            onClick={() => setPublishModalOpen(true)}
            disabled={isPublishing}
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm sm:text-base tracking-widest hover:bg-[#FF8A1F] transition-all shadow-orange-glow disabled:opacity-50"
          >
            <Send size={15} className={isPublishing ? 'animate-bounce' : ''} />
            <span>{isPublishing ? 'PUBLISHING...' : 'PUBLISH LIVE'}</span>
          </button>
        </div>
      </header>

      {/* Publish Confirmation Modal */}
      <ConfirmModal
        isOpen={publishModalOpen}
        title="Publish Portfolio to Live Website?"
        message="This will immediately deploy all saved and draft changes to your public portfolio website. Visitors will instantly see your updated content, projects, and customizations."
        confirmText="Publish Live Now"
        cancelText="Keep as Draft"
        onConfirm={handlePublishConfirm}
        onCancel={() => setPublishModalOpen(false)}
        isLoading={isPublishing}
      />

      {/* Revert Confirmation Modal */}
      <ConfirmModal
        isOpen={revertModalOpen}
        title="Revert Draft Changes?"
        message="Are you sure you want to discard your draft edits? Your working draft will be overwritten with the currently live published website data."
        confirmText="Yes, Discard Draft"
        cancelText="Cancel"
        isDanger={true}
        onConfirm={handleRevertConfirm}
        onCancel={() => setRevertModalOpen(false)}
      />
    </>
  );
};

export default AdminTopbar;
