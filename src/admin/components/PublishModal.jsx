import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  X,
  GitCommit,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Globe,
  FileCode
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';

const PublishModal = ({ isOpen, onClose }) => {
  const {
    data,
    publish,
    isPublishing,
    githubStatus,
    deploymentStatus,
    isTrackingDeployment,
    checkGithubStatus
  } = usePortfolio();

  const [commitMessage, setCommitMessage] = useState('Update portfolio content from admin dashboard');
  const [publishStep, setPublishStep] = useState('idle'); // 'idle' | 'committing' | 'success' | 'error'
  const [publishResult, setPublishResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      checkGithubStatus();
      setPublishStep('idle');
      setErrorMessage('');
    }
  }, [isOpen, checkGithubStatus]);

  if (!isOpen) return null;

  const isConfigured = githubStatus?.configured && githubStatus?.connected;
  const repoFull = githubStatus?.repo?.fullName || 'aravindremesh39-ctrl/portfolio';
  const branchName = githubStatus?.branch?.name || 'main';
  const configuredSiteUrl = data?.settings?.siteUrl;
  const liveSiteUrl =
    deploymentStatus?.deployment?.url ||
    (configuredSiteUrl && !configuredSiteUrl.includes('localhost') ? configuredSiteUrl : `https://${githubStatus?.config?.repo || 'portfolio'}.vercel.app`);

  const handleStartPublish = async () => {
    if (isPublishing) return;
    setPublishStep('committing');
    setErrorMessage('');

    try {
      const result = await publish({ commitMessage });
      setPublishResult(result);
      setPublishStep('success');
    } catch (err) {
      setErrorMessage(err.message || 'Publishing failed. Please check your GitHub token and connection.');
      setPublishStep('error');
    }
  };

  const deploymentState = deploymentStatus?.deployment?.state;
  const skippedDuplicate = publishResult?.github?.skippedCommit;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={!isPublishing ? onClose : undefined}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-[#141414] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 font-poppins"
        >
          {/* Top Bar */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 text-[#FF7A00] flex items-center justify-center shrink-0 shadow-orange-glow">
                <Send size={22} className={isPublishing ? 'animate-bounce' : ''} />
              </div>
              <div>
                <h3 className="font-bebas text-2xl sm:text-3xl text-white tracking-wide leading-none">
                  PUBLISH TO GITHUB &amp; VERCEL
                </h3>
                <span className="text-[11px] text-white/50 tracking-wider">
                  Automated Git Commit &amp; Continuous Deployment
                </span>
              </div>
            </div>

            {!isPublishing && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* GitHub Connection Status Badge */}
          <div className="mb-6 p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isConfigured ? 'bg-green-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="text-white/80 font-medium">
                {isConfigured ? (
                  <>Connected to <span className="text-[#FF7A00] font-mono">{repoFull}</span> ({branchName})</>
                ) : (
                  <span className="text-amber-400">
                    {githubStatus?.configured ? 'GitHub Connection Error' : 'GitHub Token Not Configured'}
                  </span>
                )}
              </span>
            </div>

            <button
              onClick={() => checkGithubStatus()}
              title="Refresh connection"
              className="text-white/40 hover:text-white transition-colors"
            >
              <RefreshCw size={13} />
            </button>
          </div>

          {/* Step 1: Idle View */}
          {publishStep === 'idle' && (
            <div className="space-y-5">
              {!isConfigured && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-3">
                  <AlertCircle size={18} className="shrink-0 text-amber-400 mt-0.5" />
                  <div>
                    <strong className="block font-semibold mb-1">GitHub Token Needed for Auto-Deploy:</strong>
                    Content saves locally now. To push commits automatically to GitHub &amp; trigger Vercel builds, add your <code className="bg-black/40 px-1.5 py-0.5 rounded text-white font-mono">GITHUB_TOKEN</code> under{' '}
                    <Link to="/admin/settings" onClick={onClose} className="text-[#FF7A00] underline font-semibold">
                      System Settings
                    </Link>.
                  </div>
                </div>
              )}

              {/* Commit Message Input */}
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-white/50 font-semibold mb-2">
                  Commit Message:
                </label>
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="e.g. Update portfolio content from admin dashboard"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none transition-colors"
                />
              </div>

              {/* Info checklist */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 text-xs text-white/70">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#FF7A00] shrink-0" />
                  <span>Validates &amp; updates <code className="text-white/90 font-mono">src/data/portfolioData.json</code></span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#FF7A00] shrink-0" />
                  <span>Commits newly added images &amp; videos in <code className="text-white/90 font-mono">public/assets/</code></span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#FF7A00] shrink-0" />
                  <span>Prevents empty duplicate commits &amp; triggers Vercel rebuild</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleStartPublish}
                  disabled={isPublishing}
                  className="px-6 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-base tracking-widest hover:bg-[#FF8A1F] transition-all shadow-orange-glow flex items-center gap-2 disabled:opacity-50"
                >
                  <Send size={15} />
                  <span>PUBLISH NOW</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Committing / Publishing in Progress */}
          {publishStep === 'committing' && (
            <div className="py-8 text-center flex flex-col items-center">
              <div className="relative w-16 h-16 mb-5">
                <div className="absolute inset-0 rounded-full border-2 border-[#FF7A00]/20 animate-ping" />
                <div className="w-16 h-16 rounded-full bg-[#FF7A00]/20 border border-[#FF7A00] flex items-center justify-center text-[#FF7A00]">
                  <Loader2 size={28} className="animate-spin" />
                </div>
              </div>

              <h4 className="font-bebas text-2xl text-white tracking-wide mb-2">
                PUBLISHING CHANGES...
              </h4>
              <p className="text-xs text-white/60 max-w-xs leading-relaxed">
                Validating draft content, uploading new media blobs, creating commit on GitHub, and triggering Vercel deployment.
              </p>
            </div>
          )}

          {/* Step 3: Success View with Live Tracking */}
          {publishStep === 'success' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-green-500/10 border border-green-500/30 text-center">
                <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 mx-auto flex items-center justify-center mb-3">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="font-bebas text-2xl text-white tracking-wide">
                  {skippedDuplicate
                    ? 'WEBSITE ALREADY UP TO DATE'
                    : (publishResult?.github ? 'PUBLISHED TO GITHUB!' : 'PUBLISHED LOCALLY')}
                </h4>
                <p className="text-xs text-white/70 mt-1">
                  {publishResult?.message}
                </p>
              </div>

              {/* Commit & Vercel Status Box */}
              {publishResult?.github && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 flex items-center gap-1.5 font-mono">
                      <GitCommit size={14} className="text-[#FF7A00]" />
                      Commit SHA:
                    </span>
                    <a
                      href={publishResult.github.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF7A00] font-mono hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>{publishResult.github.commitSha}</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>

                  {!skippedDuplicate && publishResult.github.filesCommitted?.length > 0 && (
                    <div className="pt-2 border-t border-white/5 space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold flex items-center gap-1">
                        <FileCode size={11} /> Files Committed ({publishResult.github.filesCommitted.length}):
                      </span>
                      <div className="text-[11px] font-mono text-white/75 truncate">
                        {publishResult.github.filesCommitted.join(', ')}
                      </div>
                    </div>
                  )}

                  {/* Vercel Deployment Indicator */}
                  {!skippedDuplicate && (
                    <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                      <span className="text-white/50">Vercel Build Status:</span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        {isTrackingDeployment ? (
                          <>
                            <Loader2 size={12} className="animate-spin text-[#FF7A00]" />
                            <span className="text-[#FF7A00]">Building &amp; Deploying...</span>
                          </>
                        ) : deploymentState === 'ready' ? (
                          <>
                            <CheckCircle2 size={12} className="text-green-400" />
                            <span className="text-green-400 font-semibold">Live on Production</span>
                          </>
                        ) : (
                          <span className="text-white/70">Dispatched (Building)</span>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/15 transition-colors"
                >
                  Done
                </button>
                <a
                  href={liveSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 rounded-xl bg-[#FF7A00] text-white font-bebas text-base tracking-widest hover:bg-[#FF8A1F] transition-all shadow-orange-glow flex items-center justify-center gap-2"
                >
                  <Globe size={15} />
                  <span>VISIT LIVE WEBSITE</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          )}

          {/* Step 4: Error View */}
          {publishStep === 'error' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/30 text-center">
                <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 mx-auto flex items-center justify-center mb-3">
                  <AlertCircle size={24} />
                </div>
                <h4 className="font-bebas text-2xl text-white tracking-wide">
                  PUBLISH ENCOUNTERED AN ISSUE
                </h4>
                <p className="text-xs text-red-300 mt-2 leading-relaxed">
                  {errorMessage}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-xs font-semibold transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleStartPublish}
                  className="px-6 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-base tracking-widest hover:bg-[#FF8A1F] transition-all shadow-orange-glow flex items-center gap-2"
                >
                  <RefreshCw size={14} />
                  <span>TRY AGAIN</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PublishModal;
