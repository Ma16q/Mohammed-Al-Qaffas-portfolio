import type { Project, Skill } from '../types/portfolio';

export interface ExperienceItem {
  id: string;
  role: string;
  roleAr: string;
  organization: string;
  organizationAr: string;
  period: string;
  periodAr: string;
  description: string;
  descriptionAr: string;
  tags: string[];
  /** Work, a student club, an award, or study: picks the icon */
  kind: 'work' | 'club' | 'award' | 'study';
  /** Still going on */
  current?: boolean;
  /** The organisation's logo, if there is one */
  logo?: string;
}

export const projectsData: Project[] = [
  {
    id: 'capsule-tahawul',
    tagline: 'Training platform with payments and an AI course assistant',
    taglineAr: 'منصة تدريب فيها دفع إلكتروني ومساعد ذكي للدورات',
    title: 'Capsule Tahawul',
    titleAr: 'منصة كبسولة تحول (Capsule Tahawul)',
    category: 'web-3d',
    tags: [
      { text: 'React 19', textAr: 'رياكت 19', color: 'cyan' },
      { text: 'TypeScript', textAr: 'تايب سكريبت', color: 'cyan' },
      { text: 'Tailwind CSS v4', textAr: 'تيلويند v4', color: 'pink' },
      { text: 'Express & Prisma', textAr: 'Express و Prisma', color: 'default' },
      { text: 'Learning Platform', textAr: 'منصة تعليمية وتدريبية', color: 'cyan' }
    ],
    summary: 'Bilingual training platform for students, trainers and companies, with course enrolment, Moyasar payments and an AI course assistant. Team project: I worked on the payments, the assistant and the admin panel.',
    summaryAr: 'منصة تدريب بالعربية والإنجليزية للطلاب والمدربين والشركات، فيها التسجيل في الدورات والدفع عبر ميسر ومساعد ذكي للدورات. مشروع جماعي، عملت فيه على الدفع والمساعد ولوحة الإدارة.',
    image: '/assets/images/project_capsule_platform.png',
    imageDark: '/assets/images/project_capsule_platform_dark.png',
    links: [
      { label: 'View on GitHub', labelAr: 'مستودع GitHub', url: 'https://github.com/capsuletahawul/team_c', type: 'outline' }
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Node.js', 'Express 5', 'Prisma', 'PostgreSQL', 'JWT', 'Moyasar'],
    highlights: [
      'Moyasar payments connected to orders and course access',
      'AI course assistant with streamed answers',
      'Separate roles for students, trainers, companies and admins',
      'Admin panel for users, courses and orders',
      'Express API with Prisma and PostgreSQL'
    ],
    highlightsAr: [
      'الدفع عبر ميسر مربوط بالطلبات وصلاحية الوصول للدورات',
      'مساعد ذكي للدورات يعرض الإجابة أثناء كتابتها',
      'صلاحيات منفصلة للطالب والمدرب والشركة والإدارة',
      'لوحة إدارة للمستخدمين والدورات والطلبات',
      'واجهة برمجية بـ Express مع Prisma و PostgreSQL'
    ]
  },
  {
    id: 'motrilog',
    tagline: 'Predicts when your car needs its next service',
    taglineAr: 'يتوقع موعد الصيانة القادمة لسيارتك',
    title: 'MotriLog',
    titleAr: 'موتري لوج (MotriLog)',
    category: 'web-3d',
    tags: [
      { text: 'Python & Flask', textAr: 'بايثون وفلاسك', color: 'default' },
      { text: 'Docker Compose', textAr: 'دوكر كومبوز', color: 'default' },
      { text: 'MongoDB', textAr: 'مونغو دي بي', color: 'default' },
      { text: 'Leaflet Maps', textAr: 'خرائط Leaflet', color: 'default' },
      { text: 'SWE Platform', textAr: 'مشروع هندسة برمجيات', color: 'cyan' }
    ],
    summary: 'Software Engineering (SWE) Course Project — Smart vehicle maintenance platform engineered with Python/Flask, MongoDB, and Docker Compose. Features predictive maintenance algorithms (oil & service cycles), and an interactive workshop locator via Leaflet.js & OpenStreetMap.',
    summaryAr: 'مشروع مادة هندسة البرمجيات (SWE) — منصة ذكية لصيانة وتتبع سجلات المركبات مبنية بـ Python و Flask و Docker و MongoDB. تتضمن خوارزميات ذكية للتنبؤ بمواعيد الصيانة الدورية، وخريطة تفاعلية لتحديد ورش الإصلاح القريبة عبر Leaflet.js و OpenStreetMap.',
    image: '/assets/images/project_motrilog_card.png',
    links: [
      { label: 'View on GitHub', labelAr: 'مستودع GitHub', url: 'https://github.com/Ma16q/MotriLog', type: 'outline' }
    ],
    techStack: ['Python 3.9+', 'Flask', 'MongoDB', 'Docker & Compose', 'Leaflet.js', 'OpenStreetMap', 'REST APIs', 'Telegram Bot Service'],
    highlights: [
      'Comprehensive vehicle maintenance log history & scheduled service tracking',
      'Predictive service algorithm estimating oil life, brake wear, and inspection intervals',
      'Interactive nearby workshop locator utilizing Leaflet.js and OpenStreetMap without paid API dependencies',
      'Synchronized multi-container deployment architecture via Docker Compose & MongoDB',
      'Telegram bot integration for instant maintenance alerts and reminder notifications'
    ],
    highlightsAr: [
      'سجل شامل لتوثيق وتتبع عمليات الصيانة الدورية والفحص الفني للمركبة',
      'خوارزمية ذكية للتنبؤ باحتياجات ومواعيد الصيانة الدورية (تغيير الزيوت، استهلاك الفرامل، والفحص القادم)',
      'خريطة تفاعلية لتحديد مواقع ورش ومراكز الصيانة القريبة باستخدام Leaflet.js و OpenStreetMap',
      'معمارية حاويات معيارية متكاملة عبر Docker Compose وقاعدة بيانات MongoDB',
      'ربط مع خدمة Telegram Bot لإرسال تنبيهات الصيانة والإشعارات الفورية للمستخدم'
    ]
  },
  {
    id: 'ghos',
    tagline: 'Game keys store with two-step sign-in',
    taglineAr: 'متجر مفاتيح ألعاب بتحقق من خطوتين',
    title: 'ghos (GameHub Store)',
    titleAr: 'متجر غوس للألعاب (ghos)',
    category: 'web-3d',
    tags: [
      { text: 'E-Commerce', textAr: 'تجارة إلكترونية', color: 'pink' },
      { text: 'PHP & MySQL', textAr: 'PHP وقواعد MySQL', color: 'default' },
      { text: '2FA Security', textAr: 'أمان ومصادقة 2FA', color: 'pink' },
      { text: 'Resend API', textAr: 'خدمة البريد Resend', color: 'default' }
    ],
    summary: 'Game keys store with email 2FA, 6-digit codes that expire, and a cart that follows guests into their account. Team project: I worked on the admin dashboard, the 2FA sign-in and the account settings.',
    summaryAr: 'متجر مفاتيح ألعاب فيه تحقق بخطوتين عبر البريد، ورموز من 6 أرقام لها مدة، وسلة تنتقل مع الزائر إلى حسابه. مشروع جماعي، عملت فيه على لوحة الإدارة والتحقق بخطوتين وإعدادات الحساب.',
    image: '/assets/images/project_ghos_storefront.png',
    links: [
      { label: 'View on GitHub', labelAr: 'مستودع GitHub', url: 'https://github.com/Ma16q/ghos', type: 'outline' }
    ],
    techStack: ['PHP', 'MySQL', 'JavaScript', 'CSS3', 'Resend API', '2FA Engine', 'Apache'],
    highlights: [
      'Storefront with search, product pages and game key delivery',
      'Two-Factor Authentication (2FA) via email and timed 6-digit verification codes for password reset',
      'Dual-Email security verification requiring confirmation from old and new emails to prevent account hijacking',
      'Session-persistent shopping cart automatically transferred upon guest-to-user login',
      'Role-Based Access Control (RBAC) dashboard for customers, merchants, and administrators'
    ],
    highlightsAr: [
      'واجهة متجر فيها بحث وصفحات للألعاب وتسليم للمفاتيح',
      'نظام مصادقة ثنائية 2FA عبر البريد الإلكتروني مع رموز استعادة مؤقتة مكونة من 6 أرقام',
      'حماية أمنية متقدمة بالتحقق المزدوج من البريدين القديم والجديد عند تعديل الحساب لمنع الاختراق',
      'سلة مشتريات ذكية تحفظ جلسات الزوار وتدمجها تلقائيا عند تسجيل الدخول',
      'لوحة تحكم إدارية وتجارية متقدمة بنظام الصلاحيات المتعددة (RBAC) للمستخدمين والتجار والمسؤولين'
    ]
  },
  {
    id: 'sunan',
    tagline: 'A book of daily Sunnah practices, on Google Play',
    taglineAr: 'كتاب السنن والآداب اليومية، على Google Play',
    title: 'Mustahabbat Wa Sunan',
    titleAr: 'مستحبات وسنن',
    category: 'mobile',
    isGooglePlay: true,
    appIcon: '/assets/images/icon_sunan.png',
    badge: 'Official Google Play App',
    badgeAr: 'تطبيق رسمي على Google Play',
    tags: [
      { text: 'Android', textAr: 'أندرويد', color: 'green' },
      { text: 'Java SDK', textAr: 'جافا SDK', color: 'green' },
      { text: 'Google Play', textAr: 'قوقل بلاي', color: 'green' }
    ],
    summary: 'Reader for a book of daily Islamic manners and Sunnah practices, with adjustable text size and four reading themes. Native Android in Java, published on Google Play.',
    summaryAr: 'قارئ لكتاب في السنن والآداب اليومية، بحجم خط قابل للتغيير وأربعة ألوان للقراءة. تطبيق أندرويد بلغة Java، منشور على Google Play.',
    links: [
      { label: 'View on Google Play', labelAr: 'عرض على Google Play', url: 'https://play.google.com/store/apps/details?id=com.mustahabbat.sunan', type: 'google-play' }
    ],
    techStack: ['Android Studio', 'Java SDK', 'Material Design', 'Android XML', 'Google Play Store'],
    highlights: [
      'Published on Google Play',
      'Chapters arranged by topic',
      'Adjustable text size with white, sepia, grey and dark themes',
      'Copy or share any chapter'
    ],
    highlightsAr: [
      'منشور على Google Play',
      'أبواب مرتبة حسب الموضوع',
      'حجم خط قابل للتغيير مع ألوان قراءة: أبيض وبيج ورمادي وداكن',
      'نسخ أي باب أو مشاركته'
    ]
  },
  {
    id: 'musbihati',
    tagline: 'A tasbih counter with a countdown, on Google Play',
    taglineAr: 'عداد تسبيح بعد تنازلي، على Google Play',
    title: 'Musbihati',
    titleAr: 'مسبحتي',
    category: 'mobile',
    isGooglePlay: true,
    appIcon: '/assets/images/icon_musbihati.png',
    badge: 'Official Google Play App',
    badgeAr: 'تطبيق رسمي على Google Play',
    tags: [
      { text: 'Android', textAr: 'أندرويد', color: 'green' },
      { text: 'Java SDK', textAr: 'جافا SDK', color: 'green' },
      { text: 'Google Play', textAr: 'قوقل بلاي', color: 'green' }
    ],
    summary: 'Digital tasbih counter shaped like a tally ring, with a countdown to a target you set. Native Android in Java, published on Google Play.',
    summaryAr: 'عداد تسبيح رقمي على شكل خاتم التسبيح، مع عد تنازلي إلى هدف تحدده. تطبيق أندرويد بلغة Java، منشور على Google Play.',
    links: [
      { label: 'View on Google Play', labelAr: 'عرض على Google Play', url: 'https://play.google.com/store/apps/details?id=com.musbihati', type: 'google-play' }
    ],
    techStack: ['Android Studio', 'Java SDK', 'Android XML', 'Google Play Store'],
    highlights: [
      'Published on Google Play',
      'Counts up, or down to a target you set',
      'Separate layouts for portrait, landscape and watches'
    ],
    highlightsAr: [
      'منشور على Google Play',
      'عد تصاعدي، أو تنازلي إلى هدف تحدده',
      'تصاميم منفصلة للوضع الطولي والعرضي والساعات'
    ]
  },
  {
    id: 'numbers-game',
    tagline: 'Tap the higher number and keep the streak',
    taglineAr: 'اختر الرقم الأكبر وحافظ على السلسلة',
    title: 'Numbers Game',
    titleAr: 'لعبة الأرقام (Numbers Game)',
    category: 'mobile',
    tags: [
      { text: 'Android', textAr: 'أندرويد', color: 'green' },
      { text: 'Java', textAr: 'جافا', color: 'default' },
      { text: 'Material 3', textAr: 'ماتيريال 3', color: 'cyan' },
      { text: 'Streak Engine', textAr: 'عداد الحماس', color: 'pink' }
    ],
    summary: 'Fast-paced Android game built with Java & modern Material 3 Design components. Players test quick-thinking reflexes by identifying and tapping the higher number card, featuring streak counters and touch animations.',
    summaryAr: 'لعبة أندرويد تفاعلية سريعة مبنية بلغة Java ومكونات Material 3 Design الحديثة. يختبر اللاعبون سرعة بديهتهم باختيار الرقم الأكبر مع عداد الحماس المتتالي (Streak) وتغذية بصرية ولمسية تفاعلية.',
    image: '/assets/images/project_numbers_showcase.jpg',
    links: [
      { label: 'View on GitHub', labelAr: 'مستودع GitHub', url: 'https://github.com/Ma16q/Numbers-Game', type: 'outline' }
    ],
    techStack: ['Android Studio', 'Java SDK', 'Material 3 Components', 'ConstraintLayout', 'SharedPreferences', 'Gradle DSL'],
    highlights: [
      'Built natively for Android (API 24 to 37) utilizing Google Material 3 Design tokens',
      'Real-time score tracking, streak counter, and persistent high scores via SharedPreferences',
      'Tactile card touch animations with color-coded feedback (green for correct, red for wrong)',
      'Edge-to-edge system insets handling and fully localized in Arabic and English'
    ],
    highlightsAr: [
      'تطبيق أصيل لنظام أندرويد (API 24 إلى 37) مبني بمكونات وتصميم Material 3 الحديث',
      'احتساب فوري للنقاط مع عداد الحماس المتتالي (Streak) وحفظ تلقائي لأعلى رقم قياسي',
      'استجابة حركية تفاعلية للمس مع تغذية لونية (إطار أخضر للإجابة الصحيحة وأحمر للخاطئة)',
      'تصميم يمتد لكامل أطراف الشاشة (Edge-to-Edge) مع دعم ثنائي للغتين العربية والإنجليزية'
    ]
  }
];

export const skillsData: Skill[] = [
  { name: 'Python', nameAr: 'Python', category: 'languages' },
  { name: 'Java SDK', nameAr: 'Java', category: 'languages' },
  { name: 'Node.js', nameAr: 'Node.js', category: 'languages' },
  { name: 'React 19', nameAr: 'React 19', category: 'frontend' },
  { name: 'TypeScript', nameAr: 'TypeScript', category: 'frontend' },
  { name: 'Tailwind CSS v4', nameAr: 'Tailwind CSS', category: 'frontend' },
  { name: 'JavaScript (ES6+)', nameAr: 'JavaScript', category: 'frontend' },
  { name: 'HTML5 & Modern CSS', nameAr: 'HTML و CSS', category: 'frontend' },
  { name: 'Android Studio', nameAr: 'Android Studio', category: 'mobile' },
  { name: 'Native Android (Java)', nameAr: 'Android (Java)', category: 'mobile' },
  { name: 'RESTful APIs', nameAr: 'REST APIs', category: 'tools' },
  { name: 'AI Integration', nameAr: 'دمج الذكاء الاصطناعي', category: 'tools' },
  { name: 'Git & Version Control', nameAr: 'Git', category: 'tools' },
  { name: 'Google Play Console', nameAr: 'Google Play Console', category: 'mobile' }
];

export const experienceData: ExperienceItem[] = [
  {
    id: 'capsule-internship',
    kind: 'work',
    role: 'Software Engineering Intern',
    roleAr: 'متدرب هندسة برمجيات',
    organization: 'Capsule Tahawul initiative · Internship',
    organizationAr: 'مبادرة كبسولة تحول · تدريب',
    period: 'Jun 2026 – Aug 2026',
    periodAr: 'يونيو 2026 – أغسطس 2026',
    description: 'Built parts of a bilingual training platform with a team of five: Moyasar payments, the AI course assistant, and the admin panel and its API.',
    descriptionAr: 'بنيت أجزاء من منصة تدريب ثنائية اللغة مع فريق من خمسة: الدفع عبر ميسر، والمساعد الذكي للدورات، ولوحة الإدارة وواجهتها البرمجية.',
    tags: ['React', 'TypeScript', 'Node.js', 'Express', 'Prisma']
  },
  {
    id: 'tec-club',
    logo: '/assets/images/clubs/tec.webp',
    kind: 'club',
    current: true,
    role: 'Vice Head of Design Committee',
    roleAr: 'نائب قائد لجنة التصميم',
    organization: 'Tech Entrepreneurship Club',
    organizationAr: 'نادي ريادة الأعمال التقنية',
    period: 'Nov 2026 – Present',
    periodAr: 'نوفمبر 2026 – الآن',
    description: 'Helping lead the design committee that shapes how the club presents its events and programmes.',
    descriptionAr: 'أساعد في قيادة لجنة التصميم المسؤولة عن هوية فعاليات النادي وبرامجه.',
    tags: ['Leadership', 'Design']
  },
  {
    id: 'gdg-campus',
    logo: '/assets/images/clubs/gdg.webp',
    kind: 'club',
    role: 'Head of Design & Publishing Committee',
    roleAr: 'قائد لجنة التصميم والنشر',
    organization: 'Google Developer Groups on Campus, IAU',
    organizationAr: 'مجتمع مطوري قوقل - جامعة الإمام عبد الرحمن بن فيصل',
    period: 'Oct 2025 – Jul 2026',
    periodAr: 'أكتوبر 2025 – يوليو 2026',
    description: 'Joined as a member of the design and publishing committee, then led it from January 2026: visual content and publications for the community’s events.',
    descriptionAr: 'انضممت عضواً في لجنة التصميم والنشر، ثم قدتها من يناير 2026: المحتوى البصري والمنشورات لفعاليات المجتمع.',
    tags: ['Leadership', 'Design', 'Developer Community']
  },
  {
    id: 'programming-club',
    logo: '/assets/images/clubs/programming.webp',
    kind: 'club',
    role: 'Programming & Development Committee Member',
    roleAr: 'عضو لجنة البرمجة والتطوير',
    organization: 'Programming Club',
    organizationAr: 'نادي البرمجة',
    period: 'Sep 2025 – Jul 2026',
    periodAr: 'سبتمبر 2025 – يوليو 2026',
    description: 'Part of the club’s programming and development committee. Received a certificate of appreciation for the From Campus to Career workshop.',
    descriptionAr: 'عضو في لجنة البرمجة والتطوير بالنادي، وحصلت على شهادة شكر وتقدير على ورشة From Campus to Career.',
    tags: ['Programming', 'Workshops']
  },
  {
    id: 'ai-club',
    logo: '/assets/images/clubs/ai.webp',
    kind: 'club',
    current: true,
    role: 'Head of Design Committee',
    roleAr: 'قائد لجنة التصميم',
    organization: 'AI & Robot Club',
    organizationAr: 'نادي الذكاء الاصطناعي والروبوت',
    period: 'Jan 2025 – Present',
    periodAr: 'يناير 2025 – الآن',
    description: 'Started on the media committee and now lead the design committee. Received a certificate of appreciation from the club.',
    descriptionAr: 'بدأت في لجنة الإعلام، والآن أقود لجنة التصميم، وحصلت على شهادة شكر وتقدير من النادي.',
    tags: ['Leadership', 'Design', 'AI']
  },
  {
    id: 'ccsit-club',
    logo: '/assets/images/clubs/ccsit.webp',
    kind: 'club',
    role: 'Media Committee Member',
    roleAr: 'عضو لجنة الإعلام',
    organization: 'CCSIT Club',
    organizationAr: 'نادي كلية علوم الحاسب وتقنية المعلومات',
    period: 'Feb 2024 – Sep 2024',
    periodAr: 'فبراير 2024 – سبتمبر 2024',
    description: 'Worked on the media committee of the College of Computer Science and IT club.',
    descriptionAr: 'عضو في لجنة الإعلام بنادي كلية علوم الحاسب وتقنية المعلومات.',
    tags: ['Media']
  },
  {
    id: 'hackathon',
    kind: 'award',
    role: 'Industriathon Hackathon, Advanced Technology Track',
    roleAr: 'هاكاثون Industriathon - مسار التقنيات المتقدمة',
    organization: 'Industrial & Systems Engineering Club, KFUPM',
    organizationAr: 'نادي الهندسة الصناعية والنظم - جامعة الملك فهد للبترول والمعادن',
    period: 'Participation certificate',
    periodAr: 'شهادة مشاركة',
    description: 'Took part with a team presenting technical solutions for digital manufacturing, supply chains and logistics. The event was supported by the Ministry of Industry and Mineral Resources.',
    descriptionAr: 'شاركت مع فريق قدّم حلولاً تقنية في التصنيع الرقمي وسلاسل الإمداد واللوجستيات، بدعم من وزارة الصناعة والثروة المعدنية.',
    tags: ['Hackathon', 'Teamwork']
  },
  {
    id: 'iau-degree',
    kind: 'study',
    current: true,
    role: "Bachelor's in Computer Science",
    roleAr: 'بكالوريوس علوم الحاسب',
    organization: 'Imam Abdulrahman Bin Faisal University (IAU)',
    organizationAr: 'جامعة الإمام عبد الرحمن بن فيصل - كلية علوم الحاسب وتقنية المعلومات',
    period: 'Senior year',
    periodAr: 'السنة الأخيرة',
    description: 'Data Structures, Algorithms, Software Engineering, Database Systems and Object-Oriented Programming.',
    descriptionAr: 'هياكل البيانات، والخوارزميات، وهندسة البرمجيات، وقواعد البيانات، والبرمجة كائنية التوجه.',
    tags: ['Data Structures', 'Algorithms', 'OOP', 'Databases']
  }
];

