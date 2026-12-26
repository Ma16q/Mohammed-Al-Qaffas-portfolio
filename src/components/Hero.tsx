import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'motion/react';
import { RefreshCw, FileDown, Terminal } from "lucide-react";
import { useLanguage } from '../context/LanguageContext';
import { useTypewriter } from '../hooks/useTypewriter';
import { HeroOrbit } from './HeroOrbit';
import { MovingAvatar } from './MovingAvatar';
import { AvatarHintCanvas } from './AvatarHintCanvas';

// One entrance on load: a short fade and rise with a small stagger, one easing curve
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } }
};
const riseIn = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } }
} as const;

const tiltSpring = { stiffness: 150, damping: 16, mass: 0.6 };
const MAX_AVATAR_TILT = 6;

interface HeroProps {
  onOpenTerminal?: () => void;
  theme?: 'dark' | 'light';
}

export const Hero: React.FC<HeroProps> = ({ onOpenTerminal, theme = 'dark' }) => {
  const photoRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // Odd turns show the avatar, even ones the photo
  const [turns, setTurns] = useState(0);
  const isFlipped = turns % 2 === 1;
  const { t, language } = useLanguage();
  const isAr = language === 'ar';
  const reduceMotion = useReducedMotion();
  const typed = useTypewriter(t.ui.typedPhrases, !reduceMotion);

  // Avatar card leans toward the cursor
  const tiltX = useSpring(0, tiltSpring);
  const tiltY = useSpring(0, tiltSpring);

  const handleAvatarMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - rect.left) / rect.width - 0.5) * 2 * MAX_AVATAR_TILT);
    tiltX.set(-((e.clientY - rect.top) / rect.height - 0.5) * 2 * MAX_AVATAR_TILT);
  };

  const handleAvatarLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const toggleFlip = () => setTurns((n) => n + 1);

  return (
    <section className="hero-section" id="home">
      <div className="container">
        <div className="hero-grid">
          {/* Hero Left Content */}
          <motion.div className="hero-content" variants={staggerContainer} initial="hidden" animate="show">
            <motion.div className="status-badge" variants={riseIn}>
              <span className="status-dot"></span>
              <span>{t.hero.statusBadge}</span>
            </motion.div>

            <motion.h1 className="hero-title" variants={riseIn}>
              {t.hero.titleStart}{' '}
              <span className="title-accent">{t.hero.titleGradient}</span>{' '}
              {t.hero.titleEnd}
            </motion.h1>

            {/* Typewriter line cycling through the main stack */}
            <motion.p className="hero-typed" variants={riseIn}>
              <span className="typed-prefix">{t.ui.typedPrefix}</span>
              <span className="typed-text" dir="ltr">
                {typed}
                <span className="typed-caret" aria-hidden="true"></span>
              </span>
            </motion.p>

            <motion.p className="hero-subtitle" variants={riseIn}>
              <span className="subtitle-full">{t.hero.subtitle}</span>
              <span className="subtitle-short">{t.hero.subtitleShort}</span>
            </motion.p>

            {/* Primary: the CV (what a recruiter wants). Projects are right below and in the navbar */}
            <motion.div className="hero-actions" variants={riseIn}>
              <a
                href="/Mohammed_AlQaffas_CV.pdf"
                download="Mohammed_AlQaffas_CV.pdf"
                className="btn-primary hero-cv-btn"
                title={isAr ? 'تحميل السيرة الذاتية (PDF)' : 'Download Resume (PDF)'}
              >
                <FileDown size={16} />
                <span>{isAr ? 'تحميل السيرة الذاتية' : 'Download CV'}</span>
              </a>

              {/* Secondary: the dev terminal, with the key that opens it from anywhere */}
              {onOpenTerminal && (
                <button type="button" className="btn-secondary hero-cli-btn" onClick={onOpenTerminal}>
                  <Terminal size={16} />
                  <span>{t.hero.openCliBtn}</span>
                  <kbd className="hero-kbd" aria-hidden="true">`</kbd>
                </button>
              )}
            </motion.div>

            <motion.div variants={riseIn}>
              <div className="stats-strip">
                <div className="stat-item">
                  <span className="stat-number">2+</span>
                  <span className="stat-label">{t.hero.statApps}</span>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                  <span className="stat-number">IAU</span>
                  <span className="stat-label">{t.hero.statUni}</span>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                  <span className="stat-number">3D</span>
                  <span className="stat-label">{t.hero.stat3d}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Hero Right: 3D Flippable Avatar Card */}
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.1 }}
          >
            <div
              ref={photoRef}
              className="avatar-card-container"
              onPointerMove={handleAvatarMove}
              onPointerLeave={handleAvatarLeave}
            >
              {/* The project models orbit the photo; click one to go to its card */}
              <HeroOrbit theme={theme} hostRef={photoRef} />
              <motion.div className="avatar-tilt" style={{ rotateX: tiltX, rotateY: tiltY }}>
                <div
                  ref={cardRef}
                  className={`avatar-3d-card ${isFlipped ? 'flipped' : ''}`}
                  onClick={toggleFlip}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleFlip();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isFlipped}
                  title="Click to flip between the personal photo and the 3D avatar"
                >
                  {/* Front Face (default): the real studio photo, in its frame */}
                  <div className="card-face face-front">
                    <img
                      src="/assets/images/mohammed_real_hero.webp"
                      draggable={false}
                      alt="Mohamed Ahmed - Personal Photo"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>

                  {/* Back Face: the AI avatar without a background; the frame fades away as the card turns */}
                  <div className="card-face face-back face-ai">
                    <div className="ai-cutout-wrap">
                      <MovingAvatar shown={isFlipped} used={turns > 0} alt={isAr ? 'أفاتار محمد' : 'Avatar of Mohamed'} />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Avatar Showcase Controls */}
              <div className="avatar-controls">
                <AvatarHintCanvas theme={theme} button={flipRef} card={cardRef} turned={isFlipped} />
                <button
                  ref={flipRef}
                  type="button"
                  className="flip-toggle-btn"
                  onClick={toggleFlip}
                  aria-label={isFlipped ? t.hero.flipShowReal : t.hero.flipShow3d}
                >
                  <motion.span
                    className="flip-icon-wrap"
                    animate={{ rotate: isFlipped ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                  >
                    <RefreshCw size={14} className="flip-icon" />
                  </motion.span>
                  <span className="flip-label">{isFlipped ? t.hero.flipShowReal : t.hero.flipShow3d}</span>
                  <span className="flip-label-short">{isFlipped ? t.hero.flipShowRealShort : t.hero.flipShow3d}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
