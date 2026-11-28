import React, { useState } from 'react';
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
  Info
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

const SettingsPage = () => {
  const { data, updateData, saveDraft, resetToDefault, isSaving, showNotification } = usePortfolio();
  const { changePassword, user } = useAuth();

  const settings = data?.settings || {};

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passMessage, setPassMessage] = useState(null);

  // Reset modal state
  const [resetModalOpen, setResetModalOpen] = useState(false);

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
            <span className="text-xs text-white/50">Site &amp; Security</span>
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
        {/* Left: General & Security */}
        <div className="lg:col-span-7 space-y-6">
          {/* General Site Info */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              GENERAL WEBSITE INFORMATION
            </h3>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Portfolio Website Title
              </label>
              <input
                type="text"
                value={settings.siteName || ''}
                onChange={(e) => handleSettingsChange('siteName', e.target.value)}
                placeholder="Aravind Ramesh Portfolio"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Website Public URL
              </label>
              <input
                type="url"
                value={settings.siteUrl || ''}
                onChange={(e) => handleSettingsChange('siteUrl', e.target.value)}
                placeholder="http://localhost:5173"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF7A00]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                Admin Contact Email
              </label>
              <input
                type="email"
                value={settings.adminEmail || ''}
                onChange={(e) => handleSettingsChange('adminEmail', e.target.value)}
                placeholder="aravindmr1347@gmail.com"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
          </div>

          {/* Change Password */}
          <div className="glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-4">
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-[#FF7A00]" />
              <h3 className="font-bebas text-xl text-white tracking-wide">
                CHANGE ADMIN PASSWORD
              </h3>
            </div>

            {passMessage && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  passMessage.type === 'success'
                    ? 'bg-green-500/10 border border-green-500/30 text-green-300'
                    : 'bg-red-500/10 border border-red-500/30 text-red-300'
                }`}
              >
                <span>{passMessage.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 block mb-1.5 font-semibold">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF7A00]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={passLoading}
                  className="px-5 py-2.5 rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00] hover:text-white text-xs font-semibold tracking-wider uppercase transition-colors disabled:opacity-50"
                >
                  {passLoading ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right: Backup, Restore & Reset */}
        <div className="lg:col-span-5 space-y-6">
          {/* Data Backup & Restore */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <h3 className="font-bebas text-xl text-white tracking-wide border-b border-white/5 pb-3">
              BACKUP &amp; RESTORE
            </h3>

            <p className="text-xs text-white/50 leading-relaxed font-light">
              Export your entire portfolio content as a single JSON file or restore from a previous backup.
            </p>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <Download size={16} className="text-[#FF7A00]" />
                <span>Export Portfolio Backup (.json)</span>
              </button>

              <label className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer">
                <Upload size={16} className="text-[#FF7A00]" />
                <span>Import Backup from File</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Danger Zone: Reset to Factory Defaults */}
          <div className="glass-card p-6 rounded-3xl border border-red-500/20 space-y-4 bg-red-950/10">
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle size={18} />
              <h3 className="font-bebas text-xl tracking-wide">
                RESET TO DEFAULT DATA
              </h3>
            </div>

            <p className="text-xs text-white/60 leading-relaxed font-light">
              Restores the portfolio to the original factory default content from the initial setup. This will overwrite current draft and published states.
            </p>

            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="px-4 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white text-xs font-semibold transition-all"
            >
              Reset to Factory Initial State
            </button>
          </div>

          {/* Version & Info Card */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-[11px] text-white/40 font-mono space-y-1">
            <p>Portfolio Core: v{settings.version || '2.5.0'}</p>
            <p>Node Environment: v24.17.0</p>
            <p>Engine: Vite + React 18 + Tailwind</p>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      <ConfirmModal
        isOpen={resetModalOpen}
        title="Reset Portfolio to Initial Factory State?"
        message="This action will replace all current portfolio content, projects, and custom settings with the original factory defaults. Please make sure you have exported a backup if you wish to keep your changes."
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
