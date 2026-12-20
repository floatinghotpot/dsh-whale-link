# Contributing

Thanks for taking the time to contribute.

## Before you start

- **Bugs and feature requests**: open an issue. Say which hub you used (the hosted WhaleLink service, or a self-hosted [remote-dsh](https://github.com/floatinghotpot/remote-dsh) hub) and which DSH build, because this plugin only works against a hub.
- **Never install this package next to `dsh-web-remote` in the same profile.** The old package still carries the retired directory-picker rows, so the two cannot share a profile. `dsh-web-remote` is this plugin's previous package name, so when you switch, remove the old package first and install the new one:

  ```bash
  dsh plugin --profile <name> remove dsh-web-remote
  dsh plugin --profile <name> add dsh-whale-link
  ```

  Restart DSH afterwards. The host config and token live in `~/.rdsh/`, independent of the package name, so the existing host joins again on its own.

## Development setup

Requires Node.js ≥ 24.9 — the floor of the oldest DSH this plugin supports (`0.2.2-rc.2`) — and pnpm ≥ 9. The test suite runs `.ts` files directly through Node's type stripping, which Node 24 enables by default.

```bash
pnpm install
pnpm build     # tsc, strict
pnpm test      # node --test

# Real-boot DSH smoke (DSH 0.2.3-alpha.3+); skipped unless the env var is set:
DSH_SMOKE_BIN=/path/to/@deepseek-ai/dsh/lib/bin.js pnpm test:dsh-smoke
```

The browser half (`client.js`) is a hand-written `window.__ModuleLoader__` module — there is no bundler, so edit it directly and keep it valid as-is.

## DSH compatibility

- `package.json` → `engines.dsh` is the enforced floor: raise it only when a release really stops working on the older DSH (an API it needs was removed or renamed), never merely because a version was not tested there.
- Update `docs/COMPATIBILITY.md` and `docs/COMPATIBILITY.zh.md` in the same change. `pnpm test` fails when the current `<major>.<minor>.x` row is missing or disagrees with `package.json`.
- List a DSH version as tested only after the plugin was **activated** there and `/remote-access` answered (`state` reachable). A DSH that merely boots with the plugin installed is not enough — that is how `0.17.0`'s `pending` state slipped through.

## Pull requests

- **Surgical changes**: touch only what the fix needs; no drive-by reformatting.
- **Zero defects**: `pnpm build` must pass with zero TypeScript errors. `client.js` must stay free of syntax errors.
- **Tests**: add or adjust tests under `test/`; `pnpm test` must be green.
- **Commit messages**: English, Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:` …), one concern per commit.

## Relationship to upstream

The implementation is maintained in the [remote-dsh](https://github.com/floatinghotpot/remote-dsh) project and mirrored here under a second package name, so the two editions stay identical. A fix that changes behavior should be proposed upstream first; a maintainer then brings it into this edition.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
