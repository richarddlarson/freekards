## Which file do I download?

| Your computer | Download |
|---------------|----------|
| Windows on an Intel or AMD PC | `FreeKards-<version>-win-x64.exe` |
| Windows on ARM (Surface Pro 9 5G, Surface Pro 11, Snapdragon laptops) | `FreeKards-<version>-win-arm64.exe` |
| Linux Mint, Ubuntu, Debian (x64) | `FreeKards-<version>-linux-amd64.deb` |
| Linux on ARM64 (Debian-based) | `FreeKards-<version>-linux-arm64.deb` |
| Any other Linux | the `.AppImage` for your processor (mark it executable, then run it) |
| Mac (Intel or Apple Silicon, macOS 13 Ventura or later) | `FreeKards-<version>-mac-universal.dmg` |

Not sure about Windows? Open **Settings → System → About** and look at **System type**: "x64-based" or "ARM-based".

### Windows says "Windows protected your PC"
The FreeKards installer is not code-signed yet, so Windows SmartScreen warns about it the first
time. Click **More info**, then **Run anyway**. If your browser warns while downloading, choose
**Keep**. FreeKards is open source, and every installer on this page was built by GitHub Actions
from the code in this repository.

### The Mac says "Apple could not verify FreeKards"
FreeKards isn't notarized by Apple yet, so the first time you open it the Mac blocks it. Open the
`.dmg` and drag FreeKards into Applications, then open it once and click **Done**. Go to
**System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to the
FreeKards message (within about an hour), then enter your password. After that it opens normally.

### Checking a download (optional)
`SHA256SUMS` lists each installer's SHA-256 checksum. Every installer also has a GitHub
build-provenance attestation, which proves it was built by this repository's workflow from this
release's code: with the GitHub CLI, run `gh attestation verify <file> --repo richarddlarson/freekards`.

The SBOM files (`assets.json`, `code.cdx.json`, `dev.cdx.json`, `build-tools.json`) list every
component and asset in the app, with its license.

---
