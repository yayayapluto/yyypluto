export interface LabItem {
  name: string;
  description: string;
  stack: string[];
  url: string;
  tag: 'Desktop' | 'CLI' | 'Hybrid' | 'Web' | 'Terminal';
  miniAscii: string;
}

export const LAB_ITEMS: LabItem[] = [
  {
    name: 'mdview',
    description:
      'Lightweight native desktop Markdown viewer with live reload on file changes, syntax highlighting, and single-command install.',
    stack: ['Rust', 'eframe', 'egui'],
    url: 'https://github.com/yayayapluto/mdview',
    tag: 'Desktop',
    miniAscii: [
      '# README.md   |  RENDERED VIEW',
      '------------- | --------------',
      '## Live Sync  |  LIVE SYNC    ',
      '[watch: on]   |  rust / egui  ',
    ].join('\n'),
  },
  {
    name: 'metatool',
    description:
      'CLI utility to inspect, strip sensitive metadata, and validate DOCX, XLSX, PPTX, and PDF documents.',
    stack: ['Python', 'Rich', 'Textual'],
    url: 'https://github.com/yayayapluto/metatool',
    tag: 'CLI',
    miniAscii: [
      '$ metatool scrub report.docx  ',
      '- Author   : [STRIPPED]       ',
      '- GPS/EXIF : [STRIPPED]       ',
      'STATUS     : CLEAN + VALID    ',
    ].join('\n'),
  },
  {
    name: 'local-anydoc',
    description:
      'Hybrid local document converter that processes standard files in the browser and falls back to a local Docker OCR container for scanned PDFs.',
    stack: ['HTML', 'WASM', 'Python', 'Docker'],
    url: 'https://github.com/yayayapluto/local-anydoc',
    tag: 'Hybrid',
    miniAscii: [
      '[DOCX/PDF] -> [BROWSER WASM]  ',
      '                 |            ',
      '        scan? -> [DOCKER OCR] ',
      'OUTPUT     -> clean-output.md ',
    ].join('\n'),
  },
  {
    name: 'web_pilketos_tb',
    description:
      'School student-council election web app with scheduled voting windows and voter eligibility checks.',
    stack: ['PHP', 'Laravel', 'Blade', 'CSS'],
    url: 'https://github.com/yayayapluto/web_pilketos_tb',
    tag: 'Web',
    miniAscii: [
      'BALLOT // WINDOW: OPEN        ',
      'CAND.01  [##########..]  54%  ',
      'CAND.02  [########....]  46%  ',
      'VOTER  : VERIFIED SINGLE VOTE ',
    ].join('\n'),
  },
  {
    name: 'GachaQuest',
    description:
      'C terminal mini-RPG and gacha experiment with seeded procedural dungeons, atomic autosave, and terminal color detection.',
    stack: ['C11', 'ANSI TUI'],
    url: 'https://github.com/yayayapluto/uas-gacha-quest',
    tag: 'Terminal',
    miniAscii: [
      '+-----------+  HP  [####..]   ',
      '| . . . * . |  FLOOR 03       ',
      '| . @ . . . |  SEED #4A1F     ',
      '+-----------+  SAVE: ATOMIC   ',
    ].join('\n'),
  },
  {
    name: 'Pokemon Catcher',
    description:
      'Turn-based terminal game with parallel PokeAPI catalog prefetching and offline fallback data.',
    stack: ['Bun', 'TypeScript', 'PokeAPI'],
    url: 'https://github.com/yayayapluto/Mini-Project-Vtech-Pokemon-Catcher',
    tag: 'Terminal',
    miniAscii: [
      'WILD PIKACHU          LV.14   ',
      'HP  [######....]      62%     ',
      '> [CATCH]   [BAG]   [RUN]     ',
      'DATA: POKEAPI + OFFLINE CACHE ',
    ].join('\n'),
  },
];
