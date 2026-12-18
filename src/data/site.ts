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

export interface CapabilityGroup {
  code: string;
  title: string;
  summary: string;
  items: string[];
  proof: ProofLink[];
}

export interface TimelineItem {
  marker: string;
  detail: string;
}

export interface FocusTrack {
  label: string;
  href: string;
}

export const SITE = {
  handle: 'yayayapluto',
  nickname: 'Shidiq',
  positioning: 'I build small systems for messy real-world queues.',
  githubUrl: 'https://github.com/yayayapluto',
  email: 'mfarrasashshiddiqi@gmail.com',
  title: 'yayayapluto / Shidiq',
  description:
    'Shidiq (yayayapluto): ticketing backends, license-plate cameras, offline sign-language tools, and small local utilities.',
  hero: {
    greeting: "Hey, I'm Shidiq.",
    pitch:
      'I like software that still works when the network, the queue, or the plan stops cooperating. Ticketing, parking gates, sign language, leftover food: different problems, same obsession with the moment things start to fail.',
    primaryCta: { label: 'See the work', href: '#work' },
    secondaryCta: { label: 'Say hello', href: '#contact' },
  },
  nav: [
    { label: 'Work', href: '/#work', sectionId: 'work' },
    { label: 'Lab', href: '/#lab', sectionId: 'lab' },
    { label: 'Craft', href: '/#craft', sectionId: 'craft' },
    { label: 'About', href: '/#about', sectionId: 'about' },
    { label: 'Contact', href: '/#contact', sectionId: 'contact' },
  ] satisfies NavItem[],
  capabilities: [
    {
      code: '01',
      title: 'APIs that say no clearly',
      summary:
        'Auth, validation, and contracts that reject bad requests before they become expensive.',
      items: ['TypeScript', 'Go', 'Express', 'Fiber'],
      proof: [
        { label: 'TixWar', href: '/work/tixwar' },
        { label: 'Parkieee', href: '/work/parkieee' },
      ],
    },
    {
      code: '02',
      title: 'Counts that cannot double-spend',
      summary:
        'Atomic gates, queues, and holds for seats, stock, and anything people fight over at the same second.',
      items: ['Redis', 'BullMQ', 'PostgreSQL', 'SSE'],
      proof: [
        { label: 'TixWar', href: '/work/tixwar' },
        { label: 'Seporsi Terakhir', href: '/work/seporsi-terakhir' },
      ],
    },
    {
      code: '03',
      title: 'Cameras that work locally',
      summary:
        'Plate reading and sign recognition that make decisions on the machine in front of you.',
      items: ['Python', 'OpenCV', 'MediaPipe', 'ONNX'],
      proof: [
        { label: 'Parkieee', href: '/work/parkieee' },
        { label: 'IsyaratKu', href: '/work/isyaratku' },
      ],
    },
    {
      code: '04',
      title: 'Tools for one job',
      summary:
        'Desktop and command-line utilities that open fast, finish the task, and get out of the way.',
      items: ['Rust', 'TypeScript', 'Python', 'Astro'],
      proof: [
        { label: 'mdview', href: '/#lab' },
        { label: 'metatool', href: '/#lab' },
        { label: 'local-anydoc', href: '/#lab' },
      ],
    },
  ] satisfies CapabilityGroup[],
  about: {
    introLead: 'I am Shidiq. yayayapluto is the name I build under.',
    introBody:
      'I like taking systems apart, not to admire the pieces, but to find the exact moment they start lying: a seat sold twice, a plate read wrong, a claim that should have expired.',
    timeline: [
      {
        marker: '01',
        detail: 'School projects taught me the web. Breaking them taught me the rest.',
      },
      {
        marker: '02',
        detail:
          'Campus builds pushed me into vision, terminals, and systems with more moving parts.',
      },
      {
        marker: '03',
        detail:
          'Lately I care about concurrency, local tools, and software that behaves when conditions get ugly.',
      },
    ] satisfies TimelineItem[],
  },
  now: {
    heading: 'Right now',
    body: 'I am sharpening concurrency, local vision, and small tools that finish one job well.',
    thread:
      'The thread through all of it: keep the decision close, keep the record honest, and do not make people wait for a server they never needed.',
    tracks: [
      { label: 'Concurrency & atomic queues', href: '/work/tixwar' },
      { label: 'Local cameras & plate OCR', href: '/work/parkieee' },
      { label: 'Single-purpose tools', href: '/#lab' },
    ] satisfies FocusTrack[],
  },
  contact: {
    heading: 'Say hello',
    body: 'Have a messy queue, a camera that needs to decide, or a tool that should exist? Send me the problem.',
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
