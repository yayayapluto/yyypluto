export interface NavItem {
  label: string;
  href: string;
  sectionId: string;
}

export interface ProofLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface PillarItem {
  code: string;
  title: string;
  summary: string;
  detail: string;
  proof: ProofLink[];
}

export interface WorkflowStep {
  code: string;
  title: string;
  summary: string;
  proof: ProofLink[];
}

export interface JournalTopic {
  code: string;
  domain: string;
  focus: string;
  layerIndex: number;
}

export interface JournalLayer {
  code: string;
  label: string;
  title: string;
  note: string;
  ascii: string[];
}

export const SITE = {
  handle: 'yayayapluto',
  nickname: 'Shidiq',
  location: 'Indonesia based.',
  positioning: 'I turn repeated work and public systems into clear software.',
  githubUrl: 'https://github.com/yayayapluto',
  cvUrl: 'https://drive.google.com/file/d/1g6ieXC_hjkE631U7oRG4x0W9x3U2guix/view?usp=drivesdk',
  linkedinUrl: 'https://www.linkedin.com/in/muhammad-farras-ashshiddiqi-586054267',
  veterantechUrl: 'https://veterantech.id',
  email: 'mfarrasashshiddiqi@gmail.com',
  title: 'yayayapluto / Shidiq',
  description:
    'Shidiq (yayayapluto), Indonesia based. I automate repeated work, study public systems, and build software as if real users depend on it.',
  hero: {
    greeting: "Hey, I'm Shidiq.",
    pitch:
      'I build under yayayapluto. I remove repetitive tasks, study how public systems work, and treat every project task as if real users rely on it.',
    primaryCta: { label: 'Read the story', href: '#story' },
    secondaryCta: { label: 'Jump to work', href: '#work' },
  },
  nav: [
    { label: 'Story', href: '/#story', sectionId: 'story' },
    { label: 'Work', href: '/#work', sectionId: 'work' },
    { label: 'How I work', href: '/#how-i-work', sectionId: 'how-i-work' },
    { label: 'About', href: '/#about', sectionId: 'about' },
    { label: 'Journal', href: '/#journal', sectionId: 'journal' },
    { label: 'Contact', href: '/#contact', sectionId: 'contact' },
  ] satisfies NavItem[],
  dive: {
    beatOne: 'Past the repository list.',
    beatTwo: 'Three principles guide every build.',
    mobileCaption: 'Past the orbit, the story gets practical.',
    skipLabel: 'Skip to work',
  },
  story: {
    heading: 'Three principles',
    intro: 'Repositories show what shipped. These three principles explain how I think.',
    manifesto: [
      { text: 'Find', accent: false },
      { text: 'repetition', accent: true },
      { text: 'and', accent: false },
      { text: 'replace', accent: false },
      { text: 'it', accent: false },
      { text: 'with', accent: false },
      { text: 'a', accent: false },
      { text: 'tool.', accent: false },
      { text: 'Study', accent: false },
      { text: 'real', accent: false },
      { text: 'public', accent: true },
      { text: 'systems.', accent: true },
      { text: 'Build', accent: false },
      { text: 'my', accent: false },
      { text: 'own', accent: false },
      { text: 'version.', accent: false },
      { text: 'Give', accent: false },
      { text: 'every', accent: false },
      { text: 'task', accent: false },
      { text: 'full', accent: true },
      { text: 'effort', accent: true },
      { text: 'for', accent: false },
      { text: 'real', accent: false },
      { text: 'users.', accent: false },
    ],
    pillars: [
      {
        code: '01',
        title: 'How I work',
        summary: 'I notice repetitive tasks and build tools so they stop repeating.',
        detail:
          'When I repeat a process, or someone tells me about a slow manual step, I look for the efficient path. Then I write an automation or focused tool so the work runs once and stays reliable.',
        proof: [
          { label: 'See How I work', href: '/#how-i-work' },
          { label: 'IsyaratKu', href: '/work/isyaratku' },
          { label: 'Small tools', href: '/#lab' },
        ],
      },
      {
        code: '02',
        title: 'How I see',
        summary: 'I study integrated systems in everyday public places.',
        detail:
          'Public transport, healthcare, theme parks, and restaurants run on tight handoffs. I journal how each queue and record stays accurate, then I build my own version to test what I learned.',
        proof: [
          { label: 'Parkieee', href: '/work/parkieee' },
          { label: 'Seporsi Terakhir', href: '/work/seporsi-terakhir' },
          { label: 'Systems Journal', href: '/#journal' },
        ],
      },
      {
        code: '03',
        title: 'My standard',
        summary: 'Every project task gets all of my knowledge, never half-hearted work.',
        detail:
          'I always assume real users will depend on what I ship. TixWar started as my final project for KSM Veterantech open recruitment, and I still built it to handle concurrent seat surges cleanly.',
        proof: [
          { label: 'TixWar case study', href: '/work/tixwar' },
          { label: 'KSM Veterantech', href: 'https://veterantech.id', external: true },
        ],
      },
    ] satisfies PillarItem[],
  },
  howIWork: {
    heading: 'How I work',
    intro:
      'Repetition is a clear signal. When a manual step slows me or someone else down, I turn it into a small tool.',
    steps: [
      {
        code: '01',
        title: 'Spot the loop',
        summary:
          'A chore repeats in my workflow, or someone reports a manual task they keep doing by hand.',
        proof: [
          { label: 'metatool', href: '/#lab' },
          { label: 'local-anydoc', href: '/#lab' },
        ],
      },
      {
        code: '02',
        title: 'Find the direct path',
        summary:
          'I strip extra steps, check where errors happen, and keep decisions close to the user.',
        proof: [
          { label: 'IsyaratKu', href: '/work/isyaratku' },
          { label: 'Parkieee', href: '/work/parkieee' },
        ],
      },
      {
        code: '03',
        title: 'Build the tool',
        summary:
          'I build an automation or focused app that solves that exact task and stays out of the way.',
        proof: [
          { label: 'mdview', href: '/#lab' },
          { label: 'TixWar', href: '/work/tixwar' },
        ],
      },
    ] satisfies WorkflowStep[],
  },
  about: {
    heading: 'About',
    introLead: 'I am Shidiq, Indonesia based. yayayapluto is the name I build under.',
    introBody:
      'I pay attention to how integrated systems work in public places. Transit gates, clinic queues, theme park lines, and restaurant counters all solve coordination problems under pressure. I write notes on how those flows hold up, then build my own versions to learn by doing.',
    principlesNote:
      'When someone brings me a repetitive process, I look for the cleanest automation. When I take on a project task, I give it all of my knowledge because I assume real people will use it.',
    journalCtaLead: 'Writing on real-world systems lives in the Systems Journal section.',
    journalCtaLabel: 'Open Systems Journal',
  },
  journal: {
    heading: 'Systems Journal',
    status: 'Blog coming soon',
    intro:
      'Short field notes on integrated systems from public places. Each entry breaks down the real-world queue before I build a working version.',
    topics: [
      {
        code: '01',
        domain: 'Public transport',
        focus: 'Tap-in gates, fare holds, and crowd flow during peak hours.',
        layerIndex: 0,
      },
      {
        code: '02',
        domain: 'Healthcare',
        focus: 'Check-in queues, triage handoffs, and records that stay tied to the right patient.',
        layerIndex: 1,
      },
      {
        code: '03',
        domain: 'Theme parks',
        focus: 'Timed entry slots, ride dispatch cycles, and honest wait-time queues.',
        layerIndex: 2,
      },
      {
        code: '04',
        domain: 'Restaurants',
        focus: 'Order intake, kitchen ticket pacing, and counter pickup handoffs.',
        layerIndex: 3,
      },
    ] satisfies JournalTopic[],
    layers: [
      {
        code: '01',
        label: 'Entry',
        title: 'Entry point',
        note: 'People, cars, or orders enter through one clear gate that verifies identity and state.',
        ascii: [
          '+--------------------------------------+',
          '| 01 ENTRY POINT                       |',
          '| [ Gate / Kiosk / Counter / Camera ]  |',
          '+------------------+-------------------+',
        ],
      },
      {
        code: '02',
        label: 'Queue',
        title: 'Queue and rules',
        note: 'Rules hold slots, set timeouts, and reject invalid requests before overload spreads.',
        ascii: [
          '                   v                    ',
          '+--------------------------------------+',
          '| 02 QUEUE & RULES                     |',
          '| [ Validate -> Hold -> Rate Limit ]   |',
          '+------------------+-------------------+',
        ],
      },
      {
        code: '03',
        label: 'Ledger',
        title: 'Core ledger',
        note: 'One atomic record tracks ownership, payment, and expiry so counts stay honest.',
        ascii: [
          '                   v                    ',
          '+--------------------------------------+',
          '| 03 CORE LEDGER                       |',
          '| [ Atomic Record // Single Truth ]    |',
          '+------------------+-------------------+',
        ],
      },
      {
        code: '04',
        label: 'Feedback',
        title: 'Live feedback',
        note: 'Screens, receipts, and alerts confirm the outcome to visitors and operators.',
        ascii: [
          '                   v                    ',
          '+--------------------------------------+',
          '| 04 LIVE FEEDBACK                     |',
          '| [ Status Board / Receipt / Alert ]   |',
          '+--------------------------------------+',
        ],
      },
    ] satisfies JournalLayer[],
  },
  contact: {
    heading: 'Contact',
    body: 'Have a repetitive workflow to automate or a real-world system problem to discuss? Send a note.',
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
