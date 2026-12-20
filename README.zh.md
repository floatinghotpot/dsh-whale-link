# WhaleLink（鲸语通）DSH 插件

[![License](https://img.shields.io/github/license/floatinghotpot/dsh-whale-link)](LICENSE) [![CI](https://github.com/floatinghotpot/dsh-whale-link/workflows/CI/badge.svg)](https://github.com/floatinghotpot/dsh-whale-link/actions/workflows/ci.yml) [![npm Version](https://img.shields.io/npm/v/dsh-whale-link)](https://www.npmjs.com/package/dsh-whale-link) [![npm Downloads](https://img.shields.io/npm/dm/dsh-whale-link)](https://www.npmjs.com/package/dsh-whale-link) [![dsh.so risk](https://cdn.dsh.so/badge/dsh-whale-link-floatinghotpot.svg)](https://www.dsh.so/artifact/dsh-whale-link-floatinghotpot/?ref=badge)

**其他语言**：[English](README.md)

## 鲸语通是什么

鲸语通（WhaleLink）是**语音助手**——用语音和智能体沟通，无需打字，回复可以直接念出来。让智能体随身而行。

- **说话就是输入法。** 说一句话，文字直接写进输入框；可多段累积、编辑后再发送，不用切换模式。可选系统识别或离线本地识别，声音不出本机。
- **朗读回复。** 智能体的回复自动朗读，音色、语速随心调，边走边听、不必盯屏。
- **一处管理所有主机。** 接入的主机都在同一个列表里，不用记一堆地址和端口——主机再多也只有一个入口。
- **内网直连优先。** 同一网络下优先直连，延迟更低、更省流量；不在同一网络时自动走加密中转，不用来回改配置。
- **随时随地访问。** 主机主动建立出站隧道，穿透 NAT 与防火墙（只出不进），手机在任何网络下都能安全连回自己的机器。

<p>
  <img src="media/list-zh.png" width="386" alt="鲸语通 App：接入的主机都在一个列表里">
  <img src="media/app-zh.png" width="260" alt="鲸语通 App：说给它听，也听它说">
</p>

## 这个插件是什么

`dsh-whale-link` 是鲸语通的 **DSH 桌面端插件**——负责「接入」这一半：把运行 DSH 的这台电脑接进鲸语通（DSH 的「设置」里会多出一个 **WhaleLink** 面板）。接入之后，这台电脑就出现在鲸语通的**主机列表**里，和你的其他主机一起集中管理；用手机或浏览器都能点进去。语音输入与朗读由鲸语通 App 提供，不在本插件内。

<img src="media/plugin-zh.png" width="600" alt="DSH 设置里的 WhaleLink 面板：连接状态、内网直连、访问密码">

## 功能

- **在面板里完成，不用命令行。** 接入、断开、注销、状态，都在 **设置 → WhaleLink**。
- **两种接入方式。** 粘贴鲸语通网页版给出的一次性授权令牌，或用「鲸语通」App 扫码。
- **暂停不丢绑定。**「断开」只停隧道、保留令牌；「注销」清掉本地绑定并请求鲸语通吊销这台主机。
- **可选访问口令。** 只有你知道的一层锁：任何人（包括服务提供方）要进入这台主机都得先输对口令。随时开启/关闭。
- **诊断与修复。** 能看到是谁占着隧道、本机还装了哪些份插件，以及清掉残留锁。
- **远程也能选目录。** 插件让 DSH 的自适应目录选择器解析为**浏览器内**形态——远端浏览器永远够不到宿主屏幕上的原生系统对话框。

## 环境要求

| | |
|---|---|
| DSH | **DSH Desktop**，或支持插件、命令行启动的 DSH（`dsh web`）——**DSH `0.2.2-rc.2` 及以上**（[逐版本兼容矩阵](docs/COMPATIBILITY.zh.md)） |
| 服务器 | 鲸语通托管服务（面板已预填 `https://rdsh.cn`），或你自己部署的服务——见 [remote-dsh](https://github.com/floatinghotpot/remote-dsh) |
| `pnpm` | 仅当通过 DSH 的**插件**界面安装时需要 |

<img src="media/architecture-zh.png" width="560" alt="鲸语通网络架构：客户端、HUB、RELAY、DSH 桌面版插件 / 智能体主机网关、DSH">

## 安装

```bash
dsh plugin add dsh-whale-link   # 通常热生效；DSH 提示需要重启时再重启
```

两种形态，按你跑 DSH 的方式选一条。

### A. DSH Desktop（桌面版）

在 **DSH Desktop** 里：**插件** → **添加插件** → 输入 `dsh-whale-link`。

**安装或升级后。** DSH Desktop 的 profile 默认启用 HMR，所以安装、更新、启用/停用或移除插件通常会立即生效；只有 DSH 提示需要重启时，才需要重启。

DSH 的目录选择器有两种实现：`native`（弹宿主 OS 对话框）和 `browse`（在页面里浏览）。`native` 的对话框画在宿主屏幕上——远端用户在自己手机/浏览器里根本看不见、也点不到。桌面版上 DSH 的自适应选择器默认会选 `native`（有显示器、loopback、非 SSH），所以本插件的 bundle patch 让 connection 信任一个保留的非回环 authority，使自适应选择器解析为 `browse`。

目录选择器在它的 Host 面激活时采样，并把选择随每个渲染页面发布。HMR 会重新激活该 Host 面：新加载的页面使用 `browse`，已经打开的页面保留它启动时的选择器——如果仍显示 `native`，刷新该页面即可。

如果刷新页面（或重启 DSH）后面板仍显示 `native`，请检查 profile 自己的 `cordis.patch.yml`（或更晚的 `--patch` overlay / bundle patch）是否整体覆盖了 `connection` 行，没有保留 `ctx.webStartup.trustedHosts.concat(['dsh-whale-link.invalid'])`（或另一个非回环 authority）。

### B. 命令行 / 云服务器 / 嵌入式 Linux（推荐用 remote-dsh 启动 DSH）

如果 DSH 跑在云服务器、或树莓派这类嵌入式 Linux 上，**更推荐直接用 [`remote-dsh`](https://github.com/floatinghotpot/remote-dsh) 的 `rdsh` 来启动并托管 DSH**，而不是装这个插件：`rdsh` 会把 DSH 拉起来、并可以作为系统服务常驻，开机自启、崩溃自动重启。

```bash
npm install -g remote-dsh
rdsh join https://rdsh.cn        # 按提示粘贴鲸语通网页版给出的一次性授权令牌
rdsh serve                       # 前台运行：rdsh 自动拉起并托管 dsh web
rdsh service install             # 装成服务：systemd（Linux）/ launchd（macOS），开机自启、崩溃自动重启
```

- 想让**开机免登录**也自启：`sudo loginctl enable-linger $USER`（用户级服务默认只在登录期间运行）。
- 状态与日志：`rdsh service status`、`journalctl --user -u rdsh-join -f`。

如果你确实要在命令行形态下用这个插件（自己管理 DSH 进程），那就装到目标 profile 后自行启动：

```bash
dsh plugin --profile <name> add dsh-whale-link
dsh --profile <name>            # 启动该 profile（等价写法：dsh <name>）
```

> 同一条隧道只能有一个托管者：`rdsh` 正在跑时，插件面板会显示「已接入（由本机其它实例托管）」并保持只读。二选一，不要两边同时开。

### 更新或卸载（DSH Desktop）

**更新。** 如果 `dsh-whale-link` 是从 npm 安装的，插件页可以在发布新版本后原地替换：打开它的插件详情页并点更新（可先在插件页点**刷新**检查新版本）。启用 HMR 时新版本会热生效；如果 DSH 提示需要重启，再退出并重新打开。不需要先卸载。

通过**添加插件**再次安装一个已安装的包会被拒绝（该包名已经在 profile 依赖中）：已安装的包应使用更新入口，而不是添加插件。本地 `.tgz`/目录替换请使用下面的 Desktop CLI 命令。

如果是从本地 `.tgz` 或目录安装的，DSH 不提供上述更新操作（它只更新从 registry 或固定 Git commit 安装的包）。请完全退出 DSH，用 DSH Desktop 自带的命令替换包，再重新打开：

```bash
dsh plugin --profile desktop add /path/to/dsh-whale-link-0.17.6.tgz
```

**卸载。** 启用 HMR 的 profile（默认）里，插件页的**卸载**会立即生效；如果 DSH 提示需要重启，再完全退出并重开。关闭了 HMR 的 profile 只在启动时应用插件变更，会在操作后要求重启。也可以先完全退出 DSH，再执行：

```bash
dsh plugin --profile desktop remove dsh-whale-link
```

使用 DSH Desktop 自带的 `dsh` 命令（可从 Desktop 应用菜单安装，或使用应用内 `resources/runtime/cli/bin/dsh`）。用 npm 另装的 `dsh` 无法修改 DSH Desktop 的 `desktop` profile。

如果运行的是 DSH 0.3.x，且已安装版本**早于 0.17.6**，插件页的**卸载**即使在重启后也可能一直报「其他配置仍在使用这个组合包的组件」：旧版的 bundle patch 仍然声明了 `ui-directory-picker-browse` 行，而 DSH 0.3 的 web-app 本身也定义了这个行。此时不要先卸载——完全退出 DSH，改用 npm 的更新入口（若有），或用 Desktop CLI 直接替换/移除：`dsh plugin --profile desktop add /path/to/dsh-whale-link-0.17.6.tgz`（或 `remove dsh-whale-link`）。

## 使用

### 1. 接入本机

**推荐：用「鲸语通」App 扫码接入。**

1. 在 DSH 里打开 **设置 → WhaleLink**，点「**扫码接入**」；
2. 用「鲸语通」App 打开「地址列表」，在「远程智能体」一节点「**扫码添加**」，扫面板上的二维码；
3. 面板显示「已连接」即完成，这台主机已出现在你的主机列表里。

**也可以用令牌接入**（手上只有电脑时更方便）：

1. 在鲸语通网页版「添加主机」，复制页面给出的**服务器地址**与**授权令牌**（只显示一次）；
2. 打开 **设置 → WhaleLink**。服务器地址已预填，只有自建服务才需要改；
3. 粘贴**授权令牌**，可填**主机名称**，点「**接入**」。

接入成功后令牌会存在本机，以后再接入不必重新粘贴。

### 2. 从任何地方访问它

**推荐用「鲸语通」App**：登录后，在主机列表里点这台主机——手机就是你的入口，再多主机也都在同一个列表里。

在电脑上也可以**直接用浏览器**：打开鲸语通网页版，登录，在主机列表里点这台主机。App 和网页版看到的是同一份主机列表。

### 3. 平时不用管

绑定并连上之后，就**不需要再做任何操作**：每次 DSH 启动，插件会自动接入、自动重连；中途掉线也会自己恢复，面板状态始终是实时的。

只有需要暂停或解绑时，才去面板点一下：

| 操作 | 效果 |
|---|---|
| **断开** | 暂停这次连接，配置与授权保留；点「接入」或下次启动 DSH 会自动恢复。（内网直连口仍继续服务本网段。） |
| **注销** | 彻底解绑：删除本地绑定与令牌，并请求鲸语通吊销这台主机（尽力而为，失败会在面板提示）；面板回到「未接入」。 |

### 面板状态

| 状态 | 含义 |
|---|---|
| 未接入 | 从未接入，或已注销 |
| 连接中…／断线重连… | 正在建立隧道，或掉线后自动恢复 |
| 已连接 | 此刻可从外网访问 |
| 未接入（已断开，配置保留） | 曾接入过，当前暂停 |
| 正在注销… | 正在删除绑定；期间所有控件禁用，结束后回到未接入 |
| 已接入（由本机其它实例托管） | 本机的 `rdsh` CLI 或另一个 DSH 在用隧道，面板只读 |

## 数据存在哪

全部在 `~/.rdsh/` 下（host 配置路径可用 `RDSH_CONFIG` 覆盖）：

| 路径 | 内容 |
|---|---|
| `host.json` | 主机配置（`mode`、`hub`、`name`、访问口令、兼容开关） |
| `join-<host>[-<port>].token` | 持久化的 host 令牌（`0600`） |
| `e2ee-key.json` | 主机端端到端加密密钥对（`0600`） |
| `direct-secret` | 内网直连票据的 per-host 密钥（`0600`） |
| `join.lock` | 当前哪个进程在跑隧道（`0600`） |
| `device-id` | 稳定的设备标识（`0600`） |
| `rdsh-meta.json` | 上报的设备类型与组件版本 |

删掉这些文件等同于“从未接入”，但推荐用「注销」——它还会请求鲸语通吊销主机。

## 工作原理

- **服务端半**跑在 DSH 的**插件宿主进程**里（Cordis 函数插件）：DSH Desktop 就是桌面应用的主进程，命令行形态是 `dsh web` 的进程——插件和 DSH 的服务端本来就同一个进程，不需要另起进程。它通过 [`rdsh-gateway`](https://www.npmjs.com/package/rdsh-gateway) 向鲸语通服务建立**出站**隧道，并把流量转发给本机的 DSH Web 服务（`127.0.0.1:<webServer.port>`）。不在公网开任何入站端口。
- **内网直连**在接入期间额外监听一个本机端口（默认 `8442`），由 per-host 密钥签名的**一次性票据**把守；访问口令是可选的额外一层。
- **浏览器半**是手写的 `window.__ModuleLoader__` 模块，注册 **设置 → WhaleLink** 分区，并通过插件自己的 `/remote-access` RPC 路由与服务端半通信。
- **端到端加密**由隧道承载：中转只转发密文，读不到会话内容与文件。

## 安全说明

- **只有你的账号进得来。** 接入不是“开门”：一台主机只对它所属的账号可达。
- **传输端到端加密。** 中转只看到连接元数据，看不到你的对话与文件。
- **本机还有你的一把锁。** 可选访问口令在本机校验，连服务运营方也绕不过去。
- **注销即清空。**「注销」删除本地绑定与令牌，并请求鲸语通吊销主机。
- 插件不开公网入站端口。隧道只在接入期间运行；内网直连口在主机保持 join 模式期间继续服务本网段（受票据把守，设了口令时还要过口令）。

## 相关项目

[**remote-dsh**](https://github.com/floatinghotpot/remote-dsh)（代码名 `rdsh`）是本套系统的开源项目，MIT 协议，在 GitHub 上公开：

- **连接平台**：`rdsh-hub`（账号、主机注册与路由，含内置中转）+ `rdsh-portal`（网页版）；
- **主机侧网关**：`rdsh` 命令行——在服务器 / 嵌入式设备上把 DSH 做成常驻服务用的就是它（见「安装」B）；
- **协议与对外 API**：隧道协议和对外 API 文档，供第三方接入；
- 本插件依赖的 `rdsh-gateway` 也由它发布。

想自己部署服务、或不想使用托管服务时，从那里开始。

## 开发

需要 **Node.js ≥ 24.9** 与 **pnpm ≥ 9**（本插件支持的最老 DSH 的 Node 下限）。

```bash
pnpm install
pnpm build     # tsc（strict）
pnpm test      # node --test
```

| 路径 | 内容 |
|---|---|
| `src/index.ts` | 服务端半：隧道生命周期、直连口、RPC 分发 |
| `src/rpc-route.ts` | `/remote-access` 前缀路由与其信封 |
| `src/lock-diagnostics.ts` | 锁持有者分类、本机安装扫描 |
| `client.js` | 浏览器半：设置分区 |
| `cordis.patch.yml` | Bundle patch：挂载插件行并让 DSH 的目录选择器解析为浏览器内 |
| `locale/` | DSH 插件页面的 `meta.title` / `meta.description` / `meta.detail` |
| `docs/` | 插件详情页正文（中文 `DETAIL.zh.md` / 英文 `DETAIL.md`） |
| `icon.svg` | 插件图标 |

运行时依赖：`rdsh-gateway`——主机侧隧道实现，由 [remote-dsh](https://github.com/floatinghotpot/remote-dsh) 发布。具体版本以 [package.json](package.json) 为准（精确钉死，不用范围）。

## 许可

代码以 **MIT** 许可发布——见 [LICENSE](LICENSE)。**WhaleLink / 鲸语通**名称与 logo 属品牌资产，**不在** MIT 授权范围内——见 [NOTICE](NOTICE)。
