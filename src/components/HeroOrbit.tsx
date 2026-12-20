import React, { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { OrbitScene, type OrbitProject } from '../lib/orbitScene';

const PROJECTS: OrbitProject[] = [
  { id: 'capsule-tahawul', en: 'Capsule Tahawul', ar: 'كبسولة تحول' },
  { id: 'motrilog', en: 'MotriLog', ar: 'موتري لوج' },
  { id: 'ghos', en: 'ghos', ar: 'غوس' },
  { id: 'sunan', en: 'Mustahabbat Wa Sunan', ar: 'مستحبات وسنن' },
  { id: 'musbihati', en: 'Musbihati', ar: 'مسبحتي' },
  { id: 'numbers-game', en: 'Numbers Game', ar: 'لعبة الأرقام' }
];

/** Takes the visitor to a project's card and briefly lights it */
const goToCard = (id: string) => {
  const cell = document.querySelector<HTMLElement>(`[data-project="${id}"]`);
  if (!cell) return;
  cell.scrollIntoView({ behavior: 'smooth', block: 'center' });
  cell.classList.remove('is-called');
  void cell.offsetWidth;
  cell.classList.add('is-called');
  window.setTimeout(() => cell.classList.remove('is-called'), 2200);
};

interface HeroOrbitProps {
  theme: 'dark' | 'light';
  /** The element the ring goes around: the photo's container */
  hostRef: React.RefObject<HTMLDivElement | null>;
}

// The six project models orbiting the hero photo
export const HeroOrbit: React.FC<HeroOrbitProps> = ({ theme, hostRef }) => {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OrbitScene | null>(null);
  const still = Boolean(useReducedMotion());

  useLayoutEffect(() => {
    const host = backRef.current?.parentElement;
    if (!host || !backRef.current || !frontRef.current) return;
    const scene = new OrbitScene(host, backRef.current, frontRef.current, PROJECTS, still, goToCard);
    sceneRef.current = scene;
    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [still, hostRef]);

  useLayoutEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme, still]);

  return (
    <>
      <canvas ref={backRef} className="hero-orbit hero-orbit-back" aria-hidden="true" />
      <canvas ref={frontRef} className="hero-orbit hero-orbit-front" aria-hidden="true" />
    </>
  );
};
