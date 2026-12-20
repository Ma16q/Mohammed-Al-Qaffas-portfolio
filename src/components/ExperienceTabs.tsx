import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Briefcase, GraduationCap, Trophy, Users } from 'lucide-react';
import { experienceData } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';

const ICONS: Record<string, React.ReactNode> = {
  'coop-training': <Briefcase size={17} />,
  'iau-degree': <GraduationCap size={17} />,
  'gdg-campus': <Users size={17} />,
  hackathon: <Trophy size={17} />
};

interface ExperienceTabsProps {
  onSelectSkill?: (skill: string) => void;
}

// Experience as a list of roles beside one open card: pick a role and its card slides in
export const ExperienceTabs: React.FC<ExperienceTabsProps> = ({ onSelectSkill }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';
  const [open, setOpen] = useState(experienceData[0]?.id);
  const item = experienceData.find((e) => e.id === open) ?? experienceData[0];

  return (
    <div className="xp">
      <div className="xp-list" role="tablist" aria-label={isAr ? 'الخبرات' : 'Experience'}>
        {experienceData.map((e) => {
          const active = e.id === item.id;
          return (
            <button
              key={e.id}
              type="button"
              role="tab"
              id={`xp-tab-${e.id}`}
              aria-selected={active}
              aria-controls="xp-card"
              className={`xp-tab ${active ? 'is-active' : ''}`}
              onClick={(event) => {
                setOpen(e.id);
                // On phones the roles are a sideways row: bring the picked one fully into view
                const tab = event.currentTarget;
                const row = tab.parentElement;
                if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
              }}
            >
              <span className="xp-icon" aria-hidden="true">{ICONS[e.id] ?? <Briefcase size={17} />}</span>
              <span className="xp-tab-text">
                <span className="xp-tab-role">{isAr ? e.roleAr : e.role}</span>
                <span className="xp-tab-when">{isAr ? e.periodAr : e.period}</span>
              </span>
            </button>
          );
        })}
      </div>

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
            <span className="xp-card-mark" aria-hidden="true">{ICONS[item.id] ?? <Briefcase size={17} />}</span>
            <header className="xp-card-head">
              <div>
                <h4>{isAr ? item.roleAr : item.role}</h4>
                <p className="xp-org">{isAr ? item.organizationAr : item.organization}</p>
              </div>
              <span className="xp-when">{isAr ? item.periodAr : item.period}</span>
            </header>
            <p className="xp-text">{isAr ? item.descriptionAr : item.description}</p>
            <div className="xp-tags">
              {item.tags.map((tag) => (
                <button key={tag} type="button" onClick={() => onSelectSkill?.(tag)} title={t.projects.clickToFilter}>
                  {tag}
                </button>
              ))}
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
};
