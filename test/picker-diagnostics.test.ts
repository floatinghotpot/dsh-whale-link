/**
 * 只读诊断单测：`pickerDiagnostics` 必须如实反映当前目录选择器形态。
 *
 * 背景：插件让 DSH 的自适应选择器解析为 `browse`；
 * 一旦解析结果不是 browse，远端浏览器就只会看到宿主屏幕上的原生对话框，
 * 面板必须能显示出来 —— 这是"上游判定变更 / 有更晚的 patch 层覆盖 connection 配置"的唯一可见信号。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pickerDiagnostics } from "../src/index.ts";

/** 构造只实现 `get` 的最小 ctx。 */
function ctxWith(service: unknown): { get(name: string): unknown } {
  return { get: (name: string) => (name === "directoryPicker" ? service : undefined) };
}

test("pickerDiagnostics：browse 能力 → ok", () => {
  const d = pickerDiagnostics(ctxWith({ capability: () => ({ kind: "browse" }) }));
  assert.deepEqual(d, { pickerKind: "browse", expectedPickerKind: "browse", pickerOk: true });
});

test("pickerDiagnostics：native 能力 → 不 ok（远端不可用的信号）", () => {
  const d = pickerDiagnostics(ctxWith({ capability: () => ({ kind: "native" }) }));
  assert.equal(d.pickerKind, "native");
  assert.equal(d.pickerOk, false);
});

test("pickerDiagnostics：服务缺席 → none（不是 ok，也不抛）", () => {
  const d = pickerDiagnostics(ctxWith(undefined));
  assert.equal(d.pickerKind, "none");
  assert.equal(d.pickerOk, false);
});

test("pickerDiagnostics：capability 抛错 → unknown（不让诊断拖垮 RPC）", () => {
  const d = pickerDiagnostics(
    ctxWith({
      capability: () => {
        throw new Error("boom");
      },
    }),
  );
  assert.equal(d.pickerKind, "unknown");
  assert.equal(d.pickerOk, false);
});

test("pickerDiagnostics：能力对象没有 capability() → none", () => {
  const d = pickerDiagnostics(ctxWith({}));
  assert.equal(d.pickerKind, "none");
  assert.equal(d.pickerOk, false);
});

test("面板文案：native 提示指向检查 connection 配置，并在 DSH 要求时重启", () => {
  // 回归护栏：native 需先排查是否是更晚的 patch 层覆盖了 connection 配置、丢掉了 sentinel；
  // 只有 DSH 明确提示需要重启时，重启才是出路。
  const client = readFileSync(new URL("../client.js", import.meta.url), "utf8");
  const titles = [...client.matchAll(/pickerAlertTitle: "([^"]*)"/g)].map((m) => m[1] ?? "");
  const bodies = [...client.matchAll(/pickerAlertBody: "([^"]*)"/g)].map((m) => m[1] ?? "");
  assert.ok(titles.length >= 2, "client.js 应至少含 zh/en 两条 pickerAlertTitle");
  assert.ok(bodies.length >= 2, "client.js 应至少含 zh/en 两条 pickerAlertBody");
  assert.ok(titles.some((title) => title.includes("connection 配置")), "中文告警标题需指向检查 connection 配置");
  assert.ok(titles.some((title) => /connection config/i.test(title)), "英文告警标题需指向检查 connection 配置");
  assert.ok(bodies.some((body) => body.includes("重启")), "中文告警正文需说明 DSH 要求时才重启");
  assert.ok(bodies.some((body) => /restart/i.test(body)), "英文告警正文需说明 DSH 要求时才重启");
  assert.ok(bodies.every((body) => body.includes("dsh-whale-link.invalid")), "正文需指出需要保留的 sentinel");
});
