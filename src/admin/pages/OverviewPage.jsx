import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderGit2,
  Sparkles,
  Layers,
  MessageSquare,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Eye,
  Plus,
  ArrowRight,
  Palette,
  Image,
  Send,
  Clock,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const OverviewPage = () => {
  const { data, publish, isPublishing, hasUnsavedChanges } = usePortfolio();

  const projects = data?.projects || [];
  const skillsCount = (data?.skills || []).reduce((acc, cat) => acc + (cat.items?.length || 0), 0);
  const experiencesCount = (data?.experiences || []).length;
  const servicesCount = (data?.services || []).length;
  const testimonialsCount = (data?.testimonials || []).length;
  const settings = data?.settings || {};

  const hasPendingChanges = settings.hasUnpublishedChanges || hasUnsavedChanges;

  const statCards = [
    {
      title: 'TOTAL PROJECTS',
      value: projects.length,
      subtitle: `${projects.filter(p => p.category).length} categorized`,
      icon: FolderGit2,
      color: 'from-orange-500/20 to-orange-700/10',
      textColor: 'text-[#FF7A00]',
      link: '/admin/content/projects'
    },
    {
      title: 'SKILLS & TOOLS',
      value: skillsCount,
      subtitle: `${(data?.skills || []).length} skill categories`,
      icon: Sparkles,
      color: 'from-amber-500/20 to-amber-700/10',
      textColor: 'text-amber-400',
      link: '/admin/content/skills'
    },
    {
      title: 'SERVICES OFFERED',
      value: servicesCount,
      subtitle: 'Creative design solutions',
      icon: Layers,
      color: 'from-blue-500/20 to-blue-700/10',
      textColor: 'text-blue-400',
      link: '/admin/content/services'
    },
    {
      title: 'TESTIMONIALS',
      value: testimonialsCount,
      subtitle: 'Client feedback reviews',
      icon: MessageSquare,
      color: 'from-purple-500/20 to-purple-700/10',
      textColor: 'text-purple-400',
      link: '/admin/content/testimonials'
    },
  ];

  const quickActions = [
    { title: 'Add New Project', desc: 'Create a case study with images & tags', icon: Plus, link: '/admin/content/projects', primary: true },
    { title: 'Edit Hero Section', desc: 'Update headline, greeting & stats', icon: Sparkles, link: '/admin/content/hero' },
    { title: 'Media Manager', desc: 'Upload, replace and organize assets', icon: Image, link: '/admin/media' },
    { title: 'Theme Colors', desc: 'Tweak accent colors & background glows', icon: Palette, link: '/admin/design' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF7A00]/15 border border-[#FF7A00]/30 text-[#FF7A00] text-xs font-semibold uppercase tracking-wider mb-3">
            <span>Portfolio Dashboard v2.5</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide">
            WELCOME BACK, {data?.personalInfo?.name || 'ARAVIND RAMESH'}
          </h2>
          <p className="text-xs sm:text-sm text-white/60 max-w-xl font-light">
            Manage your case studies, biography, skill badges, theme accents, and publish updates live to your portfolio with zero code editing.
          </p>
        </div>

        {/* Status Callout Box */}
        <div className="relative z-10 shrink-0 w-full md:w-auto flex flex-col sm:flex-row items-stretch md:items-center gap-3">
          <Link
            to="/admin/preview"
            className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 text-white text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-all"
          >
            <Eye size={16} className="text-[#FF7A00]" />
            <span>Interactive Preview</span>
          </Link>

          <button
            onClick={() => publish()}
            disabled={isPublishing}
            className="px-6 py-3 rounded-2xl bg-[#FF7A00] text-white font-bebas text-lg tracking-widest hover:bg-[#FF8A1F] transition-all shadow-orange-glow flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send size={16} />
            <span>{isPublishing ? 'PUBLISHING...' : 'PUBLISH LIVE'}</span>
          </button>
        </div>

        {/* Ambient Corner Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF7A00]/10 rounded-full blur-[120px] pointer-events-none" />
      </div>

      {/* Draft vs Published Alert Bar if pending */}
      {hasPendingChanges && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-[#FF7A00]/10 border border-[#FF7A00]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5 text-[#FF7A00]">
            <AlertCircle size={18} className="shrink-0 animate-pulse" />
            <span className="font-medium text-white/90">
              You have <strong>unpublished draft changes</strong> pending. Your live public site is currently displaying the previous version.
            </span>
          </div>
          <button
            onClick={() => publish()}
            disabled={isPublishing}
            className="px-4 py-1.5 rounded-xl bg-[#FF7A00] text-white font-semibold text-xs shrink-0 self-start sm:self-auto hover:bg-[#FF8A1F] transition-colors"
          >
            Publish Now
          </button>
        </motion.div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              to={stat.link}
              className="glass-card p-6 rounded-3xl border border-white/10 hover:border-[#FF7A00]/40 transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase tracking-widest text-white/50 font-semibold font-mono">
                  {stat.title}
                </span>
                <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 group-hover:text-[#FF7A00] group-hover:border-[#FF7A00]/40 transition-colors">
                  <Icon size={18} />
                </div>
              </div>

              <div>
                <span className={`font-bebas text-5xl ${stat.textColor} leading-none block`}>
                  {stat.value}
                </span>
                <span className="text-xs text-white/40 font-light mt-1 block">
                  {stat.subtitle}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Middle Split: Quick Actions & Live Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Quick Actions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bebas text-2xl text-white tracking-wide">
              QUICK ACTIONS
            </h3>
            <span className="text-xs text-white/40">Shortcuts to frequent tasks</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.title}
                  to={act.link}
                  className="glass-card p-5 rounded-2xl border border-white/10 hover:border-[#FF7A00]/50 transition-all group flex flex-col justify-between min-h-[120px]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] flex items-center justify-center border border-[#FF7A00]/30 group-hover:bg-[#FF7A00] group-hover:text-white transition-colors">
                      <Icon size={18} />
                    </div>
                    <ArrowRight size={14} className="text-white/30 group-hover:text-[#FF7A00] group-hover:translate-x-1 transition-all" />
                  </div>

                  <div>
                    <h4 className="font-bebas text-xl text-white tracking-wide leading-tight group-hover:text-[#FF7A00] transition-colors">
                      {act.title}
                    </h4>
                    <p className="text-[11px] text-white/50 leading-relaxed font-light mt-0.5">
                      {act.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Column: Website Status & Recent Activity */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-bebas text-2xl text-white tracking-wide">
            WEBSITE STATUS & HEALTH
          </h3>

          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60">Deployment Status</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-400">
                <CheckCircle2 size={14} /> Operational
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60">Current Theme</span>
              <span className="text-xs font-semibold text-[#FF7A00]">
                {data?.design?.themePreset || 'Signature Luxury Orange'}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60">Featured Project Count</span>
              <span className="text-xs font-mono font-semibold text-white">
                {projects.length} Works
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60">Galaxy Animation</span>
              <span className="text-xs font-mono font-semibold text-white">
                {data?.design?.enableGalaxyAnimation ? 'Enabled (Active)' : 'Disabled'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-white/60">Public Site URL</span>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#FF7A00] hover:underline flex items-center gap-1 font-mono"
              >
                <span>/</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;
