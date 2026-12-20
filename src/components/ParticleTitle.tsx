import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ParticleTitleProps {
  text: string;
  className?: string;
}

interface Dot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  heat: number;
}

const PAD = 40;

// A section title drawn in particles. They gather into the words when the title scrolls into view,
// move out of the cursor's way, warm to the accent colour while pushed, then settle back.
// The real heading text stays in the page for screen readers and search; it is only made transparent.
export const ParticleTitle: React.FC<ParticleTitleProps> = ({ text, className = '' }) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = Boolean(useReducedMotion());

  useEffect(() => {
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!heading || !canvas || !ctx || still) return;

    let dots: Dot[] = [];
    let frame = 0;
    let visible = false;
    let gathered = false;
    let pointer: { x: number; y: number } | null = null;
    let colour = '242, 240, 238';
    let accent = '124, 159, 217';
    let width = 0;
    let height = 0;

    const build = () => {
      const style = getComputedStyle(heading);
      const rect = heading.getBoundingClientRect();
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3;
      // Only for a title on one line; a wrapped title keeps its ordinary text
      if (rect.height > lineHeight * 1.5 || !rect.width) {
        heading.classList.remove('is-particles');
        dots = [];
        return;
      }
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width + PAD * 2;
      height = rect.height + PAD * 2;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const rgb = (value: string) => value.match(/\d+(\.\d+)?/g)?.slice(0, 3).join(', ') ?? colour;
      heading.classList.remove('is-particles');
      colour = rgb(getComputedStyle(heading).color);
      // The accent is a hex colour in the theme's variables
      const hex = getComputedStyle(document.body).getPropertyValue('--accent-cyan').trim().replace('#', '');
      if (/^[0-9a-f]{6}$/i.test(hex)) accent = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');

      // Draw the words once, off screen, and take a particle from every few pixels of ink
      const off = document.createElement('canvas');
      off.width = Math.ceil(width);
      off.height = Math.ceil(height);
      const o = off.getContext('2d')!;
      o.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      o.direction = style.direction as CanvasDirection;
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillStyle = '#fff';
      o.fillText(text, width / 2, height / 2 + parseFloat(style.fontSize) * 0.04);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const step = 2;
      const next: Dot[] = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 140) {
            const old = dots[next.length];
            next.push({
              hx: x, hy: y,
              x: old?.x ?? Math.random() * width, y: old?.y ?? Math.random() * height,
              vx: 0, vy: 0, size: 1.6 + Math.random() * 0.5, heat: 0
            });
          }
        }
      }
      dots = next;
      gathered = false;
      heading.classList.add('is-particles');
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      const plain = new Path2D();
      const warm = new Path2D();
      for (const d of dots) {
        // A firm spring: the words hold their shape and only give a little under the cursor
        let fx = (d.hx - d.x) * (gathered ? 0.14 : 0.04);
        let fy = (d.hy - d.y) * (gathered ? 0.14 : 0.04);
        if (pointer) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 46) {
            const push = (1 - dist / 46) * 2.2;
            fx += (dx / (dist || 1)) * push;
            fy += (dy / (dist || 1)) * push;
            d.heat = Math.min(1, d.heat + 0.2);
          }
        }
        d.heat *= 0.96;
        d.vx = (d.vx + fx) * 0.7;
        d.vy = (d.vy + fy) * 0.7;
        d.x += d.vx;
        d.y += d.vy;
        (d.heat > 0.25 ? warm : plain).rect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
      }
      ctx.fillStyle = `rgb(${colour})`;
      ctx.fill(plain);
      ctx.fillStyle = `rgb(${accent})`;
      ctx.fill(warm);
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && dots.length && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !gathered) window.setTimeout(() => { gathered = true; }, 1400);
      run();
    }, { threshold: 0.2 });
    watch.observe(heading);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer = x > -20 && y > -20 && x < width + 20 && y < height + 20 ? { x, y } : null;
    };
    const leave = () => { pointer = null; };
    const rebuild = () => { build(); run(); };
    const resize = new ResizeObserver(rebuild);
    resize.observe(heading);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', run);
    // The classes on <body> change with the theme: pick up the new text colour
    const theme = new MutationObserver(rebuild);
    theme.observe(document.body, { attributeFilter: ['class'] });
    document.fonts.ready.then(rebuild);

    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', run);
      heading.classList.remove('is-particles');
    };
  }, [text, still]);

  return (
    <h2 ref={headingRef} className={`particle-title ${className}`} data-text={text}>
      {text}
      <canvas ref={canvasRef} className="particle-title-canvas" aria-hidden="true" />
    </h2>
  );
};
