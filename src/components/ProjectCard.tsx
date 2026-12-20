import React, { useState } from 'react';
import type { Project } from '../types/portfolio';
import { TiltCard } from './TiltCard';
import { Info, ExternalLink, RotateCcw, ArrowLeftRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ProjectCardProps {
  project: Project;
  theme?: 'dark' | 'light';
  onInspect?: (project: Project) => void;
}

// Where a project lives, shown like an address bar: a running site, the store, or its source
const projectAddress = (project: Project): { text: string; live: boolean } | null => {
  const live = project.links.find((l) => l.type === 'launch');
  if (live) return { text: live.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), live: true };
  if (project.isGooglePlay || project.links.some((l) => l.type === 'google-play')) return { text: 'Google Play', live: true };
  const repo = project.links.find((l) => l.url.includes('github.com'));
  if (repo) return { text: repo.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), live: false };
  return null;
};

// A flip card: the front is the project's picture with its name, a one-line description and its main tags;
// a click turns it over to the full description, the stack and the links
export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onInspect }) => {
  const { t, language } = useLanguage();
  const isAr = language === 'ar';
  const [flipped, setFlipped] = useState(false);

  const address = projectAddress(project);
  const title = isAr && project.titleAr ? project.titleAr : project.title;
  const summary = isAr && project.summaryAr ? project.summaryAr : project.summary;
  const tagline = (isAr ? project.taglineAr : project.tagline) ?? summary;
  const tags = project.tags.slice(0, 3);
  const isSunan = project.id === 'sunan';

  // Clicking anywhere on the card turns it, except on its own links and buttons
  const turnFromCard = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    setFlipped((f) => !f);
  };

  const preview = project.isGooglePlay ? (
    <div className={`app-icon-preview ${isSunan ? 'sunan-preview' : 'musbihati-preview'}`}>
      <div className="app-icon-wrap">
        <img src={project.appIcon} alt={`${title} - App Icon`} className="app-icon-img" loading="lazy" />
      </div>
      <div className="holo-badge" style={{ top: '0.75rem', left: isAr ? 'auto' : '0.75rem', right: isAr ? '0.75rem' : 'auto' }}>
        <span className="holo-radar-dot" style={{ background: isSunan ? '#10b981' : '#7c9fd9' }}></span>
        <span>{t.projects.appBadge}</span>
      </div>
    </div>
  ) : (
    <div className="project-preview">
      <img src={project.image} alt={`${title} preview`} className={`project-img ${project.imageDark ? 'theme-img-light' : ''}`} loading="lazy" decoding="async" />
      {project.imageDark && <img src={project.imageDark} alt={`${title} dark preview`} className="project-img theme-img-dark" loading="lazy" decoding="async" />}
      <div className="project-overlay"></div>
    </div>
  );

  const addressLine = address ? (
    <span className={`project-address ${address.live ? 'is-live' : ''}`} dir="ltr">
      <span className="project-address-dot" aria-hidden="true" />
      <span className="project-address-text">{address.text}</span>
    </span>
  ) : null;

  return (
    <TiltCard className={`project-card flip-card ${flipped ? 'is-flipped' : ''} ${project.isGooglePlay ? 'app-card' : ''}`}>
      <div className="flip-inner" onClick={turnFromCard}>
        <div className="flip-face flip-front" aria-hidden={flipped}>
          {addressLine}
          {preview}
          <h3 className="project-title">{title}</h3>
          <p className="flip-tagline">{tagline}</p>
          <div className="flip-foot">
            <div className="project-tags">
              {tags.map((tag, i) => (
                <span key={i} className={`tag ${tag.color || ''}`}>{isAr && tag.textAr ? tag.textAr : tag.text}</span>
              ))}
            </div>
            <button type="button" className="flip-toggle" onClick={() => setFlipped(true)} tabIndex={flipped ? -1 : 0}>
              <ArrowLeftRight size={14} />
              <span>{isAr ? 'التفاصيل' : 'Details'}</span>
            </button>
          </div>
        </div>

        <div className="flip-face flip-back" aria-hidden={!flipped}>
          <div className="flip-back-head">
            <h3 className="project-title">{title}</h3>
            <button type="button" className="flip-toggle" onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1} aria-label={isAr ? 'رجوع للصورة' : 'Back to the picture'}>
              <RotateCcw size={14} />
            </button>
          </div>
          <p className="project-summary">{summary}</p>
          {project.techStack && (
            <div className="flip-stack">
              {project.techStack.slice(0, 6).map((s) => <span key={s}>{s}</span>)}
            </div>
          )}
          <div className="project-actions">
            {project.links.map((link, i) => (
              <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className={`btn-card ${link.type}`} tabIndex={flipped ? 0 : -1}>
                <span>{isAr && link.labelAr ? link.labelAr : link.label}</span>
                <ExternalLink size={13} />
              </a>
            ))}
            {onInspect && (
              <button type="button" className="btn-card outline" onClick={() => onInspect(project)} title={t.projects.inspectBtn} tabIndex={flipped ? 0 : -1} style={{ flex: '0 0 auto', padding: '0.7rem 0.9rem' }}>
                <Info size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </TiltCard>
  );
};
