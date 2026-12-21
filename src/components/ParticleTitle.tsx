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

// A section title drawn in particles. They rest in the shape of the words, burst apart and gather once
// when the title is well into view (so it never competes with the hero), and give a little under the cursor.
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
    let played = false;
    let burstUntil = 0;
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
      if ('letterSpacing' in o) o.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
      o.textAlign = 'center';
      o.textBaseline = 'alphabetic';
      o.fillStyle = '#fff';
      // Exactly where the page itself draws the words
      const range = document.createRange();
      range.selectNodeContents(heading.firstChild ?? heading);
      const box = range.getBoundingClientRect();
      const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = o.measureText(text);
      o.fillText(text, box.left - rect.left + box.width / 2 + PAD, box.top - rect.top + PAD + (box.height - up - down) / 2 + up);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const step = 2;
      const next: Dot[] = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 140) {
            const old = dots[next.length];
            next.push({
              hx: x, hy: y,
              x: old?.x ?? x, y: old?.y ?? y,
              vx: 0, vy: 0, size: 1.6 + Math.random() * 0.5, heat: 0
            });
          }
        }
      }
      dots = next;
      heading.classList.add('is-particles');
    };

    const tick = (now: number) => {
      const loose = now < burstUntil;
      let busy = loose || pointer !== null;
      ctx.clearRect(0, 0, width, height);
      const plain = new Path2D();
      const warm = new Path2D();
      for (const d of dots) {
        // A firm spring: the words hold their shape and only give a little under the cursor
        let fx = (d.hx - d.x) * (loose ? 0.02 : 0.14);
        let fy = (d.hy - d.y) * (loose ? 0.02 : 0.14);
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
        d.vx = (d.vx + fx) * (loose ? 0.88 : 0.7);
        d.vy = (d.vy + fy) * (loose ? 0.88 : 0.7);
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.05 || d.heat > 0.25) busy = true;
        (d.heat > 0.25 ? warm : plain).rect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
      }
      ctx.fillStyle = `rgb(${colour})`;
      ctx.fill(plain);
      ctx.fillStyle = `rgb(${accent})`;
      ctx.fill(warm);
      // At rest nothing is redrawn
      frame = busy ? requestAnimationFrame(tick) : 0;
    };

    const run = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible && dots.length && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    watch.observe(heading);

    // The burst waits until the title reaches the upper half of the screen, when the hero ring has gone by
    const stage = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || played || !dots.length) return;
      played = true;
      stage.disconnect();
      burstUntil = performance.now() + 520;
      for (const d of dots) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 7;
        d.vx = Math.cos(angle) * speed;
        d.vy = Math.sin(angle) * speed * 0.6;
      }
      run();
    }, { rootMargin: '0px 0px -52% 0px', threshold: 1 });
    stage.observe(heading);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer = x > -20 && y > -20 && x < width + 20 && y < height + 20 ? { x, y } : null;
      if (pointer && !frame) run();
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
      stage.disconnect();
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', run);
      heading.classList.remove('is-particles');
    };
  }, [text, still]);

  return (
    <h2 ref={headingRef} className={`particle-title ${className}`}>
      {text}
      <canvas ref={canvasRef} className="particle-title-canvas" aria-hidden="true" />
    </h2>
  );
};
