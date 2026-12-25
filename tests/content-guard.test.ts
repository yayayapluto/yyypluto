import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LAB_ITEMS } from '../src/data/lab';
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
  test('contains exact 4 Selected Work projects with pillar metadata, outcomes, credits, and verified URLs', () => {
    expect(SELECTED_PROJECTS.map((p) => p.slug)).toEqual([
      'tixwar',
      'parkieee',
      'isyaratku',
      'seporsi-terakhir',
    ]);

    for (const project of SELECTED_PROJECTS) {
      expect(getProjectBySlug(project.slug)?.name).toBe(project.name);
      expect(project.role).toBe('Primary contributor');
      expect(['01', '02', '03']).toContain(project.pillarCode);
      expect(project.plainOutcome.length).toBeGreaterThan(20);
      expect(project.repos.length).toBeGreaterThan(0);
      for (const repo of project.repos) {
        const parsed = new URL(repo.url);
        expect(parsed.protocol).toBe('https:');
        expect(parsed.hostname).toBe('github.com');
        expect(parsed.pathname.startsWith('/yayayapluto/')).toBe(true);
      }
      expect(project.storySteps).toHaveLength(3);
      expect(project.walkthroughLines).toHaveLength(project.howItWorks.length);
      expect(project.stackRoles.length).toBeGreaterThan(0);
      expect(PRINTABLE_7BIT_ASCII.test(project.previewAscii)).toBe(true);
      const previewWidths = new Set(project.previewAscii.split('\n').map((l) => l.length));
      expect(previewWidths.size, `Non-uniform previewAscii width in ${project.slug}`).toBe(1);
      expect(PRINTABLE_7BIT_ASCII.test(project.mobileAsciiStrip)).toBe(true);
      expect(PRINTABLE_7BIT_ASCII.test(project.architectureAscii)).toBe(true);
    }

    const tixwar = getProjectBySlug('tixwar');
    expect(tixwar?.credit?.url).toBe('https://veterantech.id');

    const seporsi = getProjectBySlug('seporsi-terakhir');
    expect(seporsi?.liveUrl).toBe('https://seporsi-terakhir.my.id');

    expect(getNextProject('seporsi-terakhir').slug).toBe('tixwar');
  });

  test('contains exact 6 curated Lab projects excluding removed items with https GitHub URLs', () => {
    expect(LAB_ITEMS).toHaveLength(6);
    const names = LAB_ITEMS.map((item) => item.name);
    expect(names).not.toContain('gem-ai-popup-extension');
    expect(names).not.toContain('Abstract-GSAP');

    for (const item of LAB_ITEMS) {
      const parsed = new URL(item.url);
      expect(parsed.protocol).toBe('https:');
      expect(parsed.hostname).toBe('github.com');
      expect(parsed.pathname.startsWith('/yayayapluto/')).toBe(true);
      expect(PRINTABLE_7BIT_ASCII.test(item.miniAscii)).toBe(true);
      expect(item.miniAscii.split('\n')).toHaveLength(4);
    }
  });

  test('site identity, hiring signals, Journal layers, and ASCII banners follow verified rules', () => {
    expect(SITE.handle).toBe('yayayapluto');
    expect(SITE.nickname).toBe('Shidiq');
    expect(SITE.location).toBe('Indonesia based.');
    expect(SITE.email).toBe('mfarrasashshiddiqi@gmail.com');
    expect(SITE.cvUrl).toBe(
      'https://drive.google.com/file/d/1g6ieXC_hjkE631U7oRG4x0W9x3U2guix/view?usp=drivesdk',
    );
    expect(SITE.linkedinUrl).toBe(
      'https://www.linkedin.com/in/muhammad-farras-ashshiddiqi-586054267',
    );
    expect(SITE.story.pillars).toHaveLength(3);
    expect(SITE.journal.layers).toHaveLength(4);
    expect(SITE.journal.topics).toHaveLength(4);
    for (const layer of SITE.journal.layers) {
      for (const line of layer.ascii) {
        expect(PRINTABLE_7BIT_ASCII.test(line)).toBe(true);
      }
    }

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

  test('entire src/ tree has zero em dashes, zero unicode arrows, zero open-for-work text, zero banned repos, and zero private PII', () => {
    const files = collectSourceFiles(SRC_ROOT);
    expect(files.length).toBeGreaterThan(0);

    const forbiddenPatterns = [
      { label: 'em dash', regex: /\u2014/ },
      { label: 'unicode arrow', regex: /[\u2190\u2192\u2197]/ },
      { label: 'open-for-work status', regex: /open[\s-]for[\s-]work|available for hire/i },
      { label: 'daspro-api', regex: /daspro-api/i },
      { label: 'OMP-jb', regex: /omp-jb/i },
      { label: 'gem-ai-popup-extension', regex: /gem-ai-popup-extension/i },
      { label: 'Abstract-GSAP', regex: /Abstract-GSAP/i },
      { label: '10-digit student ID pattern', regex: /\b\d{10}\b/ },
      {
        label: 'passionate developer cliche',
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
