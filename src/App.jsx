import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Lenis from 'lenis';

// Public pages & components
import Home from './pages/Home';
import ProjectDetails from './pages/ProjectDetails';
import CustomCursor from './components/CustomCursor';
import GalaxyBackground from './components/GalaxyBackground';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';

// Admin Architecture
import ProtectedRoute from './admin/components/ProtectedRoute';
import AdminLayout from './admin/AdminLayout';
import LoginPage from './admin/pages/LoginPage';
import OverviewPage from './admin/pages/OverviewPage';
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

  // Lenis Smooth Scroll Initialization for Public Website
  useEffect(() => {
    if (isAdmin) return; // Disable Lenis inside Admin Dashboard for snappy standard input/table scrolling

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

  // Apply custom design styling if configured
  const design = data?.design || {};

  return (
    <div
      className="relative bg-[#0B0B0B] text-white min-h-screen selection:bg-[#FF7A00] selection:text-white font-poppins"
      style={{
        '--color-primary': design.primaryColor || '#FF7A00',
        '--color-primary-bright': design.brightColor || '#FF8A1F',
        '--color-primary-dark': design.darkColor || '#C95F00',
        '--color-bg': design.bgColor || '#0B0B0B'
      }}
    >
      {/* Premium Smooth Custom Cursor (Only on Public site for optimal form UX in admin) */}
      {!isAdmin && design.enableCustomCursor !== false && <CustomCursor />}

      {/* Grain texture overlay */}
      {(!isAdmin && design.enableGrainOverlay !== false) && <div className="grain-overlay" />}

      {/* Galaxy Background */}
      {(!isAdmin && design.enableGalaxyAnimation !== false) && <GalaxyBackground />}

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
