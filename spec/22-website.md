# 22 — Website

The FreeKards website is the page that freekards.org sends visitors to (R-013, D-118). It explains
what FreeKards is and why it exists, and it links straight to the latest release's installers.

## 1. Where it lives
- **Source:** `site/` (`index.html`, `site.css`, `site.js`, and `img/` with the screenshots).
- **Build:** `scripts/build-site.mjs` writes the finished site to `dist-site/` (not committed).
- **Hosting:** GitHub Pages for this repository, deployed by GitHub Actions (`.github/workflows/pages.yml`).
  The address is `https://richarddlarson.github.io/freekards/`. The domain freekards.org redirects
  there through the owner's redirect.pizza account; the repository sets no custom domain.

## 2. Look
The page follows the app's Classic Casino theme (spec 07, spec 12) so it feels like the game:
- the green felt with the app's grain and fiber texture, darker toward the edges, and the
  wood-and-brass rim down both sides;
- a wooden top bar with a brass edge, holding the icon, section links, and a gold **Download** pill;
- the brass **FreeKards** title in Fira Sans Bold with the app's subtitle, "Classic card games with
  friendly faces";
- gold pill buttons with the app's pressed-down shadow, and dark felt panels with brass borders, like
  the score panel and dialogs;
- the real card art, character portraits, and screenshots of the app, each screenshot framed in the
  table's rim.
It is a single column on phones (16-pixel side margins, no sideways scrolling) and honors reduced
motion.

