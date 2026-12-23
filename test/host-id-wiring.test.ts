/**
 * Structural locks for feature 75's host-side identity wiring.
 *
 * The gateway needs the host's `hostId` for the App fast-path AAD. `startJoin`
 * can fall back to persisted join meta, but the plugin must still pass the id
 * explicitly in every path (especially QR binding, which does not call
 * `registerJoin` and therefore must persist meta itself).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const server = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");

function slice(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, `missing ${start} .. ${end}`);
  return source.slice(from, to);
}

test("QR bind persists join meta and passes hostId to startTunnel", () => {
  const scan = slice(server, "async function scanState", "function startTunnel");
  assert.match(scan, /persistJoinMeta\(hub, \{/u);
  assert.match(scan, /startTunnel\(config, hub, cj\.hostToken, name, insecure, cj\.hostId\)/u);
});

test("both registerJoin paths pass hostId; startJoin receives it", () => {
  const registerJoins = [...server.matchAll(/const \{ token: hostToken, insecure, name: joinedName, hostId \} = await registerJoin\(/gu)];
  assert.equal(registerJoins.length, 2);
  assert.match(server, /startTunnel\(config, hub, hostToken, joinedName, insecure, hostId\)/u);
  assert.match(server, /startTunnel\(config, config\.hub, hostToken, joinedName, insecure, hostId\)/u);
  const startTunnel = slice(server, "function startTunnel(", "async function syncDirect");
  assert.match(startTunnel, /hostId: string,/u);
  assert.match(startTunnel, /handle = startJoin\(\{[\s\S]*?\n\s*hostId,/u);
});
