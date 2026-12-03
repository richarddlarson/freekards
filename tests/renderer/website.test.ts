// @vitest-environment happy-dom
/**
 * The website's suggested download (spec 22 §5, D-135): the page script runs in a simulated page as a
 * Windows, Mac, or Linux visitor, and the install steps for the suggested installer appear under the
 * big button, so visitors who never scroll to the download list still see them.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../../site/index.html?raw';
import siteJs from '../../site/site.js?raw';

/** The page as the build script would write it, with stand-in values for the release. */
function page(): string {
  const html = indexHtml
    .replace(/\{\{hidden:[a-z0-9-]+\}\}/g, '')
    .replace(/\{\{href:([a-z0-9-]+)\}\}/g, 'https://example.invalid/$1')
    .replace(/\{\{platforms\}\}/g, 'Windows, Mac, and Linux')
    .replace(/\{\{[^}]+\}\}/g, 'x');
  // Parsed, not cut with a pattern: the page script is run by visit(), not by the page.
  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const s of doc.querySelectorAll('script')) s.remove();
  return doc.body.innerHTML;
}

/** Loads the page as a visitor with this user-agent string and waits for the suggestion. */
async function visit(userAgent: string): Promise<void> {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  document.body.innerHTML = page();
  new Function(siteJs)();
  await vi.waitFor(() => expect(document.querySelector('#hero-download')!.getAttribute('href')).not.toBe('#download'));
}

const steps = () => document.querySelector<HTMLElement>('#hero-steps')!;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('website: steps under the suggested download', () => {
  it('Windows visitors see the SmartScreen steps under the button', async () => {
    await visit('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Gecko/20100101 Firefox/140.0');
    expect(document.querySelector('#hero-download')!.textContent).toBe('Download for Windows');
    expect(steps().hidden).toBe(false);
    expect(steps().textContent).toContain('Run anyway');
    // Only the steps: the "System type" tip stays in the download list.
    expect(steps().textContent).not.toContain('System type');
  });

  it('Mac visitors see the "Open Anyway" steps under the button', async () => {
    await visit('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15');
    expect(document.querySelector('#hero-download')!.textContent).toBe('Download for Mac');
    expect(steps().hidden).toBe(false);
    expect(steps().textContent).toContain('Open Anyway');
    expect(steps().textContent).toContain('macOS 13');
  });

  it('Linux .deb visitors get no steps box, since the .deb needs none', async () => {
    await visit('Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/140.0');
    expect(document.querySelector('#hero-download')!.textContent).toBe('Download for Linux (.deb)');
    expect(steps().hidden).toBe(true);
    expect(steps().children).toHaveLength(0);
  });

  it('every install-steps hint on the page sits in a download group', () => {
    document.body.innerHTML = page();
    const hints = [...document.querySelectorAll('[data-steps]')];
    expect(hints.length).toBe(3);
    for (const h of hints) expect(h.closest('.dl-group')).not.toBeNull();
  });
});
