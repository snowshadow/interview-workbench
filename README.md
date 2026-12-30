<p align="center">
  <img src="docs/assets/github-social-preview.png" alt="面试工作台：本地优先的实时面试辅助工具" width="100%">
</p>

<h1 align="center">面试工作台</h1>

<p align="center">
  本地优先的实时面试辅助工具：实时转录，生成犀利追问，并按应聘流程保存多轮面试资料。
</p>

<p align="center">
  <a href="https://github.com/snowshadow/interview-workbench/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/snowshadow/interview-workbench/ci.yml?branch=main&amp;style=flat-square&amp;label=CI" alt="CI"></a>
  <a href="https://github.com/snowshadow/interview-workbench/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MITNC--1.1-red?style=flat-square" alt="MIT + No Capture License (MITNC-1.1)"></a>
  <img src="https://img.shields.io/badge/Node.js-%E2%89%A522.23.4-339933?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 22.23.4 or newer">
  <img src="https://img.shields.io/badge/Local--first-0071E3?style=flat-square" alt="Local-first">
  <img src="https://img.shields.io/badge/MCP-enabled-6B5DD3?style=flat-square" alt="MCP enabled">
  <a href="https://x.com/Alfredxia"><img src="https://img.shields.io/badge/X-@Alfredxia-000000?style=flat-square&amp;logo=x&amp;logoColor=white" alt="X @Alfredxia"></a>
</p>

<p align="center">
  <a href="#工作台界面">工作台界面</a> ·
  <a href="#ai-native-工作流">AI Native 工作流</a> ·
  <a href="#功能">功能</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#安全与隐私">安全与隐私</a>
</p>

面试工作台把浏览器采集的麦克风和会议声音发送给流式语音识别服务，在本机按应聘流程保存共享资料和多轮面试记录。**AI 面试助手**按话题整理本轮问答，并根据当前对话提供追问建议；面试官也可以点击**立即追问**，手动刷新建议。

## 工作台界面

简历、原文标注、AI 追问与实时转录位于同一个面试工作区，左侧导航可切换日历和流程库。

<p><sub>本节截图均来自实际应用，候选人、简历、转录和面试安排均为虚构演示数据。点击图片可查看大图。</sub></p>

<a href="docs/assets/interview-workbench.jpg">
  <img src="docs/assets/interview-workbench.jpg" alt="新版面试工作台：左侧导航、轮次时间线，以及可调整大小的简历、AI 追问和实时转录模块；使用虚构演示数据" width="100%">
</a>

拖动分隔线可调整简历与分析区域的宽度，以及 AI 追问和转录的高度。布局自动保存，双击分隔线可恢复默认比例，也可用方向键微调。内容随模块宽度调整，窄窗口自动改为上下排列，各模块可单独放大阅读。

AI 面试助手在转录期间每 30 秒整理新增的已确认文本，停止面试时补齐最后一段；可以随时暂停自动整理。面板上方跟随实际对话，显示当前问题和追问建议；下方可切换已问记录与待问话题，展开后查看回答要点、完整原问和转录原文。回看时列表保持原位，上方仍跟随最新对话，点击**返回最新**即可回到最近记录。候选人的主动自述也会保留，不会被编成已问问题。

自动整理在处理完本次待整理的转录后，至多提供一个围绕当前对话的追问，并撤下已解决或过时的建议；补历史进度时不生成新追问。**立即追问**会等待最新转录保存，再生成至多一个当前追问及少量未涉及的关键问题，总计最多四条，即使没有新转录也可手动请求。只有问题、尚未记录到回答时，不生成当前追问；回答仍在继续时，可以针对已说内容澄清，但不会把整理间隔当作回答结束或能力缺口。

识别为候选人反问时，只记录问答，隐藏追问入口与建议；面试官重新提问后恢复。提问方、当前话题和整理进度按轮次独立保存，随完整备份导入导出。覆盖状态仅表示本轮谈到了哪些内容。

