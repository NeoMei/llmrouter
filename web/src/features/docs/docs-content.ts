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
export const DOCS_LANGUAGES = [
  'zhCN',
  'en',
  'fr',
  'ru',
  'ja',
  'vi',
  'zhTW',
] as const

export type DocsLanguage = (typeof DOCS_LANGUAGES)[number]

/**
 * Map the site-wide interface language (i18next code) onto the docs content
 * language. Every interface language has a dedicated content variant; only an
 * unrecognised/missing value falls back to English.
 */
export function docsLanguageForInterface(
  interfaceLanguage: string | undefined
): DocsLanguage {
  const code = interfaceLanguage ?? ''
  return DOCS_LANGUAGES.includes(code as DocsLanguage)
    ? (code as DocsLanguage)
    : 'en'
}

export type DocsLink = {
  href: '/keys' | '/pricing' | '/store' | '/models'
  label: string
}

export type DocsAgent = {
  name: 'Codex CLI/Desktop' | 'Claude Code' | 'OpenCode' | 'Continue' | 'Aider'
  detail: string
}

export type DocsSection = {
  id:
    | 'start'
    | 'get-token'
    | 'connection-address'
    | 'choose-model'
    | 'configure-agent'
    | 'verify'
    | 'troubleshooting'
  title: string
  body: string
  links: DocsLink[]
  agents?: DocsAgent[]
}

export type DocsContent = {
  title: string
  introduction: string
  sections: DocsSection[]
}

