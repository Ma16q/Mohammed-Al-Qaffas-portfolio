import React, { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { ShelfScene } from '../lib/shelfScene';

interface ProjectShelfProps {
  /** Ids of the projects on the page, in order */
  ids: string[];
  theme?: 'dark' | 'light';
  sceneRef: React.RefObject<ShelfScene | null>;
}

// The khatam floor and the wireframe models above each row of project cards.
// It lives inside the grid and follows the cards; the cards themselves know nothing about it.
export const ProjectShelf: React.FC<ProjectShelfProps> = ({ ids, theme = 'dark', sceneRef }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const still = Boolean(useReducedMotion());
  const order = ids.join('|');

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host?.parentElement) return;
    const scene = new ShelfScene(host, host.parentElement, still);
    sceneRef.current = scene;
    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [still, sceneRef]);

  useLayoutEffect(() => {
    sceneRef.current?.show(order.split('|'));
  }, [order, still, sceneRef]);

  useLayoutEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme, still, sceneRef]);

  return <div ref={hostRef} className="project-shelf" aria-hidden="true" />;
};
