import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Palette,
  Image,
  Layers,
  Search,
  Eye,
  Settings,
  ChevronDown,
  User,
  BookOpen,
  Briefcase,
  GraduationCap,
  Sparkles,
  MessageSquare,
  Mail,
  FolderGit2,
  ExternalLink,
  LogOut,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';

const AdminSidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { logout, user } = useAuth();
  const { hasUnsavedChanges } = usePortfolio();
  const [contentOpen, setContentOpen] = useState(
    location.pathname.startsWith('/admin/content')
  );

  const contentSubLinks = [
    { name: 'Hero Section', path: '/admin/content/hero', icon: User },
    { name: 'About / Biography', path: '/admin/content/about', icon: BookOpen },
    { name: 'Skills & Toolkit', path: '/admin/content/skills', icon: Sparkles },
    { name: 'Projects Portfolio', path: '/admin/content/projects', icon: FolderGit2 },
    { name: 'Work Experience', path: '/admin/content/experience', icon: Briefcase },
    { name: 'Education', path: '/admin/content/education', icon: GraduationCap },
    { name: 'Services', path: '/admin/content/services', icon: Layers },
    { name: 'Testimonials', path: '/admin/content/testimonials', icon: MessageSquare },
    { name: 'Contact & Socials', path: '/admin/content/contact', icon: Mail },
  ];

  const mainLinks = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    { name: 'Website Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Design Customizer', path: '/admin/design', icon: Palette },
    { name: 'Media Library', path: '/admin/media', icon: Image },
    { name: 'Section Control', path: '/admin/sections', icon: Layers },
    { name: 'SEO Management', path: '/admin/seo', icon: Search },
    { name: 'Live Preview', path: '/admin/preview', icon: Eye },
    { name: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0A0A0A] border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Brand Logo & System Status */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center justify-between">
            <NavLink to="/admin" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A020F0] to-[#7312B5] flex items-center justify-center font-bebas text-xl text-white tracking-widest shadow-orange-glow shrink-0">
                AR
              </div>
              <div>
                <h1 className="font-bebas text-xl text-white tracking-wider leading-none">
                  PORTFOLIO CMS
                </h1>
                <span className="text-[10px] text-[#A020F0] uppercase tracking-widest font-semibold flex items-center gap-1.5 mt-0.5">
                  <ShieldCheck size={11} /> Admin Suite
                </span>
              </div>
            </NavLink>
          </div>
        </div>

        {/* Scrollable Nav Area */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5 custom-scrollbar">
          {/* Overview */}
          <NavLink
            to="/admin"
            end
            onClick={() => window.innerWidth < 1024 && onClose?.()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                isActive
                  ? 'bg-[#A020F0] text-white shadow-orange-glow'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <LayoutDashboard size={17} />
            <span>Overview</span>
          </NavLink>

          {/* Content Editor Accordion */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setContentOpen(!contentOpen)}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                location.pathname.startsWith('/admin/content')
                  ? 'text-[#A020F0] bg-[#A020F0]/10 border border-[#A020F0]/30'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText size={17} />
                <span>Content Editor</span>
              </div>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${contentOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {contentOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-white/10 space-y-1">
                {contentSubLinks.map((sub) => {
                  const SubIcon = sub.icon;
                  return (
                    <NavLink
                      key={sub.path}
                      to={sub.path}
                      onClick={() => window.innerWidth < 1024 && onClose?.()}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium tracking-wide transition-all ${
                          isActive
                            ? 'text-[#A020F0] bg-[#A020F0]/10 font-semibold'
                            : 'text-white/60 hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      <SubIcon size={14} className="shrink-0" />
                      <span>{sub.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>

          {/* Other Main Links */}
          <div className="pt-2 space-y-1 border-t border-white/5 my-2">
            {mainLinks.slice(1).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => window.innerWidth < 1024 && onClose?.()}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
                      isActive
                        ? 'bg-[#A020F0] text-white shadow-orange-glow'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <Icon size={17} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Footer: User profile, Live Site link, Logout */}
        <div className="p-4 border-t border-white/5 space-y-3 bg-[#0A0A0A]">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#A020F0]/40 text-xs text-white/80 hover:text-white transition-all group"
          >
            <span className="flex items-center gap-2 font-medium">
              <Eye size={14} className="text-[#A020F0]" />
              <span>Public Website</span>
            </span>
            <ExternalLink size={13} className="text-white/40 group-hover:text-white transition-colors" />
          </a>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user?.name?.[0] || 'A'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.name || 'Aravind Ramesh'}
                </p>
                <p className="text-[10px] text-white/40 truncate">
                  {user?.email || 'Admin'}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              title="Logout of admin"
              className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
