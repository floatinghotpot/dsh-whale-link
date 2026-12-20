// Synced from remote-dsh/packages/web-remote@0.15.0
/**
 * dsh-whale-link — client half (browser settings section).
 *
 * module-loader factory format (mirrors dsh-client-ui-settings-plugins).
 * Registers a "settings.section" slot rendering the Remote Access panel:
 * status point + join form (hub/token/name) + Connect/Disconnect/Revoke.
 * Talks to the server half over the `/remote-access` RPC channel.
 *
 * i18n: registers zh/en dictionaries under NS and reads via ctx.locale.bind(NS);
 * falls back to English when the locale service is absent.
 */
window.__ModuleLoader__.load({
  id: "dsh-whale-link",
  factory: (require) => {
    const React = require("react");

    const inject = ["connection", "slots", "locale"];
    const NS = "settings.remote-access";

    const zh = {
      nav: "鲸语通",
      status_unconfigured: "未接入",
      status_disconnected: "未接入（已断开，配置保留）",
      status_connecting: "连接中…",
      status_connected: "已连接",
      status_reconnecting: "断线重连…",
      status_external: "已接入（由本机其它实例托管）",
      status_revoking: "正在注销…",
      tip_revoking: "正在删除本地绑定并通知服务器，请稍候。",
      revokeConfirm: "确定要注销这台主机的绑定吗？注销后需要重新扫码或令牌接入。",
      revokingBusy: "正在注销，请稍候…",
      hubUrl: "云端中转服务器",
      joinToken: "授权令牌",
      name: "这台主机的名称",
      hubHint: "这台主机要接入的服务器地址，接入后即可在任意设备访问；默认已填好，无需修改；只有自己部署服务器时才需改。",
      nameHint: "给这台主机起的名称，方便在主机列表里认出它；默认取本机名称，可改。",
      scanConnect: "扫码接入",
      tokenConnect: "令牌接入",
      scanWaiting: "等待手机确认",
      scanTip: "打开「鲸语通」App，在「地址列表」的「远程智能体」一节点「扫码添加」，扫描下方二维码。",
      scanExpiresIn: "有效期剩余 {s}",
      scanRefresh: "刷新二维码",
      scanExpired: "二维码已过期",
      scanSwitchToken: "改用令牌接入",
      tokenHint: "用浏览器打开上面的服务器地址，在「添加主机」里复制「授权令牌」，粘贴到上方后点「令牌接入」。",
      hubPlaceholder: "https://hub.example.com",
      tokenPlaceholder: "一次性授权令牌",
      namePlaceholder: "my-mac",
      connect: "接入",
      disconnect: "断开",
      revoke: "注销",
      confirmOverwrite: "将覆盖现有 host 配置，再次点击接入确认",
      rpcTimeout: "请求超时，请重试",
      pluginLabel: "插件",
      directLabel: "内网直连",
      directOn: "已开启 · 端口 {port}",
      directOff: "未开启",
      directHintSame: "同一网络下，自动优先走内网直连：延迟更低、速度更快。",
      directHintOther: "不在同一网络时，自动回落到云端中转。",
      tip_unconfigured: "在 hub 门户「添加主机」获取授权令牌，粘贴到下方后点击接入。",
      tip_connecting: "正在注册并建立隧道…",
      accessBrowserLabel: "浏览器登录",
      accessBrowserHint: "，在主机列表中点击进入",
      accessAppLabel: "登录「鲸语通」App",
      accessAppHint: "，在主机列表里点击进入",
      tip_reconnecting: "隧道断开，正在自动重连，无需操作。",
      tip_disconnected: "已断开，配置与授权已保留，点击接入即可恢复。如需更换服务器或主机名，请先注销。",
      tip_external_cli: "该主机由 rdsh CLI / 服务托管，请用 rdsh 命令管理。",
      tip_external_plugin: "本机已有另一份 dsh-whale-link 插件在托管隧道（pid {pid}）。如需切换，请先退出另一个 DSH，或点下方「诊断」。",
      diagTitle: "诊断与修复",
      diagButton: "诊断",
      diagHoldBy: "隧道被占用：{kind}（pid {pid}）",
      diagReason: "判定：{reason}",
      diagInstallsTitle: "本机插件安装",
      diagSelf: "（当前）",
      diagUninstallHint: "卸载多余的安装（复制到终端执行）",
      forceUnlock: "强制清锁",
      forceUnlockConfirm: "确定要删除锁文件（~/.rdsh/join.lock）吗？",
      forceUnlockConfirmRisk: "无法确认持有者是否仍在运行；若它其实还活着，两个实例会互相顶替、可能反复掉线。确定继续？",
      forceUnlockDone: "锁已清除，请点「接入」。",
      forceUnlockBlocked: "当前无法安全清锁：{reason}",
      reason_none: "无锁",
      reason_dead: "持有者进程已退出",
      reason_pid_reuse: "pid 已被其它进程复用",
      reason_unconfirmed: "无法确认持有者是否存活",
      reason_alive: "另一实例正在使用隧道",
      reason_self: "本进程已持有锁",
      reason_damaged: "锁文件损坏",
      reason_fresh_corrupt: "锁文件正在写入，请稍候",
      kind_desktop: "DSH 桌面版",
      kind_cli_profile: "命令行 profile「{name}」",
      kind_cli: "rdsh CLI",
      kind_unknown: "未知来源",
      uiCompatLabel: "端到端加密时，信任为本地访问（兼容模式）",
      securityTitle: "安全保护",
      accessCodeLabel: "访问密码",
      accessCodeBadgeSet: "已设置",
      accessCodeBadgeUnset: "未设置",
      accessCodePlaceholder: "新密码（≥4 位）",
      accessCodeSet: "设置",
      accessCodeClear: "清除",
      pickerLabel: "目录选择",
      pickerOkText: "浏览器内（browse）",
      pickerBadText: "宿主原生对话框（native）——远端浏览器无法操作",
      pickerAlertTitle: "目录选择器仍为原生对话框：检查 connection 配置",
      pickerAlertBody: "远端浏览器无法操作宿主的原生目录对话框。请检查 profile 或 --patch overlay 是否覆盖了 connection 配置、丢掉了 dsh-whale-link.invalid 这个 trusted host；若 DSH 提示需要重启，再完全退出并重新打开。",
      pickerUnknownText: "未知",
    };

    const en = {
      nav: "WhaleLink",
      status_unconfigured: "Not joined",
      status_disconnected: "Disconnected (config kept)",
      status_connecting: "Connecting…",
      status_connected: "Connected",
      status_reconnecting: "Reconnecting…",
      status_external: "Managed by another instance on this machine",
      status_revoking: "Revoking…",
      tip_revoking: "Removing the local binding and notifying the server. Please wait.",
      revokeConfirm: "Revoke this host's binding? You will need to scan or paste a token to join again.",
      revokingBusy: "Revoking, please wait…",
      hubUrl: "Cloud relay server",
      joinToken: "Auth Token",
      name: "This host's name",
      hubHint: "The server this host connects to, so you can reach it from anywhere. Already filled in — change it only if you run your own server.",
      nameHint: "A name for this host, shown in the host list. Defaults to the machine name.",
      scanConnect: "Scan to connect",
      tokenConnect: "Token connect",
      scanWaiting: "Waiting for phone",
      scanTip: "Open the WhaleLink app, tap \"Scan to add\" in the Remote Agents section of the host list, then scan the QR code below.",
      scanExpiresIn: "expires in {s}",
      scanRefresh: "Refresh QR",
      scanExpired: "QR code expired",
      scanSwitchToken: "Use token instead",
      tokenHint: "Open the server URL above in a browser, copy the auth token from \"Add host\", paste it above, then click Token connect.",
      hubPlaceholder: "https://hub.example.com",
      tokenPlaceholder: "One-time auth token",
      namePlaceholder: "my-mac",
      connect: "Connect",
      disconnect: "Disconnect",
      revoke: "Revoke",
      confirmOverwrite: "Will overwrite existing host config — click Connect again to confirm",
      rpcTimeout: "Request timed out — please retry",
      pluginLabel: "Plugin",
      directLabel: "LAN direct",
      directOn: "enabled · port {port}",
      directOff: "disabled",
      directHintSame: "On the same network, access automatically prefers the LAN direct path for lower latency and higher speed.",
      directHintOther: "On a different network, it falls back to the cloud relay.",
      tip_unconfigured: "Get an auth token from the hub portal (Add host), paste it below, then click Connect.",
      tip_connecting: "Registering and establishing the tunnel…",
      accessBrowserLabel: "Browser:",
      accessBrowserHint: " — sign in, then tap this host in the host list",
      accessAppLabel: "App:",
      accessAppHint: " sign in to the WhaleLink app, then tap this host in the host list",
      tip_reconnecting: "The tunnel dropped; it is reconnecting automatically — no action needed.",
      tip_disconnected: "Disconnected — config and auth are kept. Click Connect to resume. To change the server or host name, revoke first.",
      tip_external_cli: "This host is managed by the rdsh CLI/service; manage it with rdsh commands.",
      tip_external_plugin: "Another dsh-whale-link plugin is running the tunnel on this machine (pid {pid}). To switch, quit the other DSH first, or use Diagnostics below.",
      diagTitle: "Diagnostics & repair",
      diagButton: "Diagnose",
      diagHoldBy: "Tunnel held by: {kind} (pid {pid})",
      diagReason: "Verdict: {reason}",
      diagInstallsTitle: "Plugin installs on this machine",
      diagSelf: "(current)",
      diagUninstallHint: "Uninstall the extra copy (run in a terminal)",
      forceUnlock: "Force unlock",
      forceUnlockConfirm: "Delete the lock file (~/.rdsh/join.lock)?",
      forceUnlockConfirmRisk: "The holder may still be running; both instances may keep evicting each other. Continue?",
      forceUnlockDone: "Lock cleared — click Connect.",
      forceUnlockBlocked: "Cannot unlock safely: {reason}",
      reason_none: "no lock",
      reason_dead: "holder process exited",
      reason_pid_reuse: "pid reused by another process",
      reason_unconfirmed: "holder liveness unknown",
      reason_alive: "another instance is using the tunnel",
      reason_self: "this process holds the lock",
      reason_damaged: "lock file unreadable",
      reason_fresh_corrupt: "lock being written, retry shortly",
      kind_desktop: "DSH Desktop",
      kind_cli_profile: "CLI profile \"{name}\"",
      kind_cli: "rdsh CLI",
      kind_unknown: "unknown source",
      uiCompatLabel: "Trust as local access when E2EE (compatibility)",
      securityTitle: "Security",
      accessCodeLabel: "Access code",
      accessCodeBadgeSet: "Set",
      accessCodeBadgeUnset: "Not set",
      accessCodePlaceholder: "New code (≥4)",
      accessCodeSet: "Set",
      accessCodeClear: "Clear",
      pickerLabel: "Directory picker",
      pickerOkText: "In-app browser (browse)",
      pickerBadText: "Host OS dialog (native) — unusable from a remote browser",
      pickerAlertTitle: "Directory picker is still the OS dialog: check the connection config",
      pickerAlertBody: "A remote browser cannot operate the host's OS directory dialog. Check that a profile or --patch overlay did not replace the connection config and drop the dsh-whale-link.invalid trusted host; if DSH reports that a restart is required, quit and reopen it.",
      pickerUnknownText: "Unknown",
    };

    const CSS = `
      .dsh-whale-link{display:flex;flex-direction:column;gap:12px;max-width:560px}
      .dsh-whale-link-status{display:flex;align-items:center;gap:8px;color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:1.5}
      .dsh-whale-link-dot{width:8px;height:8px;border-radius:9999px;flex:0 0 auto;background:var(--dsw-alias-label-tertiary)}
      .dsh-whale-link-dot.connecting{background:var(--dsw-alias-state-warn-primary);animation:dwr-pulse 1s ease-in-out infinite}
      .dsh-whale-link-dot.connected{background:var(--dsw-alias-state-success-primary)}
      .dsh-whale-link-dot.reconnecting{background:var(--dsw-alias-state-error-primary);animation:dwr-pulse 1s ease-in-out infinite}
      .dsh-whale-link-dot.revoking{background:var(--dsw-alias-state-warn-primary);animation:dwr-pulse 1s ease-in-out infinite}
      @keyframes dwr-pulse{0%,100%{opacity:1}50%{opacity:.35}}
      .dsh-whale-link-msg{margin:0;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.5}
      .dsh-whale-link-alert{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-3);box-shadow:inset 0 0 0 1px var(--dsw-alias-state-error-primary);font-size:13px;line-height:1.5}
      .dsh-whale-link-alert strong{color:var(--dsw-alias-state-error-primary);font-weight:600}
      .dsh-whale-link-alert span{color:var(--dsw-alias-label-secondary)}
      .dsh-whale-link-access-list{display:flex;flex-direction:column;gap:4px}
      .dsh-whale-link-tip{margin:0;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.5}
      .dsh-whale-link-tip-url{color:var(--dsw-alias-brand-primary);word-break:break-all;text-decoration:none}
      .dsh-whale-link-tip-url:hover{text-decoration:underline}
      .dsh-whale-link-direct-block{display:flex;flex-direction:column;gap:4px}
      .dsh-whale-link-direct{display:flex;align-items:center;gap:8px;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1.5}
      .dsh-whale-link-direct.on{color:var(--dsw-alias-label-secondary)}
      .dsh-whale-link-direct.on .dsh-whale-link-dot{background:var(--dsw-alias-state-success-primary)}
      .dsh-whale-link-footer{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.5;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l2)}
      .dsh-whale-link-section{display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2)}
      .dsh-whale-link-section-title{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;line-height:1.5}
      .dsh-whale-link-field{display:flex;flex-direction:column;gap:6px;padding:12px 0}
      .dsh-whale-link-field+.dsh-whale-link-field{border-top:1px solid var(--dsw-alias-border-l2)}
      .dsh-whale-link-field label{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;line-height:1.5}
      .dsh-whale-link-field input{width:100%;box-sizing:border-box;height:34px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font:inherit;font-size:13px;line-height:1.5}
      .dsh-whale-link-field input:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}
      .dsh-whale-link-field input:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}
      .dsh-whale-link-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      .dsh-whale-link-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:none;border-radius:18px;cursor:pointer;font:inherit;font-size:14px;line-height:22px;padding:0 14px;color:var(--dsw-alias-label-primary);background:transparent;box-shadow:inset 0 0 0 1px var(--dsw-alias-button-ghost-active-border)}
      .dsh-whale-link-btn:hover:not(:disabled){background:var(--dsw-alias-button-ghost-active-fill)}
      .dsh-whale-link-btn:disabled{cursor:not-allowed;opacity:.4}
      .dsh-whale-link-btn-primary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);box-shadow:none}
      .dsh-whale-link-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
      .dsh-whale-link-btn-danger{color:var(--dsw-alias-state-error-primary);box-shadow:inset 0 0 0 1px var(--dsw-alias-state-error-primary)}
      .dsh-whale-link-btn-danger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}
      .dsh-whale-link-accesscode{display:flex;align-items:center;gap:8px}
      .dsh-whale-link-cmd{display:block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:4px 8px;margin:2px 0;word-break:break-all;user-select:all}
      /* 访问密码：短口令而已，固定窄宽度（16 位绰绰有余），不占满整行 */
      .dsh-whale-link-accesscode input{flex:0 0 auto;width:170px;min-width:0}
      .dsh-whale-link-accesscode-badge{flex:0 0 auto;font-size:12px;line-height:22px;padding:0 10px;border-radius:11px;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2);color:var(--dsw-alias-label-tertiary)}
      .dsh-whale-link-scan{display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 0}
      .dsh-whale-link-qr{width:180px;height:180px;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.15)}
      .dsh-whale-link-accesscode-badge.set{box-shadow:inset 0 0 0 1px var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}
      /* iOS（Safari / WKWebView，含微信等 App 内浏览器）对 computed font-size < 16px 的
         输入框，聚焦时会自动放大整页。面板里的字号是 13px，所以在窄屏/触屏下提到 16px；
         桌面观感保持不变。改这里请同步 test/client-input-font-size.test.ts 的断言。 */
      @media (max-width: 640px),(pointer: coarse){
        .dsh-whale-link input,.dsh-whale-link select,.dsh-whale-link textarea{font-size:16px}
      }
    `;

    let styleInjected = false;
    function injectStyle() {
      if (styleInjected || typeof document === "undefined") return;
      styleInjected = true;
      const el = document.createElement("style");
      el.setAttribute("data-plugin-css", "dsh-whale-link");
      el.textContent = CSS;
      document.head.appendChild(el);
    }

    const DEFAULT_HUB = "https://rdsh.cn"; // R10④：构建期常量，自建分发时替换

    function Field({ label, value, disabled, placeholder, onChange, onFocus, hint }) {
      return React.createElement(
        "div",
        { className: "dsh-whale-link-field" },
        React.createElement("label", null, label),
        React.createElement("input", {
          value,
          disabled,
          placeholder,
          onChange: (e) => onChange(e.target.value),
          onFocus,
        }),
        hint ? React.createElement("span", { className: "dsh-whale-link-tip" }, hint) : null,
      );
    }

    function Panel({ rpc, t }) {
      const [status, setStatus] = React.useState("unconfigured");
      const [hub, setHub] = React.useState(DEFAULT_HUB);
      const [name, setName] = React.useState("");
      const [token, setToken] = React.useState("");
      const [message, setMessage] = React.useState(undefined);
      const [busy, setBusy] = React.useState(false);
      const [confirmOverwrite, setConfirmOverwrite] = React.useState(false);
      const [savedToken, setSavedToken] = React.useState(false);
      const [uiCompat, setUiCompat] = React.useState(true);
      const [hasAccessCode, setHasAccessCode] = React.useState(false);
      const [codeInput, setCodeInput] = React.useState("");
      const [codeBusy, setCodeBusy] = React.useState(false);
      const [pickerKind, setPickerKind] = React.useState(undefined);
      const [pickerOk, setPickerOk] = React.useState(undefined);
      const [pluginVersion, setPluginVersion] = React.useState(undefined);
      const [pluginName, setPluginName] = React.useState(undefined);
      const [direct, setDirect] = React.useState(undefined);
      const [lock, setLock] = React.useState(undefined);
      const [diag, setDiag] = React.useState(undefined);
      const [diagBusy, setDiagBusy] = React.useState(false);

      React.useEffect(() => {
        let alive = true;
        const tick = async () => {
          try {
            const res = await rpc.call("/remote-access", "state", { args: {} });
            if (!alive || !res.ok) return;
            const v = res.value || {};
            setStatus(v.status || "unconfigured");
            if (v.lock && typeof v.lock === "object") setLock(v.lock);
            else setLock(undefined);
            if (typeof v.hub === "string") setHub(v.hub);
            if (typeof v.name === "string") setName(v.name);
            if (typeof v.message === "string" && v.message !== "") setMessage(v.message);
            setSavedToken(v.hasToken === true);
            if (typeof v.uiCompat === "boolean") setUiCompat(v.uiCompat);
            if (typeof v.hasAccessCode === "boolean") setHasAccessCode(v.hasAccessCode);
            if (typeof v.pickerKind === "string") setPickerKind(v.pickerKind);
            if (typeof v.pluginVersion === "string") setPluginVersion(v.pluginVersion);
            if (typeof v.pluginName === "string") setPluginName(v.pluginName);
            if (v.direct !== null && typeof v.direct === "object") setDirect(v.direct);
            if (typeof v.pickerOk === "boolean") setPickerOk(v.pickerOk);
          } catch {
            /* 瞬时错误忽略，下一轮重试 */
          }
        };
        void tick();
        const id = setInterval(() => void tick(), 1000);
        return () => {
          alive = false;
          clearInterval(id);
        };
      }, [rpc]);

      const external = status === "external";
      const revoking = status === "revoking";
      const showForm = !revoking && (status === "unconfigured" || status === "disconnected");
      const showDisconnect = !revoking && (status === "connecting" || status === "connected" || status === "reconnecting");
      const showRevoke = !revoking && (status === "disconnected" || showDisconnect);

      // 带超时的 RPC：服务端偶发不回包时，按钮也不会永久卡在 loading（15s 后按失败处理）。
      const callRpc = async (endpoint, args = {}, ms = 15000) => {
        let timer;
        try {
          return await Promise.race([
            rpc.call("/remote-access", endpoint, { args }),
            new Promise((resolve) => {
              timer = setTimeout(
                () => resolve({ ok: false, error: { code: "timeout", message: t("rpcTimeout") } }),
                ms,
              );
            }),
          ]);
        } finally {
          clearTimeout(timer);
        }
      };

      const connect = async () => {
        setBusy(true);
        try {
          const res = await callRpc("connect", { hub, token, name, confirmOverwrite: confirmOverwrite || undefined });
          if (!res.ok) {
            if (res.error && res.error.code === "mode-conflict") {
              setConfirmOverwrite(true);
              setMessage(t("confirmOverwrite"));
            } else if (res.error && res.error.code === "lock-busy") {
              // 锁被占用：1s 轮询会把状态翻成 external 并自动诊断，这里不刷英文报错
              setMessage(undefined);
            } else if (res.error && res.error.code === "revoking") {
              // 注销进行中（按钮已隐藏，这里是防御性兜底）
              setMessage(t("revokingBusy"));
            } else {
              setMessage(res.error ? res.error.message : "connect failed");
            }
          } else {
            setToken("");
            setConfirmOverwrite(false);
            setMessage(undefined);
          }
        } finally {
          setBusy(false);
        }
      };

      const disconnect = async () => {
        setBusy(true);
        try {
          const res = await callRpc("disconnect");
          if (!res.ok) setMessage(res.error ? res.error.message : "disconnect failed");
        } finally {
          setBusy(false);
        }
      };

      const revoke = async () => {
        if (!window.confirm(t("revokeConfirm"))) return;
        // 乐观切换：不等 1s 轮询，立刻进入「正在注销…」并隐藏动作。
        setStatus("revoking");
        setBusy(true);
        try {
          const res = await callRpc("revoke");
          if (!res.ok) {
            // 超时视为可能已完成：先复位 UI，再写提示（避免被 resetScan 的 setMessage(undefined) 冲掉）。
            if (res.error && res.error.code === "timeout") {
              resetScan();
              setTokenMode(false);
              setToken("");
            }
            setMessage(res.error ? res.error.message : "revoke failed");
            return;
          }
          // 注销成功：回到扫码入口，清掉残留的令牌表单与上一次的覆盖确认状态。
          resetScan();
          setTokenMode(false);
          setConfirmOverwrite(false);
          setMessage(undefined);
          setToken("");
          // 保留服务器地址/主机名，方便直接重新绑定（清空会导致"缺少服务器地址"）
          setHub((h) => (h.trim() === "" ? DEFAULT_HUB : h));
        } finally {
          setBusy(false);
        }
      };

      const setCode = async () => {
        setCodeBusy(true);
        try {
          const res = await rpc.call("/remote-access", "set-access-code", { args: { code: codeInput } });
          if (!res.ok) {
            setMessage(res.error ? res.error.message : "set-access-code failed");
          } else {
            setCodeInput("");
            setHasAccessCode(res.value?.hasAccessCode === true);
            setMessage(undefined);
          }
        } finally {
          setCodeBusy(false);
        }
      };

      const clearCode = async () => {
        setCodeBusy(true);
        try {
          const res = await rpc.call("/remote-access", "set-access-code", { args: { code: null } });
          if (!res.ok) {
            setMessage(res.error ? res.error.message : "clear-access-code failed");
          } else {
            setCodeInput("");
            setHasAccessCode(false);
            setMessage(undefined);
          }
        } finally {
          setCodeBusy(false);
        }
      };

      const diagnose = async () => {
        setDiagBusy(true);
        try {
          const res = await callRpc("diagnose");
          if (res.ok) setDiag(res.value || {});
          else setDiag({ error: res.error ? res.error.message : "diagnose failed" });
        } finally {
          setDiagBusy(false);
        }
      };

      // 首次检测到 native 选择器时自动跑一次只读诊断：刚装完插件遇到冲突的用户
      // 不必先点「诊断」，面板顶部就能看到锁持有者与本机其它安装。
      const autoDiagRef = React.useRef(false);
      React.useEffect(() => {
        if (pickerKind !== "native" || autoDiagRef.current) return;
        autoDiagRef.current = true;
        void diagnose();
      }, [pickerKind]);

      const doForceUnlock = async () => {
        const reason = diag && diag.lock && diag.lock.reason;
        const confirmMsg = reason === "unconfirmed" || reason === "alive" ? t("forceUnlockConfirmRisk") : t("forceUnlockConfirm");
        if (!window.confirm(confirmMsg)) return;
        setDiagBusy(true);
        try {
          const res = await callRpc("force-unlock");
          if (!res.ok) {
            const lock = res.error && res.error.details && res.error.details.lock;
            if (lock && lock.reason) {
              // 被闸门拒绝：本地化渲染原因（不泄露服务端英文 hint），并刷新诊断 + 禁用按钮
              setMessage(t("forceUnlockBlocked").replace("{reason}", reasonLabel(lock.reason)));
              setDiag((d) => ({ ...(d || {}), lock, actions: { forceUnlock: "blocked", unlockReason: lock.reason } }));
            } else {
              setMessage(res.error ? res.error.message : "force-unlock failed");
            }
          } else {
            setDiag(undefined);
            setLock(undefined);
            setMessage(t("forceUnlockDone"));
          }
        } finally {
          setDiagBusy(false);
        }
      };

      // 进入「外部托管」态时自动诊断一次；离开则清空诊断结果。
      React.useEffect(() => {
        if (!external) {
          setDiag(undefined);
          return;
        }
        let alive = true;
        setDiagBusy(true);
        (async () => {
          try {
            const res = await callRpc("diagnose");
            if (alive && res.ok) setDiag(res.value || {});
            else if (alive && !res.ok) setDiag({ error: res.error ? res.error.message : "diagnose failed" });
          } finally {
            if (alive) setDiagBusy(false);
          }
        })();
        return () => {
          alive = false;
        };
      }, [external]);

      const [scan, setScan] = React.useState(undefined); // { bindId, qrDataUri, expiresAt }
      const [scanStatus, setScanStatus] = React.useState("idle"); // idle | showing | expired
      const [tokenMode, setTokenMode] = React.useState(false); // 令牌接入是否展开
      const [remaining, setRemaining] = React.useState(0);

      const beginScan = async () => {
        setBusy(true);
        setMessage(undefined);
        setTokenMode(false);
        try {
          const res = await rpc.call("/remote-access", "begin-scan", { args: { hub, name } });
          if (!res.ok) {
            setMessage(res.error ? res.error.message : "begin-scan failed");
            return;
          }
          const v = res.value || {};
          setScan(v);
          setScanStatus("showing");
          setRemaining(Math.max(0, Math.round(((v.expiresAt ?? 0) - Date.now()) / 1000)));
        } finally {
          setBusy(false);
        }
      };

      const resetScan = () => {
        setScan(undefined);
        setScanStatus("idle");
        setRemaining(0);
        setMessage(undefined);
      };

      // 显示二维码期间：每 2s 轮询 scan-state，每秒倒计时
      React.useEffect(() => {
        if (scanStatus !== "showing") return;
        let alive = true;
        const tick = async () => {
          try {
            const res = await rpc.call("/remote-access", "scan-state", { args: {} });
            if (!alive || !res.ok) return;
            const st = res.value && res.value.status;
            if (st === "expired") {
              setScanStatus("expired");
            } else if (st === "connecting" || st === "connected") {
              resetScan();
            }
          } catch {
            /* 瞬时错误忽略 */
          }
        };
        void tick();
        const poll = setInterval(() => void tick(), 2000);
        const countdown = setInterval(() => {
          setRemaining((r) => {
            if (r <= 1) {
              setScanStatus("expired");
              return 0;
            }
            return r - 1;
          });
        }, 1000);
        return () => {
          alive = false;
          clearInterval(poll);
          clearInterval(countdown);
        };
      }, [scanStatus]);

      const disabled = busy || external || revoking;
      // 未接入态需要令牌；断开态可留空（复用已保存授权）
      const canConnect = !disabled && hub.trim() !== "" && (status !== "unconfigured" || token.trim() !== "");
      const isUnconfigured = status === "unconfigured";
      // 断开且配置保留：地址/主机名已由持久化 host token 绑定，改动会导致接入失败 → 锁成只读
      const fieldsLocked = status === "disconnected";

      const kindLabel = (kind) => {
        if (typeof kind === "string" && kind.startsWith("cli-profile:")) {
          return t("kind_cli_profile").replace("{name}", kind.slice("cli-profile:".length));
        }
        return t("kind_" + (kind === "desktop" || kind === "cli" ? kind : "unknown"));
      };
      const reasonLabel = (reason) => t("reason_" + String(reason || "none").replace(/-/g, "_"));
      const externalTip = () => {
        if (lock && lock.role === "plugin") return t("tip_external_plugin").replace("{pid}", String(lock.pid != null ? lock.pid : "?"));
        return t("tip_external_cli");
      };

      const statusLine = React.createElement(
        "div",
        { className: "dsh-whale-link-status" },
        React.createElement("span", { className: "dsh-whale-link-dot " + status }),
        React.createElement("span", null, t("status_" + status)),
      );

      const scanning = showForm && (scanStatus === "showing" || scanStatus === "expired");

      const form = showForm && !scanning
        ? React.createElement(
            React.Fragment,
            null,
            React.createElement(Field, {
              label: t("hubUrl"),
              value: hub,
              disabled: disabled || fieldsLocked,
              placeholder: t("hubPlaceholder"),
              hint: t("hubHint"),
              onChange: setHub,
            }),
            React.createElement(Field, {
              label: t("name"),
              value: name,
              disabled: disabled || fieldsLocked,
              placeholder: t("namePlaceholder"),
              hint: t("nameHint"),
              onChange: setName,
            }),
            tokenMode
              ? React.createElement(Field, {
                  label: t("joinToken"),
                  value: token !== "" ? token : savedToken ? "••••••••" : "",
                  disabled,
                  placeholder: t("tokenPlaceholder"),
                  hint: t("tokenHint"),
                  onFocus: (e) => {
                    if (token === "" && savedToken) e.target.select();
                  },
                  onChange: setToken,
                })
              : null,
          )
        : null;

      const scanScreen = scanning
        ? React.createElement(
            "div",
            { className: "dsh-whale-link-scan" },
            React.createElement("p", { className: "dsh-whale-link-tip" }, scanStatus === "expired" ? t("scanExpired") : t("scanTip")),
            scan && scan.qrDataUri
              ? React.createElement("img", { className: "dsh-whale-link-qr", src: scan.qrDataUri, alt: "QR" })
              : scan && scan.bindId
                ? React.createElement("p", { className: "dsh-whale-link-tip" }, "rdsh://bind?code=" + scan.bindId)
                : null,
            scanStatus === "showing"
              ? React.createElement("p", { className: "dsh-whale-link-tip" }, t("scanExpiresIn").replace("{s}", String(remaining)))
              : null,
            React.createElement(
              "div",
              { className: "dsh-whale-link-actions" },
              React.createElement("button", { className: "dsh-whale-link-btn dsh-whale-link-btn-primary", onClick: beginScan }, t("scanRefresh")),
              React.createElement(
                "button",
                { className: "dsh-whale-link-btn", onClick: () => { resetScan(); setTokenMode(true); } },
                t("scanSwitchToken"),
              ),
            ),
          )
        : null;

      // 未配置 → 扫码/令牌两条绑定通路；已配置但断开 → 接入（复用已存令牌）+ 注销。
      const actions = external || revoking
        ? null
        : scanning
          ? null // 扫码屏自带按钮
          : isUnconfigured
            ? tokenMode
              ? React.createElement(
                  "div",
                  { className: "dsh-whale-link-actions" },
                  React.createElement("button", { className: "dsh-whale-link-btn dsh-whale-link-btn-primary", disabled: !canConnect, onClick: connect }, busy ? "…" : t("tokenConnect")),
                  React.createElement("button", { className: "dsh-whale-link-btn", onClick: () => setTokenMode(false) }, t("scanConnect")),
                )
              : React.createElement(
                  "div",
                  { className: "dsh-whale-link-actions" },
                  React.createElement("button", { className: "dsh-whale-link-btn dsh-whale-link-btn-primary", disabled, onClick: beginScan }, busy ? "…" : t("scanConnect")),
                  React.createElement("button", { className: "dsh-whale-link-btn", onClick: () => setTokenMode(true) }, t("tokenConnect")),
                )
            : React.createElement(
                "div",
                { className: "dsh-whale-link-actions" },
                showForm
                  ? React.createElement("button", { className: "dsh-whale-link-btn dsh-whale-link-btn-primary", disabled: !canConnect, onClick: connect }, busy ? "…" : t("connect"))
                  : null,
                showDisconnect
                  ? React.createElement("button", { className: "dsh-whale-link-btn", disabled, onClick: disconnect }, t("disconnect"))
                  : null,
                showRevoke
                  ? React.createElement("button", { className: "dsh-whale-link-btn dsh-whale-link-btn-danger", disabled, onClick: revoke }, t("revoke"))
                  : null,
              );

      const tip =
        status === "connected"
          ? React.createElement(
              "div",
              { className: "dsh-whale-link-access-list" },
              React.createElement(
                "p",
                { className: "dsh-whale-link-tip" },
                "1. " + t("accessBrowserLabel") + " ",
                React.createElement(
                  "a",
                  { className: "dsh-whale-link-tip-url", href: hub, target: "_blank", rel: "noreferrer" },
                  hub,
                ),
                t("accessBrowserHint"),
              ),
              React.createElement(
                "p",
                { className: "dsh-whale-link-tip" },
                "2. " + t("accessAppLabel") + t("accessAppHint"),
              ),
            )
          : React.createElement(
              "p",
              { className: "dsh-whale-link-tip" },
              status === "external" ? externalTip() : t("tip_" + status),
            );

      const compatToggle = external
        ? null
        : React.createElement(
            "label",
            { className: "dsh-whale-link-compat" },
            React.createElement("input", {
              type: "checkbox",
              checked: uiCompat,
              disabled,
              onChange: (e) => {
                const v = e.target.checked;
                setUiCompat(v);
                void rpc.call("/remote-access", "set-ui-compat", { args: { enabled: v } });
              },
            }),
            " ",
            t("uiCompatLabel"),
          );

      const accessCodeRow = external
        ? null
        : React.createElement(
            "div",
            { className: "dsh-whale-link-field" },
            React.createElement("label", null, t("accessCodeLabel")),
            React.createElement(
              "div",
              { className: "dsh-whale-link-accesscode" },
              React.createElement(
                "span",
                { className: "dsh-whale-link-accesscode-badge" + (hasAccessCode ? " set" : "") },
                hasAccessCode ? t("accessCodeBadgeSet") : t("accessCodeBadgeUnset"),
              ),
              React.createElement("input", {
                type: "password",
                value: codeInput,
                disabled: disabled || codeBusy,
                placeholder: t("accessCodePlaceholder"),
                onChange: (e) => setCodeInput(e.target.value),
              }),
              React.createElement(
                "button",
                {
                  className: "dsh-whale-link-btn dsh-whale-link-btn-primary",
                  disabled: disabled || codeBusy || codeInput.length < 4,
                  onClick: setCode,
                },
                t("accessCodeSet"),
              ),
              hasAccessCode
                ? React.createElement(
                    "button",
                    { className: "dsh-whale-link-btn dsh-whale-link-btn-danger", disabled: disabled || codeBusy, onClick: clearCode },
                    t("accessCodeClear"),
                  )
                : null,
            ),
          );

      // 只读诊断：目录选择器形态（插件让 DSH 的自适应选择器解析为 browse；不是 browse 就要能看见）
      const pickerText =
        pickerKind === undefined
          ? t("pickerUnknownText")
          : pickerOk === true
            ? t("pickerOkText")
            : pickerKind === "unknown" || pickerKind === "none"
              ? t("pickerUnknownText")
              : t("pickerBadText");
      const pickerRow = React.createElement(
        "div",
        { className: "dsh-whale-link-field" },
        React.createElement("label", null, t("pickerLabel")),
        React.createElement(
          "div",
          { className: "dsh-whale-link-accesscode" },
          React.createElement(
            "span",
            { className: "dsh-whale-link-accesscode-badge" + (pickerOk === true ? " set" : "") },
            pickerText,
          ),
        ),

      );

      // 内网直连：放在「可从何处访问」那句之后，并自带优势说明（自动优先、延迟更低）。
      const directOn = direct !== null && typeof direct === "object" && direct.active === true;
      const directBlock =
        scanning === true
          ? null
          : React.createElement(
              "div",
              { className: "dsh-whale-link-direct-block" },
              React.createElement(
                "div",
                { className: "dsh-whale-link-direct" + (directOn ? " on" : "") },
                React.createElement("span", { className: "dsh-whale-link-dot" }),
                React.createElement(
                  "span",
                  null,
                  t("directLabel") +
                    " · " +
                    (directOn ? t("directOn").replace("{port}", String(direct.port)) : t("directOff")),
                ),
              ),
              React.createElement("p", { className: "dsh-whale-link-tip" }, t("directHintSame")),
              React.createElement("p", { className: "dsh-whale-link-tip" }, t("directHintOther")),
            );

      // 页脚：插件身份（包名 + 版本）—— 让用户知道"远程访问"由哪个插件提供。
      const footerRow = React.createElement(
        "div",
        { className: "dsh-whale-link-footer" },
        t("pluginLabel") + " " + (pluginName || "dsh-whale-link") + (pluginVersion ? " v" + pluginVersion : ""),
      );

      // 安全保护分组：端到端加密兼容 + 访问密码（都是安全相关，统一加小标题）
      const securitySection =
        external === true
          ? null
          : React.createElement(
              "div",
              { className: "dsh-whale-link-section" },
              React.createElement("div", { className: "dsh-whale-link-section-title" }, t("securityTitle")),
              compatToggle,
              accessCodeRow,
            );

      const diagHolder = diag && diag.holder;
      const diagLock = diag && diag.lock;
      const uninstallCmds = diag && diag.actions && Array.isArray(diag.actions.uninstallCommands) ? diag.actions.uninstallCommands : [];
      const canUnlock = diag && diag.actions && diag.actions.forceUnlock === "allowed";

      const diagBlock = external
        ? React.createElement(
            "div",
            { className: "dsh-whale-link-section" },
            React.createElement("div", { className: "dsh-whale-link-section-title" }, t("diagTitle")),
            diag && diag.error ? React.createElement("p", { className: "dsh-whale-link-tip" }, diag.error) : null,
            diagHolder
              ? React.createElement(
                  "p",
                  { className: "dsh-whale-link-tip" },
                  t("diagHoldBy").replace("{kind}", kindLabel(diagHolder.kind)).replace("{pid}", String(diagHolder.pid)),
                )
              : null,
            diagLock && diagLock.reason
              ? React.createElement("p", { className: "dsh-whale-link-tip" }, t("diagReason").replace("{reason}", reasonLabel(diagLock.reason)))
              : null,
            diag && Array.isArray(diag.installs) && diag.installs.length > 0
              ? React.createElement(
                  "div",
                  null,
                  React.createElement("p", { className: "dsh-whale-link-tip" }, t("diagInstallsTitle")),
                  diag.installs.map((inst, i) =>
                    React.createElement(
                      "p",
                      { key: "inst" + i, className: "dsh-whale-link-tip" },
                      "  " + inst.profile + " v" + (inst.version || "?") + (inst.pkg === "dsh-web-remote" ? " · dsh-web-remote" : "") + (inst.self ? " " + t("diagSelf") : ""),
                    ),
                  ),
                )
              : null,
            uninstallCmds.length > 0
              ? React.createElement(
                  "div",
                  null,
                  React.createElement("p", { className: "dsh-whale-link-tip" }, t("diagUninstallHint")),
                  uninstallCmds.map((cmd, i) => React.createElement("code", { key: "cmd" + i, className: "dsh-whale-link-cmd" }, cmd)),
                )
              : null,
            React.createElement(
              "div",
              { className: "dsh-whale-link-actions" },
              React.createElement("button", { className: "dsh-whale-link-btn", disabled: diagBusy, onClick: diagnose }, diagBusy ? "…" : t("diagButton")),
              React.createElement(
                "button",
                {
                  className: "dsh-whale-link-btn dsh-whale-link-btn-danger",
                  disabled: diagBusy || !canUnlock,
                  title: canUnlock ? undefined : t("forceUnlockBlocked").replace("{reason}", diagLock ? reasonLabel(diagLock.reason) : "?"),
                  onClick: doForceUnlock,
                },
                t("forceUnlock"),
              ),
            ),
          )
        : null;

      const pickerAlert = pickerKind === "native"
        ? React.createElement(
            "div",
            { className: "dsh-whale-link-alert" },
            React.createElement("strong", null, t("pickerAlertTitle")),
            React.createElement("span", null, t("pickerAlertBody")),
          )
        : null;

      return React.createElement(
        "div",
        { className: "dsh-whale-link" },
        pickerAlert,
        statusLine,
        scanning ? null : tip,
        directBlock,
        // 目录选择器诊断：只在异常（宿主原生对话框 → 远程不可用）时显示，正常态不打扰用户
        pickerOk === false ? pickerRow : null,
        message ? React.createElement("p", { className: "dsh-whale-link-msg" }, message) : null,
        diagBlock,
        scanScreen,
        form,
        securitySection,
        actions,
        footerRow,
      );
    }

    function apply(ctx) {
      injectStyle();
      const locale = ctx.locale;
      const t = locale && typeof locale.bind === "function" ? locale.bind(NS) : (k) => en[k] ?? k;
      if (locale && typeof locale.register === "function") {
        ctx.effect(() => locale.register(NS, { zh, en }), "dsh-whale-link: locale");
      }
      ctx.slots.inject("settings.section", () =>
        ctx.slots.register(
          {
            name: "settings.section",
            id: "remote-access",
            order: 99,
            label: () => t("nav"),
            inject: () => ({ rpc: ctx.get("connection").rpc, t }),
          },
          Panel,
        ),
      );
    }

    return { apply, inject };
  },
});
