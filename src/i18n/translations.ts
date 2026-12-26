export type Language = 'en' | 'ar';

export interface Translations {
  nav: {
    home: string;
    projects: string;
    about: string;
    contact: string;
    github: string;
    cli: string;
    contactBtn: string;
    langToggle: string;
  };
  hero: {
    statusBadge: string;
    titleStart: string;
    titleGradient: string;
    titleEnd: string;
    subtitle: string;
    /** The same introduction for a phone's first screen */
    subtitleShort: string;
    exploreBtn: string;
    openCliBtn: string;
    aboutBtn: string;
    statApps: string;
    statUni: string;
    stat3d: string;
    flipFrontTag: string;
    flipBackTag: string;
    flipShowReal: string;
    flipShow3d: string;
    /** The way back on a phone, where the button is small */
    flipShowRealShort: string;
  };
  projects: {
    sectionPill: string;
    sectionTitle: string;
    sectionDesc: string;
    searchPlaceholder: string;
    showingResults: (count: number, total: number, q: string) => string;
    noResults: string;
    resetFilters: string;
    categories: {
      all: string;
      mobile: string;
      web3d: string;
      games: string;
    };
    inspectBtn: string;
    storyBtn: string;
    story: { problem: string; idea: string; role: string; decision: string; result: string };
    appBadge: string;
    modalTitle: string;
    techStack: string;
    keyHighlights: string;
    closeModal: string;
    filteredBySkill: (skill: string) => string;
    viewSkillOnGithub: (skill: string) => string;
    skillOnGithubOnlyTitle: string;
    skillOnGithubOnlyDesc: (skill: string) => string;
    exploreGithubSkillBtn: string;
    clickToFilter: string;
  };
  about: {
    sectionPill: string;
    sectionTitle: string;
    name: string;
    uniText: string;
    hackathonText: string;
    githubBtn: string;
    linktreeBtn: string;
    skillsTitle: string;
    gamesTitle: string;
    gamesList: string;
  };
  contact: {
    sectionPill: string;
    sectionTitle: string;
    subtitle: string;
    emailLabel: string;
    copied: string;
    githubLabel: string;
    locationLabel: string;
    locationVal: string;
    formName: string;
    formEmail: string;
    formMessage: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    sendBtn: string;
    sentSuccess: string;
  };
  terminal: {
    title: string;
    welcomeMsg: string;
    typeHelp: string;
    inputPlaceholder: string;
    chips: {
      projects: string;
      skills: string;
      apps: string;
      bio: string;
      aiAcademic: string;
      contact: string;
      theme: string;
      clear: string;
    };
    secSqLi: string;
    secPromptInj: string;
    aiTitle: string;
  };
  footer: {
    copy: string;
    top: string;
  };
  ui: {
    themeToLight: string;
    themeToDark: string;
    typedPrefix: string;
    typedPhrases: string[];
    toastCopied: string;
    toastCopyFailed: string;
    toastSendFallback: string;
    toastInvalid: string;
    toastActivation: string;
    errName: string;
    errEmail: string;
    errMessage: string;
    sending: string;
    sent: string;
    openMailApp: string;
    dock: {
      open: string;
      close: string;
      title: string;
      status: string;
      message: string;
      copyEmail: string;
      rateTitle: string;
      rateLabels: string[];
      rateNamePlaceholder?: string;
      ratePlaceholder: string;
      rateSend: string;
      rateThanks: string;
      rateFailed: string;
      rateNudge: string;
    };
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    nav: {
      home: 'Home',
      projects: 'Projects',
      about: 'About & Skills',
      contact: 'Contact',
      github: 'GitHub',
      cli: 'CLI Terminal',
      contactBtn: 'Say Hello',
      langToggle: 'العربية',
    },
    hero: {
      statusBadge: 'Open to new projects',
      titleStart: 'Software Engineer',
      titleGradient: '& 3D Modeler',
      titleEnd: '',
      subtitle: "Hi, I'm Mohamed Al-Qaffas (Ma16q) — Computer Science student at Imam Abdulrahman Bin Faisal University (IAU). Combining professional Full-Stack Software & Mobile Development with 3D Modeling in Blender.",
      subtitleShort: "I'm Mohamed Al-Qaffas, a CS student at Imam Abdulrahman Bin Faisal University. I build Android and web apps, and model in 3D.",
      exploreBtn: 'Explore Projects',
      openCliBtn: 'Dev terminal',
      aboutBtn: 'About & Skills',
      statApps: 'Google Play Apps',
      statUni: 'Saudi University',
      stat3d: '3D Modeler',
      flipFrontTag: 'AI Avatar',
      flipBackTag: 'Personal Photo',
      flipShowReal: 'View Personal Photo',
      flipShow3d: 'View AI Avatar',
      flipShowRealShort: 'View photo',
    },
    projects: {
      sectionPill: 'Interactive Engineering',
      sectionTitle: 'Projects & Published Applications',
      sectionDesc: 'Explore published apps on Google Play, web platforms, and full-stack software systems.',
      searchPlaceholder: 'Search projects or skills',
      showingResults: (c, t, q) => `Showing ${c} of ${t} projects for "${q}"`,
      noResults: 'No projects match your search criteria.',
      resetFilters: 'Reset Filters',
      categories: {
        all: 'All Projects',
        mobile: 'Mobile Apps (Google Play)',
        web3d: 'Web Apps',
        games: 'Games & OOP Systems',
      },
      inspectBtn: 'The story of this project',
      storyBtn: 'Story',
      story: { problem: 'The problem', idea: 'The idea', role: 'My part', decision: 'A technical decision', result: 'The result' },
      appBadge: 'Google Play Application',
      modalTitle: 'Project Architecture & Inspection',
      techStack: 'Built with',
      keyHighlights: 'Details',
      closeModal: 'Close',
      filteredBySkill: (s) => `Filtered by skill: "${s}"`,
      viewSkillOnGithub: (s) => `Search "${s}" repositories on GitHub`,
      skillOnGithubOnlyTitle: 'More projects for this skill are on GitHub',
      skillOnGithubOnlyDesc: (s) => `This portfolio highlights selected production projects. Additional codebases, assignments, and repositories using "${s}" can be found on GitHub.`,
      exploreGithubSkillBtn: 'Explore Repositories on GitHub',
      clickToFilter: 'Click to filter projects using this skill',
    },
    about: {
      sectionPill: 'About & Competencies',
      sectionTitle: 'Profile & Engineering Stack',
      name: 'Mohamed Ahmed (Ma16q)',
      uniText: 'Undergraduate student at Imam Abdulrahman Bin Faisal University (IAU), Eastern Province, Kingdom of Saudi Arabia.',
      hackathonText: 'Participant in Industrial Hackathon (Advanced Technology Track with the ISE Club). Passionate about software tools, high-performance web systems, and responsive interfaces with clean code and glassmorphism styling.',
      githubBtn: 'GitHub Profile',
      linktreeBtn: 'Linktree Channels',
      skillsTitle: 'Technical Competencies',
      gamesTitle: 'Inspirational Games',
      gamesList: 'Ark: Survival Evolved • Kingdom Come: Deliverance II • Elden Ring',
    },
    contact: {
      sectionPill: 'Direct Collaboration',
      sectionTitle: "Let's Connect",
      subtitle: 'Feel free to reach out directly via email, GitHub, or through the contact form below.',
      emailLabel: 'Email Address',
      copied: 'Copied to clipboard',
      githubLabel: 'GitHub Developer Page',
      locationLabel: 'Campus / Location',
      locationVal: 'Eastern Province, Saudi Arabia',
      formName: 'Your Full Name',
      formEmail: 'Email Address',
      formMessage: 'Project Inquiry / Message',
      namePlaceholder: 'e.g. John Doe',
      emailPlaceholder: 'e.g. contact@example.com',
      messagePlaceholder: 'Hello Mohamed, reaching out regarding a career opportunity, interview, or project collaboration...',
      sendBtn: 'Send Message',
      sentSuccess: 'Message sent. Thank you',
    },
    terminal: {
      title: 'zsh / bash CLI — mohamed@iau-workstation:~',
      welcomeMsg: 'Mohamed Al-Qaffas (Ma16q) Developer Terminal [v2.4.0]',
      typeHelp: 'Type help or مساعدة for commands, or select a shortcut chip below.',
      inputPlaceholder: 'Type command or inquiry (e.g. help, projects, skills)...',
      chips: {
        projects: 'Projects',
        skills: 'Skills',
        apps: 'Google Play',
        bio: 'About Mohamed',
        aiAcademic: 'Academic & Training',
        contact: 'Contact Info',
        theme: 'Toggle Theme',
        clear: 'Clear Terminal',
      },
      secSqLi: '[SECURITY AUDIT] SQL Injection attempt detected and neutralized. Static client environment is immutable and SQL-free.',
      secPromptInj: '[SECURITY AUDIT] Command / injection attempt blocked. Security constraints remain active and enforced.',
      aiTitle: 'Ma16q CLI System:',
    },
    footer: {
      copy: `© ${new Date().getFullYear()} Mohamed Ahmed (Ma16q) • Imam Abdulrahman Bin Faisal University (IAU). All rights reserved.`,
      top: 'Back to Top',
    },
    ui: {
      themeToLight: 'Switch to light mode',
      themeToDark: 'Switch to dark mode',
      typedPrefix: 'I build with',
      typedPhrases: ['React 19 + TypeScript', 'Native Android (Java)', 'Blender 3D', 'Software Engineering'],
      toastCopied: 'Email copied to clipboard',
      toastCopyFailed: 'Could not copy — please copy the email manually',
      toastSendFallback: 'Direct sending failed, so your mail app was opened instead',
      toastInvalid: 'Please check the highlighted fields',
      toastActivation: 'Message sent. The first message needs a one-time email confirmation',
      errName: 'Please enter your name',
      errEmail: 'Enter a valid email address',
      errMessage: 'Write a short message first',
      sending: 'Sending Email...',
      sent: 'Email sent',
      openMailApp: 'Open in Mail App Directly',
      dock: {
        open: 'Quick contact & feedback',
        close: 'Close',
        title: 'Quick Connect',
        status: 'Available for projects',
        message: 'Send a message',
        copyEmail: 'Copy email',
        rateTitle: 'How was your visit?',
        rateLabels: ['Needs work', 'Fair', 'Good', 'Great', 'Outstanding'],
        rateNamePlaceholder: 'Your Name (optional)',
        ratePlaceholder: 'Anything you would improve? (optional)',
        rateSend: 'Send feedback',
        rateThanks: 'Thanks, your feedback was sent',
        rateFailed: 'Could not send feedback right now. Please try again later.',
        rateNudge: 'Your opinion matters',
      },
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      projects: 'المشاريع',
      about: 'عن المطور',
      contact: 'تواصل',
      github: 'GitHub',
      cli: 'الطرفية CLI',
      contactBtn: 'تواصل الآن',
      langToggle: 'English',
    },
    hero: {
      statusBadge: 'متاح لمشاريع جديدة',
      titleStart: 'مهندس برمجيات',
      titleGradient: 'ومصمم ثلاثي الأبعاد',
      titleEnd: '',
      subtitle: 'أهلاً بك، أنا محمد القفاص (Ma16q) — طالب علوم حاسب في جامعة الإمام عبد الرحمن بن فيصل (IAU). أجمع بين خبرتي البرمجية كمطور برمجيات متكامل وتطبيقات أندرويد منشورة، وموهبتي المتخصصة كمصمم نماذج ثلاثية الأبعاد (3D Modeler).',
      subtitleShort: 'أنا محمد القفاص، طالب علوم حاسب في جامعة الإمام عبد الرحمن بن فيصل. أبني تطبيقات أندرويد ومنصات ويب، وأصمم نماذج ثلاثية الأبعاد.',
      exploreBtn: 'استكشف المشاريع',
      openCliBtn: 'الطرفية البرمجية',
      aboutBtn: 'المهارات والخبرات',
      statApps: 'تطبيقات Google Play',
      statUni: 'جامعة الإمام عبد الرحمن',
      stat3d: '3D Modeler',
      flipFrontTag: 'AI Avatar',
      flipBackTag: 'صورة شخصية',
      flipShowReal: 'عرض الصورة الشخصية',
      flipShow3d: 'عرض AI Avatar',
      flipShowRealShort: 'عرض الصورة',
    },
    projects: {
      sectionPill: 'معرض الأعمال البرمجية',
      sectionTitle: 'المشاريع والتطبيقات المنشورة',
      sectionDesc: 'استكشف التطبيقات المنشورة رسمياً على متجر Google Play، ومنصات الويب، والحلول البرمجية المتكاملة.',
      searchPlaceholder: 'ابحث في المشاريع والتقنيات',
      showingResults: (c, t, q) => `عرض ${c} من أصل ${t} مشاريع للبحث "${q}"`,
      noResults: 'لم يتم العثور على أي مشاريع تطابق بحثك.',
      resetFilters: 'إعادة ضبط التصفية',
      categories: {
        all: 'كافة المشاريع',
        mobile: 'تطبيقات الجوال (Google Play)',
        web3d: 'تطبيقات الويب',
        games: 'الألعاب والأنظمة البرمجية',
      },
      inspectBtn: 'قصة المشروع',
      storyBtn: 'القصة',
      story: { problem: 'المشكلة', idea: 'الفكرة', role: 'دوري', decision: 'قرار تقني', result: 'النتيجة' },
      appBadge: 'تطبيق رسمي على Google Play',
      modalTitle: 'فحص معمارية وتفاصيل المشروع',
      techStack: 'التقنيات',
      keyHighlights: 'التفاصيل',
      closeModal: 'إغلاق',
      filteredBySkill: (s) => `تصفية المشاريع حسب مهارة: "${s}"`,
      viewSkillOnGithub: (s) => `استعراض كافة مستودعات "${s}" على GitHub`,
      skillOnGithubOnlyTitle: 'مشاريع هذه المهارة متوفرة على حساب GitHub',
      skillOnGithubOnlyDesc: (s) => `يعرض البورتفوليو نخبة مختارة من المشاريع، بينما تتوفر مشاريع، وأكواد، وتطبيقات إضافية تستخدم "${s}" مباشرة في مستودعات GitHub.`,
      exploreGithubSkillBtn: 'استعراض المستودعات على GitHub',
      clickToFilter: 'انقر لعرض المشاريع التي تستخدم هذه المهارة',
    },
    about: {
      sectionPill: 'عن المطور والقدرات',
      sectionTitle: 'النبذة والمهارات الهندسية',
      name: 'محمد أحمد (Ma16q)',
      uniText: 'طالب في جامعة الإمام عبد الرحمن بن فيصل (IAU) بالمنطقة الشرقية، المملكة العربية السعودية.',
      hackathonText: 'مشارك في هاكاثون الصناعة (مسار التقنيات المتقدمة مع نادي الهندسة الصناعية). متخصص في تطوير الأدوات البرمجية، وتطبيقات الويب عالية الأداء، وتصميم الواجهات الزجاجية المتناسقة Glassmorphism.',
      githubBtn: 'الملف الشخصي على GitHub',
      linktreeBtn: 'حسابات Linktree',
      skillsTitle: 'القدرات والمهارات التقنية',
      gamesTitle: 'ألعاب ملهمة ومفضلة',
      gamesList: 'Ark: Survival Evolved • Kingdom Come: Deliverance II • Elden Ring',
    },
    contact: {
      sectionPill: 'قنوات التواصل المباشر',
      sectionTitle: 'دعنا نتواصل معاً',
      subtitle: 'يسعدني التواصل معك مباشرة عبر البريد الإلكتروني أو حساب GitHub أو من خلال نموذج المراسلة التالي.',
      emailLabel: 'البريد الإلكتروني',
      copied: 'تم نسخ البريد',
      githubLabel: 'صفحة المطور على GitHub',
      locationLabel: 'المقر / الجامعة',
      locationVal: 'الشرقية، المملكة العربية السعودية',
      formName: 'الاسم الكامل',
      formEmail: 'البريد الإلكتروني',
      formMessage: 'تفاصيل المشروع أو الرسالة',
      namePlaceholder: 'مثال: عبد الله السالم',
      emailPlaceholder: 'مثال: contact@example.com',
      messagePlaceholder: 'مرحباً محمد، أود التواصل لمناقشة فرصة وظيفية أو مقابلة عمل أو مشروع مشترك...',
      sendBtn: 'إرسال الرسالة',
      sentSuccess: 'وصلت رسالتك، شكراً لتواصلك',
    },
    terminal: {
      title: 'zsh / bash CLI — mohamed@iau-workstation:~',
      welcomeMsg: 'طرفية المطور التفاعلية لمحمد القفاص [v2.4.0]',
      typeHelp: 'اكتب help أو مساعدة لعرض الأوامر، أو انقر على الاختصارات السريعة بالأسفل.',
      inputPlaceholder: 'اكتب أمراً أو سؤالاً (مثال: help, مشاريع, مهارات)...',
      chips: {
        projects: 'المشاريع',
        skills: 'المهارات',
        apps: 'تطبيقات Google Play',
        bio: 'من أنا؟',
        aiAcademic: 'المسيرة والتدريب',
        contact: 'قنوات التواصل',
        theme: 'تبديل المظهر',
        clear: 'مسح الطرفية',
      },
      secSqLi: '[تدقيق الأمان] تم اكتشاف محاولة حقن SQL وإبطالها فوراً. بيئة العميل ثابتة ومحصنة وخالية من قواعد SQL.',
      secPromptInj: '[تدقيق الأمان] تم اعتراض محاولة اختراق الأوامر وحجبها. ضوابط الأمان مفروضة ونشطة.',
      aiTitle: 'نظام طرفية المطور (Ma16q CLI):',
    },
    footer: {
      copy: `© ${new Date().getFullYear()} محمد أحمد (Ma16q) • جامعة الإمام عبد الرحمن بن فيصل (IAU). جميع الحقوق محفوظة.`,
      top: 'العودة للأعلى',
    },
    ui: {
      themeToLight: 'التبديل إلى الوضع النهاري',
      themeToDark: 'التبديل إلى الوضع الليلي',
      typedPrefix: 'أبني باستخدام',
      typedPhrases: ['React 19 + TypeScript', 'تطبيقات Android الأصلية (Java)', 'Blender 3D', 'هندسة البرمجيات'],
      toastCopied: 'تم نسخ البريد الإلكتروني',
      toastCopyFailed: 'تعذّر النسخ — انسخ البريد يدوياً من فضلك',
      toastSendFallback: 'تعذّر الإرسال المباشر، ففتحنا لك تطبيق البريد',
      toastInvalid: 'راجع الحقول المظللة من فضلك',
      toastActivation: 'وصلت رسالتك. أول رسالة تحتاج تأكيداً لمرة واحدة عبر البريد',
      errName: 'اكتب اسمك من فضلك',
      errEmail: 'أدخل بريداً إلكترونياً صحيحاً',
      errMessage: 'اكتب رسالة قصيرة أولاً',
      sending: 'جارٍ إرسال البريد...',
      sent: 'تم إرسال البريد',
      openMailApp: 'فتح تطبيق البريد مباشرة (Mail App)',
      dock: {
        open: 'تواصل سريع وتقييم',
        close: 'إغلاق',
        title: 'تواصل سريع',
        status: 'متاح للمشاريع',
        message: 'أرسل رسالة',
        copyEmail: 'نسخ البريد',
        rateTitle: 'كيف كانت زيارتك للموقع؟',
        rateLabels: ['يحتاج تحسين', 'مقبول', 'جيد', 'رائع', 'مبهر'],
        ratePlaceholder: 'شيء تتمنى تحسينه؟ (اختياري)',
        rateSend: 'إرسال التقييم',
        rateThanks: 'شكراً لك، وصل تقييمك',
        rateFailed: 'تعذّر إرسال التقييم الآن، حاول لاحقاً.',
        rateNudge: 'رأيك يهمني',
      },
    },
  },
};