选中 PDF 或 Word 原文后，点击**添加标注**留下高亮批注；也可开启**标记**，直接点击页面位置。悬停编号查看批注，点击后固定，点击批注文字即可编辑并自动保存。**全部标注**提供可搜索的浮动总览，点击条目回到原文，打开时不改变简历宽度。

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/resume-inline-annotation.jpg"><img src="docs/assets/resume-inline-annotation.jpg" alt="简历专注模式中的原文高亮和浮动批注，支持就地编辑与自动保存；使用虚构演示数据" width="100%"></a><br>
      <strong>原文批注</strong><br>
      <sub>批注贴近原文，点击内容即可编辑</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/resume-annotation-overview.jpg"><img src="docs/assets/resume-annotation-overview.jpg" alt="全部标注浮动总览：搜索标注或原文，点击条目定位，不挤占简历宽度；使用虚构演示数据" width="100%"></a><br>
      <strong>全部标注</strong><br>
      <sub>快速搜索与定位，不挤占简历宽度</sub>
    </td>
  </tr>
</table>

旧位置标注继续保留，扫描件没有可选文字时仍可使用位置标注。删除后可撤销，保存失败会保留本地修改并提供重试。

日历按周或月展示面试安排；流程库按岗位、状态和轮次管理候选人。流程状态自动合并已保存标签和实际使用的状态，新建、编辑和筛选共用完整列表，也支持自定义状态与颜色。

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/interview-calendar.jpg"><img src="docs/assets/interview-calendar.jpg" alt="新版面试日历周视图：展示候选人、岗位和轮次的排期；使用虚构演示数据" width="100%"></a><br>
      <strong>日历</strong><br>
      <sub>按周或按月查看多轮面试安排</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/interview-process-library.jpg"><img src="docs/assets/interview-process-library.jpg" alt="新版面试流程库：搜索候选人，按岗位和流程状态筛选，查看面试轮次；使用虚构演示数据" width="100%"></a><br>
      <strong>流程库</strong><br>
      <sub>按岗位、状态和更新时间管理应聘流程</sub>
    </td>
  </tr>
</table>

## AI Native 工作流

工作台保存结构化的应聘流程、面试轮次和产物，Agent Skill 固化可复用的招聘方法，Codex、Claude Code、WorkBuddy 等 AI 编程助手负责执行。三者通过 MCP 连接，AI 读取同一份本地上下文，并把结果写回对应流程，不需要在聊天窗口和业务系统之间手动搬运。

![AI 编程助手通过 MCP 参与完整面试流程](docs/assets/interview-lifecycle.webp)

一次完整使用通常包含四步：

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/codex-resume-screening.webp"><img src="docs/assets/codex-resume-screening.webp" alt="Codex 执行简历筛选 Skill" width="100%"></a><br>
      <strong>1. 简历筛选</strong><br>
      <sub>读取 JD 与简历，给出推进判断</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/codex-interview-preparation.webp"><img src="docs/assets/codex-interview-preparation.webp" alt="Codex 执行面试准备 Skill" width="100%"></a><br>
      <strong>2. 面试准备</strong><br>
      <sub>结合筛选结果与本轮目标生成面试提纲</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/codex-create-interview.webp"><img src="docs/assets/codex-create-interview.webp" alt="Codex 执行创建面试场次 Skill" width="100%"></a><br>
      <strong>3. 创建场次</strong><br>
      <sub>复用已有材料和产物，创建并回读面试轮次</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="docs/assets/codex-interview-summary.webp"><img src="docs/assets/codex-interview-summary.webp" alt="Codex 执行面试总结 Skill" width="100%"></a><br>
      <strong>4. 面试总结</strong><br>
      <sub>读取转录，保存结论、完整 Q&amp;A 与跨轮交接</sub>
    </td>
  </tr>
</table>

## 功能

