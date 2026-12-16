export interface NavItem {
  label: string;
  href: string;
}

export interface CapabilityGroup {
  code: string;
  title: string;
  summary: string;
  items: string[];
  usedIn: string[];
}

export interface TimelineItem {
  marker: string;
  stage: string;
  detail: string;
}

export const SITE = {
  handle: 'yayayapluto',
  nickname: 'Shidiq',
  positioning: 'backend-leaning builder',
  githubUrl: 'https://github.com/yayayapluto',
  email: 'mfarrasashshiddiqi@gmail.com',
  title: 'yayayapluto / Shidiq',
  description:
    'Personal portfolio of yayayapluto (Shidiq), a backend-leaning builder making APIs, queues, OCR pipelines, and practical tools that are clear about how they work.',
  hero: {
    status: '[status: building] backend / tools / experiments',
    greeting: "Hey, I'm Shidiq.",
    subIdentity: 'yayayapluto online.',
    pitch:
      'I build backends, tools, and systems that make sense, from APIs and queues to OCR and automation.',
    primaryCta: { label: 'See work', href: '#work' },
    secondaryCta: { label: 'GitHub', href: 'https://github.com/yayayapluto' },
  },
  nav: [
    { label: 'Work', href: '/#work' },
    { label: 'Lab', href: '/#lab' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/#contact' },
  ] satisfies NavItem[],
  capabilities: [
    {
      code: 'A',
      title: 'Backend & APIs',
      summary:
        'Designing clean endpoint contracts, authentication, role guards, and reliable HTTP services.',
      items: ['TypeScript', 'Bun', 'Go', 'Fiber', 'Express', 'FastAPI', 'JWT & RBAC', 'OpenAPI'],
      usedIn: ['TixWar', 'Parkieee'],
    },
    {
      code: 'B',
      title: 'Data & Queues',
      summary:
        'Keeping stock counts accurate, transactions atomic, and background workers safe under load.',
      items: [
        'PostgreSQL',
        'GORM',
        'Supabase RLS',
        'MongoDB',
        'Redis',
        'BullMQ',
        'Outbox Pattern',
        'SSE',
      ],
      usedIn: ['TixWar', 'Parkieee', 'Seporsi Terakhir'],
    },
    {
      code: 'C',
      title: 'OCR, Vision & Automation',
      summary:
        'Wiring cameras, computer vision, and document readers into local pipelines or isolated services.',
      items: ['Python', 'MediaPipe', 'OpenCV', 'ALPR / OCR', 'Piper TTS', 'Docker', 'S3 Storage'],
      usedIn: ['Parkieee', 'IsyaratKu', 'local-anydoc'],
    },
    {
      code: 'D',
      title: 'Web, CLI & Tools',
      summary:
        'Shipping static sites, campus web apps, lightweight desktop viewers, and terminal utilities.',
      items: ['Astro', 'Next.js', 'React', 'Tailwind CSS', 'Rust (egui)', 'C11 TUI', 'Laravel'],
      usedIn: ['Seporsi Terakhir', 'mdview', 'metatool', 'GachaQuest'],
    },
  ] satisfies CapabilityGroup[],
  about: {
    intro:
      "I'm Shidiq, still learning and happiest when taking a system apart to see how the pieces talk behind the scenes. Whether it's a flash-sale queue or a small terminal tool, I care about keeping the flow clear, safe under pressure, and easy for anyone to use.",
    timeline: [
      {
        marker: '[01]',
        stage: 'School & UKK projects',
        detail:
          'Started with school web apps like an OSIS election system, learning forms, relational tables, and real voting schedules.',
      },
      {
        marker: '[02]',
        stage: 'Campus & coursework builds',
        detail:
          'Built a campus food-rescue web app, a local camera-based BISINDO sign language translator, and terminal games in C and TypeScript.',
      },
      {
        marker: '[03]',
        stage: 'Backend systems & tooling now',
        detail:
          'Digging deeper into load-safe backend architecture (flash-sale ticketing, queues, OCR microservices), local document utilities, and fast desktop tools.',
      },
    ] satisfies TimelineItem[],
  },
  now: {
    heading: 'What I am focused on now',
    body: 'Studying backend architecture in more depth, building small daily tools that do one job well, and testing system ideas against real edge cases.',
    tracks: [
      'Backend reliability & queue patterns',
      'CLI, desktop, and local automation tools',
      'Small system experiments in the Lab',
    ],
  },
  contact: {
    heading: 'Say hello or read the code',
    body: 'All main projects and smaller experiments live on GitHub. If you want to talk backends, tools, or a collaboration, send an email.',
  },
  plutoMark: '(o)-.',
  footerBanner: [
    '__   __   _   __   __   _   __   __   _      ____  _     _   _ _____  ___  ',
    '\\ \\ / /  / \\  \\ \\ / /  / \\  \\ \\ / /  / \\    |  _ \\| |   | | | |_   _|/ _ \\ ',
    ' \\ V /  / _ \\  \\ V /  / _ \\  \\ V /  / _ \\   | |_) | |   | | | | | | | | | |',
    '  | |  / ___ \\  | |  / ___ \\  | |  / ___ \\  |  __/| |___| |_| | | | | |_| |',
    '  |_| /_/   \\_\\ |_| /_/   \\_\\ |_| /_/   \\_\\ |_|   |_____|\\___/  |_|  \\___/ ',
  ].join('\n'),
  footerBannerCompact: [
    ' ____  _   _  ___  ____   ___   ___  ',
    '/ ___|| | | ||_ _||  _ \\ |_ _| / _ \\ ',
    '\\___ \\| |_| | | | | | | | | | | | | |',
    ' ___) |  _  | | | | |_| | | | | |_| |',
    '|____/|_| |_||___||____/ |___| \\__\\_\\',
  ].join('\n'),
  lostPlutoAscii: [
    '       .      *          .        +',
    '              .---.                 ',
    '        .   /  .:*#\\    .     .     ',
    '      --===|  :=*#% |===--          ',
    '            \\ .-=* /   O   ?        ',
    "         +   `----'        .       ",
    '   .            .               *   ',
  ].join('\n'),
} as const;
