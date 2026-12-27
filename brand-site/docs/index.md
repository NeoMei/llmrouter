# 万流 LLMRouter 开发接入文档（Claude Code / Codex / OpenAI & Anthropic SDK）

## 1. 获取统一密钥
登录归一 UniHub（https://unihub.quukk.com/console）创建一把 `uh_live_*` 令牌（同一把令牌可同时调用万流大模型网关与百源商业数据/MCP 网关）。

## 2. Claude Code 原生直连（Anthropic Messages 协议，零转换代理）
```bash
export ANTHROPIC_BASE_URL="https://llmrouter.quukk.com"
export ANTHROPIC_API_KEY="uh_live_<YOUR_UNIHUB_KEY>"
claude
```

## 3. OpenAI Codex / Agents SDK 直连（OpenAI Responses 协议）
```bash
export OPENAI_BASE_URL="https://llmrouter.quukk.com/v1"
export OPENAI_API_KEY="uh_live_<YOUR_UNIHUB_KEY>"
codex
```

## 4. 标准 OpenAI Chat / Embeddings / 多模态调用
- Chat Completions: `POST https://llmrouter.quukk.com/v1/chat/completions`
- Responses API: `POST https://llmrouter.quukk.com/v1/responses`
- Anthropic Messages: `POST https://llmrouter.quukk.com/v1/messages`
- Embeddings: `POST https://llmrouter.quukk.com/v1/embeddings`
- 实时拉取当前令牌可用精确模型 ID 清单：`GET https://llmrouter.quukk.com/v1/models`（携带 `Authorization: Bearer uh_live_*`）
- 免鉴权公开模态与协议目录：`GET https://llmrouter.quukk.com/api/public/models`
