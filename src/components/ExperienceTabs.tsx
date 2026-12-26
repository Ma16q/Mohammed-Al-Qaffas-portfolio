import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from 'motion/react';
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

/** How far down the screen a role becomes the current one, as a share of its height */
const READING_LINE = 0.46;
/** Once the scroll has paused this long the marker settles on a role, and a role's card opens after the same time, ms */
const REST_MS = 150;
/** Scrolling this far from where a role was picked by hand lets the scroll lead again, px */
const LET_GO = 90;
/** How long a card takes to unfold under its role on a phone, s */
const UNFOLD = 0.3;
/** Where the rail starts below the top of the list */
const RAIL_TOP = 18;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const isPhone = () => window.matchMedia('(max-width: 760px)').matches;

/** A role on the line: its place in the data, and the middle of its dot from the top of the list, px */
interface Stop {
  i: number;
  y: number;
}

/** Where the marker belongs when the reading line crosses the list at y: it glides from stop to stop, slowing down at each */
const along = (stops: Stop[], y: number) => {
  const next = stops.findIndex((s) => s.y > y);
  if (next <= 0) return stops[next < 0 ? stops.length - 1 : 0].y;
  const from = stops[next - 1].y;
  const gap = stops[next].y - from;
  const p = (y - from) / gap;
  return from + gap * p * p * (3 - 2 * p);
};

const nearest = (stops: Stop[], y: number) => stops.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a));

const textMotion = {
  enter: (down: number) => ({ opacity: 0, y: 12 * down }),
  rest: { opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE_OUT } },
  leave: (down: number) => ({ opacity: 0, y: -8 * down, transition: { duration: 0.14 } })
} as const;

// Experience as a timeline of roles beside one open card. The line grows with the scroll and the marker at its end
// glides from role to role; a role can also be picked by hand. On phones the card opens under its role by tap
export const ExperienceTabs: React.FC<ExperienceTabsProps> = ({ onSelectSkill }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';
  const still = Boolean(useReducedMotion());
  const list = useRef<HTMLDivElement>(null);
  const stops = useRef<Stop[]>([]);
  // The role the marker is on, and whose card is open. The card waits until the marker has come to rest
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(0);
  const [down, setDown] = useState(1);
  const [clubsOpen, setClubsOpen] = useState(true);
  /** A role picked by hand, with the time, the page's scroll and the role's place on the screen at that moment */
  const picked = useRef<{ i: number; time: number; scroll: number; top: number } | null>(null);
  const clubCount = experienceData.filter((x) => x.kind === 'club').length;
  const item = experienceData[open];

  const target = useMotionValue(0);
  const glide = useSpring(target, { stiffness: 260, damping: 32, mass: 0.7 });
  const head = still ? target : glide;
  const grown = useTransform(head, (y) => Math.max(0, y - RAIL_TOP));
  const fill = useMotionTemplate`calc(-100% + ${grown}px)`;

  // The text's own height, which the open card grows or shrinks to
  const text = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState<number | 'auto'>('auto');

  const show = (i: number) => {
    setDown(i >= open ? 1 : -1);
    setOpen(i);
  };

  /** Where the marker belongs: on the role picked by hand, or with the scroll, and once that pauses on the nearest role */
  const aim = useCallback((moving: boolean) => {
    const all = stops.current;
    if (!list.current || !all.length) return 0;
    const own = all.find((s) => s.i === picked.current?.i);
    if (own) return own.y;
    const y = along(all, window.innerHeight * READING_LINE - list.current.getBoundingClientRect().top);
    return moving && !still ? y : nearest(all, y).y;
  }, [still]);

  const placeOf = (i: number) => (list.current?.getBoundingClientRect().top ?? 0) + (stops.current.find((s) => s.i === i)?.y ?? 0);

  const pick = (i: number, time: number) => {
    picked.current = { i, time, scroll: window.scrollY, top: placeOf(i) };
    target.set(aim(false));
    setAt(i);
    show(i);
  };

  useEffect(() => {
    let frame = 0;
    let pause = 0;
    const read = () => {
      frame = 0;
      // Only a real scroll moves both the page and the role on the screen; a card folding away moves just one of them
      const own = picked.current;
      if (own && Math.min(Math.abs(window.scrollY - own.scroll), Math.abs(placeOf(own.i) - own.top)) > LET_GO) picked.current = null;
      target.set(aim(true));
    };
    const settle = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      target.set(aim(false));
    };
    const onScroll = () => {
      window.clearTimeout(pause);
      pause = window.setTimeout(settle, REST_MS);
      frame ||= requestAnimationFrame(read);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(pause);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [aim, target]);

  // The stops are measured again whenever the list changes height
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const measure = () => {
      const own = picked.current;
      const before = own && stops.current.find((s) => s.i === own.i);
      const { top } = box.getBoundingClientRect();
      stops.current = [...box.querySelectorAll<HTMLElement>('[role="tab"]')].map((tab) => {
        const r = tab.getBoundingClientRect();
        return { i: Number(tab.dataset.i), y: r.top - top + r.height / 2 };
      });
      // On a phone the card folding away above must not pull the tapped role from under the finger
      const after = own && stops.current.find((s) => s.i === own.i);
      if (before && after && after.y !== before.y && performance.now() - own.time < UNFOLD * 1000 + 200) {
        own.scroll += after.y - before.y;
        window.scrollBy({ top: after.y - before.y, behavior: 'instant' });
      }
      const y = aim(false);
      if (target.get() === 0) glide.jump(y);
      target.set(y);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, [aim, clubsOpen, language, glide, target]);

  // The role nearest to the marker is the current one, so a quick scroll still lights them one after another
  useMotionValueEvent(head, 'change', (y) => {
    if (!picked.current && stops.current.length) setAt(nearest(stops.current, y).i);
  });

  useEffect(() => {
    if (at === open || picked.current || isPhone()) return;
    const wait = window.setTimeout(() => {
      setDown(at > open ? 1 : -1);
      setOpen(at);
    }, REST_MS);
    return () => window.clearTimeout(wait);
  }, [at, open]);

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
        {/* The line grows with the scroll, and the marker is its end */}
        <span className="xp-rail" aria-hidden="true">
          <motion.span className="xp-rail-fill" style={{ y: fill }} />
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
                onClick={(event) => pick(i, event.timeStamp)}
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
