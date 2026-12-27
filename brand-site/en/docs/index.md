# Wanliu LLMRouter Developer Integration Guide

1. **Issue a Unified Token**: Sign in at `https://unihub.quukk.com/` to mint a `uh_live_*` token.
2. **Claude Code (Native Anthropic Messages `/v1/messages`)**:
   ```bash
   export ANTHROPIC_BASE_URL="https://llmrouter.quukk.com"
   export ANTHROPIC_API_KEY="uh_live_<YOUR_UNIHUB_KEY>"
   ```
3. **OpenAI Codex & SDKs (`/v1/responses` & `/v1/chat/completions`)**:
   ```bash
   export OPENAI_BASE_URL="https://llmrouter.quukk.com/v1"
   export OPENAI_API_KEY="uh_live_<YOUR_UNIHUB_KEY>"
   ```
4. **Model Discovery**: Unauthenticated catalog summary at `GET https://llmrouter.quukk.com/api/public/models`; live per-token model IDs at `GET https://llmrouter.quukk.com/v1/models`.
