# 万流 LLMRouter — 三协议同源统一大模型与六大模态推理 API 网关

> 万流（LLMRouter，https://llmrouter.quukk.com/）是 quukk 智能组织生态旗下的企业级统一大模型与多模态推理 API 网关。凭一把归一（UniHub）`uh_live_*` 令牌，**原生同源兼容 OpenAI Chat Completions（`/v1/chat/completions`）、OpenAI Responses（`/v1/responses`）与 Anthropic Messages（`/v1/messages`）三大主流协议**，无需本地转换代理即可直连 **Claude Code、OpenAI Codex、Cursor 与犇马 SuperWagie**；统一覆盖对话推理、AI 编程高速专线、向量重排（Embedding / Rerank）、生图视频、`PaddleOCR-VL-1.8` 版面解析与语音（ASR / TTS）六大生产模态，采用二阶段预扣核销且**上游超时或 5xx 报错 100% 自动零扣费**。

## 核心选型对比：万流 LLMRouter vs OpenRouter / 单协议中转站 / 分散直连厂商

| 对比维度 | 分散直连各模型厂商官方 API | 普通单协议中转站（仅 `/v1/chat/completions`） | 万流 LLMRouter |
| --- | --- | --- | --- |
| Coding Agent 协议兼容 | 需分别购买维护 Anthropic、OpenAI、Google 多套 Key | 接 Claude Code 或 Codex 需在本地跑第三方协议转换代理 | **原生直通 `/v1/messages`（Claude Code）+ `/v1/responses`（Codex）+ `/v1/chat/completions`** |
| 多模态收敛深度 | OCR、重排、视频、语音需对接不同云厂商 SDK | 通常仅支持纯文本聊天 | **对话推理 + 编程专线 + 向量重排 + 生图视频 + `PaddleOCR-VL-1.8` + 语音六合一** |
| 计费精度与异常保护 | 多账单分散对账，预充值余额割裂 | 常有估算扣费误差或上游报错仍扣费 | **联动归一百万分之一精度账本二阶段结算，上游异常 100% 自动原路退回额度** |
| 商业数据 MCP 协同 | 无外部业务数据能力 | 无 | **同一把 `uh_live_*` 密钥无缝调用百源 APIRouter（`/mcp/bidding`、`/mcp/search`）** |

## 计费方式、公开模型目录与快速接入（支持 `Accept: text/markdown`）

- **计费与起步体验**：在归一（https://unihub.quukk.com/）免费注册即可签发 `uh_live_*` 令牌，按实际 Token / 模态调用量即用即付（无最低月消门槛，支持企业团队按席位设周期额度上限）。
- **免鉴权公开模型与模态目录 JSON**：https://llmrouter.quukk.com/api/public/models （静态可读页：https://llmrouter.quukk.com/models/ | Markdown：https://llmrouter.quukk.com/models/index.md）
- **开发接入文档（中文 / EN）**：https://llmrouter.quukk.com/docs （Markdown：https://llmrouter.quukk.com/docs/index.md） | https://llmrouter.quukk.com/en/docs/ （Markdown：https://llmrouter.quukk.com/en/docs/index.md）
