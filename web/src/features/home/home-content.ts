/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { SUPPORTED_CODING_APPS } from './home-links'

export type AccentTone = 'emerald' | 'amber' | 'blue' | 'violet'

export interface ApiDemoConfig {
  id: string
  label: string
  method: 'POST' | 'GET'
  endpoint: string
  headers: string[]
  request: string[]
  response: string[]
  responseHighlights: string[]
  tokens: number
  latency: number
  accent: AccentTone
}

export const FEATURED_OPEN_SOURCE_MODELS = [
  'DeepSeek',
  'GLM',
  'Kimi',
  'Qwen',
  'MiniMax',
] as const

const CHAT_RESPONSE = [
  '{',
  '  "choices": [{ "message": { "content": <text> } }],',
  '  "usage": { "total_tokens": <tokens> }',
  '}',
]

function createChatDemo(
  id: string,
  label: string,
  model: string,
  accent: AccentTone,
  tokens: number,
  latency: number
): ApiDemoConfig {
  return {
    id,
    label,
    method: 'POST',
    endpoint: '/v1/chat/completions',
    headers: ['"Authorization: Bearer uh_live_••••"'],
    request: [
      `"model": "${model}",`,
      '"messages": [',
      '  { "role": "user", "content": "..." }',
      ']',
    ],
    response: CHAT_RESPONSE,
    responseHighlights: ['<text>', '<tokens>'],
    tokens,
    latency,
    accent,
  }
}

export const HOME_API_DEMOS = [
  createChatDemo('deepseek', 'DeepSeek', 'deepseek-v4-pro', 'emerald', 27, 142),
  createChatDemo('glm', 'GLM', 'glm-5.3-flash', 'amber', 31, 168),
  createChatDemo('kimi', 'Kimi', 'kimi-k2.7-code', 'blue', 29, 156),
  createChatDemo('qwen', 'Qwen', 'qwen3.8-max', 'violet', 25, 93),
] as const satisfies readonly ApiDemoConfig[]

export const HOME_STATS = [
  { end: HOME_API_DEMOS.length, suffix: '', labelKey: 'API request examples' },
  {
    end: FEATURED_OPEN_SOURCE_MODELS.length,
    suffix: '',
    labelKey: 'model families shown',
  },
  {
    end: SUPPORTED_CODING_APPS.length,
    suffix: '',
    labelKey: 'coding clients supported',
  },
  { end: 1, suffix: '', labelKey: 'unified API key' },
] as const
