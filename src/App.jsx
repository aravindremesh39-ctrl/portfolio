import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Lenis from 'lenis';

// Public pages & components
import Home from './pages/Home';
import ProjectDetails from './pages/ProjectDetails';
import CustomCursor from './components/CustomCursor';
import GalaxyBackground from './components/GalaxyBackground';
import VisitorTracker from './components/VisitorTracker';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { applyThemeToDocument } from './utils/themeUtils';

// Admin Architecture
import ProtectedRoute from './admin/components/ProtectedRoute';
import AdminLayout from './admin/AdminLayout';
import LoginPage from './admin/pages/LoginPage';
import OverviewPage from './admin/pages/OverviewPage';
import AnalyticsPage from './admin/pages/AnalyticsPage';
import DesignCustomizationPage from './admin/pages/DesignCustomizationPage';
import MediaLibraryPage from './admin/pages/MediaLibraryPage';
import SectionManagementPage from './admin/pages/SectionManagementPage';
import SeoPage from './admin/pages/SeoPage';
import LivePreviewPage from './admin/pages/LivePreviewPage';
import SettingsPage from './admin/pages/SettingsPage';

// Admin Content Editors
import HeroEditor from './admin/pages/ContentEditor/HeroEditor';
import AboutEditor from './admin/pages/ContentEditor/AboutEditor';
import SkillsEditor from './admin/pages/ContentEditor/SkillsEditor';
import ProjectsEditor from './admin/pages/ContentEditor/ProjectsEditor';
import ExperienceEditor from './admin/pages/ContentEditor/ExperienceEditor';
import EducationEditor from './admin/pages/ContentEditor/EducationEditor';
import ServicesEditor from './admin/pages/ContentEditor/ServicesEditor';
import TestimonialsEditor from './admin/pages/ContentEditor/TestimonialsEditor';
import ContactEditor from './admin/pages/ContentEditor/ContactEditor';

// Main Application Content & Routing
const AppContent = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const { data } = usePortfolio();
  const design = data?.design || {};
  const seo = data?.seo || {};

  // Sync dynamic theme colors to :root CSS custom properties immediately
  useEffect(() => {
    applyThemeToDocument(design, isAdmin);
  }, [design, isAdmin]);

  // Sync dynamic SEO document title and meta description on public pages
  useEffect(() => {
    if (isAdmin) {
      document.title = 'Portfolio Admin CMS | Aravind Ramesh';
      return;
    }
    if (seo.title) {
      document.title = seo.title;
    }
    if (seo.description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', seo.description);
    }
  }, [seo.title, seo.description, isAdmin]);

  // Lenis Smooth Scroll Initialization for Public Website
  useEffect(() => {
    if (isAdmin) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, [isAdmin]);

  return (
    <div
      className={`relative text-white min-h-screen font-poppins ${
        isAdmin
          ? 'bg-[#050505] selection:bg-[#A020F0] selection:text-white'
          : 'bg-darkBg selection:bg-accentOrange selection:text-white'
      }`}
    >
      {/* Premium Smooth Custom Cursor (Only on Public site for optimal form UX in admin) */}
      {!isAdmin && design.enableCustomCursor !== false && <CustomCursor />}

      {/* Grain texture overlay */}
      {(!isAdmin && design.enableGrainOverlay !== false) && <div className="grain-overlay" />}

      {/* Galaxy Background */}
      {(!isAdmin && design.enableGalaxyAnimation !== false) && <GalaxyBackground />}

      {/* Privacy-Conscious Public Visitor Analytics Tracker */}
      <VisitorTracker />

      {/* Routes Viewport */}
      <Routes location={location} key={location.pathname}>
        {/* Public Website Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectDetails />} />

        {/* Admin Login Route */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Protected Admin Suite Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            {/* 1. Dashboard Overview */}
            <Route index element={<OverviewPage />} />

            {/* Website Analytics */}
            <Route path="analytics" element={<AnalyticsPage />} />

            {/* 2. Content Editors */}
            <Route path="content/hero" element={<HeroEditor />} />
            <Route path="content/about" element={<AboutEditor />} />
            <Route path="content/skills" element={<SkillsEditor />} />
            <Route path="content/projects" element={<ProjectsEditor />} />
            <Route path="content/experience" element={<ExperienceEditor />} />
            <Route path="content/education" element={<EducationEditor />} />
            <Route path="content/services" element={<ServicesEditor />} />
            <Route path="content/testimonials" element={<TestimonialsEditor />} />
            <Route path="content/contact" element={<ContactEditor />} />

            {/* 3. Design Customizer */}
            <Route path="design" element={<DesignCustomizationPage />} />

            {/* 4. Media Library */}
            <Route path="media" element={<MediaLibraryPage />} />

            {/* 5. Section Reorder & Visibility */}
            <Route path="sections" element={<SectionManagementPage />} />

            {/* 6. SEO Management */}
            <Route path="seo" element={<SeoPage />} />

            {/* 7. Real-Time Viewport Simulator */}
            <Route path="preview" element={<LivePreviewPage />} />

            {/* 8. Settings & Backup */}
            <Route path="settings" element={<SettingsPage />} />

            {/* Fallback to Overview */}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>

        {/* Catch-all route redirects to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <PortfolioProvider>
          <AppContent />
        </PortfolioProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
