# Changelog

All notable changes to this project are documented in this file. Versions
follow [Semantic Versioning](https://semver.org/).

## [0.18.0] — 2026-12-23

### Changed

- `startTunnel` now requires a host id and all join paths pass it (token
  connect, QR scan, auto-connect). QR bind persists join metadata so later
  starts and the gateway's direct-candidates path retain the host id; legacy
  metadata without the host-cookie key remains readable.
- Bump `rdsh-gateway` to 0.19.0, which adds the sealed direct-candidates
  endpoint used by the App's early direct path.

## [0.17.6] — 2026-12-20

### Fixed

- On DSH `0.2.3-alpha.3` and newer (confirmed on `0.3.0-rc.2` and
  `0.3.0-rc.4`), the old directory-picker pin hid every "Add workspace" entry: it disabled the
  adaptive chooser and inserted client surface rows that no longer occupy the
  workspace directory-flow slots. The bundle patch now makes
  `connection.trustedHosts` admit a reserved non-loopback authority so DSH's
  adaptive chooser resolves to the in-app browser, while preserving the
  invocation's own trusted hosts. With DSH's default profile HMR the change
  applies live; restart DSH only if it reports that a restart is required.

### Docs

- Added update/uninstall steps for DSH Desktop to both READMEs and the in-plugin
  detail page, including in-place npm updates, local-tarball replacement, and
  the uninstall blocker for pre-0.17.6 bundles on DSH 0.3.x.
- Corrected the restart guidance for DSH's default profile HMR: plugin
  install/update/uninstall applies live, and an already-open page may only need
  a refresh to pick up the directory-picker choice.

## [0.17.5] — 2026-12-12

### Changed

- Bump `rdsh-gateway` to 0.18.3, which maps Hub-delivered model `input`
  modalities into the DSH provider config (`model.input`). This enables image
  input for the managed `rdsh-llm-router` models once the gateway restarts.

## [0.17.4] — 2026-12-01

### Changed

- The session-auth token carrier now uses DSH's own `ctx.webServer.getOrigin()`
  as the `authenticatedUrl` base, instead of a hand-built loopback URL; the
  plugin no longer carries an IPv4 literal for the token-only step.
- The LAN-direct failure log no longer repeats the gateway's default host/port
  fallbacks (`config.host`/`config.port` are already normalized by `loadConfig`).

## [0.17.3] — 2026-12-01

### Changed

- `dsh-plugin` is now an npm keyword, so catalogues and search surfaces that
  discover packages by keyword can find this one.

### Docs

- The Install section in both READMEs opens with the one-line command
  `dsh plugin add dsh-whale-link`.
- Added `media/icon-180.png`, a 180×180 PNG storefront icon for plugin
  catalogues that require a raster image instead of the SVG.

## [0.17.2] — 2026-11-25

### Fixed

- Revoking a host no longer leaves a window where "Connect" reuses the saved host
  token and reconnects without a QR code: a revoke now refuses `connect`,
  `scanState` and the LAN-direct listener until it finishes, and the panel shows
  "Revoking…" instead of the misleading "Disconnected (config kept)".
- A failing tunnel close no longer leaves the idempotent `connect` branch
  reporting "Connected" after a revoke; the local revoke (write `lan`, delete the
  token) completes regardless and the failure is shown.
- `revoke`/`disconnect` failures reach the panel instead of being swallowed, and
  a successful revoke returns the form to the scan entry point.
- The hub-side revoke is awaited with a bound instead of fire-and-forget; a
  failure says the local revoke is done and the host may need manual removal.

### Changed

- New `revoking` plugin status; revoke asks for confirmation first.

## [0.17.1] — 2026-11-25

### Fixed

- On the DSH `0.2.2-rc.2`..`rc.5` release line the plugin stayed inactive
  (`pending (waiting for service: connection.authentication)`): its `inject`
  required a service only DSH master ships. The panel showed "not joined" and
  "Scan to connect" did nothing.
- `inject` no longer names `connection.authentication`; the authentication
  generation is detected from the services the running DSH exposes, never from a
  version string.

### Changed

- Two authentication generations are supported in one release:
  - master (`0.2.3+`): a plugin-owned owner credential registered as a
    `connection.authentication` provider; route admission stays with WebServer's
    `auth: 'required'`.
  - release line (`0.2.2-rc.x`): the process launch token is exchanged for a DSH
    browser-session cookie with `exchangeDshSessionCookie`, and the route calls
    `Connection.requestRejection` itself because that WebServer ignores `auth`.
  - neither: the plugin stays active, serves only the read-only `state` endpoint
    so the panel can show the reason, and refuses every other endpoint with 503.
- The tunnel and the LAN-direct listener are not started when the forwarding
  credential cannot be minted; `connect` reports `dsh-auth` instead.

### Docs

- `docs/COMPATIBILITY.md` and `docs/COMPATIBILITY.zh.md`: "Tested with DSH" now
  means the plugin was activated and `/remote-access` answered, not merely that
  DSH booted; the `0.17.0` row records its `pending` state on the release line.

## [0.17.0] — 2026-11-16

### Breaking

- Requires **DSH `0.2.2-rc.2` or newer** (`engines.dsh`); DSH `0.2.2-rc.2`
  removed `Connection.requestRejection` and `Connection.authenticatedUrl`.
- Route admission now comes from DSH's WebServer policy (`auth: 'required'`)
  instead of the removed `Connection.requestRejection` call. Source/Origin
  checking itself is unchanged — both paths use DSH's own fence.

> **Corrigendum (2026-11-25)**: the two removals above apply to DSH **master**
> only. The `0.2.2-rc.2`..`rc.5` release line still ships both
> `Connection.requestRejection` and `Connection.authenticatedUrl` and has no
> `connection.authentication`, so `0.17.0` stayed inactive (`pending`) there.
> `0.17.1` supports both generations.

### Changed

- The tunnel and LAN-direct ports authenticate to the local DSH with a
  per-process owner credential registered as a standard Connection
  authentication provider, instead of exchanging DSH's launch token for a
  browser-session cookie.
- Runs against `rdsh-gateway` `0.18.1` (pinned exact in `package.json`), the
  gateway release whose tested DSH window extends to `0.2.2-rc.3`.

### Fixed

- DSH Desktop `0.2.2-rc.2`/`0.2.2-rc.3` no longer crashes at startup with
  `TypeError: connection.requestRejection is not a function`.
- A failing `/remote-access` request can no longer surface as an unhandled
  rejection that DSH reports as `fatal load failure` and exits on.
- Joining from `0.2.2-rc.2`+ no longer logs `llm provision skipped
  (settings/describe failed)`. Remote access keeps its authentication now that
  the launch-token exchange is gone.

### Docs

- `docs/COMPATIBILITY.md` (and its Chinese counterpart) lists which plugin
  release runs on which DSH, including the `0.16.x` line for older DSH.

## [0.16.0] — 2026-11-12

First standalone release under the WhaleLink name.

### Added

- **Settings → WhaleLink** panel: join, disconnect, revoke, live status.
- Two ways to join: paste a one-time auth token, or scan a QR code with the WhaleLink app.
- LAN direct listener (default port `8442`, ticket-gated) with automatic relay fallback.
- Optional host access code, on/off at any time.
- Diagnostics & repair: lock holder, other plugin installs on this machine, force unlock.
- The plugin pins DSH's directory picker to the in-app browser, so directory picking works from a remote browser.
- A restart notice at the top of the panel — plus one automatic diagnostics run — when the host's directory picker is still the native OS dialog (the state right after installing while DSH is running).

### Notes

- Functionally equivalent to `dsh-web-remote` `0.15.0`.
- Runs against `rdsh-gateway` `0.18.0` (pinned exact in `package.json`).
- Must **not** be installed beside `dsh-web-remote` in the same DSH profile.
