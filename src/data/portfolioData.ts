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
}

export const projectsData: Project[] = [
  {
    id: 'capsule-tahawul',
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
    id: 'coop-training',
    role: 'Software Engineering Training (COOP / Field Internship)',
    roleAr: 'التدريب الميداني في هندسة وتطوير البرمجيات',
    organization: 'Computer Science Practical Internship Program',
    organizationAr: 'برنامج التدريب العملي الميداني لعلوم الحاسب',
    period: 'Completed / Recent Graduate',
    periodAr: 'مكتمل بنجاح',
    description: 'Successfully completed rigorous software engineering practical training covering native mobile app workflows, reactive web architecture, and full-stack software development.',
    descriptionAr: 'إتمام برنامج التدريب الميداني بنجاح، وتطبيق أحدث المعايير البرمجية في تطوير تطبيقات الجوال، وبرمجيات الويب التفاعلية، وإدارة دورة حياة الأنظمة البرمجية.',
    tags: ['Software Engineering', 'Android Development', 'Full-Stack Web', 'Git CI/CD']
  },
  {
    id: 'iau-degree',
    role: "Bachelor's in Computer Science",
    roleAr: 'بكالوريوس علوم الحاسب الآلي',
    organization: 'Imam Abdulrahman Bin Faisal University (IAU)',
    organizationAr: 'جامعة الإمام عبد الرحمن بن فيصل - كلية علوم الحاسب (CCSIT)',
    period: 'Eastern Province, Saudi Arabia',
    periodAr: 'الشرقية، المملكة العربية السعودية',
    description: 'Studying core Computer Science disciplines: Data Structures, Algorithms, Software Engineering, Database Systems, Object-Oriented Programming, and Web/Mobile Architectures.',
    descriptionAr: 'دراسة التخصصات الجوهرية: هياكل البيانات، الخوارزميات، هندسة البرمجيات، قواعد البيانات، البرمجة كائنية التوجه، وتطوير الأنظمة الموزعة والمحمولة.',
    tags: ['Data Structures', 'Algorithms', 'OOP', 'Databases', 'Computer Networks']
  },
  {
    id: 'gdg-campus',
    role: 'Head of Design & Publishing Committee in Google Developer Groups (GDG)',
    roleAr: 'قائد لجنة التصميم والنشر بنادي قوقل (GDG)',
    organization: 'Google Developer Groups (GDG) at IAU',
    organizationAr: 'مجتمع مطوري قوقل - جامعة الإمام عبد الرحمن بن فيصل',
    period: 'Leadership & Creative Role',
    periodAr: 'دور قيادي وإبداعي',
    description: 'Oversaw visual content and publications for events, collaborated with team members to improve community presence.',
    descriptionAr: 'أشرفتُ على المحتوى البصري والمنشورات الخاصة بالفعاليات، وتعاونتُ مع أعضاء الفريق لتعزيز الحضور المجتمعي.',
    tags: ['Leadership', 'Content Publishing', 'Google Technologies', 'Developer Community']
  },
  {
    id: 'hackathon',
    role: 'Industrial Hackathon Participant (Advanced Tech Track)',
    roleAr: 'مشارك في هاكاثون الصناعة (مسار التقنيات المتقدمة)',
    organization: 'ISE Club & Advanced Technology Track',
    organizationAr: 'نادي الهندسة الصناعية والأنظمة (ISE Club)',
    period: 'Advanced Technology Innovation',
    periodAr: 'ابتكار التقنيات المتقدمة',
    description: 'Engineered technological prototypes addressing industrial logistics and telemetry challenges under competitive hackathon timelines.',
    descriptionAr: 'بناء وتطوير نماذج برمجية وتقنية متقدمة لحل تحديات الرقمنة الصناعية والمتابعة اللوجستية ضمن فرق عمل تنافسية.',
    tags: ['Telemetry', 'Innovation Track', 'Prototyping', 'Team Engineering']
  }
];

