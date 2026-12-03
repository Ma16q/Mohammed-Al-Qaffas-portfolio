import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { IconType } from 'react-icons';
import {
  SiPython, SiOpenjdk, SiNodedotjs, SiReact, SiTypescript, SiTailwindcss, SiJavascript,
  SiHtml5, SiAndroidstudio, SiAndroid, SiGooglegemini, SiGit, SiGoogleplay
} from 'react-icons/si';
import { skillsData, experienceData } from '../data/portfolioData';
import { Reveal } from './Reveal';
import { trackSpotlight } from '../lib/pointer';
import { ExternalLink, Briefcase, GraduationCap, Users, Trophy, Webhook } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { Skill } from '../types/portfolio';

// Each technology gets its own mark; it sits in the text colour and takes its brand colour on hover
const SKILL_ICONS: Record<string, { icon: IconType | typeof Webhook; brand: string }> = {
  'Python': { icon: SiPython, brand: '#3776AB' },
  'Java SDK': { icon: SiOpenjdk, brand: '#E76F00' },
  'Node.js': { icon: SiNodedotjs, brand: '#5FA04E' },
  'React 19': { icon: SiReact, brand: '#61DAFB' },
  'TypeScript': { icon: SiTypescript, brand: '#3178C6' },
  'Tailwind CSS v4': { icon: SiTailwindcss, brand: '#06B6D4' },
  'JavaScript (ES6+)': { icon: SiJavascript, brand: '#F7DF1E' },
  'HTML5 & Modern CSS': { icon: SiHtml5, brand: '#E34F26' },
  'Android Studio': { icon: SiAndroidstudio, brand: '#3DDC84' },
  'Native Android (Java)': { icon: SiAndroid, brand: '#3DDC84' },
  'RESTful APIs': { icon: Webhook, brand: '#7c9fd9' },
  'AI Integration': { icon: SiGooglegemini, brand: '#8E75B2' },
  'Git & Version Control': { icon: SiGit, brand: '#F05032' },
  'Google Play Console': { icon: SiGoogleplay, brand: '#01875F' },
};

const SKILL_GROUPS: { id: Skill['category']; en: string; ar: string }[] = [
  { id: 'languages', en: 'Languages', ar: 'اللغات' },
  { id: 'frontend', en: 'Web', ar: 'الويب' },
  { id: 'mobile', en: 'Mobile', ar: 'الجوال' },
  { id: 'tools', en: 'Tools & APIs', ar: 'الأدوات والواجهات' },
];

// Entrance: groups follow each other, skills fade in quickly inside each group.
// Opacity and a 4px rise only, one ease-out curve: no scaling, bouncing or flying in.
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const groupsReveal = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const groupReveal = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.3, ease: EASE_OUT, staggerChildren: 0.035, delayChildren: 0.05 } }
};
const pillReveal = {
  hidden: { opacity: 0, y: 4 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } }
};

interface AboutSkillsProps {
  onSelectSkill?: (skill: string) => void;
}

