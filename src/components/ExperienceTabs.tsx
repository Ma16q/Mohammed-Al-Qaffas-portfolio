import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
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

/** How far down the screen a role becomes the current one, as a share of its height */
const READING_LINE = 0.46;
/** Pause between two steps of the marker, so a quick scroll still visits the roles one by one */
const STEP_MS = 110;
/** Where the rail starts below the top of the list */
const RAIL_TOP = 18;

const isPhone = () => window.matchMedia('(max-width: 760px)').matches;

const cardMotion = {
  enter: (down: number) => ({ opacity: 0, y: 14 * down }),
  rest: { opacity: 1, y: 0, transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } },
  leave: (down: number) => ({ opacity: 0, y: -8 * down, transition: { duration: 0.12 } })
} as const;

// Experience as a timeline of roles beside one open card. While the page scrolls, the line grows and the marker at
// its end steps from role to role; a role can also be picked by hand. On phones the card opens under its role by tap
export const ExperienceTabs: React.FC<ExperienceTabsProps> = ({ onSelectSkill }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';
  const still = Boolean(useReducedMotion());
  const list = useRef<HTMLDivElement>(null);
  // Where the marker stands, and whose card is open. The card waits until the marker has come to rest
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(0);
  const [down, setDown] = useState(1);
  const [clubsOpen, setClubsOpen] = useState(true);
  const here = useRef(0);
  const goal = useRef(0);
  /** Scroll position at which a role was picked by hand; scrolling on from there takes over again */
  const picked = useRef<number | null>(null);
  const clubCount = experienceData.filter((x) => x.kind === 'club').length;
  const item = experienceData[open];

  const target = useMotionValue(0);
  const smooth = useSpring(target, { stiffness: 240, damping: 30, mass: 0.8 });
  const head = still ? target : smooth;
  const fill = useTransform(head, (y) => Math.max(0, y - RAIL_TOP));

  const show = (i: number) => {
    setDown(i >= open ? 1 : -1);
    setOpen(i);
  };

  const pick = (i: number) => {
    picked.current = window.scrollY;
    here.current = goal.current = i;
    setAt(i);
    show(i);
  };

  // The role at the reading line is where the marker is heading; it gets there one role at a time
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    let frame = 0;
    let timer = 0;
    const tabs = () => [...box.querySelectorAll<HTMLElement>('[role="tab"]')];
    const step = () => {
      timer = 0;
      const order = tabs().map((tab) => Number(tab.dataset.i));
      const from = order.indexOf(here.current);
      const to = order.indexOf(goal.current);
      if (to < 0 || from === to) return;
      here.current = from < 0 ? goal.current : order[from + Math.sign(to - from)];
      setAt(here.current);
      timer = window.setTimeout(step, STEP_MS);
    };
    const read = () => {
      frame = 0;
      if (picked.current !== null) {
        if (Math.abs(window.scrollY - picked.current) < 90) return;
        picked.current = null;
      }
      const { top, bottom } = box.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) return;
      const line = window.innerHeight * READING_LINE;
      const passed = tabs().filter((tab) => {
        const r = tab.getBoundingClientRect();
        return r.top + r.height / 2 <= line;
      });
      goal.current = Number(passed[passed.length - 1]?.dataset.i ?? 0);
      if (!timer) step();
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // The marker sits on the current role's node, also when the list changes height
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const place = () => {
      const tab = box.querySelector<HTMLElement>(`[data-i="${at}"]`);
      if (!tab) return;
      const r = tab.getBoundingClientRect();
      const y = r.top - box.getBoundingClientRect().top + r.height / 2;
      if (target.get() === 0) smooth.jump(y);
      target.set(y);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(box);
    return () => watch.disconnect();
  }, [at, clubsOpen, language, smooth, target]);

  useEffect(() => {
    if (at === open || isPhone()) return;
    const wait = window.setTimeout(() => {
      setDown(at > open ? 1 : -1);
      setOpen(at);
    }, STEP_MS + 30);
    return () => window.clearTimeout(wait);
  }, [at, open]);

  return (
    <div className="xp">
      <div className="xp-stage">
        <AnimatePresence mode="wait" initial={false} custom={down}>
          <motion.article
            key={item.id}
            id="xp-card"
            role="tabpanel"
            aria-labelledby={`xp-tab-${item.id}`}
            className="xp-card"
            custom={down}
            variants={cardMotion}
            initial="enter"
            animate="rest"
            exit="leave"
          >
            <Card item={item} isAr={isAr} onSelectSkill={onSelectSkill} hint={t.projects.clickToFilter} />
          </motion.article>
        </AnimatePresence>
      </div>

      <div ref={list} className="xp-list" role="tablist" aria-label={isAr ? 'الخبرات' : 'Experience'}>
        {/* The line grows with the scroll, and the marker is its end */}
        <span className="xp-rail" aria-hidden="true">
          <motion.span className="xp-rail-fill" style={{ height: fill }} />
        </span>
        <motion.span className="xp-marker" style={{ y: head }} aria-hidden="true" />
        {experienceData.map((e, i) => {
          const active = i === at;
          const shown = i === open;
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
            {(!club || clubsOpen || active || shown) && (
            <div className={`xp-entry ${club ? 'is-club' : ''} ${firstClub ? 'is-first-club' : ''} ${lastClub ? 'is-last-club' : ''}`}>
              <button
                type="button"
                role="tab"
                id={`xp-tab-${e.id}`}
                data-i={i}
                aria-selected={shown}
                aria-controls="xp-card"
                className={`xp-tab ${active ? 'is-active' : ''} ${i < at ? 'is-past' : ''}`}
                onClick={() => pick(i)}
              >
                <span className="xp-node" aria-hidden="true" />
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
                {shown && (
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
