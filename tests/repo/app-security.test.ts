/**
 * App hardening that lives in configuration (D-129): the shipped page's Content-Security-Policy and
 * the Electron fuses set at packaging time.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { productionCsp } from '../../vite.config.js';

const root = join(import.meta.dirname, '..', '..');

describe('app hardening (D-129)', () => {
  it('ships a Content-Security-Policy without the dev server', () => {
    const html = readFileSync(join(root, 'src/renderer/index.html'), 'utf8');
    expect(html).toContain('ws://localhost:*');
    const plugin = productionCsp();
    const out = (plugin.transformIndexHtml as (h: string) => string)(html);
    expect(out).not.toContain('ws://localhost');
    expect(out).toContain("default-src 'self'; script-src 'self';");
    expect(plugin.apply).toBe('build');
  });

  it('packages with the Electron fuses locked down', () => {
    const yml = readFileSync(join(root, 'electron-builder.yml'), 'utf8');
    const fuses = Object.fromEntries(
      [...yml.split('electronFuses:')[1]!.matchAll(/^ {2}(\w+): (true|false)$/gm)].map((m) => [m[1], m[2] === 'true']),
    );
    expect(fuses).toMatchObject({
      runAsNode: false,
      enableNodeOptionsEnvironmentVariable: false,
      enableNodeCliInspectArguments: false,
      enableEmbeddedAsarIntegrityValidation: true,
      onlyLoadAppFromAsar: true,
    });
  });
});
