import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ExternalLink, Sparkles, ChevronLeft, ChevronRight,
  Image, PenTool, Film, Video, Sliders, Figma, Box, Cpu, Layout
} from 'lucide-react';
import ImageLightbox from '../components/ImageLightbox';
import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { portfolioData } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { getCoverList, getCoverUrl, getVideoMimeType, isVideoProject, isVideoUrl } from '../utils/mediaUtils';

const toolIconMap = {
  "Adobe Photoshop": <Image size={18} />,
  "Adobe Illustrator": <PenTool size={18} />,
  "Adobe XD": <Figma size={18} />,
  "Adobe After Effects": <Film size={18} />,
  "Adobe Premiere Pro": <Video size={18} />,
  "Adobe Lightroom": <Sliders size={18} />,
  "Figma": <Figma size={18} />,
  "Canva": <Sparkles size={18} />,
  "Blender": <Box size={18} />,
  "Autodesk Maya (3D Maya)": <Cpu size={18} />,
  "UI/UX": <Layout size={18} />
};

const ProjectDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [lightboxImage, setLightboxImage] = useState(null);

  const { data } = usePortfolio();
  const projects = data?.projects || portfolioData.projects;

  const decodedSlug = useMemo(() => {
    try {
      return decodeURIComponent(slug || '');
    } catch (_) {
      return slug || '';
    }
  }, [slug]);

  const projectIndex = projects.findIndex(
    (p) => p.slug === slug || p.slug === decodedSlug
  );
  const project = projects[projectIndex];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const handleBackToProjects = (e) => {
    e.preventDefault();
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById('projects');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  if (!project) {
    return (
      <div className="min-h-screen text-white flex flex-col items-center justify-center p-6 text-center">
        <h2 className="font-bebas text-5xl text-accentOrange mb-4">PROJECT NOT FOUND</h2>
        <p className="text-sm text-white/60 mb-8">The project case study you are looking for does not exist.</p>
        <Link
          to="/"
          className="px-8 py-3.5 rounded-full bg-accentOrange text-white font-bebas text-lg tracking-widest hover:bg-accentOrangeBright transition-colors"
        >
          BACK TO PORTFOLIO
        </Link>
      </div>
    );
  }

  const prevProject = projects[(projectIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(projectIndex + 1) % projects.length];

  // Score related projects by matching category (+3) and matching tech/tags (+1 each)
  const relatedProjects = useMemo(() => {
    const currentTechSet = new Set((project.tech || []).map((t) => t.toLowerCase()));
    return projects
      .filter((p) => p.slug !== project.slug)
      .map((candidate) => {
        let score = 0;
        if (candidate.category === project.category) score += 3;
        (candidate.tech || []).forEach((t) => {
          if (currentTechSet.has(t.toLowerCase())) score += 1;
        });
        return { candidate, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.candidate);
  }, [projects, project]);

  const coverItems = getCoverList(project.coverImage);
  const galleryItems = (project.gallery || []).filter(
    (g) => typeof g === 'string' && g.trim().length > 0 && !g.endsWith('.jp')
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen text-white selection:bg-accentOrange selection:text-white font-poppins relative"
    >
      {/* Background Radial Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-accentOrange/10 rounded-full blur-[180px] pointer-events-none z-0" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-darkBg/80 backdrop-blur-xl border-b border-white/10 py-4 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a
            href="/#projects"
            onClick={handleBackToProjects}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/70 hover:text-accentOrange transition-colors group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span>BACK TO PROJECTS</span>
          </a>

          <Link to="/" className="font-bebas text-xl text-white tracking-widest hover:text-accentOrange transition-colors">
            {data?.personalInfo?.name || 'ARAVIND RAMESH'}
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-12 space-y-16">

        {/* ================= HERO SECTION ================= */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-accentOrange/20 text-accentOrange border border-accentOrange/40 text-xs font-semibold uppercase tracking-widest">
              {project.category}
            </span>
            {project.year && (
              <span className="text-xs text-white/40 font-mono">
                YEAR: {project.year}
              </span>
            )}
            {project.client && (
              <span className="text-xs text-white/50 font-mono">
                • {project.client}
              </span>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-bebas text-4xl sm:text-6xl md:text-7xl text-white tracking-tight leading-[0.95]">
              {project.title}
            </h1>

            {(project.liveUrl || project.behance_url) && (
              <a
                href={project.liveUrl || project.behance_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accentOrange text-white font-bebas text-base tracking-widest hover:bg-accentOrangeBright transition-all shadow-orange-glow shrink-0 self-start md:self-auto"
              >
                <span>LIVE PREVIEW</span>
                <ExternalLink size={15} />
              </a>
            )}
          </div>

          <p className="text-base sm:text-lg text-white/70 max-w-3xl leading-relaxed font-light">
            {project.description}
          </p>

          {/* Cover Images / Videos */}
          {coverItems.map((item, idx) => {
            const isVid = project.type === 'video' || isVideoUrl(item);
            return (
              <div
                key={`${item}-${idx}`}
                className={`relative ${isVid ? 'h-[360px] sm:h-[480px]' : 'h-[300px] sm:h-[420px]'} w-full rounded-3xl overflow-hidden border border-white/10 shadow-glass group ${isVid ? '' : 'cursor-zoom-in'}`}
                onClick={() => {
                  if (!isVid) setLightboxImage(item);
                }}
              >
                {isVid ? (
                  <video
                    key={item}
                    src={item}
                    className="w-full h-full object-contain bg-black/70 relative z-20"
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                  >
                    <source src={item} type={getVideoMimeType(item)} />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <img
                    src={item}
                    alt={project.title}
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                )}

                {!isVid && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-darkBg via-transparent to-transparent opacity-60 pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none">
                      <div className="px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm">
                        Click to Zoom
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* ================= TOOLS USED BADGES ================= */}
        {(project.tech || []).length > 0 && (
          <div className="space-y-3">
            <span className="text-xs uppercase tracking-widest font-semibold text-white/50 block">SOFTWARE &amp; TOOLS USED</span>
            <div className="flex flex-wrap gap-3">
              {project.tech.map((tool) => (
                <div
                  key={tool}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-xs font-semibold text-white/90 hover:border-accentOrange/50 transition-colors"
                >
                  <span className="text-accentOrange">{toolIconMap[tool] || <Sparkles size={16} />}</span>
                  <span>{tool}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= PROJECT OVERVIEW & NARRATIVE ================= */}
        <div className="glass-card p-6 md:p-10 rounded-3xl grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none">
              PROJECT <span className="text-accentOrange">OVERVIEW</span>
            </h2>
          </div>

          <div className="md:col-span-8 space-y-4 text-sm sm:text-base text-white/70 leading-relaxed font-light">
            <h3 className="text-base font-semibold uppercase tracking-wider text-accentOrange">OVERVIEW</h3>
            <p>{project.overview || project.description}</p>
          </div>
        </div>

        {/* ================= PROJECT MEDIA GALLERY ================= */}
        {galleryItems.length > 0 && (
          <div className="space-y-6">
            <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide">
              PROJECT <span className="text-accentOrange">GALLERY</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((mediaUrl, i) => {
                const isVid = isVideoUrl(mediaUrl);
                return (
                  <div
                    key={`${mediaUrl}-${i}`}
                    className={`relative aspect-[16/10] rounded-2xl overflow-hidden glass-card border border-white/10 ${isVid ? '' : 'cursor-zoom-in group'}`}
                    onClick={() => {
                      if (!isVid) setLightboxImage(mediaUrl);
                    }}
                  >
                    {isVid ? (
                      <video
                        src={mediaUrl}
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <img
                        src={mediaUrl}
                        alt={`${project.title} gallery ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= PREVIOUS & NEXT PROJECT NAVIGATION ================= */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-10 border-t border-white/10">
          <Link
            to={`/projects/${encodeURIComponent(prevProject.slug)}`}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl glass-card border border-white/10 hover:border-accentOrange/50 flex items-center gap-4 group transition-colors"
          >
            <ChevronLeft size={24} className="text-accentOrange group-hover:-translate-x-1 transition-transform" />
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">PREVIOUS PROJECT</span>
              <span className="font-bebas text-xl text-white group-hover:text-accentOrange transition-colors">{prevProject.title}</span>
            </div>
          </Link>

          <Link
            to={`/projects/${encodeURIComponent(nextProject.slug)}`}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl glass-card border border-white/10 hover:border-accentOrange/50 flex items-center justify-end gap-4 group transition-colors text-right"
          >
            <div className="flex flex-col text-right">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">NEXT PROJECT</span>
              <span className="font-bebas text-xl text-white group-hover:text-accentOrange transition-colors">{nextProject.title}</span>
            </div>
            <ChevronRight size={24} className="text-accentOrange group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* ================= RELATED PROJECTS ================= */}
        {relatedProjects.length > 0 && (
          <div className="space-y-8 pt-12 border-t border-white/10">
            <div className="flex flex-col items-center text-center">
              <span className="text-xs uppercase tracking-widest font-semibold text-accentOrange mb-1">EXPLORE MORE</span>
              <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide">RELATED PROJECTS</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((rel) => {
                const relCover = getCoverUrl(rel.coverImage);
                const relIsVideo = isVideoProject(rel);
                return (
                  <Link
                    key={rel.slug}
                    to={`/projects/${encodeURIComponent(rel.slug)}`}
                    className="glass-card rounded-2xl overflow-hidden border border-white/10 hover:border-accentOrange/50 group transition-all"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-black/40 relative">
                      {relIsVideo ? (
                        <video
                          src={relCover}
                          muted
                          loop
                          autoPlay
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <img
                          src={relCover}
                          alt={rel.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                    </div>
                    <div className="p-5">
                      <span className="text-[10px] uppercase tracking-widest font-semibold text-accentOrange">{rel.category}</span>
                      <h3 className="font-bebas text-2xl text-white group-hover:text-accentOrange transition-colors mt-1">{rel.title}</h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

      </main>

      {/* ================= LIGHTBOX MODAL ================= */}
      <ImageLightbox
        image={lightboxImage}
        alt={project ? `${project.title} – enlarged view` : 'Project image'}
        onClose={() => setLightboxImage(null)}
      />
    </motion.div>
  );
};

export default ProjectDetails;