## 3. Content, top to bottom
1. **Title screen:** the title, the subtitle, a sentence on what FreeKards is ("Free for Windows and
   Linux. No ads, no accounts, no internet needed."), and one big download button. Beside it, a
   screenshot of the main menu with a fanned hand of cards. Under the button, the suggested
   installer's install steps, when it has any (§5).
2. **Eight games, one table:** a panel per game with a one-line description, four screenshots that
   open full size when clicked, and four feature lines (touch screens, talking opponents, KardCoins
   and stats, native on x64 and ARM). The platforms named here and in the opening sentence come from
   the release: "Windows, Mac, and Linux" once it has a Mac installer, otherwise "Windows and Linux".
3. **Meet the regulars:** the six characters' portraits, nicknames, and taglines (spec 08). Faces
   smile when pointed at and blink now and then (spec 07 §Character portraits).
4. **Why FreeKards?:** it began at home, for a family member who missed a card-game collection that
   no longer runs on today's computers; it is free, open source, offline, and has no ads, accounts,
   purchases, or tracking.
5. **Download:** the version and release date, links to the release notes and all releases, and one
   row per installer, grouped as Windows (x64, ARM), Mac (one universal disk image, D-119), Linux
   .deb (x64, ARM64), and AppImage (x64, ARM64), each showing its file name and size. Under them, the
   "System type" tip, the SmartScreen steps (D-068), the Mac's macOS 13 minimum and "Open Anyway"
   steps, and the AppImage step. The Mac group is hidden for a release without a Mac installer.
   Last, a "Checking a download" group links the release's `SHA256SUMS` and explains the
   build-provenance attestations (SECURITY.md); it is hidden for a release without that file (D-136).
6. **Footer:** links to the source, the MIT license, and the SBOMs, the Fira Sans credit, and the
   "not affiliated" line.

## 4. Download links
- The site always links to GitHub's **latest release**: the newest published full release. Drafts
  and pre-releases never count (D-069), which is why the first linked release is v1.0.0 (D-117).
- **At build time** the script reads `GET /repos/richarddlarson/freekards/releases/latest` and
  writes the version, date, notes link, and each installer's link, file name, and size into the page,
  so it works without JavaScript. It fails if the release lacks any of the six Windows and Linux
  installers. The Mac installer is optional, because releases before the first Mac build have none:
  without it the Mac group gets the `hidden` attribute and the page names only Windows and Linux.
  The `SHA256SUMS` file (releases from v1.2.1 on, D-129) is optional the same way: without it the
  "Checking a download" group is hidden (D-136).
- **In the browser** the page asks the same API once; if a newer release exists than the one written
  in, it updates the links. If the request fails (offline, or GitHub's limit of 60 unauthenticated
  requests an hour per visitor), the written-in links stay.
- Installers are matched by file name (electron-builder's `artifactName`, spec runtimes/electron.md):
  `-win-x64.exe`, `-win-arm64.exe`, `-linux-amd64.deb`, `-linux-arm64.deb`,
  `-linux-x86_64.AppImage`, `-linux-arm64.AppImage`, `-mac-universal.dmg`. The table is in both `site/site.js` and
  `scripts/build-site.mjs`; a test keeps them the same and checks them against the real names.

## 5. Suggested download
The big button picks the installer for the visitor's computer:
- Windows: the ARM64 installer on ARM, otherwise x64. Only Chromium browsers (Edge, Chrome) report an
  ARM processor; other browsers on Windows also get a "Windows on ARM? Pick yours here" link.
- Linux: the .deb for the processor (most desktop Linux users run Debian-based systems).
- Mac: the universal disk image, whatever the processor (Safari reports every Mac as Intel, so one
  universal app avoids guessing, D-119). An iPad asking for the desktop site also reports itself as a
  Mac; it has a touch screen, which no Mac has, so it is treated as a phone or tablet.
- Anything else (phones, tablets, or a Mac before a release has a Mac build): the button reads
  "See the downloads" and the note names the platforms FreeKards runs on.
The suggested row in the download list gets a light outline. Without JavaScript the button jumps to
the download list.

**Install steps under the button (D-135).** Many visitors click the big button and never scroll to
the download list, so the steps the suggested installer needs appear right under the button, in a
dark felt panel with a brass border: the SmartScreen steps for Windows, and the macOS 13 minimum and
"Open Anyway" steps for the Mac. Each download group marks those hints with `data-steps` (the Windows
"System type" tip is a separate, unmarked hint), and the page script copies the suggested group's
marked hints into the panel, so each set of steps is written once. A suggestion whose group has no
marked hint (the Linux .deb) shows no panel, nor does "See the downloads". Any new installer with
special steps gets its hint marked the same way.

## 6. Deploying
`.github/workflows/pages.yml` runs:
- when a release is **published** (the owner's Publish click, D-041), so the links follow each release
  with no extra step;
- on pushes to `main` that change `site/`, the build script, or the workflow;
- on pull requests that change them, to check that the site builds (no deploy);
- by hand (workflow_dispatch).
The build job needs only Node (no `npm ci`); the deploy job uses `actions/deploy-pages` with
`pages: write` and `id-token: write` and nothing else.

Repository settings (set once, 2026-11-30): Pages deploys from **GitHub Actions**, and the
`github-pages` environment allows deploys from the `main` branch and from `v*` tags. The tag rule is
needed because a run started by publishing a release runs on the release's tag.

**One deployment per commit (D-137).** GitHub Pages names each deployment after its commit. A second
deploy from a commit that already has one keeps the first and still reports success, so the page
doesn't change. This bites when a release is tagged on a commit whose push already deployed the site:
the release's redeploy is skipped and the page keeps the previous release written in (visitors with
JavaScript still get the new links, §4). Releases avoid it by tagging a commit that didn't deploy the
site (runtimes/electron.md §How to cut a release). If it happens anyway, the fix is a new commit on
`main` and a run of the `pages` workflow by hand (workflow_dispatch); re-running the release's run
doesn't help, since it is the same commit.

## 7. Updating the site
- New games or features: edit `site/index.html` alongside the README (the "How to cut a release"
  steps bring both up to date).
- Screenshots: capture with `scripts/capture.cjs` at 1600 × 1000, convert with
  `cwebp -q 82 -resize 1440 0`, and keep them in `site/img/` (registered in `sbom/assets.json`).
- Art the page uses (fonts, icon, four card faces and the back, three faces per character) is copied
  from `assets/` and `build/` by the build script, so the site always matches the app.
