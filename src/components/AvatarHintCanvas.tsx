import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { AvatarHint } from '../lib/avatarHint';

interface AvatarHintCanvasProps {
  theme: 'dark' | 'light';
  button: React.RefObject<HTMLButtonElement | null>;
  /** The card with the photo on its front and the avatar on its back */
  card: React.RefObject<HTMLDivElement | null>;
  /** The avatar is the side that shows */
  turned: boolean;
}

/** The small mosaic of the avatar inside its button; it becomes the avatar when the button is pressed */
export const AvatarHintCanvas: React.FC<AvatarHintCanvasProps> = ({ theme, button, card, turned }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<AvatarHint | null>(null);
  const side = useRef(turned);
  const still = Boolean(useReducedMotion());

  useEffect(() => {
    if (!canvas.current || !button.current || !card.current) return;
    const scene = new AvatarHint(canvas.current, button.current, card.current, '/assets/images/avatar/moving-still.webp', still);
    hint.current = scene;
    return () => {
      scene.destroy();
      hint.current = null;
    };
  }, [button, card, still]);

  useEffect(() => {
    hint.current?.setTheme(theme);
  }, [theme, still]);

  useEffect(() => {
    if (side.current === turned) return;
    side.current = turned;
    hint.current?.turn(turned);
  }, [turned]);

  return <canvas ref={canvas} className="avatar-hint" aria-hidden="true" />;
};
