# Security

FreeKards is an offline card game. It never connects to the internet, has no accounts, and stores
only player profiles and settings on your own computer. Even so, we take security seriously.

## Reporting a problem

Please **don't** open a public issue for a security problem. Report it privately instead:
**[Report a vulnerability](https://github.com/richarddlarson/freekards/security/advisories/new)**
(GitHub's private vulnerability reporting). We'll reply as soon as we can, work on a fix with you, and
credit you in the release notes if you'd like.

## Supported versions

Only the [latest release](https://github.com/richarddlarson/freekards/releases/latest) gets fixes.

## Checking a download

Every release (from v1.2.1 on) has a `SHA256SUMS` file listing each installer's SHA-256 checksum. To
compare your download with it, put both in one folder and run:

- **Windows** (PowerShell): `Get-FileHash .\FreeKards-<version>-win-x64.exe`, then compare the hash
  with that file's line in `SHA256SUMS` (case doesn't matter).
- **Mac** (Terminal): `shasum -a 256 FreeKards-<version>-mac-universal.dmg`, then compare it the same way.
- **Linux:** `sha256sum -c SHA256SUMS --ignore-missing`

Every installer also has a GitHub build-provenance attestation proving it was built by this
repository's workflow from the release's code. With the [GitHub CLI](https://cli.github.com/):

```sh
gh attestation verify FreeKards-<version>-win-x64.exe --repo richarddlarson/freekards
```

## How the app and the repository are protected

- The app: sandboxed, isolated pages with no Node.js access, a strict Content-Security-Policy, no
  remote content, no device permissions, and locked-down Electron fuses
  ([spec/runtimes/electron.md](spec/runtimes/electron.md) §Process model, D-129).
- The repository: protected `main` branch and release tags, required CI checks, pinned Actions,
  dependency and code scanning ([spec/04-process.md](spec/04-process.md) §Repository protection, D-128).
