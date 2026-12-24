export type Category = 'all' | 'mobile' | 'web-3d' | 'games';

/** The short story behind a project, shown when its details open */
export interface ProjectStory {
  /** What it solves; for a small game, the idea */
  problem: string;
  /** What I did myself, as opposed to the team */
  role: string;
  /** One technical decision and the reason for it */
  decision: string;
  /** Where it ended up; only what can be checked */
  result: string;
}

export interface Project {
  id: string;
  title: string;
  titleAr?: string;
  category: Category;
  tags: { text: string; textAr?: string; color?: 'cyan' | 'pink' | 'green' | 'default' }[];
  summary: string;
  summaryAr?: string;
  /** One short line for the front of the card */
  tagline?: string;
  taglineAr?: string;
  image?: string;
  imageDark?: string;
  /** Which part of the picture to keep when it is cropped tall, as a CSS position */
  imageFocus?: string;
  story: ProjectStory;
  storyAr: ProjectStory;
  /** The first part of the story is an idea, not a problem */
  isIdea?: boolean;
  appIcon?: string;
  isGooglePlay?: boolean;
  links: {
    label: string;
    labelAr?: string;
    url: string;
    type: 'launch' | 'outline' | 'google-play';
  }[];
  badge?: string;
  badgeAr?: string;
  highlights?: string[];
  highlightsAr?: string[];
  techStack?: string[];
}

export interface Skill {
  name: string;
  nameAr?: string;
  category: 'languages' | 'frontend' | 'mobile' | 'tools';
}