- 实时转录，支持麦克风、会议声音双路采集、说话人分离结果和就地改名
- 一个应聘流程下支持一面、二面、终面或加面；共享简历和 JD，每轮独立保存时间、转录、追问与结论
- 面试流程库、轮次时间线、可自定义招聘状态、计划面试时间和时长
- 周/月日历预览，可将单场面试同步到 macOS 系统日历
- PDF、DOC、DOCX 简历预览、替换、缩放和最大化；原文高亮、位置标注、就地编辑与可搜索的标注总览
- JD 库、简历预分析和面试准备 Markdown
- 按片段提交的持久化 AI 任务，失败自动重试，服务重启后继续执行
- SQLite 本机存储，简历附件独立保存
- Markdown 单轮导出、包含附件的完整 JSON 备份和恢复
- 默认仅监听本机；远程部署支持访问令牌和来源限制
- 本地 MCP 服务与四个通用 Agent Skill，支持无导出面试总结

当前内置的 ASR 服务适配器是火山引擎。LLM 服务适配器支持兼容 OpenAI Chat Completions 的接口：可选 **OpenAI 兼容**（默认预填 DeepSeek）或 **DemonRoute**（端点预置为 `https://api.demonroute.com/v1`，使用你自己的 DemonRoute API Key）。

## 快速开始

需要 Node.js 22.23.4 或更高版本。

```bash
npm ci
npm run dev
```