export const docsContent: Record<DocsLanguage, DocsContent> = {
  zhCN: {
    title: '连接 LLMRouter Agent',
    introduction: '使用 Token 将常用 Agent 连接到 LLMRouter。',
    sections: [
      {
        id: 'start',
        title: '开始',
        body: '准备一个 LLMRouter Token、连接地址和要使用的模型名称。',
        links: [],
      },
      {
        id: 'get-token',
        title: '获取 Token',
        body: '前往归一（UniHub）购买按量 Token 积分包或订阅套餐，签发以 uh_live_ 开头的万流专属 API Key 并妥善保管。',
        links: [
          { href: '/keys', label: 'Token 管理（签发 uh_live_ Key）' },
          { href: '/store', label: '购买 Token 套餐 / 积分包' },
        ],
      },
      {
        id: 'connection-address',
        title: '连接地址',
        body: '在 Agent 的连接设置中使用下方的 API 地址。',
        links: [],
      },
      {
        id: 'choose-model',
        title: '选择模型',
        body: '在同源模型目录或运行下方的连接检查，查看当前 Token 可用的已定价模型。将返回的模型 ID 填入 Agent。',
        links: [{ href: '/models', label: '查看同源模型目录与价格' }],
      },
      {
        id: 'configure-agent',
        title: '配置 Agent',
        body: '在 Agent 设置中填入 Token、连接地址和模型名称。',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              '配置 OpenAI 兼容提供方，填入连接地址和 Token，使用 Responses API。',
          },
          {
            name: 'Claude Code',
            detail:
              '将 ANTHROPIC_BASE_URL 设为站点地址，使用 Token 和已配置的 Claude 模型。',
          },
          { name: 'OpenCode', detail: '在提供方设置中填写连接信息。' },
          { name: 'Continue', detail: '在模型配置中填写连接信息。' },
          { name: 'Aider', detail: '在启动配置中填写连接信息。' },
        ],
      },
      {
        id: 'verify',
        title: '验证连接',
        body: '在 Agent 中发起一次简短请求；成功返回即表示连接可用。',
        links: [],
      },
      {
        id: 'troubleshooting',
        title: '故障排查',
        body: '检查 Token、连接地址和模型名称是否一致；必要时重新保存配置后再试。',
        links: [],
      },
    ],
  },
  en: {
    title: 'Connect an LLMRouter Agent',
    introduction: 'Use a Token to connect your preferred Agent to LLMRouter.',
    sections: [
      {
        id: 'start',
        title: 'Start',
        body: 'Prepare an LLMRouter Token, connection address, and model name.',
        links: [],
      },
      {
        id: 'get-token',
        title: 'Get a Token',
        body: 'Purchase a pay-as-you-go Token credit pack or subscription on UniHub, then issue and safeguard your uh_live_ API Key.',
        links: [
          { href: '/keys', label: 'Manage Tokens (uh_live_)' },
          { href: '/store', label: 'Buy Token Packs & Plans' },
        ],
      },
      {
        id: 'connection-address',
        title: 'Connection address',
        body: 'Use the Base URL below in your Agent connection settings.',
        links: [],
      },
      {
        id: 'choose-model',
        title: 'Choose a model',
        body: 'Browse the live model catalog or run the connection check below to list the models available to your Token, then enter a returned model ID in your Agent.',
        links: [{ href: '/models', label: 'View Live Models & Pricing' }],
      },
      {
        id: 'configure-agent',
        title: 'Configure an Agent',
        body: 'Enter the Token, connection address, and model name in your Agent settings.',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              'Configure an OpenAI-compatible provider with the Base URL and Token. Use the Responses API.',
          },
          {
            name: 'Claude Code',
            detail:
              'Set ANTHROPIC_BASE_URL to the site origin and use your Token with a configured Claude model.',
          },
          {
            name: 'OpenCode',
            detail: 'Enter the connection details in provider settings.',
          },
          {
            name: 'Continue',
            detail: 'Enter the connection details in model settings.',
          },
          {
            name: 'Aider',
            detail: 'Enter the connection details in startup configuration.',
          },
        ],
      },
      {
        id: 'verify',
        title: 'Verify',
        body: 'Send a short request in the Agent. A successful response confirms the connection.',
        links: [],
      },
      {
        id: 'troubleshooting',
        title: 'Troubleshooting',
        body: 'Check that the Token, connection address, and model name match; save the settings again if needed.',
        links: [],
      },
    ],
  },
  fr: {
    title: 'Connecter un agent LLMRouter',
    introduction: 'Utilisez un Token pour connecter votre agent à LLMRouter.',
    sections: [
      {
        id: 'start',
        title: 'Démarrage',
        body: 'Préparez un Token LLMRouter, une adresse de connexion et le nom du modèle à utiliser.',
        links: [],
      },
      {
        id: 'get-token',
        title: 'Obtenir un Token',
        body: 'Connectez-vous pour créer ou gérer un Token, puis conservez-le en lieu sûr.',
        links: [{ href: '/keys', label: 'Gérer les Tokens' }],
      },
      {
        id: 'connection-address',
        title: 'Adresse de connexion',
        body: 'Utilisez l’URL ci-dessous dans les paramètres de connexion de votre agent.',
        links: [],
      },
      {
        id: 'choose-model',
        title: 'Choisir un modèle',
        body: 'Lancez le test de connexion ci-dessous pour lister les modèles accessibles avec votre Token, puis saisissez dans votre Agent un identifiant de modèle renvoyé.',
        links: [],
      },
      {
        id: 'configure-agent',
        title: 'Configurer un agent',
        body: 'Saisissez le Token, l’adresse de connexion et le nom du modèle dans les paramètres de l’agent.',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              'Configurez un fournisseur compatible OpenAI avec l’URL et le Token. Utilisez l’API Responses.',
          },
          {
            name: 'Claude Code',
            detail:
              'Définissez ANTHROPIC_BASE_URL sur l’origine du site et utilisez votre Token avec un modèle Claude configuré.',
          },
          {
            name: 'OpenCode',
            detail:
              'Saisissez les informations de connexion dans les paramètres du fournisseur.',
          },
          {
            name: 'Continue',
            detail:
              'Saisissez les informations de connexion dans les paramètres du modèle.',
          },
          {
            name: 'Aider',
            detail:
              'Saisissez les informations de connexion dans la configuration de démarrage.',
          },
        ],
      },
      {
        id: 'verify',
        title: 'Vérifier',
        body: "Envoyez une requête courte dans l'agent. Une réponse valide confirme la connexion.",
        links: [],
      },
      {
        id: 'troubleshooting',
        title: 'Dépannage',
        body: "Vérifiez que le Token, l'adresse de connexion et le nom du modèle correspondent ; enregistrez à nouveau les paramètres si nécessaire.",
        links: [],
      },
    ],
  },
  ru: {
    title: 'Подключение агента LLMRouter',
    introduction:
      'Используйте Token для подключения вашего агента к LLMRouter.',
    sections: [
      {
        id: 'start',
        title: 'Начало работы',
        body: 'Подготовьте Token LLMRouter, адрес подключения и имя модели.',
        links: [],
      },
      {
        id: 'get-token',
        title: 'Получить Token',
        body: 'Войдите, чтобы создать или управлять Token, и храните его в безопасности.',
        links: [{ href: '/keys', label: 'Управление Token' }],
      },
      {
        id: 'connection-address',
        title: 'Адрес подключения',
        body: 'Укажите базовый URL ниже в настройках подключения агента.',
        links: [],
      },
      {
        id: 'choose-model',
        title: 'Выбор модели',
        body: 'Выполните проверку подключения ниже, чтобы узнать, какие модели доступны с вашим токеном. Укажите полученный идентификатор модели в настройках Agent.',
        links: [],
      },
      {
        id: 'configure-agent',
        title: 'Настройка агента',
        body: 'Укажите Token, адрес подключения и имя модели в настройках агента.',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              'Настройте провайдера, совместимого с OpenAI, указав URL и Token. Используйте API Responses.',
          },
          {
            name: 'Claude Code',
            detail:
              'Укажите адрес сайта в ANTHROPIC_BASE_URL и используйте Token с настроенной моделью Claude.',
          },
          {
            name: 'OpenCode',
            detail: 'Введите данные подключения в настройках провайдера.',
          },
          {
            name: 'Continue',
            detail: 'Введите данные подключения в настройках модели.',
          },
          {
            name: 'Aider',
            detail: 'Введите данные подключения в конфигурации запуска.',
          },
        ],
      },
      {
        id: 'verify',
        title: 'Проверка',
        body: 'Отправьте короткий запрос в агенте. Успешный ответ подтверждает подключение.',
        links: [],
      },
      {
        id: 'troubleshooting',
        title: 'Устранение неполадок',
        body: 'Проверьте, что Token, адрес подключения и имя модели совпадают; при необходимости сохраните настройки заново.',
        links: [],
      },
    ],
  },
  ja: {
    title: 'LLMRouter エージェントを接続',
    introduction:
      'Token を使って、お使いのエージェントを LLMRouter に接続します。',
    sections: [
      {
        id: 'start',
        title: 'はじめに',
        body: 'LLMRouter Token、接続アドレス、使用するモデル名を用意します。',
        links: [],
      },
      {
        id: 'get-token',
        title: 'Token を取得',
        body: 'サインインして Token を作成・管理し、安全に保管してください。',
        links: [{ href: '/keys', label: 'Token 管理' }],
      },
      {
        id: 'connection-address',
        title: '接続アドレス',
        body: 'エージェントの接続設定で以下の Base URL を使用します。',
        links: [],
      },
      {
        id: 'choose-model',
        title: 'モデルを選択',
        body: '下の接続確認を実行して、Token で利用できるモデルの一覧を取得し、返されたモデル ID をエージェントに入力します。',
        links: [],
      },
      {
        id: 'configure-agent',
        title: 'エージェントを設定',
        body: 'エージェント設定に Token、接続先、モデル名を入力します。',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              'Base URL と Token を使って OpenAI 互換プロバイダーを設定し、Responses API を使用します。',
          },
          {
            name: 'Claude Code',
            detail:
              'ANTHROPIC_BASE_URL にサイトのオリジンを設定し、設定済みの Claude モデルと Token を使用します。',
          },
          {
            name: 'OpenCode',
            detail: 'プロバイダー設定に接続情報を入力します。',
          },
          {
            name: 'Continue',
            detail: 'モデル設定に接続情報を入力します。',
          },
          {
            name: 'Aider',
            detail: '起動設定に接続情報を入力します。',
          },
        ],
      },
      {
        id: 'verify',
        title: '確認',
        body: 'エージェントで短いリクエストを送信します。成功した応答が接続を確認します。',
        links: [],
      },
      {
        id: 'troubleshooting',
        title: 'トラブルシューティング',
        body: 'Token、接続アドレス、モデル名が一致しているか確認します。必要に応じて設定を再保存してください。',
        links: [],
      },
    ],
  },
  vi: {
    title: 'Kết nối tác nhân LLMRouter',
    introduction: 'Sử dụng Token để kết nối tác nhân của bạn với LLMRouter.',
    sections: [
      {
        id: 'start',
        title: 'Bắt đầu',
        body: 'Chuẩn bị Token LLMRouter, địa chỉ kết nối và tên mô hình.',
        links: [],
      },
      {
        id: 'get-token',
        title: 'Lấy Token',
        body: 'Đăng nhập để tạo hoặc quản lý Token, rồi giữ nó an toàn.',
        links: [{ href: '/keys', label: 'Quản lý Token' }],
      },
      {
        id: 'connection-address',
        title: 'Địa chỉ kết nối',
        body: 'Dùng Base URL bên dưới trong cài đặt kết nối của tác nhân.',
        links: [],
      },
      {
        id: 'choose-model',
        title: 'Chọn mô hình',
        body: 'Chạy kiểm tra kết nối bên dưới để liệt kê các mô hình mà Token của bạn có thể truy cập, rồi nhập một ID mô hình trả về vào Agent.',
        links: [],
      },
      {
        id: 'configure-agent',
        title: 'Cấu hình tác nhân',
        body: 'Nhập Token, địa chỉ kết nối và tên mô hình trong cài đặt tác nhân.',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              'Thiết lập nhà cung cấp tương thích OpenAI bằng Base URL và Token. Sử dụng API Responses.',
          },
          {
            name: 'Claude Code',
            detail:
              'Đặt ANTHROPIC_BASE_URL thành địa chỉ gốc của trang và dùng Token với mô hình Claude đã cấu hình.',
          },
          {
            name: 'OpenCode',
            detail: 'Nhập thông tin kết nối trong cài đặt nhà cung cấp.',
          },
          {
            name: 'Continue',
            detail: 'Nhập thông tin kết nối trong cài đặt mô hình.',
          },
          {
            name: 'Aider',
            detail: 'Nhập thông tin kết nối trong cấu hình khởi động.',
          },
        ],
      },
      {
        id: 'verify',
        title: 'Xác minh',
        body: 'Gửi một yêu cầu ngắn trong tác nhân. Phản hồi thành công xác nhận kết nối.',
        links: [],
      },
      {
        id: 'troubleshooting',
        title: 'Khắc phục sự cố',
        body: 'Kiểm tra xem Token, địa chỉ kết nối và tên mô hình có khớp không; lưu lại cài đặt nếu cần.',
        links: [],
      },
    ],
  },
  zhTW: {
    title: '連接 LLMRouter Agent',
    introduction: '使用 Token 將常用 Agent 連接到 LLMRouter。',
    sections: [
      {
        id: 'start',
        title: '開始',
        body: '準備一個 LLMRouter Token、連接地址和要使用的模型名稱。',
        links: [],
      },
      {
        id: 'get-token',
        title: '取得 Token',
        body: '登入後建立或管理 Token，並妥善保管它。',
        links: [{ href: '/keys', label: 'Token 管理' }],
      },
      {
        id: 'connection-address',
        title: '連接地址',
        body: '在 Agent 的連線設定中使用下方的 API 位址。',
        links: [],
      },
      {
        id: 'choose-model',
        title: '選擇模型',
        body: '執行下方的連線檢查，查看目前 Token 可用的模型。將傳回的模型 ID 填入 Agent。',
        links: [],
      },
      {
        id: 'configure-agent',
        title: '設定 Agent',
        body: '在 Agent 設定中填入 Token、連線地址與模型名稱。',
        links: [],
        agents: [
          {
            name: 'Codex CLI/Desktop',
            detail:
              '設定 OpenAI 相容供應商，填入連線地址和 Token，使用 Responses API。',
          },
          {
            name: 'Claude Code',
            detail:
              '將 ANTHROPIC_BASE_URL 設為網站位址，使用 Token 和已設定的 Claude 模型。',
          },
          { name: 'OpenCode', detail: '在提供方設定中填寫連接資訊。' },
          { name: 'Continue', detail: '在模型設定中填寫連接資訊。' },
          { name: 'Aider', detail: '在啟動設定中填寫連接資訊。' },
        ],
      },
      {
        id: 'verify',
        title: '驗證連接',
        body: '在 Agent 中發起一次簡短請求；成功回傳即表示連接可用。',
        links: [],
      },
      {
        id: 'troubleshooting',
        title: '故障排除',
        body: '檢查 Token、連接地址和模型名稱是否一致；必要時重新儲存設定後再試。',
        links: [],
      },
    ],
  },
}
