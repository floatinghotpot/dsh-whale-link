/**
 * 真实 DSH 启动冒烟（默认跳过）：
 * `DSH_SMOKE_BIN=/path/to/@deepseek-ai/dsh/lib/bin.js pnpm test:dsh-smoke`
 *
 * 需要 DSH 0.2.3-alpha.3+（新组合：auto owns backend + browser surface）。
 * 用临时 DSH_HOME / profile 启动，验证页面发布 browse、auto 浏览器半加载、
 * `/remote-access/state` 返回 pickerOk；最后清理临时目录并停止子进程。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { promisify } from "node:util";
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));
const DSH_BIN = (process.env.DSH_SMOKE_BIN ?? "").trim();
const DSH_IS_JS = /\.(?:c?m?js)$/u.test(DSH_BIN);
const DSH_COMMAND = DSH_IS_JS ? process.execPath : DSH_BIN;
const DSH_PREFIX_ARGS = DSH_IS_JS ? [DSH_BIN] : [];

/** 就绪结果：带 launch token 的 URL，以及截止就绪时收集的 boot 期 stderr。 */
interface ReadyResult {
  url: string;
  stderr: string;
}

/** 等待 DSH 的就绪行，返回 URL 与 boot 期 stderr（用于断言无重复注册等致命错误）。 */
function waitForReady(child: ChildProcess, timeoutMs: number): Promise<ReadyResult> {
  return new Promise((resolve, reject) => {
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (callback: () => void): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback();
    };
    const timer = setTimeout(() => {
      finish(() => reject(new Error(`dsh did not report a listening URL within ${timeoutMs}ms\n${stdout}\n${stderr}`)));
    }, timeoutMs);
    child.stdout?.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
      const match = /dsh web:\s*(http:\/\/127\.0\.0\.1:\d+\/[^\s]*)/u.exec(stdout);
      if (match !== null) finish(() => resolve({ url: match[1]!, stderr }));
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });
    child.once("error", (error) => {
      finish(() => reject(error));
    });
    child.once("exit", (code, signal) => {
      finish(() => reject(new Error(`dsh exited before reporting a URL (code ${code ?? "?"}, signal ${signal ?? "?"})\n${stdout}\n${stderr}`)));
    });
  });
}

/** SIGTERM 后超时补 SIGKILL，确保子进程不会留在测试里。 */
async function stopDsh(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return;
  child.kill("SIGTERM");
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      resolve();
    }, 5000);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

test(
  "真实 DSH 启动：目录选择器发布 browse 且 /remote-access/state 一致",
  {
    skip: DSH_BIN === ""
      ? "set DSH_SMOKE_BIN to the DSH CLI entry (DSH 0.2.3-alpha.3+) to run the real DSH smoke"
      : false,
    timeout: 120_000,
  },
  async () => {
    const tmp = await mkdtemp(join(tmpdir(), "dsh-whale-link-smoke-"));
    let child: ChildProcess | undefined;
    try {
      const profileRoot = join(tmp, "profiles", "web");
      const home = join(tmp, "home");
      await mkdir(home, { recursive: true });
      const env: NodeJS.ProcessEnv = { ...process.env, DSH_HOME: tmp, HOME: home };

      // 让 DSH 初始化 shipped web profile，然后把当前仓库的插件放进该 profile。
      await execFileAsync(DSH_COMMAND, [...DSH_PREFIX_ARGS, "--profile", "web", "--dump-config"], {
        env,
        maxBuffer: 16 * 1024 * 1024,
      });
      const pluginDir = join(profileRoot, "node_modules", "dsh-whale-link");
      await mkdir(pluginDir, { recursive: true });
      for (const entry of ["dist", "client.js", "cordis.patch.yml", "locale", "docs", "icon.svg", "package.json"]) {
        await cp(join(REPO_ROOT, entry), join(pluginDir, entry), { recursive: true });
      }
      await symlink(
        join(REPO_ROOT, "node_modules"),
        join(pluginDir, "node_modules"),
        process.platform === "win32" ? "junction" : "dir",
      );

      const manifestPath = join(profileRoot, "package.json");
      const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as {
        dependencies?: Record<string, string>;
        dsh: { profile: { bundles: string[] } };
      };
      manifest.dependencies = {
        ...(manifest.dependencies ?? {}),
        "dsh-whale-link": "file:./node_modules/dsh-whale-link",
      };
      manifest.dsh.profile.bundles = ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-whale-link"];
      await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

      child = spawn(DSH_COMMAND, [...DSH_PREFIX_ARGS, "--profile", "web", "--port", "0", "--no-open"], {
        env,
        stdio: ["ignore", "pipe", "pipe"],
      });
      const { url, stderr } = await waitForReady(child, 90_000);

      // 负路径：重复 loader 行 / 重复 directoryPicker 服务是 boot 期致命错误，一旦出现 DSH
      // 不会就绪；这里仍显式断言 stderr 无此类错误，避免只靠「起不来就 timeout」间接兜底。
      assert.doesNotMatch(stderr, /duplicate loader entry/i, "boot stderr must not report a duplicate loader entry");
      assert.doesNotMatch(
        stderr,
        /directoryPicker[^\n]*has been registered/i,
        "boot stderr must not report a duplicate directoryPicker service",
      );

      const tokenResponse = await fetch(url, { redirect: "manual" });
      const cookie = tokenResponse.headers.getSetCookie()
        .map((value) => value.split(";", 1)[0])
        .join("; ");
      assert.ok(cookie.length > 0, "launch token exchange must set a session cookie");
      const origin = new URL(url).origin;

      const page = await fetch(`${origin}/`, { headers: { cookie } });
      assert.equal(page.status, 200);
      const html = await page.text();
      assert.match(
        html,
        /__DSH_DIRECTORY_PICKER_BACKEND__[\s\S]{0,400}?"kind":"browse"/u,
        "DSH must advertise browse to the browser",
      );
      assert.match(html, /directory-picker-auto\/client\.js/u, "the adaptive picker's client half must load");

      const stateResponse = await fetch(`${origin}/remote-access/state`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          type: "client-request",
          rpcId: "smoke",
          method: "state",
          payload: { args: {} },
        }),
      });
      assert.equal(stateResponse.status, 200);
      const state = await stateResponse.json() as {
        result: { ok: boolean; value: { pickerKind: string; pickerOk: boolean; pluginVersion: string } };
      };
      assert.equal(state.result.ok, true);
      assert.equal(state.result.value.pickerKind, "browse");
      assert.equal(state.result.value.pickerOk, true);
      const pluginVersion = (JSON.parse(await readFile(join(REPO_ROOT, "package.json"), "utf8")) as { version: string }).version;
      assert.equal(state.result.value.pluginVersion, pluginVersion);
    } finally {
      if (child !== undefined) await stopDsh(child);
      await rm(tmp, { recursive: true, force: true });
    }
  },
);