export const AboutSkills: React.FC<AboutSkillsProps> = ({ onSelectSkill }) => {
  const { language, t } = useLanguage();
  const isAr = language === 'ar';
  const reduceMotion = useReducedMotion();

  const getExpIcon = (id: string) => {
    switch (id) {
      case 'coop-training':
        return <Briefcase size={16} style={{ color: 'var(--accent-cyan)' }} />;
      case 'iau-degree':
        return <GraduationCap size={16} style={{ color: 'var(--accent-pink)' }} />;
      case 'gdg-campus':
        return <Users size={16} style={{ color: '#10b981' }} />;
      case 'hackathon':
        return <Trophy size={16} style={{ color: '#f59e0b' }} />;
      default:
        return <Briefcase size={16} style={{ color: 'var(--accent-cyan)' }} />;
    }
  };

  return (
    <section className="about-section" id="about">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-pill">{t.about.sectionPill}</span>
          <h2 className="section-title">{t.about.sectionTitle}</h2>
        </Reveal>

        {/* Top Summary Card */}
        <Reveal>
          <div className="about-card glass-panel">
            <div className="about-text">
              <h3>{isAr ? 'محمد القفاص (محمد أحمد) • Ma16q' : 'Mohamed Al-Qaffas (Mohamed Ahmed) • Ma16q'}</h3>
              <p style={{ fontSize: '1.02rem', lineHeight: 1.7 }}>
                {isAr
                  ? 'خريج برنامج التدريب الميداني في هندسة البرمجيات وطالب علوم الحاسب في جامعة الإمام عبد الرحمن بن فيصل (IAU) بالمنطقة الشرقية. متخصص في تطوير تطبيقات الجوال الأصلية (Native Android)، وحلول الويب التفاعلية الحديثة (React 19 + TypeScript)، وتجارب ثلاثية الأبعاد (Three.js WebGL).'
                  : 'Software Engineering Training Graduate and Computer Science student at Imam Abdulrahman Bin Faisal University (IAU), Eastern Province, Saudi Arabia. Specialized in Native Android development, reactive web architectures (React 19 + TypeScript), and interactive 3D WebGL experiences.'}
              </p>

              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <a
                  href="https://www.linkedin.com/in/ma16q/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ padding: '0.6rem 1.25rem', fontSize: '0.88rem' }}
                >
                  <span>{isAr ? 'الملف الشخصي على LinkedIn' : 'LinkedIn Profile'}</span>
                  <ExternalLink size={14} />
                </a>
                <a
                  href="https://github.com/Ma16q"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ padding: '0.6rem 1.2rem', fontSize: '0.88rem' }}
                >
                  <span>{t.about.githubBtn}</span>
                  <ExternalLink size={14} />
                </a>
                <a
                  href="https://linktr.ee/Mohamed_Ahmed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ padding: '0.6rem 1.2rem', fontSize: '0.88rem' }}
                >
                  <span>{t.about.linktreeBtn}</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>

            <div className="about-side-box">
              {/* Real Skills */}
              <div className="mini-glass-card skills-glass-panel">
                <div className="skills-head">
                  <h4>{t.about.skillsTitle}</h4>
                  <span className="skills-hint">{t.projects.clickToFilter}</span>
                </div>
                <motion.div
                  className="skill-groups"
                  variants={groupsReveal}
                  initial={reduceMotion ? false : 'hidden'}
                  whileInView="show"
                  viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                >
                  {SKILL_GROUPS.map((group) => {
                    const items = skillsData.filter((s) => s.category === group.id);
                    if (!items.length) return null;
                    return (
                      <motion.div className="skill-group" key={group.id} variants={groupReveal}>
                        <span className="skill-group-label">{isAr ? group.ar : group.en}</span>
                        <div className="skills-grid">
                          {items.map((s) => {
                            const mark = SKILL_ICONS[s.name];
                            const Icon = mark?.icon;
                            const label = isAr && s.nameAr ? s.nameAr : s.name;
                            return (
                              <motion.button
                                key={s.name}
                                variants={pillReveal}
                                type="button"
                                className="skill-pill clickable"
                                style={mark ? ({ '--brand': mark.brand } as React.CSSProperties) : undefined}
                                onClick={() => onSelectSkill?.(s.name)}
                                title={t.projects.clickToFilter}
                                aria-label={`${label} - ${t.projects.clickToFilter}`}
                              >
                                {Icon && <Icon className="skill-icon" size={15} aria-hidden="true" />}
                                <span>{label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Experience & Training Milestones Grid */}
        <div style={{ marginTop: '2.5rem' }}>
          <Reveal style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Briefcase size={18} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1.35rem', margin: 0, color: 'var(--text-main)' }}>
              {isAr ? 'التدريب المهني والمسيرة الأكاديمية' : 'Professional Training & Academic Milestones'}
            </h3>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1.25rem' }}>
            {experienceData.map((exp, idx) => (
              <Reveal key={exp.id} className="reveal-cell" delay={(idx % 3) * 0.08}>
                <div
                  className="mini-glass-card exp-card"
                  onPointerMove={trackSpotlight}
                  style={{
                    padding: '1.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                    borderRadius: '14px'
                  }}
                >
                  {/* Top Row: Icon + Status Pill Badge */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'rgba(124, 159, 217, 0.08)',
                      border: '1px solid rgba(124, 159, 217, 0.18)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {getExpIcon(exp.id)}
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      padding: '0.2rem 0.65rem',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '12px',
                      color: 'var(--text-muted)'
                    }}>
                      {isAr ? exp.periodAr : exp.period}
                    </span>
                  </div>

                  {/* Main Titles */}
                  <div>
                    <h4 style={{
                      margin: '0 0 0.35rem 0',
                      fontSize: '1.05rem',
                      fontWeight: 600,
                      color: 'var(--text-main)',
                      lineHeight: 1.45
                    }}>
                      {isAr ? exp.roleAr : exp.role}
                    </h4>
                    <p style={{
                      margin: 0,
                      fontSize: '0.86rem',
                      fontWeight: 500,
                      color: 'var(--accent-cyan)',
                      lineHeight: 1.45
                    }}>
                      {isAr ? exp.organizationAr : exp.organization}
                    </p>
                  </div>

                  {/* Description */}
                  <p style={{
                    fontSize: '0.88rem',
                    color: 'var(--text-muted)',
                    lineHeight: 1.6,
                    margin: '0.15rem 0 0 0'
                  }}>
                    {isAr ? exp.descriptionAr : exp.description}
                  </p>

                  {/* Skill / Technology Tags - Clickable buttons */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: 'auto', paddingTop: '0.45rem' }}>
                    {exp.tags.map((tag, tIdx) => (
                      <button
                        key={tIdx}
                        type="button"
                        className="exp-tag-btn"
                        onClick={() => onSelectSkill?.(tag)}
                        title={t.projects.clickToFilter}
                        aria-label={`${tag} - ${t.projects.clickToFilter}`}
                      >
                        <span>{tag}</span>
                        <span className="exp-tag-indicator" aria-hidden="true">↗</span>
                      </button>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
