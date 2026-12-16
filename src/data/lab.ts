export interface LabItem {
  name: string;
  description: string;
  stack: string[];
  url: string;
  category: 'Tools & CLI' | 'Web & Ekstensi' | 'Eksperimen Terminal';
}

export interface LabGroup {
  code: string;
  category: LabItem['category'];
  items: LabItem[];
}

export const LAB_ITEMS: LabItem[] = [
  {
    name: 'mdview',
    description:
      'Viewer Markdown desktop ringan dengan auto-reload saat file berubah, syntax highlighting, dan instalasi satu perintah.',
    stack: ['Rust', 'eframe', 'egui'],
    url: 'https://github.com/yayayapluto/mdview',
    category: 'Tools & CLI',
  },
  {
    name: 'metatool',
    description:
      'Tool CLI untuk memeriksa, membersihkan metadata sensitif, dan memvalidasi dokumen DOCX, XLSX, PPTX, dan PDF.',
    stack: ['Python', 'Rich', 'Textual'],
    url: 'https://github.com/yayayapluto/metatool',
    category: 'Tools & CLI',
  },
  {
    name: 'local-anydoc',
    description:
      'Pembaca dokumen lokal hybrid yang mengonversi file langsung di browser dan memakai container OCR lokal untuk PDF scan.',
    stack: ['HTML', 'WASM', 'Python', 'Docker'],
    url: 'https://github.com/yayayapluto/local-anydoc',
    category: 'Tools & CLI',
  },
  {
    name: 'gem-ai-popup-extension',
    description:
      'Ekstensi Chrome untuk membuka alat AI sebagai jendela popup mini di pojok layar dan menyalin teks halaman beserta tautan gambarnya.',
    stack: ['TypeScript', 'Chrome MV3', 'Bun'],
    url: 'https://github.com/yayayapluto/gem-ai-popup-extension',
    category: 'Web & Ekstensi',
  },
  {
    name: 'web_pilketos_tb',
    description:
      'Website pemilihan ketua OSIS sekolah dengan pengaturan jendela waktu voting dan pengecekan data pemilih.',
    stack: ['PHP', 'Laravel', 'Blade', 'CSS'],
    url: 'https://github.com/yayayapluto/web_pilketos_tb',
    category: 'Web & Ekstensi',
  },
  {
    name: 'Abstract-GSAP',
    description: 'Eksperimen prototipe gerak dan transisi elemen halaman web menggunakan GSAP.',
    stack: ['HTML', 'JavaScript', 'GSAP'],
    url: 'https://github.com/yayayapluto/Abstract-GSAP',
    category: 'Web & Ekstensi',
  },
  {
    name: 'GachaQuest',
    description:
      'Mini RPG dan gacha di terminal berbahasa C dengan dungeon prosedural ber-seed, autosave atomik, dan deteksi warna terminal.',
    stack: ['C11', 'ANSI TUI'],
    url: 'https://github.com/yayayapluto/uas-gacha-quest',
    category: 'Eksperimen Terminal',
  },
  {
    name: 'Pokemon Catcher',
    description:
      'Game terminal turn-based dengan prefetch katalog PokeAPI paralel dan data fallback agar tetap jalan saat offline.',
    stack: ['Bun', 'TypeScript', 'PokeAPI'],
    url: 'https://github.com/yayayapluto/Mini-Project-Vtech-Pokemon-Catcher',
    category: 'Eksperimen Terminal',
  },
];

export const LAB_GROUPS: LabGroup[] = [
  {
    code: 'L1',
    category: 'Tools & CLI',
    items: LAB_ITEMS.filter((item) => item.category === 'Tools & CLI'),
  },
  {
    code: 'L2',
    category: 'Web & Ekstensi',
    items: LAB_ITEMS.filter((item) => item.category === 'Web & Ekstensi'),
  },
  {
    code: 'L3',
    category: 'Eksperimen Terminal',
    items: LAB_ITEMS.filter((item) => item.category === 'Eksperimen Terminal'),
  },
];
