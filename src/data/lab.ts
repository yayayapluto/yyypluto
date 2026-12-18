export interface LabItem {
  name: string;
  repoName: string;
  description: string;
  stack: string[];
  url: string;
  tag: 'Desktop' | 'CLI' | 'Hybrid' | 'Web' | 'Terminal';
  miniAscii: string;
}

export const LAB_ITEMS: LabItem[] = [
  {
    name: 'mdview',
    repoName: 'mdview',
    description: 'A Markdown viewer that opens fast and gets out of the way.',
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
    repoName: 'metatool',
    description: 'The little command-line chores I kept repeating, gathered into one place.',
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
    repoName: 'local-anydoc',
    description: "Turns documents into usable text on my own machine, not someone else's server.",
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
    name: 'Student Council Voting App',
    repoName: 'web_pilketos_tb',
    description: 'A voting flow built for a school election, with results people could check.',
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
    repoName: 'uas-gacha-quest',
    description:
      'A terminal game built with classmates, where the dungeon was only half the battle.',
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
    name: 'Pokémon Catcher',
    repoName: 'Mini-Project-Vtech-Pokemon-Catcher',
    description: 'A small catching game. Simple rules, quick rounds, made to be finished.',
    stack: ['Bun', 'TypeScript', 'PokéAPI'],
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
