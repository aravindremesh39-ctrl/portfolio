import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { portfolioData as staticPortfolioData } from '../data/portfolioData';

const PortfolioContext = createContext(null);

export const PortfolioProvider = ({ children }) => {
  const [data, setData] = useState(staticPortfolioData);
  const [initialServerData, setInitialServerData] = useState(staticPortfolioData);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [notification, setNotification] = useState(null);

  // GitHub & Deployment State
  const [lastPublishResult, setLastPublishResult] = useState(null);
  const [githubStatus, setGithubStatus] = useState(null);
  const [deploymentStatus, setDeploymentStatus] = useState(null);
  const [isTrackingDeployment, setIsTrackingDeployment] = useState(false);

  // Check if current page is in preview mode (e.g. ?preview=true) or admin
  const isPreview = typeof window !== 'undefined' && window.location.search.includes('preview=true');
  const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  const showNotification = (message, type = 'success') => {
    setNotification({ id: Date.now(), message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const loadData = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const endpoint = isAdmin
        ? '/api/admin/portfolio/draft'
        : (isPreview ? '/api/portfolio?preview=true' : '/api/portfolio');

      const headers = {};
      if (token && (isAdmin || isPreview)) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(endpoint, { headers });
      if (res.ok) {
        const json = await res.json();
        // Merge with static data to guarantee all existing keys exist
        const merged = {
          ...staticPortfolioData,
          ...json,
          personalInfo: { ...staticPortfolioData.personalInfo, ...(json.personalInfo || {}) },
          about: { ...staticPortfolioData.about, ...(json.about || {}) },
          design: {
            primaryColor: '#FF7A00',
            brightColor: '#FF8A1F',
            darkColor: '#C95F00',
            bgColor: '#0B0B0B',
            cardBg: '#151515',
            enableGalaxyAnimation: true,
            enableCustomCursor: true,
            enableGrainOverlay: true,
            starDensity: 'minimal',
            themePreset: 'Signature Luxury Orange',
            ...(json.design || {})
          },
          sections: {
            hero: { visible: true, title: 'Hero', order: 1 },
            about: { visible: true, title: 'Biography', order: 2 },
            skills: { visible: true, title: 'Skills & Toolkit', order: 3 },
            experience: { visible: true, title: 'Experience & Education', order: 4 },
            services: { visible: false, title: 'Services', order: 5 },
            process: { visible: false, title: 'Process', order: 6 },
            projects: { visible: true, title: 'Selected Projects', order: 7 },
            testimonials: { visible: false, title: 'Testimonials', order: 8 },
            contact: { visible: true, title: 'Contact', order: 9 },
            ...(json.sections || {})
          },
          seo: {
            title: 'Aravind Ramesh | UI/UX Designer & Graphic Artist',
            description: 'Portfolio of Aravind Ramesh, UI/UX Designer and Graphic Artist.',
            keywords: 'UI/UX, Graphic Design, 3D Artist, Portfolio, Bengaluru',
            ogTitle: 'Aravind Ramesh • Creative Portfolio',
            ogDescription: 'I design beautiful digital experiences, modern interfaces, 3D graphics, and branding.',
            ogImage: '/assets/portrait.png',
            canonicalUrl: 'https://aravindramesh.design',
            ...(json.seo || {})
          },
          settings: {
            siteName: 'Aravind Ramesh Portfolio',
            siteUrl: 'http://localhost:5173',
            adminEmail: 'aravindmr1347@gmail.com',
            lastSaved: new Date().toISOString(),
            lastPublished: new Date().toISOString(),
            hasUnpublishedChanges: false,
            version: '2.5.0',
            ...(json.settings || {})
          }
        };
        setData(merged);
        setInitialServerData(merged);
        setHasUnsavedChanges(false);
      }
    } catch (err) {
      console.warn('Could not load portfolio data from API, using static fallback:', err.message);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isPreview]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Check GitHub Connection Status
  const checkGithubStatus = useCallback(async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) return null;
    try {
      const res = await fetch('/api/admin/github/status', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setGithubStatus(json);
        return json;
      }
    } catch (_) {}
    return null;
  }, []);

  // Check Vercel Deployment Status
  const checkDeploymentStatus = useCallback(async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) return null;
    try {
      const res = await fetch('/api/admin/github/deployment', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setDeploymentStatus(json);
        return json;
      }
    } catch (_) {}
    return null;
  }, []);

  // Fetch GitHub status on mount if admin
  useEffect(() => {
    if (isAdmin) {
      checkGithubStatus();
    }
  }, [isAdmin, checkGithubStatus]);

  // Update in-memory draft state
  const updateData = (updater) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      setHasUnsavedChanges(true);
      return next;
    });
  };

  // Save current state to server as draft
  const saveDraft = async (customData = null) => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem('admin_token');
      const payload = customData || data;

      const res = await fetch('/api/admin/portfolio/save-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save draft');
      }

      const resData = await res.json();
      setData(resData.data);
      setInitialServerData(resData.data);
      setHasUnsavedChanges(false);
      showNotification('Draft changes saved successfully!', 'success');
      return resData.data;
    } catch (err) {
      showNotification(`Save Error: ${err.message}`, 'error');
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  // Publish draft to production and push to GitHub
  const publish = async (options = {}) => {
    setIsPublishing(true);
    try {
      // First save any current changes to draft
      await saveDraft();

      const commitMessage = typeof options === 'string'
        ? options
        : (options?.commitMessage || 'Update portfolio content from admin dashboard');

      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/portfolio/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ commitMessage })
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to publish changes');
      }

      const resData = await res.json();
      setData(resData.data);
      setInitialServerData(resData.data);
      setHasUnsavedChanges(false);
      setLastPublishResult(resData);

      if (resData.github) {
        showNotification(`🚀 Committed to GitHub [${resData.github.commitSha}]! Vercel build triggered.`, 'success');
        // Start polling deployment status
        pollDeploymentStatus();
      } else if (resData.githubError) {
        showNotification(`Saved locally. GitHub sync error: ${resData.githubError}`, 'warning');
      } else {
        showNotification('Saved locally. Add GITHUB_TOKEN to enable automatic Vercel deployments.', 'success');
      }

      return resData;
    } catch (err) {
      showNotification(`Publish Error: ${err.message}`, 'error');
      throw err;
    } finally {
      setIsPublishing(false);
    }
  };

  // Poll deployment status for up to 2 minutes
  const pollDeploymentStatus = async () => {
    setIsTrackingDeployment(true);
    let attempts = 0;
    const maxAttempts = 24; // 24 * 5s = 120s

    const interval = setInterval(async () => {
      attempts++;
      const status = await checkDeploymentStatus();
      const state = status?.deployment?.state;

      if (state === 'ready') {
        showNotification('🎉 Vercel deployment completed! Your changes are now live.', 'success');
        setIsTrackingDeployment(false);
        clearInterval(interval);
      } else if (state === 'failed' || state === 'error') {
        showNotification('⚠️ Vercel deployment reported an issue. Check your Vercel logs.', 'warning');
        setIsTrackingDeployment(false);
        clearInterval(interval);
      } else if (attempts >= maxAttempts) {
        setIsTrackingDeployment(false);
        clearInterval(interval);
      }
    }, 5000);
  };

  // Revert draft changes back to published
  const revertDraft = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/portfolio/revert', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const resData = await res.json();
        setData(resData.data);
        setInitialServerData(resData.data);
        setHasUnsavedChanges(false);
        showNotification('Draft reverted to published state', 'success');
      }
    } catch (err) {
      showNotification(`Revert Error: ${err.message}`, 'error');
    }
  };

  // Factory reset to default data
  const resetToDefault = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/portfolio/reset-default', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const resData = await res.json();
        setData(resData.data);
        setInitialServerData(resData.data);
        setHasUnsavedChanges(false);
        showNotification('Portfolio reset to defaults successfully', 'success');
      }
    } catch (err) {
      showNotification(`Reset Error: ${err.message}`, 'error');
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        hasUnsavedChanges,
        isSaving,
        isPublishing,
        notification,
        lastPublishResult,
        githubStatus,
        deploymentStatus,
        isTrackingDeployment,
        checkGithubStatus,
        checkDeploymentStatus,
        updateData,
        saveDraft,
        publish,
        revertDraft,
        resetToDefault,
        refreshData: loadData,
        showNotification
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    // If used outside provider, return static data as safe fallback
    return {
      data: staticPortfolioData,
      loading: false,
      hasUnsavedChanges: false,
      isSaving: false,
      isPublishing: false,
      notification: null,
      lastPublishResult: null,
      githubStatus: null,
      deploymentStatus: null,
      isTrackingDeployment: false,
      checkGithubStatus: async () => null,
      checkDeploymentStatus: async () => null,
      updateData: () => {},
      saveDraft: async () => {},
      publish: async () => {},
      revertDraft: async () => {},
      resetToDefault: async () => {},
      refreshData: () => {}
    };
  }
  return context;
};
