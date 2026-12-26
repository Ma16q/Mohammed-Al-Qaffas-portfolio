import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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

/** The kind of role, large and faint in the card's corner */
const CardMark: React.FC<{ item: ExperienceItem }> = ({ item }) => {
  const Icon = ICON[item.kind];
  return <span className="xp-card-mark" aria-hidden="true"><Icon size={100} /></span>;
};

const CardText: React.FC<{ item: ExperienceItem; isAr: boolean; onSelectSkill?: (skill: string) => void; hint: string }> = ({ item, isAr, onSelectSkill, hint }) => (
  <>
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

/** The marker lights a role once it is this close to the role's dot, and lets go of it this far away, px */
const MEET = 12;
const PART = 18;
/** A role's card opens after the marker has been with the role this long, ms */
const REST_MS = 200;
/** How long a card takes to unfold under its role on a phone, s */
const UNFOLD = 0.3;
/** How long a role picked by hand takes to reach the marker, ms: a little longer than the unfolding */
const BRING_MS = 480;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const isPhone = () => window.matchMedia('(max-width: 760px)').matches;

const middle = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
};

/** Scrolls until a role is at `line` on the screen, where the marker is, and keeps it on course while cards fold around it */
const bring = (tab: HTMLElement, list: HTMLElement, line: number, glide: boolean, done: () => void) => {
  const from = middle(tab);
  const start = performance.now();
  let frame = 0;
  const place = () => {
    const p = Math.min(1, (performance.now() - start) / BRING_MS);
    const eased = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    if (tab.isConnected) window.scrollBy({ top: middle(tab) - (glide ? from + (line - from) * eased : line), behavior: 'instant' });
    return p < 1;
  };
  // Cards change height in the middle of a frame; this puts the role right again before the frame is painted
  const watch = new ResizeObserver(() => void place());
  const byHand = ['wheel', 'touchstart', 'keydown'];
  const stop = () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    byHand.forEach((e) => window.removeEventListener(e, stop));
    done();
  };
  const step = () => {
    if (place()) frame = requestAnimationFrame(step);
    else stop();
  };
  watch.observe(list);
  byHand.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  frame = requestAnimationFrame(step);
  return stop;
};

const textMotion = {
  enter: (down: number) => ({ opacity: 0, y: 12 * down }),
  rest: { opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE_OUT } },
  leave: (down: number) => ({ opacity: 0, y: -8 * down, transition: { duration: 0.14 } })
} as const;

// Experience as a timeline of roles beside one open card. The marker keeps its height on the screen while the list moves
// past it, so the line behind it grows exactly with the scroll, and roles light up one after another as they reach it.
// Picking a role by hand brings it to the marker. On phones the card opens under its role by tap
export const ExperienceTabs: React.FC<ExperienceTabsProps> = ({ onSelectSkill }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';
  const still = Boolean(useReducedMotion());
  const list = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  /** The roles in the list, and the middle of each one's dot from the top of the list, px */
  const stops = useRef<{ i: number; y: number }[]>([]);
  const here = useRef(0);
  // The role the marker has reached, and whose card is open. The card waits until the marker has stayed with a role
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(0);
  const [down, setDown] = useState(1);
  const [clubsOpen, setClubsOpen] = useState(true);
  // A role picked by hand is on its way to the marker, and how to break that off
  const [coming, setComing] = useState(false);
  const halt = useRef<(() => void) | null>(null);
  const clubCount = experienceData.filter((x) => x.kind === 'club').length;
  const item = experienceData[open];

  // The text's own height, which the open card grows or shrinks to
  const text = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState<number | 'auto'>('auto');

  const show = (i: number) => {
    setDown(i >= open ? 1 : -1);
    setOpen(i);
  };

  const pick = (i: number, tab: HTMLElement) => {
    show(i);
    if (!list.current || !marker.current) return;
    halt.current?.();
    setComing(true);
    const line = parseFloat(getComputedStyle(marker.current).top) + marker.current.offsetHeight / 2;
    halt.current = bring(tab, list.current, line, !still, () => {
      halt.current = null;
      setComing(false);
    });
  };

  useEffect(() => () => halt.current?.(), []);

  /** The last role the marker has reached is the current one */
  const read = useCallback(() => {
    if (!list.current || !marker.current || !stops.current.length) return;
    const y = middle(marker.current) - list.current.getBoundingClientRect().top;
    const reached = stops.current.filter((s) => s.y <= y + (s.i <= here.current ? PART : MEET));
    here.current = (reached[reached.length - 1] ?? stops.current[0]).i;
    setAt(here.current);
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        read();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [read]);

  // The rail runs from the first role's dot to the last one's, which move when a card unfolds or the clubs fold away
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const measure = () => {
      const { top } = box.getBoundingClientRect();
      stops.current = [...box.querySelectorAll<HTMLElement>('[role="tab"]')].map((tab) => ({ i: Number(tab.dataset.i), y: middle(tab) - top }));
      const [first, last] = [stops.current[0], stops.current[stops.current.length - 1]];
      box.style.setProperty('--xp-first', `${first.y}px`);
      box.style.setProperty('--xp-span', `${last.y - first.y}px`);
      read();
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, [clubsOpen, language, read]);

  useEffect(() => {
    if (at === open || coming || isPhone()) return;
    const wait = window.setTimeout(() => {
      setDown(at > open ? 1 : -1);
      setOpen(at);
    }, REST_MS);
    return () => window.clearTimeout(wait);
  }, [at, open, coming]);

  useLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setTall(el.offsetHeight || 'auto'));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="xp">
      {/* The card itself stays; its text changes, and its height follows the text */}
      <div className="xp-stage">
        <article id="xp-card" role="tabpanel" aria-labelledby={`xp-tab-${item.id}`} className="xp-card">
          <CardMark key={item.kind} item={item} />
          <motion.div initial={false} animate={{ height: tall }} transition={{ duration: still ? 0 : 0.38, ease: EASE_OUT }}>
            <div ref={text}>
              <AnimatePresence mode="wait" initial={false} custom={down}>
                <motion.div key={item.id} custom={down} variants={textMotion} initial="enter" animate="rest" exit="leave">
                  <CardText item={item} isAr={isAr} onSelectSkill={onSelectSkill} hint={t.projects.clickToFilter} />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </article>
      </div>

      <div ref={list} className="xp-list" role="tablist" aria-label={isAr ? 'الخبرات' : 'Experience'}>
        {/* The coloured line runs under the roles' dots, and the marker at its end over them */}
        <span className="xp-rail" aria-hidden="true"><span className="xp-rail-fill" /></span>
        <span className="xp-track" aria-hidden="true"><span ref={marker} className="xp-marker" /></span>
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
                className={`xp-tab ${active ? 'is-active' : ''} ${i <= at ? 'is-past' : ''}`}
                onClick={(event) => pick(i, event.currentTarget)}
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
                    transition={{ duration: UNFOLD, ease: EASE_OUT }}
                  >
                    <div className="xp-card">
                      <CardMark item={e} />
                      <CardText item={e} isAr={isAr} onSelectSkill={onSelectSkill} hint={t.projects.clickToFilter} />
                    </div>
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
