import React, { useState } from 'react';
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
  ShieldAlert,
  Github,
  GitBranch
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import PublishModal from '../components/PublishModal';

const OverviewPage = () => {
  const { data, isPublishing, hasUnsavedChanges, githubStatus, deploymentStatus } = usePortfolio();
  const [publishModalOpen, setPublishModalOpen] = useState(false);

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
      textColor: 'text-[#A020F0]',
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
      subtitle: 'Client feedback & reviews',
      icon: MessageSquare,
      color: 'from-emerald-500/20 to-emerald-700/10',
      textColor: 'text-emerald-400',
      link: '/admin/content/testimonials'
    }
  ];

  const quickActions = [
    {
      title: 'Add New Project',
      desc: 'Create a case study with images, tags, and category',
      link: '/admin/content/projects',
      icon: Plus
    },
    {
      title: 'Edit Hero & Bio',
      desc: 'Customize intro headline, greeting, roles, and stats',
      link: '/admin/content/hero',
      icon: Sparkles
    },
    {
      title: 'Upload Media Files',
      desc: 'Add project screenshots & assets to public library',
      link: '/admin/media',
      icon: Image
    },
    {
      title: 'Customize Theme Colors',
      desc: 'Adjust primary orange tones and background styling',
      link: '/admin/design',
      icon: Palette
    }
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Executive Dashboard</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/50">CMS v2.5.0</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl lg:text-5xl text-white tracking-wide leading-none">
            WELCOME BACK, ARAVIND
          </h2>
          <p className="text-xs sm:text-sm text-white/60 font-light mt-1">
            Manage your portfolio content, projects, media assets, and trigger automatic Vercel deployments.
          </p>
        </div>

        {/* View Public Website Link Button */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin/preview"
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Eye size={15} className="text-[#A020F0]" />
            <span>Interactive Preview</span>
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* Draft vs Published Alert Bar if pending */}
      {hasPendingChanges && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-[#A020F0]/10 border border-[#A020F0]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5 text-[#A020F0]">
            <AlertCircle size={18} className="shrink-0 animate-pulse" />
            <span className="font-medium text-white/90">
              You have <strong>unpublished draft changes</strong> pending. Your live public site is currently displaying the previous version.
            </span>
          </div>
          <button
            onClick={() => setPublishModalOpen(true)}
            disabled={isPublishing}
            className="px-4 py-2 rounded-xl bg-[#A020F0] text-white font-bebas text-sm tracking-wider shrink-0 self-start sm:self-auto hover:bg-[#B84DFF] transition-all shadow-orange-glow flex items-center gap-1.5"
          >
            <Send size={13} />
            <span>PUBLISH LIVE NOW</span>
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
              className="glass-card p-6 rounded-3xl border border-white/10 hover:border-[#A020F0]/40 transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase tracking-widest text-white/50 font-semibold font-mono">
                  {stat.title}
                </span>
                <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 group-hover:text-[#A020F0] group-hover:border-[#A020F0]/40 transition-colors">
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
                  className="glass-card p-5 rounded-3xl border border-white/10 hover:border-[#A020F0]/40 transition-all flex flex-col justify-between group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 group-hover:text-[#A020F0] group-hover:border-[#A020F0]/40 transition-colors">
                      <Icon size={18} />
                    </div>
                    <ArrowRight size={14} className="text-white/30 group-hover:text-[#A020F0] group-hover:translate-x-1 transition-all" />
                  </div>

                  <div>
                    <h4 className="font-bebas text-xl text-white tracking-wide leading-tight group-hover:text-[#A020F0] transition-colors">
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
            {/* GitHub Connection */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60 flex items-center gap-1.5">
                <Github size={13} className="text-[#A020F0]" /> GitHub Repository
              </span>
              <span className="text-xs font-mono font-semibold text-white/80">
                {githubStatus?.repo?.fullName || 'aravindremesh39-ctrl/portfolio'}
              </span>
            </div>

            {/* Vercel Deployment Status */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60">Vercel Deployment</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-400">
                <CheckCircle2 size={14} /> Operational
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs text-white/60">Current Theme</span>
              <span className="text-xs font-semibold text-[#A020F0]">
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
                className="text-xs text-[#A020F0] hover:underline flex items-center gap-1 font-mono"
              >
                <span>/</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Publish Modal */}
      <PublishModal
        isOpen={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
      />
    </div>
  );
};

export default OverviewPage;
