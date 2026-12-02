import { it } from 'vitest';
import * as sol from '../../../src/logic/solitaire/index.js';
it.skipIf(!process.env['MEASURE'])(
  'measure',
  () => {
    for (const v of sol.SOLITAIRE_VARIANTS) {
      const t0 = Date.now();
      let won = 0,
        prog = 0,
        acts = 0;
      const N = Number(process.env['MEASURE']);
      for (let seed = 1; seed <= N; seed++) {
        const r = sol.autoplay(sol.deal(v, seed));
        if (r.state.won) won++;
        const p = sol.progress(r.state);
        prog += p.done / p.total;
        acts += r.actions;
      }
      console.log(
        `${v.padEnd(11)} won ${((100 * won) / N).toFixed(1)}%  progress ${((100 * prog) / N).toFixed(0)}%  actions ${(acts / N).toFixed(0)}  ${(Date.now() - t0) / N} ms/game`,
      );
    }
  },
  600000,
);
