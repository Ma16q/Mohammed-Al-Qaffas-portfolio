import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Project } from '../types/portfolio';
import { X, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const bodyVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } }
};
const rowVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } }
} as const;

const ModalCard: React.FC<{ project: Project; onClose: () => void }> = ({ project, onClose }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';

  const title = isAr && project.titleAr ? project.titleAr : project.title;
  const tagline = isAr && project.taglineAr ? project.taglineAr : project.tagline;
  const story = isAr ? project.storyAr : project.story;
  const labels = t.projects.story;
  const parts = [
    [project.isIdea ? labels.idea : labels.problem, story.problem],
    [labels.role, story.role],
    [labels.decision, story.decision],
    [labels.result, story.result]
  ];
  const highlights = isAr && project.highlightsAr ? project.highlightsAr : project.highlights;

  return (
    <motion.div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <motion.div
        className="modal-card glass-panel"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 48, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: 0.95, transition: { duration: 0.18 } }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title">{title}</h2>
            {tagline && <p className="modal-tagline">{tagline}</p>}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t.projects.closeModal}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scroll Body */}
        <motion.div className="modal-body" variants={bodyVariants} initial="hidden" animate="show">
          {/* The story: what it solves, my part, one decision, and where it ended up */}
          <div className="story">
            <motion.div className={`story-shot ${project.image ? '' : 'is-app'}`} variants={rowVariants}>
              {project.image ? (
                <>
                  <img src={project.image} alt={title} className={project.imageDark ? 'theme-img-light' : ''} style={{ objectPosition: project.imageFocus }} />
                  {project.imageDark && <img src={project.imageDark} alt={title} className="theme-img-dark" style={{ objectPosition: project.imageFocus }} />}
                </>
              ) : (
                <img src={project.appIcon} alt={title} />
              )}
            </motion.div>
            <dl className="story-parts">
              {parts.map(([label, text]) => (
                <motion.div key={label} className="story-part" variants={rowVariants}>
                  <dt>{label}</dt>
                  <dd>{text}</dd>
                </motion.div>
              ))}
            </dl>
          </div>

          {/* Highlights */}
          {highlights && highlights.length > 0 && (
            <div className="modal-section">
              <motion.h4 className="modal-section-title" variants={rowVariants}>
                <span>{t.projects.keyHighlights}</span>
              </motion.h4>
              <ul className="modal-highlights-list">
                {highlights.map((h, i) => (
                  <motion.li key={i} className="modal-highlight-item" variants={rowVariants}>
                    <span>{h}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}

          {/* Tech Stack */}
          {project.techStack && (
            <div className="modal-section">
              <motion.h4 className="modal-section-title" variants={rowVariants}>
                <span>{t.projects.techStack}</span>
              </motion.h4>
              <div className="modal-tech-pills">
                {project.techStack.map((tech, i) => (
                  <motion.span key={i} className="tech-pill" variants={rowVariants}>
                    {tech}
                  </motion.span>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Modal Footer Actions */}
        <div className="modal-footer">
          <div className="modal-links-row">
            {project.links.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn-card ${link.type}`}
                style={{ padding: '0.65rem 1.25rem' }}
              >
                <span>{isAr && link.labelAr ? link.labelAr : link.label}</span>
                <ExternalLink size={14} />
              </a>
            ))}
          </div>
          <button type="button" className="btn-secondary" onClick={onClose} style={{ fontSize: '0.85rem' }}>
            {t.projects.closeModal}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && <ModalCard key={project.id} project={project} onClose={onClose} />}
    </AnimatePresence>
  );
};
