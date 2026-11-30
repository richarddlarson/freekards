/**
 * The website (spec 22): its installer list stays in step between the page script and the build
 * script, matches the file names the release workflow produces, and builds from a release.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

/** The KINDS table in a script, as [kind, pattern source] pairs. */
function kindsIn(source: string): [string, string][] {
  const block = /KINDS = \{([\s\S]*?)\};/.exec(source)?.[1] ?? '';
  return [...block.matchAll(/'([a-z0-9-]+)': \/(.+?)\/,/g)].map((m) => [m[1]!, m[2]!]);
}

// What electron-builder names the installers (electron-builder.yml artifactName), as in v0.5.0.
const INSTALLERS = [
  'FreeKards-1.0.0-win-x64.exe',
  'FreeKards-1.0.0-win-arm64.exe',
  'FreeKards-1.0.0-linux-amd64.deb',
  'FreeKards-1.0.0-linux-arm64.deb',
  'FreeKards-1.0.0-linux-x86_64.AppImage',
  'FreeKards-1.0.0-linux-arm64.AppImage',
];

describe('website', () => {
  const page = kindsIn(read('site/site.js'));
  const build = kindsIn(read('scripts/build-site.mjs'));

  it('page and build script list the same installers', () => {
    expect(page).toHaveLength(6);
    expect(page).toEqual(build);
  });

  it('each installer kind matches exactly one release file, and every file has a kind', () => {
    for (const [kind, src] of page) {
      const re = new RegExp(src);
      expect(INSTALLERS.filter((f) => re.test(f)), kind).toHaveLength(1);
    }
    for (const f of INSTALLERS) expect(page.filter(([, src]) => new RegExp(src).test(f)), f).toHaveLength(1);
  });

  it('every download row on the page is a known kind', () => {
    const rows = [...read('site/index.html').matchAll(/data-asset="([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(rows.sort()).toEqual(page.map(([k]) => k).sort());
  });

  it('builds from a release, filling in every placeholder', () => {
    const dir = mkdtempSync(join(tmpdir(), 'freekards-site-'));
    const release = {
      tag_name: 'v1.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-11-30T18:00:00Z',
      html_url: 'https://github.com/richarddlarson/freekards/releases/tag/v1.0.0',
      assets: INSTALLERS.map((name) => ({
        name,
        size: 150 * 1048576,
        browser_download_url: `https://github.com/richarddlarson/freekards/releases/download/v1.0.0/${name}`,
      })),
    };
    const file = join(dir, 'release.json');
    writeFileSync(file, JSON.stringify(release));
    execFileSync(process.execPath, [join(root, 'scripts/build-site.mjs'), '--release', file], { cwd: root });
    const html = read('dist-site/index.html');
    expect(html).not.toMatch(/\{\{/);
    expect(html).toContain('Released <span data-release="date">November 30, 2026</span>');
    for (const name of INSTALLERS) expect(html).toContain(`/releases/download/v1.0.0/${name}"`);
  });

  it('refuses a pre-release', () => {
    const dir = mkdtempSync(join(tmpdir(), 'freekards-site-'));
    const file = join(dir, 'release.json');
    writeFileSync(file, JSON.stringify({ tag_name: 'v0.5.0', prerelease: true, assets: [] }));
    expect(() =>
      execFileSync(process.execPath, [join(root, 'scripts/build-site.mjs'), '--release', file], { cwd: root, stdio: 'pipe' }),
    ).toThrow();
  });
});
