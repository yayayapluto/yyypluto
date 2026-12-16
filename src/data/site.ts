export interface NavItem {
  label: string;
  href: string;
}

export interface CapabilityGroup {
  code: string;
  title: string;
  summary: string;
  items: string[];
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
    'Portfolio pribadi yayayapluto (Shidiq), backend-leaning builder yang membuat API, sistem antrean, pipeline OCR, dan tools yang jelas cara kerjanya.',
  hero: {
    status: '[status: building] backend / tools / experiments',
    greeting: 'Halo, gue Shidiq.',
    subIdentity: 'yayayapluto di internet.',
    pitch:
      'Gue bikin backend, tools, dan sistem yang jelas cara kerjanya, dari API dan antrean sampai OCR dan otomasi.',
    primaryCta: { label: 'Lihat project', href: '#work' },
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
      title: 'Backend & API',
      summary:
        'Merancang kontrak endpoint, autentikasi, otorisasi peran, dan layanan HTTP yang rapi.',
      items: ['TypeScript', 'Bun', 'Go', 'Fiber', 'Express', 'FastAPI', 'JWT & RBAC', 'OpenAPI'],
    },
    {
      code: 'B',
      title: 'Data & Antrean',
      summary:
        'Menjaga konsistensi stok, transaksi basis data, dan pemrosesan latar yang aman dari race condition.',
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
    },
    {
      code: 'C',
      title: 'OCR, Visi & Otomasi',
      summary:
        'Menghubungkan kamera, pengenalan gambar, dan pembacaan dokumen menjadi alur lokal maupun layanan terpisah.',
      items: ['Python', 'MediaPipe', 'OpenCV', 'ALPR / OCR', 'Piper TTS', 'Docker', 'S3 Storage'],
    },
    {
      code: 'D',
      title: 'Web, CLI & Tools',
      summary:
        'Membangun antarmuka statis, aplikasi web kampus, ekstensi browser, sampai perkakas desktop dan terminal.',
      items: [
        'Astro',
        'Next.js',
        'React',
        'Tailwind CSS',
        'Rust (egui)',
        'C11 TUI',
        'Chrome MV3',
        'Laravel',
      ],
    },
  ] satisfies CapabilityGroup[],
  about: {
    intro:
      'Gue Shidiq, mahasiswa yang masih terus belajar dan paling betah membongkar cara kerja di balik layar sebuah sistem. Baik saat bikin antrean transaksi maupun alat bantu harian di terminal, gue berusaha memastikan alurnya jelas dibaca, tetap aman di kondisi ramai, dan gampang dipakai orang biasa.',
    timeline: [
      {
        marker: '[01]',
        stage: 'Project sekolah & UKK',
        detail:
          'Mulai dari aplikasi web sekolah seperti sistem pemilihan OSIS, belajar menyusun alur form, database, dan jadwal nyata.',
      },
      {
        marker: '[02]',
        stage: 'Project kuliah & kampus',
        detail:
          'Mengerjakan aplikasi food rescue kantin kampus, pengenalan bahasa isyarat BISINDO berbasis kamera, serta game terminal di C dan TypeScript.',
      },
      {
        marker: '[03]',
        stage: 'Eksperimen backend & AI tooling sekarang',
        detail:
          'Mendalami arsitektur backend tahan beban (flash sale, antrean, OCR microservice), alat dokumentasi lokal, dan utilitas desktop ringan.',
      },
    ] satisfies TimelineItem[],
  },
  now: {
    heading: 'Sekarang lagi fokus di sini',
    body: 'Belajar lebih dalam soal arsitektur backend, membangun tools harian yang kecil tapi langsung kepakai, dan menguji eksperimen sistem lewat skenario nyata.',
    tracks: [
      'Backend & keandalan antrean',
      'Perkakas CLI, desktop, dan otomasi lokal',
      'Eksperimen sistem kecil di Lab',
    ],
  },
  contact: {
    heading: 'Ngobrol atau lihat kodenya langsung',
    body: 'Semua project utama dan eksperimen kecil ada di GitHub. Kalau mau diskusi soal backend, tools, atau kolaborasi project, kirim email saja.',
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
