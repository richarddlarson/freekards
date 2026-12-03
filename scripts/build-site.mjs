/**
 * Builds the FreeKards website (spec runtimes/electron.md §Website) into dist-site/.
 *
 *   node scripts/build-site.mjs [--release <release.json>]
 *
 * Copies site/ and the art it uses (fonts, icon, card faces, portraits), then writes GitHub's
 * latest release (the newest full release; drafts and pre-releases never count) into the page:
 * its version, date, installer links, and checksums link, so the page works without JavaScript. The release comes
 * from the GitHub API (GITHUB_TOKEN is used when set), or from a saved API response given with
 * --release. The Pages workflow (.github/workflows/pages.yml) runs this on every published release.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist-site');
const REPO = 'richarddlarson/freekards';
/** Where the site is served (GitHub Pages for this repository). */
export const SITE_URL = 'https://richarddlarson.github.io/freekards/';
const THEME = join(ROOT, 'assets/themes/classic-casino');

/** Installer kinds, by file name. Keep in step with site/site.js. */
export const KINDS = {
  'win-x64': /-win-x64\.exe$/,
  'win-arm64': /-win-arm64\.exe$/,
  'deb-x64': /-linux-amd64\.deb$/,
  'deb-arm64': /-linux-arm64\.deb$/,
  'appimage-x64': /-linux-x86_64\.AppImage$/,
  'appimage-arm64': /-linux-arm64\.AppImage$/,
  'mac-universal': /-mac-universal\.dmg$/,
};
/** Installers a release may lack: releases before v1.1.0 have no Mac build (D-119). Their rows are hidden. */
export const OPTIONAL = new Set(['mac-universal']);
/** The platforms named on the page, from the installers the release has. */
export const platformsOf = (kinds) => (kinds.has('mac-universal') ? 'Windows, Mac, and Linux' : 'Windows and Linux');
const CARDS = ['AS', 'KH', 'QC', 'JD'];
const CHARACTERS = ['dot', 'gus', 'bernie', 'reginald', 'marguerite', 'chad'];
const FACES = ['neutral', 'happy', 'blink'];

async function latestRelease() {
  const i = process.argv.indexOf('--release');
  const release = i > 0 ? JSON.parse(readFileSync(process.argv[i + 1], 'utf8')) : await fetchLatest();
  if (release.draft || release.prerelease) throw new Error(`${release.tag_name} is not a full release`);
  return release;
}

async function fetchLatest() {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'freekards-site-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers });
  if (!res.ok) throw new Error(`GitHub API: ${res.status} ${res.statusText} (is there a published full release?)`);
  return res.json();
}

const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const mb = (bytes) => `${Math.round(bytes / 1048576)} MB`;
const longDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

async function main() {
  const release = await latestRelease();
  const values = {
    version: release.tag_name,
    date: longDate(release.published_at),
    notes_url: release.html_url,
    site_url: SITE_URL,
  };
  const present = new Set();
  for (const [kind, re] of Object.entries(KINDS)) {
    const asset = release.assets.find((a) => re.test(a.name));
    if (!asset && !OPTIONAL.has(kind)) throw new Error(`release ${release.tag_name} has no ${kind} installer`);
    if (asset) present.add(kind);
    values[`href:${kind}`] = asset ? asset.browser_download_url : '#download';
    values[`file:${kind}`] = asset ? asset.name : '';
    values[`size:${kind}`] = asset ? mb(asset.size) : '';
    values[`hidden:${kind}`] = asset ? '' : ' hidden';
  }
  values.platforms = platformsOf(present);
  // The checksums file, in releases from v1.2.1 on (D-129); its line is hidden for older ones (D-136).
  const sums = release.assets.find((a) => a.name === 'SHA256SUMS');
  values['href:sums'] = sums ? sums.browser_download_url : '#download';
  values['hidden:sums'] = sums ? '' : ' hidden';

  rmSync(OUT, { recursive: true, force: true });
  cpSync(join(ROOT, 'site'), OUT, { recursive: true });
  const assets = join(OUT, 'assets');
  mkdirSync(join(assets, 'fonts'), { recursive: true });
  for (const f of ['FiraSans-Medium.ttf', 'FiraSans-Bold.ttf', 'OFL.txt']) {
    cpSync(join(ROOT, 'assets/fonts/fira-sans', f), join(assets, 'fonts', f));
  }
  cpSync(join(ROOT, 'build/icon.svg'), join(assets, 'icon.svg'));
  mkdirSync(join(assets, 'cards'), { recursive: true });
  for (const c of CARDS) cpSync(join(THEME, 'decks/classic/faces', `${c}.svg`), join(assets, 'cards', `${c}.svg`));
  cpSync(join(THEME, 'decks/classic/back.svg'), join(assets, 'cards/back.svg'));
  for (const id of CHARACTERS) {
    mkdirSync(join(assets, 'portraits', id), { recursive: true });
    for (const f of FACES) cpSync(join(THEME, 'portraits', id, `${f}.svg`), join(assets, 'portraits', id, `${f}.svg`));
  }

  const page = join(OUT, 'index.html');
  const html = readFileSync(page, 'utf8').replace(/\{\{([a-z_:0-9-]+)\}\}/g, (m, key) => {
    if (!(key in values)) throw new Error(`site/index.html: unknown placeholder ${m}`);
    return escapeHtml(values[key]);
  });
  writeFileSync(page, html);
  console.log(`dist-site/ built for ${release.tag_name} (${values.date})`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`build-site: ${err.message}`);
    process.exit(1);
  });
}
