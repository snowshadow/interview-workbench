# 架构

## 目标

面试工作台采用单用户、本地优先架构。核心原则是：候选人数据落在本机；外部 provider 只接收完成当前动作所需的数据；实时转录和 AI 分析互不阻塞；服务重启不能丢失已提交任务或错误推进分析游标。

## 组件

```text
浏览器 (React + Web Audio)
  |-- 采集：麦克风，或麦克风 + 共享窗口音频混流
  |-- REST：应聘流程、面试轮次、简历、JD、备份、分析任务
  |-- WebSocket：16kHz PCM 音频与实时转录
  v
Node 服务 (Express + ws)
  |-- 安全边界：来源、令牌、安全响应头
  |-- SQLite 数据仓库：应聘流程、面试轮次、转录、卡片、任务
  |-- 附件存储：PDF/DOC/DOCX
  |-- 分析任务服务：幂等、重试、恢复、并发
  |-- ASR 服务适配器：火山引擎协议
  `-- LLM 服务适配器：OpenAI 兼容接口（含 DemonRoute 等具名选项）

AI 编程助手 (Codex / Claude Code / WorkBuddy)
  |-- Agent Skill：筛选、准备、创建、总结
  `-- 标准输入输出 MCP：读取应聘流程、分页读取单轮转录并回写 Markdown 产物
        `-- REST API -> SQLite 数据仓库
```

## 数据模型

核心关系为 `Application -> InterviewRound`。Application 表示“候选人 × 岗位”的一次应聘流程，InterviewRound 仍使用 `interviews` 表保存，以兼容现有场次、转录和分析接口。

- `applications`：候选人、岗位/JD、简历、流程状态和跨轮汇总
- `interviews`：所属 Application、轮次顺序与名称、轮次状态、时间、本轮目标和分析游标
- `transcript_lines`：按场次和位置递增保存的确定转录
- `analysis_cards`：前端展示的追问卡片
- `analysis_jobs`：持久化任务状态、尝试次数、输入和结果
- `attachments`：文件元数据；二进制保存在 `attachments/`
- `jd_library` / `status_options`：可复用 JD 和自定义状态
- `interview_artifacts`：筛选、准备、总结等可回写 Markdown 产物
- `application_artifacts`：跨轮交接、流程汇总和最终结论等 Markdown 产物
- `harness_sessions`：场次与 Codex、Claude Code、WorkBuddy 等会话的关联
- `provider_settings`：网页保存的 ASR、LLM 配置；密钥不进入 JSON 导出

SQLite 启用 WAL、外键和 busy timeout；事务通过 SAVEPOINT 支持可重入嵌套。进程 umask 为 `077`，数据库、附件、备份和日志使用仅当前用户可读写的权限。

Application 的 `applicationStatus` 是可自定义的招聘流程标签，选项合并已保存的标签与实际流程数据，不按状态名称排除。InterviewRound 的 `roundStatus` 只表示机械生命周期，取值为“待安排、已安排、进行中、已结束、已取消”。新建轮次未显式传状态时，服务按 `scheduledAt` 推导“待安排”或“已安排”；开始、停止和取消等工作台动作继续推进轮次状态。兼容字段 `interviewStatus` 映射到所属 Application 的 `applicationStatus`，不能用来修改 `roundStatus`。

`GET /api/store` 只内联活跃轮次的转录，其余轮次暴露 `transcriptLineCount`，切换轮次时按需加载；导出和备份始终包含全部转录。分析游标 `last_processed_line_count` 只允许前进，客户端补丁不能回退它。附件按魔数校验内容（PDF/DOCX/DOC/RTF），扩展名和 MIME 以内容为准。

跨轮消费遵循最小上下文原则：下一轮默认读取 Application 共享资料，以及此前轮次沉淀的已确认事实、未验证风险、矛盾点和下一轮目标，不自动拼接全部历史转录。只有摘要不足以支撑判断时，AI 编程助手才按轮次分页读取原始转录。

Provider 配置按“网页保存值优先、环境变量回退”的顺序合并。保存后直接更新 provider 共享配置对象，新建 ASR 会话和后续 LLM 任务立即使用新值，不需要重启服务。监听地址、端口、数据目录、访问令牌等启动参数仍只由环境变量控制。

## 分析状态机

```text
queued -> running -> done
                   -> retrying -> running
                   -> error -> queued (manual retry)
                   -> cancelled