打开 [http://127.0.0.1:5173](http://127.0.0.1:5173)，点击左侧**配置**，填写火山引擎和大模型 API Key。配置保存在本机并立即生效，不需要编辑文件或重启服务。

生产式本机运行：

```bash
npm run build
npm start
```

打开 [http://127.0.0.1:8787](http://127.0.0.1:8787)。

## 收音方式

顶部可以选择两种收音方式：

- **麦克风**：只采集当前麦克风，适合线下面试，或将电脑会议外放后由麦克风统一收音。
- **会议声音**：同时采集麦克风和腾讯会议等桌面应用的声音。点击开始后，在浏览器共享面板中选择腾讯会议窗口或整个屏幕，并开启共享音频。

会议声音模式需要浏览器在每次开始时重新授权。工作台只使用共享流中的音频轨，不上传或保存屏幕画面。建议使用最新版 Chrome；如果共享面板没有音频选项，可改选整个屏幕，或回到麦克风模式。

## AI 编程助手联动

仓库内置四个通用 Agent Skill：

- `interview-resume-screening`
- `interview-preparation`
- `interview-create-session`
- `interview-summary`

以 Codex 为例，启动工作台后连接本地 MCP 服务并安装 Skill：

```bash
codex mcp add interview-workbench \
  --env WORKBENCH_URL=http://127.0.0.1:8787 \
  -- node /absolute/path/to/interview-workbench/mcp/server.mjs

node scripts/install-skills.mjs codex
```

之后可以直接在 Codex 中要求“总结某轮面试”或“根据一面遗留问题准备二面”。Skill 会读取流程共享资料、分段读取目标轮次转录，并把单轮总结和跨轮交接保存回工作台。Claude Code、WorkBuddy 和其他 AI 编程助手的配置见 [AI 编程助手接入说明](docs/AI_HARNESS_INTEGRATION.md)。

## 配置

普通用户直接使用网页里的**配置**入口：

- 火山引擎：填写新版 API Key；使用旧版控制台时也可以展开填写 App Key 和 Access Key
- 大模型：先选择服务商，再填写 API Key
  - OpenAI 兼容：DeepSeek API 地址和默认模型已经预填，也可改成其他兼容接口
  - DemonRoute：API 地址预置为 `https://api.demonroute.com/v1`，模型可从建议列表选择或自行填写
- 高级参数默认折叠，通常不需要修改

网页不会读取或显示已经保存的密钥。密钥保存在本机 SQLite 中，不会进入完整 JSON 导出；再次保存时留空即可保留原密钥。

`.env` 只用于启动和高级部署。完整示例见 [.env.example](.env.example)：

| 变量 | 用途 |
| --- | --- |
| `HOST` / `PORT` | 服务监听地址，默认 `127.0.0.1:8787` |
| `WORKBENCH_DATA_DIR` | SQLite、附件、备份和日志目录 |
| `WORKBENCH_ACCESS_TOKEN` | 非本机监听时必填，至少 16 个字符 |
| `WORKBENCH_ALLOWED_ORIGINS` | 允许访问 API 和 WebSocket 的网页来源 |
| `WORKBENCH_TRUST_PROXY` | 设为 `1` 时信任一层反向代理的客户端地址 |
| `WORKBENCH_BLOCK_PRIVATE_PROVIDERS` | 设为 `1` 时禁止 ASR/LLM 使用回环和私网地址 |
| `WORKBENCH_OUTBOUND_ALLOWLIST` | 逗号分隔的出站主机名白名单；为空则不额外限制 |
| `WORKBENCH_RESUME_ROOTS` | MCP 读取简历时额外允许的目录，逗号或冒号分隔 |
| `VOLCENGINE_ASR_*` | 可选，为网页配置提供火山引擎默认值 |
| `LLM_PROVIDER` | 可选，`openai-compatible`（默认）或 `demonroute` |
| `LLM_*` / `DEEPSEEK_*` / `DEMONROUTE_*` | 可选，为网页配置提供大模型默认值；DemonRoute 只需 Key 与模型 |

环境变量仍适合自动化部署。网页中保存的 provider 配置优先于对应环境变量；删除网页保存值后会回退到环境变量。远程模式下，网页要求输入连接口令，口令仅保存在当前浏览器会话。

## 数据与备份

默认数据目录是 `data/`：

```text
data/
  workbench.sqlite
  attachments/
  backups/
  logs/
```

升级旧版本时，服务会把 `data/interview-store.json` 自动迁移到 SQLite，先创建时间戳备份，并保留原文件。升级到多轮模型时，每条旧场次会安全地成为一个独立应聘流程，不按姓名自动合并。右上角菜单可以导出或导入包含简历附件的完整 JSON 备份。导入前，服务还会自动创建一份 SQLite 快照。

筛选报告、跨轮简报和最终结论保存在应聘流程产物中；每轮准备、总结和 AI 编程助手会话按轮次保存。产物通过显式字段决定是否自动进入后续轮次上下文，不依赖类型名白名单。相同作用域、相同类型的产物再次保存时会覆盖当前版本，完整备份会一起包含这些数据。网页保存的服务密钥不会进入 JSON 导出，但 SQLite 快照会包含本机配置。

`data/`、`.env`、日志和本地招聘材料已从 Git 与打包产物中排除。发布前仍应运行 `npm run release:check`。

## 安全与隐私

麦克风音频以及会议声音模式下所选窗口的音频会发送给 ASR provider；屏幕画面不会发送或保存。点击“立即追问”后，所选转录、JD、简历预分析和历史问题会发送给 LLM provider。简历原文件不会发送给 LLM。请在使用前确认已取得适用法律和组织政策要求的录音或转录同意。

默认部署只适合单用户本机使用。不要把开发服务直接暴露到公网。远程访问必须配置访问令牌、严格来源列表和 HTTPS 反向代理。详见 [PRIVACY.md](PRIVACY.md) 和 [SECURITY.md](SECURITY.md)。

## 开发

```bash
npm run check
npm test
npm run build
```

架构和扩展边界见 [ARCHITECTURE.md](ARCHITECTURE.md)，贡献约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 已知边界

- 会议声音采集依赖操作系统和 Chromium 浏览器提供的共享音频能力，需要用户每次明确授权；不同系统和共享目标可用的音频选项可能不同。
- 会议中的远端声音会作为一路混合音频进入 ASR；说话人分离由 ASR 推断，不能保证与腾讯会议的参会者身份一一对应。
- 当前是单用户、本机优先架构，不提供团队账号、权限分级或云同步。
- DOC、DOCX 使用本地抽取文本预览，不能完全还原 Word 排版；PDF 预览更稳定。

## 许可证

[MIT + No Capture (MITNC-1.1)](LICENSE)（[MITNC-1.1](https://github.com/the-shop/mitnc)）。详见 [LICENSE](LICENSE)。
