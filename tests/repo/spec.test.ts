/**
 * The spec's own bookkeeping (D-132): the decision log's index lists every decision, in order, with
 * its title and status, and spec/README.md lists every document in the spec folder.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const spec = join(import.meta.dirname, '..', '..', 'spec');
const read = (name: string) => readFileSync(join(spec, name), 'utf8');

describe('the spec', () => {
  it('indexes every decision by number, with its title and status', () => {
    const log = read('02-decisions.md');
    const [index, body] = log.split(/\n## D-001 /);
    const entries = [...`## D-001 ${body}`.matchAll(/^## (D-\d{3}) — (.+)\n(?:.*\n){0,3}?- Status: (.*)$/gm)].map((m) => {
      const status = m[3]!.startsWith('Superseded') ? ' *(superseded)*' : m[3]!.startsWith('Proposed') ? ' *(proposed)*' : '';
      return `${m[1]} ${m[2]}${status}`;
    });
    entries.sort();
    const listed = [...index!.matchAll(/^- \[(D-\d{3})\]\(#[\w-]+\) (.+)$/gm)].map((m) => `${m[1]} ${m[2]}`);
    expect(listed).toEqual(entries);
    // Numbers run 1, 2, 3, … with none missing.
    entries.forEach((e, i) => expect(e.slice(0, 5)).toBe(`D-${String(i + 1).padStart(3, '0')}`));
  });

  it('lists every document in spec/README.md', () => {
    const readme = read('README.md');
    const docs = readdirSync(spec).filter((f) => f.endsWith('.md') && f !== 'README.md');
    for (const d of docs) expect(readme, d).toContain(`](${d})`);
    for (const d of readdirSync(join(spec, 'runtimes'))) expect(readme, d).toContain(`](runtimes/${d})`);
  });
});
