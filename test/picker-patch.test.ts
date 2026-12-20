/**
 * 回归护栏：`cordis.patch.yml` 必须让 DSH 的自适应目录选择器解析为 browse。
 *
 * 事实依据：远端浏览器够不到宿主 OS 对话框，所以插件存在的意义就要求
 * `@deepseek-ai/dsh-host-directory-picker-auto` 解析成 `browse`。DSH 0.3+
 * 由 auto 同时拥有后端与浏览器 surface；旧 pin（禁用 auto 行并插入具体行）
 * 会让三个 directory-flow slot 全空，入口被隐藏。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PATCH_PATH = fileURLToPath(new URL("../cordis.patch.yml", import.meta.url));

/** 保留的非回环 authority：只用来让 DSH 的 host 事实解析为 browse。 */
const SENTINEL = "dsh-whale-link.invalid";

/** 去掉注释与空行后的有效行。 */
function meaningfulLines(): string[] {
  return readFileSync(PATCH_PATH, "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.trimStart().startsWith("#"));
}

/** 按顶层 `- ` 切出每个 patch 条目的原文。 */
function topLevelEntries(): string[] {
  const entries: string[] = [];
  for (const line of meaningfulLines()) {
    if (line.startsWith("- ")) entries.push(line);
    else if (entries.length > 0) entries[entries.length - 1] += `\n${line}`;
    else throw new Error(`cordis.patch.yml: 顶层出现非条目行：${line}`);
  }
  return entries;
}

test("cordis.patch.yml：仍挂载本插件（server 行 = client 半的发现标记）", () => {
  const entries = topLevelEntries();
  assert.ok(
    entries.some((e) => e.includes("insert:") && e.includes("id: dsh-whale-link") && e.includes("name: 'dsh-whale-link'")),
    "必须保留 dsh-whale-link 插入行",
  );
});

test("cordis.patch.yml：不得保留旧目录选择器 pin（新版会隐藏入口）", () => {
  const text = meaningfulLines().join("\n");
  assert.ok(!text.includes("directory-picker"), "不得禁用/插入 directory-picker 行");
});

test("cordis.patch.yml：给 connection 追加保留的非回环 trusted host", () => {
  const entries = topLevelEntries();
  const connection = entries.filter((e) => /^-\s*id:\s*connection$/m.test(e));
  assert.equal(connection.length, 1, "必须恰好有一条 `- id: connection` patch 条目");
  assert.match(connection[0]!, /^  config:\n/m, "connection patch 必须通过 config 字段合并配置");

  const trustedHosts = connection[0]!
    .split("\n")
    .find((line) => line.trimStart().startsWith("trustedHosts:"));
  assert.ok(trustedHosts !== undefined, "connection patch 必须设置 trustedHosts");
  assert.match(trustedHosts, /^    trustedHosts:/, "trustedHosts 必须位于 connection 的 config 下");
  assert.match(trustedHosts, /trustedHosts:\s*!!js\s+"/, "trustedHosts 必须是启动期求值的 !!js 表达式");
  assert.match(
    trustedHosts,
    /ctx\.webStartup\.trustedHosts\.concat\(\[/,
    "必须保留调用方传入的 --trusted-host 列表，再追加 sentinel",
  );
  assert.ok(
    trustedHosts.includes(`'${SENTINEL}'`),
    `必须追加保留 authority ${SENTINEL}`,
  );
  assert.match(SENTINEL, /\.invalid$/u, "sentinel 必须是永不解析的保留域名");
  assert.ok(!/^(localhost|127\.|\[::1\])/u.test(SENTINEL), "sentinel 必须是非回环 authority");
});

test("cordis.patch.yml：loader 条目 id 不重复", () => {
  const ids = meaningfulLines()
    .filter((line) => /^\s*-?\s*id:\s*\S+/.test(line))
    .map((line) => line.replace(/^.*id:\s*/, "").trim());
  const seen = new Set<string>();
  for (const id of ids) {
    assert.ok(!seen.has(id), `重复的 loader 条目 id：${id}（会导致 duplicate loader entry id）`);
    seen.add(id);
  }
  assert.ok(ids.includes("dsh-whale-link"), "必须保留本插件 loader 行");
  assert.ok(ids.includes("connection"), "必须包含 connection patch");
  assert.ok(!ids.some((id) => id.startsWith("directory-picker")), "不得出现目录选择器 pin 行");
});
