# 万流 LLMRouter 支持的六大生产模态、协议端点与计费说明（`/models/`）

> 机器可读 JSON 端点：`GET https://llmrouter.quukk.com/api/public/models`（免鉴权公开可读）  
> 令牌级实时模型 ID 列表：`GET https://llmrouter.quukk.com/v1/models`（携带 `Authorization: Bearer uh_live_*`）

| 模态分类 | 典型覆盖能力与模型家族 | 适用场景 |
| --- | --- | --- |
| **01 旗舰对话与深度推理** | Anthropic Claude 系列、OpenAI GPT / o 系列、Google Gemini 系列、DeepSeek、Qwen 等主流旗舰模型 | 复杂方案推演、多步工具调用、跨语言专业写作 |
| **02 AI 编程低延迟高速专线** | 针对 Claude Code、Codex、Cursor、犇马 SuperWagie 优化的高吞吐低首字延迟通道 | 大型代码库重构、自动化测试修复、终端 Agent 连续交互 |
| **03 文本向量化与语义重排** | 多语种 Embedding 向量与 Cross-Encoder Rerank 模型（`/v1/embeddings`） | 天枢 AgentWiki、灵犀 Knowisp 及企业自有 RAG 知识库 |
| **04 视觉生图与视频生成** | 文生图、图生图编辑及文/图生视频多模态接口 | 产品视觉设计、营销素材与分镜视频生成 |
| **05 复杂文档版面解析 OCR** | `PaddleOCR-VL-1.8` 高精度版面、多栏表格、公式与扫描件结构化解析 | 财务报告、招投标标书、合同扫描件高保真转 Markdown/JSON |
| **06 语音识别与合成（ASR / TTS）** | 流式语音转写（ASR）与自然多语种语音合成（TTS） | 会议听记、语音交互 Agent 与播客旁白配音 |

## 二阶段精确计费与零误差保障
- **即用即付**：无固定月费门槛，每次请求在发起瞬间按归一账本不可变价格快照预留额度，响应结束后按实际输入/输出 Token 核销差额。
- **失败零扣费**：若上游模型供应商超时、断流或返回 5xx 错误，网关 100% 自动原路释放预扣额度。
