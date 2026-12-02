# Contributing to FreeKards

Thanks for your interest! FreeKards is a small family project, so the bar for changes is "does it make
the games nicer to play, and can it be rebuilt from the spec?".

## Before you start

- **The [`spec/`](spec/README.md) folder is the source of truth.** Every decision about look, feel,
  behavior, build, or process is recorded there, in the same commit that makes it. Read
  [`spec/README.md`](spec/README.md) and [`spec/04-process.md`](spec/04-process.md) first.
- For anything bigger than a fix, open an issue first so we can agree on the design.
- **Security problems:** please report them privately, as described in [SECURITY.md](SECURITY.md).

## Building and running

You need Node.js 26 (`nvm use` reads `.nvmrc`) and npm 11.

```sh
npm ci            # install exactly what package-lock.json lists
npm run dev       # the game in a browser, with hot reload
npm start         # build and run the desktop app
```

The other scripts (installers, voices, art) are listed in
[spec/runtimes/electron.md](spec/runtimes/electron.md) §npm scripts.

## Before every commit

Run the same checks CI runs, in this order, and commit only if all three pass:

```sh
npm run licenses && npm run lint && npm run format:check && npm test && npm run build
```

`npm run format` fixes formatting. Your editor can follow `.editorconfig`.

## Rules worth knowing

- **Licenses:** every dependency, asset, and build tool must have a permissive license and be listed
  in the SBOM or asset register in the same commit ([spec 09](spec/09-licensing-and-sbom.md)).
  `npm run licenses` checks this.
- **Engine-neutral logic:** game rules live in `src/logic/` with no UI or Electron code, so they can
  move to another runtime later ([spec 05](spec/05-portability.md)).
- **Pull requests:** one per piece of work, merged with a merge commit after every CI check passes.
  Say what changed, which decisions (D-numbers) it records, and how you tested it.
- **Characters' lines** follow the tone rules in [spec 08](spec/08-characters.md): funny, warm,
  family-friendly, never mean.

## License

By contributing, you agree that your contribution is released under the project's
[MIT license](LICENSE).
