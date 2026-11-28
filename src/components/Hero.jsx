import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Sparkles, ArrowRight, ChevronDown } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

// Animated Counter Component for Statistics
const AnimatedCounter = ({ value, suffix = "+" }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10) || 0;
    if (start === end) {
      setCount(end);
      return;
    }

    const duration = 1200;
    const incrementTime = Math.max(10, Math.floor(duration / end));

    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) clearInterval(timer);
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value]);

  return <span>{count}{suffix}</span>;
};

const Hero = () => {
  const { data } = usePortfolio();
  const personalInfo = data?.personalInfo || portfolioData.personalInfo;
  const avatar = personalInfo.avatar || '/assets/img01.png';
  const heroRef = useRef(null);

  // Mouse tilt effect
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: x * 10, y: y * -10 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Parallax background typography on scroll
  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 600], [0, 100]);
  const smoothYParallax = useSpring(yParallax, { stiffness: 120, damping: 25 });

  // Separate name if possible for dual typography
  const nameParts = (personalInfo.name || 'ARAVIND RAMESH').split(' ');
  const firstName = nameParts[0] || 'ARAVIND';
  const lastName = nameParts.slice(1).join(' ') || 'RAMESH';

  // Stats synced with HeroEditor (data.stats array with fallback)
  const statsList = data?.stats || portfolioData.stats || [];
  const stat1 = statsList[0] || {
    value: personalInfo.stats?.yearsExperience || 3,
    label: 'Years Experience',
    suffix: '+'
  };
  const stat2 = statsList[1] || {
    value: personalInfo.stats?.projectsCompleted || 40,
    label: 'Projects Completed',
    suffix: '+'
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-screen pt-28 pb-12 flex flex-col justify-between items-center overflow-hidden select-none"
    >
      {/* Top Bar Header Labels */}
      <div className="w-full max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-white/50 border-b border-white/5 pb-4 z-20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accentOrange animate-ping" />
          <span>{personalInfo.title || personalInfo.headline || 'UI/UX DESIGNER & GRAPHIC ARTIST'}</span>
        </div>
        <div className="flex items-center gap-2 text-white/70">
          <span className="text-accentOrange">✦</span>
          <span>{personalInfo.subheading || 'CREATIVE PORTFOLIO'}</span>
        </div>
      </div>

      {/* ── Seamless Bottom Edge Transition to Next Section ── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none z-0"
        style={{
          background: 'linear-gradient(to bottom, transparent, rgba(var(--theme-bg-commas, 11, 11, 11), 0.4) 60%, rgba(var(--theme-bg-commas, 11, 11, 11), 0.85) 100%)',
        }}
      />

      {/* Background Glowing Lights (z-0) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[650px] sm:h-[650px] bg-accentOrange/15 rounded-full blur-[140px] pointer-events-none z-0 animate-pulse-slow" />

      {/* Massive Background Typography 'PORTFOLIO' (Strictly behind Hero Image: z-0) */}
      <motion.div
        style={{ y: smoothYParallax }}
        className="absolute bottom-0 w-full text-center pointer-events-none z-0 overflow-hidden"
      >
        <h1 className="font-bebas text-[22vw] sm:text-[20vw] font-extrabold tracking-wider text-accentOrange opacity-[0.04] leading-none select-none drop-shadow-2xl">
          PORTFOLIO
        </h1>
      </motion.div>

      {/* Main Hero Grid Container (z-10 / z-20 so portrait overlaps PORTFOLIO) */}
      <div className="max-w-7xl mx-auto w-full px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center my-auto z-10">
        
        {/* Left Side Content */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="lg:col-span-4 flex flex-col justify-center text-left z-20"
        >
          {/* Cursive Greeting */}
          <span className="font-script text-4xl sm:text-5xl md:text-6xl text-accentOrange mb-1 drop-shadow-md">
            {personalInfo.greeting || "Hello, I'm"}
          </span>

          {/* Headline Name */}
          <h1 className="font-bebas text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tight leading-[0.9]">
            {firstName}<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/70">
              {lastName}
            </span>
          </h1>

          {/* Subheading Roles */}
          <div className="flex flex-col gap-1.5 mb-5">
            
          </div>

          {/* Description Paragraph */}
          <p className="text-xs sm:text-sm text-white/60 leading-relaxed max-w-md mb-8">
            {personalInfo.tagline || personalInfo.bio || 'I design beautiful digital experiences, modern interfaces, 3D graphics, and branding with strategic visual excellence.'}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <a
              href={personalInfo.ctaLink || '#projects'}
              className="px-8 py-4 rounded-full bg-accentOrange text-white font-bebas text-lg tracking-widest hover:bg-accentOrangeBright transition-all duration-300 transform hover:scale-105 shadow-orange-glow flex items-center gap-2 group"
            >
              <span>{personalInfo.ctaText || 'VIEW PORTFOLIO'}</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </motion.div>

        {/* Center Portrait Image (Overlapping 'PORTFOLIO' text with z-20) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          style={{
            rotateX: tilt.y,
            rotateY: tilt.x,
            transformStyle: 'preserve-3d',
          }}
          className="lg:col-span-5 flex justify-center items-center relative my-6 lg:my-0 group z-20"
        >
          {/* Outer Frame Container */}
          <div className="relative w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[420px] aspect-[4/5] rounded-4xl overflow-hidden transition-transform duration-500">
            
            {/* Portrait Image (Overlaps PORTFOLIO background text) */}
            <img
              src={avatar}
              alt={personalInfo.name || 'Aravind Ramesh'}
              className="w-full h-full p-8 object-cover filter brightness-[0.9] contrast-[1.05] transition-transform duration-500 group-hover:scale-105"
              loading="eager"
            />
          </div>

          {/* Floating Aesthetic Badge */}
          <div className="hidden sm:flex absolute right-[-10px] md:right-[-30px] top-1/2 -translate-y-1/2 max-w-[210px] glass-card p-4 rounded-2xl z-30 items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-accentOrange/20 border border-accentOrange flex items-center justify-center text-accentOrange shrink-0">
              <Sparkles size={16} />
            </div>
            <p className="text-[11px] text-white/80 leading-snug font-medium">
              {personalInfo.floatingBadge || 'Turning ideas into powerful digital experiences.'}
            </p>
          </div>
        </motion.div>

        {/* Right Side Vertical Statistics Panel */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="lg:col-span-3 flex flex-row lg:flex-col justify-around lg:justify-center items-center lg:items-end gap-6 lg:gap-8 lg:text-right glass-card p-6 sm:p-7 rounded-3xl z-20"
        >
          {/* Stat 1 */}
          <div className="flex flex-col items-center lg:items-end">
            <span className="font-bebas text-5xl sm:text-6xl lg:text-7xl text-accentOrange leading-none drop-shadow-md">
              <AnimatedCounter value={stat1.value} suffix={stat1.suffix ?? '+'} />
            </span>
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-white/60 mt-1">
              {stat1.label || 'Years Experience'}
            </span>
          </div>

          <div className="hidden lg:block w-12 h-[1px] bg-white/10 my-2" />

          {/* Stat 2 */}
          <div className="flex flex-col items-center lg:items-end">
            <span className="font-bebas text-5xl sm:text-6xl lg:text-7xl text-white leading-none drop-shadow-md">
              <AnimatedCounter value={stat2.value} suffix={stat2.suffix ?? '+'} />
            </span>
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-white/60 mt-1">
              {stat2.label || 'Projects Completed'}
            </span>
          </div>
        </motion.div>

      </div>

      {/* Bottom Scroll Indicator */}
      <div className="w-full flex justify-center z-20 pt-4">
        <a
          href="#about"
          className="flex flex-col items-center gap-1.5 text-white/40 hover:text-accentOrange transition-colors group"
        >
          <span className="text-[9px] uppercase tracking-[0.3em] font-semibold">
            SCROLL DOWN
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          >
            <ChevronDown size={18} className="group-hover:text-accentOrange" />
          </motion.div>
        </a>
      </div>
    </section>
  );
};

export default Hero;
