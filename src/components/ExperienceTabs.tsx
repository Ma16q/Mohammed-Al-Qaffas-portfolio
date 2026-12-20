import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Briefcase, ChevronDown, GraduationCap, Users } from 'lucide-react';
import { experienceData, type ExperienceItem } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';

const ICON: Record<ExperienceItem['kind'], React.ComponentType<{ size?: number }>> = {
  work: Briefcase,
  club: Users,
  award: Award,
  study: GraduationCap
};

interface ExperienceTabsProps {
  onSelectSkill?: (skill: string) => void;
}

/** The organisation's logo where there is one, otherwise the icon for its kind */
const Mark: React.FC<{ item: ExperienceItem; size?: number }> = ({ item, size = 17 }) => {
  const Icon = ICON[item.kind];
  return item.logo ? <img src={item.logo} alt="" className="xp-logo" loading="lazy" /> : <Icon size={size} />;
};

const Card: React.FC<{ item: ExperienceItem; isAr: boolean; onSelectSkill?: (skill: string) => void; hint: string }> = ({ item, isAr, onSelectSkill, hint }) => {
  const Icon = ICON[item.kind];
  return (
    <>
      <span className="xp-card-mark" aria-hidden="true"><Icon size={100} /></span>
      <header className="xp-card-head">
        {item.logo && <img src={item.logo} alt="" className="xp-card-logo" loading="lazy" />}
        <div className="xp-card-title">
          <h4>{isAr ? item.roleAr : item.role}</h4>
          <p className="xp-org">{isAr ? item.organizationAr : item.organization}</p>
        </div>
        <span className={`xp-when ${item.current ? 'is-now' : ''}`}>{isAr ? item.periodAr : item.period}</span>
      </header>
      <p className="xp-text">{isAr ? item.descriptionAr : item.description}</p>
      <div className="xp-tags">
        {item.tags.map((tag) => (
          <button key={tag} type="button" onClick={() => onSelectSkill?.(tag)} title={hint}>{tag}</button>
        ))}
      </div>
    </>
  );
};

// Experience as a timeline of roles beside one open card. The marker slides along the rail to the role
// you pick; on phones the timeline stays vertical and the card opens under its role
export const ExperienceTabs: React.FC<ExperienceTabsProps> = ({ onSelectSkill }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';
  const [open, setOpen] = useState(experienceData[0]?.id);
  const [clubsOpen, setClubsOpen] = useState(true);
  const clubCount = experienceData.filter((x) => x.kind === 'club').length;
  const index = Math.max(0, experienceData.findIndex((e) => e.id === open));
  const item = experienceData[index];

  return (
    <div className="xp">
      <div className="xp-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={item.id}
            id="xp-card"
            role="tabpanel"
            aria-labelledby={`xp-tab-${item.id}`}
            className="xp-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card item={item} isAr={isAr} onSelectSkill={onSelectSkill} hint={t.projects.clickToFilter} />
          </motion.article>
        </AnimatePresence>
      </div>

      <div className="xp-list" role="tablist" aria-label={isAr ? 'الخبرات' : 'Experience'}>
        {/* The rail fills up to the role that is open */}
        <span className="xp-rail" aria-hidden="true">
          <motion.span className="xp-rail-fill" animate={{ scaleY: (index + 0.5) / experienceData.length }} transition={{ type: 'spring', stiffness: 220, damping: 28 }} />
        </span>
        {experienceData.map((e, i) => {
          const active = e.id === item.id;
          const club = e.kind === 'club';
          const firstClub = club && experienceData[i - 1]?.kind !== 'club';
          const lastClub = club && experienceData[i + 1]?.kind !== 'club';
          return (
            <React.Fragment key={e.id}>
              {/* The student clubs sit together under one heading that folds them away */}
              {firstClub && (
                <button type="button" className="xp-group" aria-expanded={clubsOpen} onClick={() => setClubsOpen((v) => !v)}>
                  <Users size={14} />
                  <span>{isAr ? 'الأندية الطلابية' : 'Student clubs'}</span>
                  <span className="xp-group-count">{isAr ? `${clubCount} مناصب` : `${clubCount} roles`}</span>
                  <ChevronDown size={14} className="xp-group-chevron" />
                </button>
              )}
            {(!club || clubsOpen || active) && (
            <div className={`xp-entry ${club ? 'is-club' : ''} ${firstClub ? 'is-first-club' : ''} ${lastClub ? 'is-last-club' : ''}`}>
              <button
                type="button"
                role="tab"
                id={`xp-tab-${e.id}`}
                aria-selected={active}
                aria-controls="xp-card"
                className={`xp-tab ${active ? 'is-active' : ''}`}
                onClick={() => setOpen(e.id)}
              >
                <span className="xp-node" aria-hidden="true">
                  {active && <motion.span layoutId={`xp-marker-${language}`} className="xp-marker" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                </span>
                <span className={`xp-icon ${e.logo ? 'has-logo' : ''}`} aria-hidden="true"><Mark item={e} /></span>
                <span className="xp-tab-text">
                  <span className="xp-tab-role">{isAr ? e.roleAr : e.role}</span>
                  <span className="xp-tab-org">{isAr ? e.organizationAr : e.organization}</span>
                  <span className="xp-tab-when">
                    {e.current && <span className="xp-now">{isAr ? 'الآن' : 'Now'}</span>}
                    {isAr ? e.periodAr : e.period}
                  </span>
                </span>
              </button>
              {/* Phones: the card opens right under its role */}
              <AnimatePresence initial={false}>
                {active && (
                  <motion.div
                    className="xp-inline"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="xp-card"><Card item={e} isAr={isAr} onSelectSkill={onSelectSkill} hint={t.projects.clickToFilter} /></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