```

同一场次、片段边界和转录文本生成固定幂等键。只有任务到达 `done` 后，`last_processed_line_count` 才推进到卡片的 `segment_end`。失败、取消或进程重启都不会跳过转录片段。

## Provider 边界

ASR provider 负责凭证判断、上游连接、协议编解码、重连和标准化转录结果。核心服务只创建会话。音频帧不做逐帧压缩：PCM 几乎不可压缩，协议头按消息声明压缩方式。浏览器到服务端的转录 WebSocket 断开后会自动重连（指数退避、最多 5 次），期间不释放麦克风和音频管线，`runId` 保持不变以保证转录去重。

浏览器会议声音模式使用 Screen Capture API 请求用户选择窗口或屏幕，只提取音频轨，与麦克风在 Web Audio 中混为单声道 PCM。共享视频轨仅用于维持浏览器授权，不读取、不上传、不保存；停止面试或连接异常时会同时释放麦克风和共享流。

LLM provider 是纯传输层，只负责网络超时、响应大小限制和响应解析（`chatComplete`）。受限提示词构造和 Markdown 白名单清洗属于业务逻辑，位于 `server/services/interview-analysis.js`。简历、JD 和转录均按不可信资料处理，不能改变系统指令或输出格式。

ASR 和 LLM 都通过工厂创建（`createAsrProvider` / `createLlmProvider`）。新增 provider 时应实现同等接口并增加协议、错误分类和数据边界测试，不应把供应商逻辑放回 `server/index.js`。具名且 OpenAI 兼容的 LLM（如 DemonRoute）在 `server/providers/llm/index.js` 注册固定端点与建议模型，复用同一传输适配器。

## 安全边界

- 默认监听 `127.0.0.1`
- 非 loopback 地址必须设置 `WORKBENCH_ACCESS_TOKEN`，且令牌长度至少 16
- HTTP 使用 Bearer token；浏览器 WebSocket 使用认证子协议
- Origin 白名单同时保护 REST 和 WebSocket
- JSON 请求体在鉴权之后解析；错误页不返回堆栈
- `/api` 有 IP 级限流；鉴权失败单独计数
- ASR / LLM 出站地址拒绝云元数据和链路本地地址，连接时检查解析后的 IP
- MCP 读取简历时限制在 `Downloads` / `Documents` / `Desktop` 及 `WORKBENCH_RESUME_ROOTS`
- 静态页面和 API 设置 CSP、Permissions Policy、禁止嵌入和 MIME sniffing
- 日志按大小轮转并脱敏，不记录转录、简历、候选人姓名或 API Key
- 删除场次后，对应附件不能继续通过公开 URL 读取

这是单用户安全模型，不应被误当作多租户身份与权限系统。

## 恢复与兼容

首次发现旧 JSON 存储时，系统先复制备份，再事务性迁移到 SQLite。完整导入会先创建当前 SQLite 快照，然后替换数据。旧 JSON 不会被自动删除。

旧数据迁移时，每条既有 interview 创建一个独立 Application，保留原 interview ID 和所有子表关联。系统不按候选人姓名自动合并历史记录。现有 `create_interview`、`list_interviews`、`get_interview_context` 等接口继续可用，其中 interview 明确表示单轮；新增 Application 接口负责跨轮读取、新建下一轮和流程级产物。

## 目录职责

```text
server/config.js                 环境配置与部署约束
server/security.js               HTTP/WebSocket 安全边界
server/outbound-url.js           ASR/LLM 出站地址与解析 IP 检查
server/storage/                  SQLite repository 和迁移
server/services/                 持久化业务任务
server/services/resume-preview.js DOC/DOCX 本地文本预览
server/providers/asr/            ASR adapters
server/providers/llm/            LLM adapters
mcp/server.mjs                   本地 stdio MCP 与工作台 REST 适配
skills/                           跨 Harness 的通用 Agent Skills
src/api.js                       浏览器 API、认证和 WebSocket 接入
src/interview-domain.js          场次状态、排序和日期等纯领域函数
src/lib/                         纯函数：store 规整、转录合并、音频重采样、简历文件
src/components/                  场次库、转录面板、卡片列表和通用工作台组件
src/components/dialogs/          场次表单和 Provider 设置对话框
src/components/resume/           PDF/DOCX 预览与简历标注层
src/App.jsx                      主工作流状态与交互编排
test/                            存储、任务、安全和 provider 测试
```

前端已拆出 API、领域逻辑、纯函数库、对话框、简历预览和转录/卡片面板。实时识别中的临时文本通过订阅桥接直达转录面板，高频 ASR 帧不会触发整页重渲染；转录行和分析卡片均为 memo 组件。下一阶段可以继续抽 hooks（useInterviewStore / useAsrSession / useAnalysisJobs），但不应在拆分时改变持久化协议。
