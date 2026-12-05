import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { hexToRgbCommas, normalizeHex } from '../utils/themeUtils';

/**
 * Premium Custom Mouse Cursor
 * - Smooth trailing/lag with requestAnimationFrame lerp
 * - Dual element: responsive core dot + buttery trailing glowing follower ring
 * - Dynamically adapts glow color to active custom theme
 */
const CustomCursor = () => {
  const { data } = usePortfolio();
  const primaryHex = normalizeHex(data?.design?.primaryColor, '#A020F0');
  const primaryCommas = hexToRgbCommas(primaryHex, '#A020F0');

  const colorRef = useRef({ hex: primaryHex, commas: primaryCommas });
  useEffect(() => {
    colorRef.current = { hex: primaryHex, commas: primaryCommas };
    if (dotVisualRef.current) {
      dotVisualRef.current.style.boxShadow = `0 0 8px rgba(${primaryCommas}, 0.85)`;
    }
    if (ringVisualRef.current) {
      ringVisualRef.current.style.backgroundColor = `rgba(${primaryCommas}, 0.12)`;
      ringVisualRef.current.style.boxShadow = `0 0 16px rgba(${primaryCommas}, 0.35)`;
    }
  }, [primaryHex, primaryCommas]);

  const [isEnabled, setIsEnabled] = useState(false);

  const containerRef = useRef(null);
  const dotWrapperRef = useRef(null);
  const dotVisualRef = useRef(null);
  const ringWrapperRef = useRef(null);
  const ringVisualRef = useRef(null);

  const mouse = useRef({ x: -100, y: -100 });
  const dotPos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const targetRing = useRef({ x: -100, y: -100 });

  const isVisible = useRef(false);
  const isHovered = useRef(false);
  const isMouseDown = useRef(false);
  const magneticTarget = useRef(null);
  const animFrameId = useRef(null);

  useEffect(() => {
    const mediaHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const checkEnabled = () => {
      const allowed = mediaHover.matches && !mediaReduced.matches;
      setIsEnabled(allowed);
      if (allowed) {
        document.documentElement.classList.add('custom-cursor-active');
      } else {
        document.documentElement.classList.remove('custom-cursor-active');
      }
    };

    checkEnabled();

    mediaHover.addEventListener?.('change', checkEnabled);
    mediaReduced.addEventListener?.('change', checkEnabled);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      mediaHover.removeEventListener?.('change', checkEnabled);
      mediaReduced.removeEventListener?.('change', checkEnabled);
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const container = containerRef.current;
    const dotWrapper = dotWrapperRef.current;
    const dotVisual = dotVisualRef.current;
    const ringWrapper = ringWrapperRef.current;
    const ringVisual = ringVisualRef.current;

    if (!container || !dotWrapper || !dotVisual || !ringWrapper || !ringVisual) return;

    const interactiveSelector =
      'a, button, input, textarea, select, [role="button"], .glass-card, [data-cursor="hover"], .interactive-hover';
    const magneticSelector = 'a, button, [role="button"]';

    const applyVisualState = () => {
      if (!ringVisual || !dotVisual) return;
      const { hex, commas } = colorRef.current;

      if (isMouseDown.current) {
        ringVisual.style.transform = 'scale(0.85)';
        ringVisual.style.backgroundColor = `rgba(${commas}, 0.42)`;
        ringVisual.style.borderColor = hex;
        ringVisual.style.boxShadow = `0 0 24px rgba(${commas}, 0.85)`;

        dotVisual.style.transform = 'scale(1.35)';
        dotVisual.style.opacity = '1';
      } else if (isHovered.current) {
        ringVisual.style.transform = 'scale(1.72)';
        ringVisual.style.backgroundColor = `rgba(${commas}, 0.2)`;
        ringVisual.style.borderColor = hex;
        ringVisual.style.boxShadow = `0 0 28px rgba(${commas}, 0.7)`;

        dotVisual.style.transform = 'scale(0.55)';
        dotVisual.style.opacity = '0.6';
      } else {
        ringVisual.style.transform = 'scale(1)';
        ringVisual.style.backgroundColor = `rgba(${commas}, 0.12)`;
        ringVisual.style.borderColor = 'rgba(255, 255, 255, 0.45)';
        ringVisual.style.boxShadow = `0 0 16px rgba(${commas}, 0.35)`;

        dotVisual.style.transform = 'scale(1)';
        dotVisual.style.opacity = '1';
      }
    };

    const handleMouseMove = (e) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;

      if (!isVisible.current) {
        isVisible.current = true;
        dotPos.current.x = e.clientX;
        dotPos.current.y = e.clientY;
        ringPos.current.x = e.clientX;
        ringPos.current.y = e.clientY;
        targetRing.current.x = e.clientX;
        targetRing.current.y = e.clientY;
        container.style.opacity = '1';
      }

      const target = e.target;
      if (target && target instanceof Element) {
        const interactiveEl = target.closest(interactiveSelector);
        const hovered = Boolean(interactiveEl);

        if (hovered !== isHovered.current) {
          isHovered.current = hovered;
          applyVisualState();
        }

        const magneticEl = target.closest(magneticSelector);
        magneticTarget.current = magneticEl || null;
      }
    };

    const handleMouseDown = () => {
      isMouseDown.current = true;
      applyVisualState();
    };

    const handleMouseUp = () => {
      isMouseDown.current = false;
      applyVisualState();
    };

    const handleMouseLeave = () => {
      isVisible.current = false;
      container.style.opacity = '0';
      magneticTarget.current = null;
    };

    const handleMouseEnter = () => {
      if (mouse.current.x > 0 && mouse.current.y > 0) {
        isVisible.current = true;
        container.style.opacity = '1';
      }
    };

    const render = () => {
      const mouseX = mouse.current.x;
      const mouseY = mouse.current.y;

      if (magneticTarget.current && document.contains(magneticTarget.current)) {
        const rect = magneticTarget.current.getBoundingClientRect();
        if (
          mouseX >= rect.left - 24 &&
          mouseX <= rect.right + 24 &&
          mouseY >= rect.top - 24 &&
          mouseY <= rect.bottom + 24
        ) {
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const distX = mouseX - centerX;
          const distY = mouseY - centerY;
          targetRing.current.x = centerX + distX * 0.42;
          targetRing.current.y = centerY + distY * 0.42;
        } else {
          magneticTarget.current = null;
          targetRing.current.x = mouseX;
          targetRing.current.y = mouseY;
        }
      } else {
        targetRing.current.x = mouseX;
        targetRing.current.y = mouseY;
      }

      const dotLerp = 0.7;
      dotPos.current.x += (mouseX - dotPos.current.x) * dotLerp;
      dotPos.current.y += (mouseY - dotPos.current.y) * dotLerp;

      const ringLerp = 0.16;
      ringPos.current.x += (targetRing.current.x - ringPos.current.x) * ringLerp;
      ringPos.current.y += (targetRing.current.y - ringPos.current.y) * ringLerp;

      if (Math.abs(mouseX - dotPos.current.x) < 0.05) dotPos.current.x = mouseX;
      if (Math.abs(mouseY - dotPos.current.y) < 0.05) dotPos.current.y = mouseY;
      if (Math.abs(targetRing.current.x - ringPos.current.x) < 0.05) ringPos.current.x = targetRing.current.x;
      if (Math.abs(targetRing.current.y - ringPos.current.y) < 0.05) ringPos.current.y = targetRing.current.y;

      dotWrapper.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`;
      ringWrapper.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;

      animFrameId.current = requestAnimationFrame(render);
    };

    animFrameId.current = requestAnimationFrame(render);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[999999] overflow-hidden transition-opacity duration-300"
      style={{ opacity: 0 }}
    >
      <div
        ref={ringWrapperRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)' }}
      >
        <div
          ref={ringVisualRef}
          className="pointer-events-none rounded-full backdrop-blur-[1px]"
          style={{
            width: '28px',
            height: '28px',
            backgroundColor: `rgba(${primaryCommas}, 0.12)`,
            border: '1px solid rgba(255, 255, 255, 0.45)',
            boxShadow: `0 0 16px rgba(${primaryCommas}, 0.35)`,
            transform: 'scale(1)',
            transformOrigin: 'center center',
            transition:
              'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
          }}
        />
      </div>

      <div
        ref={dotWrapperRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)' }}
      >
        <div
          ref={dotVisualRef}
          className="pointer-events-none rounded-full"
          style={{
            width: '6px',
            height: '6px',
            backgroundColor: '#FFFFFF',
            boxShadow: `0 0 8px rgba(${primaryCommas}, 0.85)`,
            transform: 'scale(1)',
            transformOrigin: 'center center',
            transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease',
          }}
        />
      </div>
    </div>
  );
};

export default CustomCursor;
