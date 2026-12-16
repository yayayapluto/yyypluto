import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LAB_GROUPS, LAB_ITEMS } from '../src/data/lab';
import { getNextProject, getProjectBySlug, SELECTED_PROJECTS } from '../src/data/projects';
import { SITE } from '../src/data/site';

const SRC_ROOT = join(import.meta.dir, '..', 'src');
const PRINTABLE_7BIT_ASCII = /^[\x20-\x7E\n]*$/;

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(astro|ts|css)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

describe('portfolio data & content guard', () => {
  test('contains exact 4 Selected Work projects with verified slugs and https GitHub URLs', () => {
    expect(SELECTED_PROJECTS.map((p) => p.slug)).toEqual([
      'tixwar',
      'parkieee',
      'isyaratku',
      'seporsi-terakhir',
    ]);

    for (const project of SELECTED_PROJECTS) {
      expect(getProjectBySlug(project.slug)?.name).toBe(project.name);
      expect(project.role).toBe('Kontributor utama');
      expect(project.repos.length).toBeGreaterThan(0);
      for (const repo of project.repos) {
        const parsed = new URL(repo.url);
        expect(parsed.protocol).toBe('https:');
        expect(parsed.hostname).toBe('github.com');
        expect(parsed.pathname.startsWith('/yayayapluto/')).toBe(true);
      }
      expect(PRINTABLE_7BIT_ASCII.test(project.previewAscii)).toBe(true);
      expect(PRINTABLE_7BIT_ASCII.test(project.mobileAsciiStrip)).toBe(true);
      expect(PRINTABLE_7BIT_ASCII.test(project.architectureAscii)).toBe(true);
    }

    expect(getNextProject('seporsi-terakhir').slug).toBe('tixwar');
  });

  test('contains exact 8 curated Lab projects grouped by function with https GitHub URLs', () => {
    expect(LAB_ITEMS).toHaveLength(8);
    const groupedCount = LAB_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
    expect(groupedCount).toBe(8);

    for (const item of LAB_ITEMS) {
      const parsed = new URL(item.url);
      expect(parsed.protocol).toBe('https:');
      expect(parsed.hostname).toBe('github.com');
      expect(parsed.pathname.startsWith('/yayayapluto/')).toBe(true);
    }
  });

  test('site identity and ASCII art strictly follow 7-bit ASCII and verified contact rules', () => {
    expect(SITE.handle).toBe('yayayapluto');
    expect(SITE.nickname).toBe('Shidiq');
    expect(SITE.email).toBe('mfarrasashshiddiqi@gmail.com');
    expect(PRINTABLE_7BIT_ASCII.test(SITE.footerBanner)).toBe(true);
    expect(PRINTABLE_7BIT_ASCII.test(SITE.footerBannerCompact)).toBe(true);
    expect(PRINTABLE_7BIT_ASCII.test(SITE.lostPlutoAscii)).toBe(true);
    const desktopBannerLines = SITE.footerBanner.split('\n');
    expect(desktopBannerLines).toHaveLength(5);
    expect(new Set(desktopBannerLines.map((l) => l.length)).size).toBe(1);
    const compactBannerLines = SITE.footerBannerCompact.split('\n');
    expect(compactBannerLines).toHaveLength(5);
    expect(new Set(compactBannerLines.map((l) => l.length)).size).toBe(1);
  });

  test('entire src/ tree has zero em dashes, zero banned repos, and zero private PII', () => {
    const files = collectSourceFiles(SRC_ROOT);
    expect(files.length).toBeGreaterThan(0);

    const forbiddenPatterns = [
      { label: 'em dash', regex: /\u2014/ },
      { label: 'daspro-api', regex: /daspro-api/i },
      { label: 'OMP-jb', regex: /omp-jb/i },
      { label: '10-digit student ID pattern', regex: /\b\d{10}\b/ },
      {
        label: 'passionate developer cliché',
        regex: /passionate developer|tech enthusiast|crafting digital experiences/i,
      },
    ];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      for (const rule of forbiddenPatterns) {
        expect(rule.regex.test(content), `Found ${rule.label} in ${file}`).toBe(false);
      }
    }
  });
});
