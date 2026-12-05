import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { hexToRgbCommas, normalizeHex } from '../utils/themeUtils';

/**
 * Halftone & Dotted Particle Background
 * ─────────────────────────────────────────────────────────────────────────────
 * Matches the Black + White + Purple reference aesthetic:
 *   • Deep #050505 black background across all sections
 *   • Subtle white & purple halftone dotted particle waves around left & right edges
 *   • Clean, uncluttered center area for crisp typography and readability
 *   • Varied dot sizes & soft corner purple glows
 *   • Lightweight 60fps requestAnimationFrame with smooth mouse parallax
 */
const TWO_PI = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;

const GalaxyBackground = () => {
  const { data } = usePortfolio();
  const primaryHex = normalizeHex(data?.design?.primaryColor, '#A020F0');
  const brightHex = normalizeHex(data?.design?.brightColor, '#B84DFF');
  const primaryCommas = hexToRgbCommas(primaryHex, '#A020F0');
  const brightCommas = hexToRgbCommas(brightHex, '#B84DFF');

  const canvasRef = useRef(null);
  const mouseRef = useRef({
    x: -9999,
    y: -9999,
    smoothX: 0,
    smoothY: 0,
    initialized: false,
  });
  const rafRef = useRef(null);
  const isReducedMotion = useRef(false);

  useEffect(() => {
    isReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });

    let width = 0;
    let height = 0;
    let dots = [];
    let glowCache = null;

    const buildEdgeGlowCache = (w, h) => {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = w;
      offCanvas.height = h;
      const oCtx = offCanvas.getContext('2d');

      // Subtle purple glow on top-left edge
      const leftGlow = oCtx.createRadialGradient(w * 0.04, h * 0.18, 0, w * 0.04, h * 0.18, w * 0.32);
      leftGlow.addColorStop(0, `rgba(${primaryCommas}, 0.12)`);
      leftGlow.addColorStop(0.5, `rgba(${primaryCommas}, 0.035)`);
      leftGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      oCtx.fillStyle = leftGlow;
      oCtx.fillRect(0, 0, w, h);

      // Subtle purple glow on bottom-right edge
      const rightGlow = oCtx.createRadialGradient(w * 0.96, h * 0.85, 0, w * 0.96, h * 0.85, w * 0.34);
      rightGlow.addColorStop(0, `rgba(${brightCommas}, 0.11)`);
      rightGlow.addColorStop(0.5, `rgba(${primaryCommas}, 0.03)`);
      rightGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      oCtx.fillStyle = rightGlow;
      oCtx.fillRect(0, 0, w, h);

      return offCanvas;
    };

    const buildHalftoneParticles = (w, h) => {
      const list = [];
      const spacing = w < 640 ? 22 : 18;
      const cols = Math.ceil(w / spacing) + 1;
      const rows = Math.ceil(h / spacing) + 1;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing;
          const baseY = r * spacing;
          const nx = baseX / w; // 0..1
          const ny = baseY / h; // 0..1

          // Concentrate dots along left & right edges and fade cleanly toward center
          const edgeDist = Math.min(nx, 1 - nx); // 0 at edge, 0.5 at center
          const edgeMask = Math.max(0, 1 - edgeDist / 0.28); // only within ~28% of left/right edges
          if (edgeMask <= 0.02) continue;

          // Subtle diagonal wave modulation for organic halftone flow
          const wave = Math.sin(nx * 9 + ny * 5) * 0.5 + 0.5;
          const densityProb = edgeMask * (0.45 + wave * 0.55);
          if (Math.random() > densityProb) continue;

          const isPurple = Math.random() < (0.58 + (1 - edgeMask) * 0.15);
          const color = isPurple
            ? (Math.random() < 0.7 ? primaryCommas : brightCommas)
            : '255, 255, 255';

          const radius = (0.55 + edgeMask * 1.15) * (0.7 + Math.random() * 0.6);
          const baseAlpha = edgeMask * (isPurple ? 0.55 : 0.42) * (0.5 + Math.random() * 0.5);

          list.push({
            baseX,
            baseY,
            radius,
            color,
            baseAlpha,
            phase: (c * 0.25 + r * 0.35) % TWO_PI,
            speed: 0.012 + Math.random() * 0.012,
            amp: 1.5 + edgeMask * 3.5,
            parallax: 0.008 + edgeMask * 0.018,
          });
        }
      }

      // Add a few sparse ambient floating micro-dots near top/bottom outer margins
      const ambientCount = Math.min(40, Math.floor((w * h) / 40000));
      for (let i = 0; i < ambientCount; i++) {
        const onLeft = Math.random() < 0.5;
        const baseX = onLeft ? Math.random() * w * 0.22 : w - Math.random() * w * 0.22;
        const baseY = Math.random() * h;
        const isPurple = Math.random() < 0.5;
        list.push({
          baseX,
          baseY,
          radius: 0.7 + Math.random() * 1.1,
          color: isPurple ? brightCommas : '255, 255, 255',
          baseAlpha: 0.15 + Math.random() * 0.3,
          phase: Math.random() * TWO_PI,
          speed: 0.01 + Math.random() * 0.01,
          amp: 2.5,
          parallax: 0.02,
        });
      }

      return list;
    };

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      dots = buildHalftoneParticles(width, height);
      glowCache = buildEdgeGlowCache(width, height);
      if (!mouseRef.current.initialized) {
        mouseRef.current.smoothX = width * 0.5;
        mouseRef.current.smoothY = height * 0.5;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.initialized = true;
    };

    const onMouseLeave = () => {
      mouseRef.current.x = width * 0.5;
      mouseRef.current.y = height * 0.5;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);

    let tick = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (glowCache) {
        ctx.drawImage(glowCache, 0, 0);
      }

      if (!isReducedMotion.current) {
        tick += 1;
        if (mouseRef.current.initialized) {
          mouseRef.current.smoothX = lerp(mouseRef.current.smoothX, mouseRef.current.x, 0.06);
          mouseRef.current.smoothY = lerp(mouseRef.current.smoothY, mouseRef.current.y, 0.06);
        }
      }

      const offsetCenterX = mouseRef.current.smoothX - width * 0.5;
      const offsetCenterY = mouseRef.current.smoothY - height * 0.5;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let x = d.baseX;
        let y = d.baseY;
        let alpha = d.baseAlpha;

        if (!isReducedMotion.current) {
          const t = tick * d.speed + d.phase;
          x += Math.cos(t) * d.amp + offsetCenterX * d.parallax;
          y += Math.sin(t) * d.amp + offsetCenterY * d.parallax;
          alpha = d.baseAlpha * (0.75 + 0.25 * Math.sin(t * 1.4));
        }

        ctx.beginPath();
        ctx.arc(x, y, d.radius, 0, TWO_PI);
        ctx.fillStyle = `rgba(${d.color}, ${alpha})`;
        ctx.fill();
      }

      if (!isReducedMotion.current) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [primaryCommas, brightCommas]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
};

export default GalaxyBackground;
