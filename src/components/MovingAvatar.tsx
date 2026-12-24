import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

const DIR = '/assets/images/avatar';

// Safari plays WebM but ignores its transparency, so it gets the same clip as an animated picture
const isSafari = () => /iP(hone|ad|od)/.test(navigator.userAgent) || /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

interface MovingAvatarProps {
  /** The back of the photo faces the visitor */
  shown: boolean;
  /** The photo has been turned at least once: only then is the clip itself fetched */
  used: boolean;
  alt: string;
}

/** The avatar behind the photo: a short looping clip without a background */
export const MovingAvatar: React.FC<MovingAvatarProps> = ({ shown, used, alt }) => {
  const video = useRef<HTMLVideoElement>(null);
  const still = Boolean(useReducedMotion());

  // It runs only while it can be seen
  useEffect(() => {
    if (shown) void video.current?.play().catch(() => undefined);
    else video.current?.pause();
  }, [shown]);

  if (still || !used) return <img className="ai-cutout" src={`${DIR}/moving-still.webp`} draggable={false} alt={alt} loading="lazy" decoding="async" />;
  if (isSafari()) return <img className="ai-cutout" src={`${DIR}/moving-safari.webp`} draggable={false} alt={alt} decoding="async" />;
  return <video ref={video} className="ai-cutout" src={`${DIR}/moving.webm`} poster={`${DIR}/moving-still.webp`} autoPlay muted loop playsInline aria-label={alt} />;
};
