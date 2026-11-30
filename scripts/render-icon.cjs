/**
 * Renders build/icon.svg to build/icon.png (1024×1024, transparent corners) in a hidden Electron
 * window (D-067), plus the Linux icon set build/icons/<n>x<n>.png. electron-builder makes the Windows
 * .ico from icon.png. Linux needs the separate sizes because the hicolor icon theme on Debian and Mint
 * has no 1024×1024 folder, so a desktop entry with only a 1024 px icon falls back to a generic one.
 * It also renders build/icon-mac.png (D-119): the same tile shrunk onto Apple's icon grid (an 824 px
 * tile centered in 1024, with Apple's soft drop shadow), so it sits at the size of other Mac icons.
 * electron-builder makes the macOS .icns from it.
 *
 *   npx electron scripts/render-icon.cjs      (run through `npm run icon`; commit the result)
 */
const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const SIZE = 1024;
const svgFile = path.join(__dirname, '..', 'build', 'icon.svg');
const pngFile = path.join(__dirname, '..', 'build', 'icon.png');
const macFile = path.join(__dirname, '..', 'build', 'icon-mac.png');
/** Apple's macOS icon grid: an 824 px tile in a 1024 px canvas. Our tile spans 64–960 (896 px). */
const MAC_TILE = 824;
const TILE = 896;
const linuxDir = path.join(__dirname, '..', 'build', 'icons');
const LINUX_SIZES = [16, 24, 32, 48, 64, 128, 256, 512];

app.commandLine.appendSwitch('force-device-scale-factor', '1');

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: SIZE,
    height: SIZE,
    show: false,
    useContentSize: true,
    transparent: true,
    frame: false,
    backgroundColor: '#00000000',
    webPreferences: { offscreen: true, sandbox: true, contextIsolation: true },
  });
  const svg = fs.readFileSync(svgFile, 'utf8');
  // The SVG must be a block and the page must not scroll: an inline SVG sits on a text line, which
  // makes the page a few pixels taller than the window, and the scrollbars then appeared in the
  // capture as a gray line along the icon's right and bottom edges (D-083).
  const page = (style) =>
    `<!doctype html><html style="overflow:hidden"><body style="margin:0;overflow:hidden;background:transparent">${svg.replace('<svg ', `<svg style="display:block;${style}" `)}</body></html>`;
  const render = async (style) => {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(page(style))}`);
    await new Promise((r) => setTimeout(r, 500));
    return win.webContents.capturePage({ x: 0, y: 0, width: SIZE, height: SIZE });
  };
  const image = await render('');
  fs.writeFileSync(pngFile, image.toPNG());
  console.log(`saved ${path.relative(process.cwd(), pngFile)} (${image.getSize().width}x${image.getSize().height})`);
  fs.mkdirSync(linuxDir, { recursive: true });
  for (const n of LINUX_SIZES) {
    fs.writeFileSync(path.join(linuxDir, `${n}x${n}.png`), image.resize({ width: n, height: n, quality: 'best' }).toPNG());
  }
  console.log(`saved ${path.relative(process.cwd(), linuxDir)}/ (${LINUX_SIZES.join(', ')} px)`);
  const mac = await render(`transform:scale(${MAC_TILE / TILE});filter:drop-shadow(0 10px 10px rgba(0,0,0,0.3))`);
  fs.writeFileSync(macFile, mac.toPNG());
  console.log(`saved ${path.relative(process.cwd(), macFile)} (${mac.getSize().width}x${mac.getSize().height})`);
  app.quit();
});
