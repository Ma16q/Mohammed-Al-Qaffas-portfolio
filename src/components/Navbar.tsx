import React, { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Globe, Send, FileDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ThemeToggle, type ThemeOrigin } from './ThemeToggle';
import { Magnetic } from './Magnetic';
import type { SectionId } from '../hooks/useSectionNav';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: (mode?: 'dark' | 'light', origin?: ThemeOrigin) => void;
  onOpenTerminal?: () => void;
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ theme, onToggleTheme, onOpenTerminal, activeSection, onNavigate }) => {
  const { language, setLanguage, t } = useLanguage();
  const nextLanguage = language === 'ar' ? 'en' : 'ar';
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (value) => setIsScrolled(value > 24));

  const handleNavClick = (sectionId: SectionId, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(sectionId);
  };

  const navItems: { id: SectionId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'projects', label: t.nav.projects },
    { id: 'about', label: t.nav.about }
  ];

  return (
    <motion.header
      className={`navbar-wrapper ${isScrolled ? 'is-scrolled' : ''}`}
      layoutRoot
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.1 }}
    >
      <nav className="navbar" aria-label="Main Navigation">
        <a href="#home" className="brand-logo" aria-label="Mohammed Ahmed Portfolio Home" onClick={(e) => handleNavClick('home', e)}>
          {/* Mark: the cut-out AI avatar rising from a warm stone tile */}
          <span className="logo-avatar">
            <img src="/assets/images/avatar-cutout-logo.webp" alt="" width={34} height={34} decoding="async" />
          </span>
          <span>Mohamed Ahmed</span>
        </a>

        {/* Navigation links share one pill that slides to the active section.
            The layoutId is per-language so it does not fly across when the layout mirrors. */}
        <ul className="nav-links">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => handleNavClick(item.id, e)}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`nav-pill-${language}`}
                      className="nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="nav-link-label">{item.label}</span>
                  {isActive && <span className="nav-active-dot" aria-hidden="true" />}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="nav-actions-group">
          {/* Language toggle: one pill showing the language you'd switch to; the globe turns on each switch */}
          <button
            type="button"
            className="lang-toggle"
            onClick={() => setLanguage(nextLanguage)}
            title={nextLanguage === 'en' ? 'Switch to English' : 'التحويل للغة العربية'}
            aria-label={nextLanguage === 'en' ? 'Switch to English' : 'التحويل للغة العربية'}
          >
            <motion.span
              className="lang-toggle-globe"
              animate={{ rotate: language === 'ar' ? 0 : 180 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              aria-hidden="true"
            >
              <Globe size={15} />
            </motion.span>
            <span className="lang-toggle-label">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={nextLanguage}
                  lang={nextLanguage}
                  initial={{ y: '120%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '-120%', opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                >
                  {nextLanguage === 'en' ? 'EN' : 'عربي'}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>

          {/* CV download: stays put; only its arrow dips on hover */}
          {onOpenTerminal && (
            <span className="nav-cv-wrap">
            <a
              href="/Mohammed_AlQaffas_CV.pdf"
              download="Mohammed_AlQaffas_CV.pdf"
              className="nav-cv-btn"
              title={language === 'ar' ? 'تحميل السيرة الذاتية (PDF)' : 'Download Resume (PDF)'}
              aria-label={language === 'ar' ? 'تحميل السيرة الذاتية' : 'Download Resume'}
            >
              <FileDown size={14} className="cv-icon" />
              <span>{language === 'ar' ? 'السيرة الذاتية' : 'Resume CV'}</span>
            </a>
          </span>
          )}

          {/* Contact CTA: the only button that leans toward the cursor, capped so it never touches its neighbours */}
          <Magnetic className="nav-cta-wrap" strength={0.3} max={5}>
            <a
              href="#contact"
              className={`nav-cta ${activeSection === 'contact' ? 'active' : ''}`}
              onClick={(e) => handleNavClick('contact', e)}
              title={language === 'ar' ? 'تواصل معي مباشرة' : 'Contact me directly'}
            >
              {activeSection === 'contact' && (
                <motion.span
                  layoutId={`nav-pill-${language}`}
                  className="nav-cta-active-glow"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              {activeSection === 'contact' && (
                <span className="nav-active-dot cta-active-dot" aria-hidden="true" />
              )}
              <span>{t.nav.contactBtn}</span>
              <Send size={14} className="cta-plane" />
            </a>
          </Magnetic>

          {/* Theme Toggle Button */}
          <ThemeToggle theme={theme} onToggle={(origin) => onToggleTheme(undefined, origin)} />
        </div>
      </nav>
    </motion.header>
  );
};
