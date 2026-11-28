import React, { useState, useEffect } from 'react';
import {
  Settings,
  Lock,
  Download,
  Upload,
  RotateCcw,
  Shield,
  Save,
  Check,
  AlertTriangle,
  Info,
  GitBranch,
  Github,
  Key,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

const SettingsPage = () => {
  const {
    data,
    updateData,
    saveDraft,
    resetToDefault,
    isSaving,
    showNotification,
    githubStatus,
    checkGithubStatus
  } = usePortfolio();

  const { changePassword } = useAuth();
  const settings = data?.settings || {};

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passMessage, setPassMessage] = useState(null);

  // GitHub Settings State
  const [ghToken, setGhToken] = useState('');
  const [ghOwner, setGhOwner] = useState('aravindremesh39-ctrl');
  const [ghRepo, setGhRepo] = useState('portfolio');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghTesting, setGhTesting] = useState(false);
  const [ghResult, setGhResult] = useState(null);
  const [showToken, setShowToken] = useState(false);

  // AI Gemini Config State
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiSaving, setAiSaving] = useState(false);

  // Reset modal state
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    checkGithubStatus().then(res => {
      if (res?.config) {
        if (res.config.owner) setGhOwner(res.config.owner);
        if (res.config.repo) setGhRepo(res.config.repo);
        if (res.config.branch) setGhBranch(res.config.branch);
      }
    });
    const token = localStorage.getItem('admin_token');
    if (token) {
      fetch('/api/admin/ai/status', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(d => { if (d) setAiConfigured(!!d.configured); })
        .catch(() => {});
    }
  }, [checkGithubStatus]);

  const handleSaveAiConfig = async (e) => {
    e.preventDefault();
    setAiSaving(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/ai/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ apiKey: aiApiKey })
      });
      const json = await res.json();
      setAiConfigured(!!json.configured);
      setAiApiKey('');
      showNotification(
        json.configured ? 'Gemini AI API key saved securely!' : 'Gemini API key cleared.',
        'success'
      );
    } catch (err) {
      showNotification(`AI Config Error: ${err.message}`, 'error');
    } finally {
      setAiSaving(false);
    }
  };

  const handleSettingsChange = (field, val) => {
    updateData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [field]: val
      }
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMessage(null);

    if (newPassword !== confirmPassword) {
      setPassMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (newPassword.length < 6) {
      setPassMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    setPassLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPassMessage({ type: 'success', text: 'Admin password updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassMessage({ type: 'error', text: err.message || 'Failed to update password' });
    } finally {
      setPassLoading(false);
    }
  };

  const handleSaveGithubConfig = async (e) => {
    e.preventDefault();
    setGhTesting(true);
    setGhResult(null);

    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/github/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          token: ghToken,
          owner: ghOwner,
          repo: ghRepo,
          branch: ghBranch
        })
      });

      const data = await res.json();
      if (data.connection) {
        setGhResult(data.connection);
        if (data.connection.connected) {
          showNotification('GitHub connection verified and saved!', 'success');
        } else {
          showNotification(data.connection.error || 'Connection failed', 'warning');
        }
      }
      checkGithubStatus();
    } catch (err) {
      setGhResult({ connected: false, error: err.message });
      showNotification(`GitHub Config Error: ${err.message}`, 'error');
    } finally {
      setGhTesting(false);
    }
  };

  const handleExportBackup = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotification('Backup JSON exported successfully', 'success');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.personalInfo || !parsed.projects) {
          throw new Error('Invalid portfolio backup JSON format');
        }

        const token = localStorage.getItem('admin_token');
        const res = await fetch('/api/admin/import', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(parsed)
        });

        if (!res.ok) throw new Error('Server import failed');
        const resData = await res.json();
        updateData(resData.data);
        showNotification('Backup imported into active draft!', 'success');
      } catch (err) {
        showNotification(`Import failed: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleResetConfirm = async () => {
    try {
      await resetToDefault();
      setResetModalOpen(false);
    } catch (_) {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#FF7A00] font-semibold">Configuration</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">Site, GitHub &amp; Security</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
            SYSTEM SETTINGS
          </h2>
        </div>

        <button
          type="button"
          onClick={() => saveDraft()}
          disabled={isSaving}
          className="px-5 py-2.5 rounded-xl bg-[#FF7A00] text-white font-bebas text-sm tracking-wider hover:bg-[#FF8A1F] transition-all flex items-center gap-2 shadow-orange-glow disabled:opacity-50"
        >
          <Save size={15} />
          <span>{isSaving ? 'SAVING...' : 'SAVE SETTINGS'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: General & GitHub Deployment */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* GitHub + Vercel Publishing Settings */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2.5">
                <Github size={20} className="text-[#FF7A00]" />
                <h3 className="font-bebas text-xl text-white tracking-wide">
                  GITHUB + VERCEL AUTOMATED PUBLISHING
                </h3>
              </div>

              {githubStatus?.connected ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-green-500/15 text-green-400 border border-green-500/30">
                  <CheckCircle2 size={12} /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <AlertCircle size={12} /> Setup Required
                </span>
              )}
            </div>

            <p className="text-xs text-white/60 leading-relaxed font-light">
              Connecting your GitHub token allows the admin dashboard to commit content directly to your <code className="bg-white/5 text-white/90 px-1.5 py-0.5 rounded font-mono">portfolio</code> repository. GitHub automatically triggers Vercel to rebuild and publish your live portfolio.
            </p>

            <form onSubmit={handleSaveGithubConfig} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] uppercase tracking-widest text-white/60 font-semibold flex items-center gap-1.5">
                    <Key size={12} className="text-[#FF7A00]" />
                    GitHub Personal Access Token (PAT)
                  </label>
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo&description=Portfolio+Admin+CMS"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-[#FF7A00] hover:underline flex items-center gap-1"
                  >
                    <span>Generate token on GitHub</span>
                    <ExternalLink size={10} />
                  </a>
                </div>

                <div className="relative">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                    placeholder={githubStatus?.connected ? '•••••••••••••••••••••••• (Configured)' : 'ghp_xxxxxxxxxxxxxxxxxxxx'}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none font-mono transition-colors pr-20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-white/40 hover:text-white transition-colors"
                  >
                    {showToken ? 'Hide' : 'Show'}
                  </button>
                </div>
                <span className="text-[10px] text-white/40 block mt-1">
                  Stored securely in your local <code className="font-mono text-white/60">.env</code> file or Vercel Environment Variables. Never exposed to browser visitors.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/60 font-semibold mb-1">
                    GitHub Owner
                  </label>
                  <input
                    type="text"
                    value={ghOwner}
                    onChange={(e) => setGhOwner(e.target.value)}
                    placeholder="aravindremesh39-ctrl"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-[#FF7A00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/60 font-semibold mb-1">
                    Repository Name
                  </label>
                  <input
                    type="text"
                    value={ghRepo}
                    onChange={(e) => setGhRepo(e.target.value)}
                    placeholder="portfolio"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-[#FF7A00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/60 font-semibold mb-1">
                    Deployment Branch
                  </label>
                  <input
                    type="text"
                    value={ghBranch}
                    onChange={(e) => setGhBranch(e.target.value)}
                    placeholder="main"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-[#FF7A00] focus:outline-none"
                  />
                </div>
              </div>

              {/* Status Test Result */}
              {ghResult && (
                <div
                  className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${
                    ghResult.connected
                      ? 'bg-green-500/10 border border-green-500/30 text-green-300'
                      : 'bg-red-500/10 border border-red-500/30 text-red-300'
                  }`}
                >
                  {ghResult.connected ? (
                    <CheckCircle2 size={16} className="text-green-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    {ghResult.connected ? (
                      <div>
                        <strong>Connection Successful!</strong> Connected to {ghResult.repo?.fullName} as <strong>@{ghResult.user?.login}</strong>. Ready for 1-click publishing.
                      </div>
                    ) : (
                      <div>
                        <strong>Connection Error:</strong> {ghResult.error}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <a
                  href="https://vercel.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#FF7A00] hover:underline flex items-center gap-1"
                >
                  <span>Open Vercel Project</span>
                  <ExternalLink size={12} />
                </a>

                <button
                  type="submit"
                  disabled={ghTesting}
                  className="px-5 py-2 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  <RefreshCw size={13} className={ghTesting ? 'animate-spin' : ''} />
                  <span>{ghTesting ? 'Verifying...' : 'Save & Test Connection'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* General Site Information */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              GENERAL WEBSITE INFORMATION
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">
                  Portfolio Site Name
                </label>
                <input
                  type="text"
                  value={settings.siteName || ''}
                  onChange={(e) => handleSettingsChange('siteName', e.target.value)}
                  placeholder="Aravind Ramesh Portfolio"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">
                  Live Public Site URL
                </label>
                <input
                  type="text"
                  value={settings.siteUrl || ''}
                  onChange={(e) => handleSettingsChange('siteUrl', e.target.value)}
                  placeholder="https://aravindramesh.design"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">
                Admin Notification Email
              </label>
              <input
                type="email"
                value={settings.adminEmail || ''}
                onChange={(e) => handleSettingsChange('adminEmail', e.target.value)}
                placeholder="aravindmr1347@gmail.com"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none"
              />
            </div>
          </div>

          {/* AI Project Generator Settings */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} className="text-[#FF7A00]" />
                <h3 className="font-bebas text-xl text-white tracking-wide">
                  AI PROJECT GENERATOR (GEMINI)
                </h3>
              </div>

              {aiConfigured ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-green-500/15 text-green-400 border border-green-500/30">
                  <CheckCircle2 size={12} /> Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-white/5 text-white/50 border border-white/10">
                  Not Set
                </span>
              )}
            </div>

            <p className="text-xs text-white/60 leading-relaxed font-light">
              Powers the <strong>"Generate with AI"</strong> button in the Project Editor to analyze uploaded project images and generate titles, descriptions, categories, and tags.
            </p>

            <form onSubmit={handleSaveAiConfig} className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] uppercase tracking-wider text-white/60 font-semibold">
                  Google Gemini API Key
                </label>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-[#FF7A00] hover:underline flex items-center gap-1"
                >
                  <span>Get API Key</span>
                  <ExternalLink size={10} />
                </a>
              </div>

              <div className="flex gap-2">
                <input
                  type="password"
                  value={aiApiKey}
                  onChange={(e) => setAiApiKey(e.target.value)}
                  placeholder={aiConfigured ? '•••••••••••••••••••••••• (Configured)' : 'AIza...'}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-[#FF7A00] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={aiSaving}
                  className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 text-white text-xs font-semibold transition-all disabled:opacity-50"
                >
                  {aiSaving ? 'Saving...' : 'Save Key'}
                </button>
              </div>
              <span className="text-[10px] text-white/40 block">
                Stored server-side only (in <code className="font-mono">.env</code> / Vercel <code className="font-mono">GEMINI_API_KEY</code>). Never exposed to visitors.
              </span>
            </form>
          </div>

          {/* Security & Password */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Shield size={18} className="text-[#FF7A00]" />
              <h3 className="font-bebas text-xl text-white tracking-wide">
                ADMIN ACCESS &amp; CREDENTIALS
              </h3>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter existing password"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password"
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs placeholder-white/30 focus:border-[#FF7A00] focus:outline-none"
                  />
                </div>
              </div>

              {passMessage && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    passMessage.type === 'success'
                      ? 'bg-green-500/15 border border-green-500/30 text-green-300'
                      : 'bg-red-500/15 border border-red-500/30 text-red-300'
                  }`}
                >
                  {passMessage.type === 'success' ? <Check size={14} /> : <AlertTriangle size={14} />}
                  <span>{passMessage.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={passLoading}
                className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
              >
                <Lock size={14} />
                <span>{passLoading ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Backup & Danger Zone */}
        <div className="lg:col-span-5 space-y-6">
          {/* Backup & Restore */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-5">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              BACKUP &amp; DATA RESTORE
            </h3>

            <p className="text-xs text-white/60 leading-relaxed font-light">
              Export your complete portfolio data as a JSON file, or restore from a previous backup.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:border-[#FF7A00]/40 text-white text-xs font-medium flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Download size={16} className="text-[#FF7A00]" />
                  <span>Export Backup (JSON)</span>
                </div>
                <span className="text-[10px] text-white/40 group-hover:text-white">Download</span>
              </button>

              <label className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:border-[#FF7A00]/40 text-white text-xs font-medium flex items-center justify-between group cursor-pointer transition-colors">
                <div className="flex items-center gap-2.5">
                  <Upload size={16} className="text-[#FF7A00]" />
                  <span>Import Backup (JSON)</span>
                </div>
                <span className="text-[10px] text-white/40 group-hover:text-white">Upload File</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-red-500/20 space-y-4 bg-red-950/10">
            <div className="flex items-center gap-2 border-b border-red-500/10 pb-3">
              <AlertTriangle size={18} className="text-red-400" />
              <h3 className="font-bebas text-xl text-red-400 tracking-wide">
                DANGER ZONE
              </h3>
            </div>

            <p className="text-xs text-white/60 leading-relaxed font-light">
              Resetting will revert your portfolio content, projects, and settings back to the initial default state.
            </p>

            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-red-500/15 border border-red-500/30 hover:bg-red-500/25 text-red-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw size={14} />
              <span>Reset to Default Content</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={resetModalOpen}
        title="Reset Portfolio to Defaults?"
        message="This action will erase any custom edits and restore the original portfolio data. It is strongly recommended to export a backup before continuing."
        confirmText="Yes, Reset Everything"
        cancelText="Cancel"
        isDanger={true}
        onConfirm={handleResetConfirm}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
};

export default SettingsPage;
