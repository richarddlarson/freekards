/*
 * FreeKards website behavior:
 *  1. Suggest the right download for this computer (Windows, Mac, or Linux; x64 or ARM), with the
 *     steps its installer needs shown under the button.
 *  2. Check GitHub's latest release, and if it is newer than the one baked into the page, update
 *     the links. The page works without this: scripts/build-site.mjs writes the links in.
 *  3. Screenshot lightbox, and the regulars' faces react to the pointer and blink.
 */
(() => {
  const REPO = 'richarddlarson/freekards';
  // Installer kinds, by file name (spec runtimes/electron.md §Installers). Keep in step with
  // scripts/build-site.mjs.
  const KINDS = {
    'win-x64': /-win-x64\.exe$/,
    'win-arm64': /-win-arm64\.exe$/,
    'deb-x64': /-linux-amd64\.deb$/,
    'deb-arm64': /-linux-arm64\.deb$/,
    'appimage-x64': /-linux-x86_64\.AppImage$/,
    'appimage-arm64': /-linux-arm64\.AppImage$/,
    'mac-universal': /-mac-universal\.dmg$/,
  };
  const LABELS = {
    'win-x64': 'Download for Windows',
    'win-arm64': 'Download for Windows on ARM',
    'deb-x64': 'Download for Linux (.deb)',
    'deb-arm64': 'Download for Linux on ARM (.deb)',
    'mac-universal': 'Download for Mac',
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const mb = (bytes) => `${Math.round(bytes / 1048576)} MB`;
  const longDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  // ---------------------------------------------------------------- which computer is this?
  async function detect() {
    const ua = navigator.userAgent;
    const uad = navigator.userAgentData;
    let os = uad?.platform || '';
    let arch = '';
    if (uad?.getHighEntropyValues) {
      try {
        arch = (await uad.getHighEntropyValues(['architecture'])).architecture || '';
      } catch {
        /* not offered: fall back to the user-agent string */
      }
    }
    if (!os) os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Macintosh|Mac OS X/.test(ua) ? 'macOS' : /Linux|X11/.test(ua) ? 'Linux' : '';
    // iPads ask for desktop sites as a Mac; only they have a touch screen.
    if (os === 'macOS' && navigator.maxTouchPoints > 1) os = 'iOS';
    if (!arch) arch = /aarch64|arm64|armv8/i.test(ua) ? 'arm' : /x86_64|x64|Win64|WOW64|amd64/i.test(ua) ? 'x86' : '';
    // On Windows, only Chromium browsers can tell ARM from x64; others report x64 even on ARM.
    const sure = os !== 'Windows' || !!uad;
    if (os === 'Windows') return { kind: arch === 'arm' ? 'win-arm64' : 'win-x64', sure };
    if (os === 'Linux') return { kind: arch === 'arm' ? 'deb-arm64' : 'deb-x64', sure };
    // One universal Mac app runs on Intel and Apple Silicon alike, once a release has it.
    if (os === 'macOS' && !$('[data-group="mac"]').hidden) return { kind: 'mac-universal', sure: true };
    return { kind: null, os };
  }

  async function suggest() {
    const { kind, sure, os } = await detect();
    const hero = $('#hero-download');
    const note = $('#hero-note');
    if (!kind) {
      hero.textContent = 'See the downloads';
      hero.href = '#download';
      if (os) note.prepend(document.createTextNode(`FreeKards runs on ${$('[data-release="platforms"]').textContent} computers. `));
      return;
    }
    const row = $(`.dl[data-asset="${kind}"]`);
    hero.textContent = LABELS[kind];
    hero.href = row.href;
    row.classList.add('suggested');
    // Steps the installer needs (Windows SmartScreen, the Mac's "Open Anyway") go under the button
    // too, since many visitors never scroll down to the download list.
    const steps = $$('[data-steps]', row.closest('.dl-group'));
    if (steps.length) {
      const box = $('#hero-steps');
      for (const p of steps) {
        const copy = p.cloneNode(true);
        copy.removeAttribute('data-steps');
        box.append(copy);
      }
      box.hidden = false;
    }
    if (!sure) note.insertAdjacentHTML('beforeend', ' · <a href="#download">Windows on ARM? Pick yours here</a>');
  }

  // ---------------------------------------------------------------- newer release?
  function apply(release) {
    const tag = release.tag_name;
    $$('[data-release="version"]').forEach((el) => (el.textContent = tag));
    $$('[data-release="date"]').forEach((el) => (el.textContent = longDate(release.published_at)));
    $$('[data-release="notes"]').forEach((el) => (el.href = release.html_url));
    for (const [kind, re] of Object.entries(KINDS)) {
      const asset = release.assets.find((a) => re.test(a.name));
      const row = $(`.dl[data-asset="${kind}"]`);
      if (!asset || !row) continue;
      row.href = asset.browser_download_url;
      $(`[data-file="${kind}"]`).textContent = asset.name;
      $(`[data-size="${kind}"]`).textContent = mb(asset.size);
      row.closest('.dl-group').hidden = false;
      if (kind === 'mac-universal') {
        $$('[data-release="platforms"]').forEach((el) => (el.textContent = 'Windows, Mac, and Linux'));
      }
    }
    // The checksums file (D-129, D-136): releases before v1.2.1 have none.
    const sums = release.assets.find((a) => a.name === 'SHA256SUMS');
    $('[data-release="sums"]').href = sums ? sums.browser_download_url : '#download';
    $('[data-group="sums"]').hidden = !sums;
  }

  async function refresh() {
    // GitHub's latest release is the newest full release; drafts and pre-releases never count.
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return false;
    const latest = await res.json();
    const baked = $('[data-release="version"]').textContent.trim();
    if (latest.tag_name === baked) return false;
    apply(latest);
    return true;
  }

  (async () => {
    try {
      await refresh();
    } catch {
      /* offline, or GitHub's rate limit: keep the links baked into the page */
    }
    await suggest();
  })();

  // ---------------------------------------------------------------- screenshots
  const box = $('#lightbox');
  $$('.shot').forEach((btn) =>
    btn.addEventListener('click', () => {
      $('img', box).src = btn.dataset.full;
      $('img', box).alt = $('img', btn).alt;
      box.showModal();
    }),
  );
  box.addEventListener('click', () => box.close());

  // ---------------------------------------------------------------- the regulars' faces
  const calm = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.regular').forEach((fig) => {
    const img = $('img', fig);
    const face = (name) => (img.src = `assets/portraits/${fig.dataset.id}/${name}.svg`);
    // Preload so the faces swap without a flicker.
    for (const name of ['happy', 'blink']) new Image().src = `assets/portraits/${fig.dataset.id}/${name}.svg`;
    let hovered = false;
    fig.addEventListener('pointerenter', () => ((hovered = true), face('happy')));
    fig.addEventListener('pointerleave', () => ((hovered = false), face('neutral')));
    if (!calm) return;
    const blink = () => {
      if (!hovered) {
        face('blink');
        setTimeout(() => !hovered && face('neutral'), 160);
      }
      setTimeout(blink, 2500 + Math.random() * 5000);
    };
    setTimeout(blink, 1000 + Math.random() * 4000);
  });
})();
