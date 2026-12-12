/* 万流 LLMRouter — 100% 同源一站式认证、API Key 签发、扫码充值与模型账单客户端 */
(function () {
  'use strict';

  var APP_ID = 'b4e9c210-6f3a-4d8e-9a12-7c5f80e319ab';
  var API_BASE = (window.__LLMROUTER_UNIHUB_API_BASE__ || '/api/unihub').replace(/\/+$/, '');
  var TOKEN_KEY = 'llmrouter_unihub_token_v1';
  var REF_KEY = 'unihub_partner_ref';
  var IS_EN = /^en\b/i.test(document.documentElement.lang || '') || /^\/en(\/|$)/.test(window.location.pathname);
  var CONSOLE_PATH = IS_EN ? '/en/console/' : '/console/';

  /* ── Bilingual Copy Dictionary ── */
  var L = IS_EN ? {
    brandTag: 'Wanliu LLMRouter × UniHub Unified Identity & Ledger',
    signIn: 'Sign In',
    signUp: 'Create Account',
    signOut: 'Sign Out',
    console: 'Console',
    issueKeyCta: 'Issue API Key',
    pwdLogin: 'Password',
    codeLogin: 'Verification Code',
    forgotPwd: 'Forgot password?',
    backToLogin: '← Back to Sign In',
    resetPwdTitle: 'Reset Password',
    resetPwdSub: 'Verify your email or phone via code and set a new password right here.',
    authModalTitleKey: 'Sign in to Issue API Key Instantly',
    authModalTitleLogin: 'Sign in to Wanliu LLMRouter',
    authModalSub: 'Sign in right here with your UniHub account (shared across SuperWagie & AgentWiki). Issued uh_live_* keys, wallet balance, and credits sync live with UniHub — zero external redirects.',
    emailOrUser: 'Email Address',
    emailPlaceholder: 'you@company.com',
    phoneOrEmail: 'Phone Number or Email',
    phoneOrEmailPh: '13800138000 or you@company.com',
    password: 'Password',
    newPassword: 'New Password (min 8 chars)',
    passwordPh: 'Enter password',
    newPasswordPh: 'At least 8 characters',
    verifyCode: '6-Digit Verification Code',
    verifyCodePh: 'Enter 6-digit code',
    sendCode: 'Send Code',
    resendIn: 'Resend in {s}s',
    referralLabel: 'Partner / Referral Code (Optional)',
    referralPh: 'Optional 6-16 char code',
    submitLogin: 'Sign In & Continue',
    submitCodeLogin: 'Verify & Sign In',
    submitRegister: 'Verify & Create Account',
    submitReset: 'Reset Password',
    pwdResetOk: 'Password reset complete! Please sign in with your new password.',
    chooseAccountTitle: 'Select Billing Workspace',
    chooseAccountSub: 'Choose which personal or enterprise workspace will own issued API keys and credits.',
    personalKind: 'Personal',
    enterpriseKind: 'Enterprise',
    mfaTitle: 'Two-Factor Verification',
    mfaSub: 'Enter the verification code from your authenticator app or backup code.',
    mfaCodePh: '6-digit TOTP or backup code',
    mfaSubmit: 'Verify MFA',
    quickKeyTitle: 'One-Stop API Key Issuance',
    quickKeySub: 'Mint a uh_live_* token directly on llmrouter.quukk.com and plug into any AI coding agent.',
    keyNamePh: 'Key label (e.g. Claude-Code, SuperWagie, Prod-Server)',
    mintBtn: '+ Issue New API Key',
    minting: 'Issuing...',
    onlyOnce: 'Shown only once — copy and store securely',
    copyKey: 'Copy API Key',
    copied: '✓ Copied',
    fillQuickstart: 'Fill into Page Snippets ↓',
    testModelsBtn: 'Test /v1/models Live',
    testingModels: 'Testing...',
    openFullConsole: 'Open Full Console →',
    yourActiveKeys: 'Your Active API Keys',
    noKeysYet: 'No API keys issued yet. Click "+ Issue New API Key" above to create your first uh_live_* key in 1 second.',
    creditsUnit: 'Credits',
    availCredits: 'Available Credits',
    heldCredits: 'In-Flight Held',
    walletBalance: 'Wallet Cash Balance',
    activePlan: 'Active Subscription',
    noActivePlan: 'Pay-as-you-go (No monthly fee)',
    topUpBtn: 'WeChat / Alipay Top-Up',
    switchWorkspace: 'Switch Workspace',
    rotateBtn: 'Rotate',
    revokeBtn: 'Revoke',
    confirmRotate: 'Rotate this API key? A new uh_live_* key will be generated and the old key will stop working immediately.',
    confirmRevoke: 'Revoke this API key permanently? Requests using it will immediately receive 401.',
    statusActive: 'Active',
    statusRevoked: 'Revoked',
    neverUsed: 'Never',
    topupModalTitle: 'Wallet QR Top-Up',
    topupModalSub: 'Scan with WeChat Pay or Alipay. Credits or pending package purchases settle automatically upon payment.',
    wechatPay: 'WeChat Pay',
    alipay: 'Alipay',
    customAmount: 'Amount (CNY ¥)',
    generateQr: 'Generate Payment QR',
    waitingScan: 'Waiting for payment scan… Auto-detecting status',
    paidSuccess: '✓ Payment received! Updating balance & completing order…',
    shortfallNotice: 'Package price exceeds current wallet balance. Scan below to top up the exact difference ({amt}) and auto-complete purchase.',
    buyNow: 'Buy Now',
    upgradeNow: 'Upgrade Plan',
    signInToBuy: 'Sign In to Purchase',
    memberPrice: 'Subscriber {p}',
    validDays: '{d} days valid',
    qtyLabel: 'Quantity',
    autoRenewLabel: 'Auto-renew before expiry',
    packSection: 'Pay-As-You-Go Credit Packs',
    subSection: 'Monthly / Annual Subscriptions & Seats',
    personalPreview: 'Personal Plans',
    enterprisePreview: 'Enterprise Plans',
    allOps: 'All Modalities',
    searchModelsPh: 'Filter by model ID or operation (e.g. deepseek, kimi, ocr, embedding)...',
    modelsCount: '{n} live models online',
    refreshBtn: 'Refresh',
    callsTotal: 'Recent API Calls',
    callsSettled: 'Settled Calls',
    cashToppedUp: 'Total Topped Up',
    cashSpent: 'Total Spent',
    noUsageYet: 'No API call records yet. Issue an API key and call /v1/chat/completions or /v1/messages to see real-time hold & settlement records.',
    errInvalidCreds: 'Incorrect account or password. Please verify and try again.',
    errInvalidCode: 'Incorrect verification code. Please check and try again.',
    errExpiredCode: 'Verification code expired. Please send a new code.',
    errConflict: 'This email or phone is already registered. Please switch to Sign In.',
    errNotFound: 'Account not found. Please check or create a new account.',
    errPwdPolicy: 'Password must be at least 8 characters and avoid simple sequences or personal info.',
    errRefInvalid: 'Invalid referral code. Please check or leave blank.',
    errRateLimit: 'Too many attempts. Please wait a moment and try again.',
    errSeatRequired: 'An active enterprise seat is required in this workspace. Switch to your Personal account or purchase enterprise seats first.',
    errGeneric: 'Request failed. Please retry in a moment.',
    errInputRequired: 'Please complete the required fields first.',
    codeSentNotice: 'Verification code sent to {id}. Please check your inbox or SMS.'
  } : {
    brandTag: '万流 LLMRouter × 归一 UniHub 统一身份与账本底座',
    signIn: '登录',
    signUp: '免费注册',
    signOut: '退出',
    console: '控制台',
    issueKeyCta: '签发 API Key',
    pwdLogin: '密码登录',
    codeLogin: '验证码登录',
    forgotPwd: '忘记密码？',
    backToLogin: '← 返回登录',
    resetPwdTitle: '找回并重置密码',
    resetPwdSub: '通过手机短信或邮箱验证码直接重置密码，全程无需离开万流。',
    authModalTitleKey: '登录或注册后即刻签发 API Key',
    authModalTitleLogin: '登录万流 LLMRouter',
    authModalSub: '直接使用您的归一（UniHub）账号在站内登录（与 SuperWagie / AgentWiki 通用），免跳转签发 uh_live_* 密钥，密钥与额度在 UniHub 实时双向同步。',
    emailOrUser: '邮箱地址',
    emailPlaceholder: 'you@company.com',
    phoneOrEmail: '手机号或邮箱',
    phoneOrEmailPh: '输入手机号（如 13800138000）或邮箱',
    password: '登录密码',
    newPassword: '设置密码（至少 8 位）',
    passwordPh: '请输入密码',
    newPasswordPh: '至少 8 位字符，勿与账号完全相同',
    verifyCode: '6 位验证码',
    verifyCodePh: '输入收到的 6 位验证码',
    sendCode: '发送验证码',
    resendIn: '{s}s 后重发',
    referralLabel: '合作伙伴 / 邀请码（选填）',
    referralPh: '选填 6-16 位字母数字邀请码',
    submitLogin: '立即登录',
    submitCodeLogin: '验证并登录',
    submitRegister: '验证并完成注册',
    submitReset: '确认重置密码',
    pwdResetOk: '密码已成功重置，请使用新密码直接登录。',
    chooseAccountTitle: '选择要进入的计费账户空间',
    chooseAccountSub: '选择签发 API Key 与扣减积分所归属的个人账户或企业团队空间：',
    personalKind: '个人账户',
    enterpriseKind: '企业空间',
    mfaTitle: '两步安全验证 (MFA)',
    mfaSub: '请输入身份验证器（TOTP）动态口令或备用恢复码：',
    mfaCodePh: '6 位动态验证码或恢复码',
    mfaSubmit: '确认验证',
    quickKeyTitle: '站内极速签发 API Key',
    quickKeySub: '当前已在 llmrouter.quukk.com 同源登录，一键签发 uh_live_* 令牌直连任意智能体。',
    keyNamePh: '密钥备注名称（如 Claude-Code、SuperWagie、生产后端）',
    mintBtn: '+ 立即签发新 API Key',
    minting: '正在签发…',
    onlyOnce: '明文仅展示一次，请立即复制保存',
    copyKey: '一键复制密钥',
    copied: '✓ 已复制',
    fillQuickstart: '一键填入本页接入代码 ↓',
    testModelsBtn: '在线测试 /v1/models 连通性',
    testingModels: '连通性验证中…',
    openFullConsole: '进入完整控制台（套餐 / 充值 / 账单）→',
    yourActiveKeys: '当前有效密钥列表',
    noKeysYet: '暂未签发密钥。点击上方「+ 立即签发新 API Key」，1 秒生成您的专属 uh_live_* 令牌。',
    creditsUnit: '积分',
    availCredits: '可用积分余额',
    heldCredits: '调用预占冻结中',
    walletBalance: '现金钱包余额',
    activePlan: '当前生效订阅',
    noActivePlan: '按量即买即用（免月租）',
    topUpBtn: '微信 / 支付宝扫码充值',
    switchWorkspace: '切换账户空间',
    rotateBtn: '轮换',
    revokeBtn: '吊销',
    confirmRotate: '确认轮换该密钥？系统将立即签发一枚新 uh_live_* 密钥，旧密钥即刻失效。',
    confirmRevoke: '确认永久吊销该密钥？吊销后使用该密钥的请求将立即返回 401。',
    statusActive: '有效',
    statusRevoked: '已吊销',
    neverUsed: '尚未使用',
    topupModalTitle: '微信 / 支付宝原生扫码充值',
    topupModalSub: '手机扫码支付后实时到账；若您正在购买套餐，到账后将自动为您完成下单与积分发放。',
    wechatPay: '微信支付',
    alipay: '支付宝',
    customAmount: '充值金额（元 ¥）',
    generateQr: '生成收款二维码',
    waitingScan: '请使用手机扫码支付… 系统正自动检测入账状态',
    paidSuccess: '✓ 充值已到账！正在自动刷新额度与订单…',
    shortfallNotice: '当前钱包余额不足以直接抵扣该套餐，扫码补齐差额（{amt}）后系统将自动为您完成购买！',
    buyNow: '立即购买',
    upgradeNow: '差价升级套餐',
    signInToBuy: '登录后立即购买',
    memberPrice: '订阅会员专享 {p}',
    validDays: '有效期 {d} 天',
    qtyLabel: '购买数量',
    autoRenewLabel: '到期自动续费',
    packSection: '免月租按量积分包（即买即用）',
    subSection: '个人订阅月卡 / 年卡与企业团队席位',
    personalPreview: '个人开发者方案',
    enterprisePreview: '企业团队方案',
    allOps: '全部模态',
    searchModelsPh: '搜索模型 ID 或能力（如 deepseek、kimi、qwen、ocr、embedding）…',
    modelsCount: '当前在线 {n} 个生产计费模型',
    refreshBtn: '刷新数据',
    callsTotal: '近期调用笔数',
    callsSettled: '已核销笔数',
    cashToppedUp: '累计充值金额',
    cashSpent: '累计消费金额',
    noUsageYet: '暂无调用扣费记录。签发 API Key 后调用任意 /v1/* 接口，此处将实时展示二阶段预扣与精确核销明细。',
    errInvalidCreds: '账号或密码不正确，请核对后重试。',
    errInvalidCode: '验证码不正确，请核对后重新输入。',
    errExpiredCode: '验证码已过期，请重新获取验证码。',
    errConflict: '该手机号或邮箱已注册，请直接切换到「登录」。',
    errNotFound: '未找到该账号，请核对输入或先完成免费注册。',
    errPwdPolicy: '密码需至少 8 位字符，且不能为纯连续简单字符或与账号信息完全相同。',
    errRefInvalid: '邀请码格式无效或不存在，请检查或留空。',
    errRateLimit: '请求过于频繁，请稍候几十秒再试。',
    errSeatRequired: '当前企业空间尚未为您分配活跃万流席位，请先购买企业席位或切换到个人账户签发密钥。',
    errGeneric: '请求未能完成，请稍后重试。',
    errInputRequired: '请先填写完整的必填项。',
    codeSentNotice: '验证码已发送至 {id}，请注意查收短信或邮件。'
  };

  /* ── ISO/IEC 18004 QR Code Byte-Mode Pure Inline SVG Encoder (v1..v10, ECC L) ── */
  var QR_SPECS = [
    { ec: 0, b1: 0, d1: 0, b2: 0, d2: 0, align: [] },
    { ec: 7, b1: 1, d1: 19, b2: 0, d2: 0, align: [] },
    { ec: 10, b1: 1, d1: 34, b2: 0, d2: 0, align: [6, 18] },
    { ec: 15, b1: 1, d1: 55, b2: 0, d2: 0, align: [6, 22] },
    { ec: 20, b1: 1, d1: 80, b2: 0, d2: 0, align: [6, 26] },
    { ec: 26, b1: 1, d1: 108, b2: 0, d2: 0, align: [6, 30] },
    { ec: 18, b1: 2, d1: 68, b2: 0, d2: 0, align: [6, 34] },
    { ec: 20, b1: 2, d1: 78, b2: 0, d2: 0, align: [6, 22, 38] },
    { ec: 24, b1: 2, d1: 97, b2: 0, d2: 0, align: [6, 24, 42] },
    { ec: 30, b1: 2, d1: 116, b2: 0, d2: 0, align: [6, 26, 46] },
    { ec: 18, b1: 2, d1: 68, b2: 2, d2: 69, align: [6, 28, 50] }
  ];

  function gfMul(x, y) {
    var r = 0;
    for (var i = 7; i >= 0; i--) {
      r = (r << 1) ^ ((r >> 7) * 0x11d);
      r ^= ((y >> i) & 1) * x;
    }
    return r;
  }

  function rsDivisor(deg) {
    var res = new Uint8Array(deg);
    res[deg - 1] = 1;
    var root = 1;
    for (var i = 0; i < deg; i++) {
      for (var j = 0; j < deg; j++) {
        res[j] = gfMul(res[j], root);
        if (j + 1 < deg) res[j] ^= res[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return res;
  }

  function rsRemainder(data, div) {
    var res = new Uint8Array(div.length);
    for (var k = 0; k < data.length; k++) {
      var factor = data[k] ^ res[0];
      res.copyWithin(0, 1);
      res[div.length - 1] = 0;
      for (var i = 0; i < div.length; i++) res[i] ^= gfMul(div[i], factor);
    }
    return res;
  }

  function renderQrSvg(text, pxSize) {
    var payload = new TextEncoder().encode(String(text || ''));
    var ver = 1;
    for (; ver <= 10; ver++) {
      var sp = QR_SPECS[ver];
      var cap = sp.b1 * sp.d1 + sp.b2 * sp.d2;
      var cBits = ver < 10 ? 8 : 16;
      if (4 + cBits + payload.length * 8 <= cap * 8) break;
    }
    if (ver > 10) throw new Error('QR payload too long');
    var spec = QR_SPECS[ver];
    var capBytes = spec.b1 * spec.d1 + spec.b2 * spec.d2;
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }
    pushBits(4, 4);
    pushBits(payload.length, ver < 10 ? 8 : 16);
    for (var p = 0; p < payload.length; p++) pushBits(payload[p], 8);
    pushBits(0, Math.min(4, capBytes * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    var dataBytes = new Uint8Array(capBytes);
    for (var i = 0; i < bits.length / 8; i++) {
      var v = 0;
      for (var j = 0; j < 8; j++) v = (v << 1) | bits[i * 8 + j];
      dataBytes[i] = v;
    }
    for (var padI = bits.length / 8, idx = 0; padI < capBytes; padI++, idx++) {
      dataBytes[padI] = idx % 2 === 0 ? 0xec : 0x11;
    }

    var div = rsDivisor(spec.ec);
    var blocks = [];
    var off = 0;
    for (var b = 0; b < spec.b1; b++) {
      var s1 = dataBytes.subarray(off, off + spec.d1);
      off += spec.d1;
      blocks.push({ d: s1, e: rsRemainder(s1, div) });
    }
    for (var b2 = 0; b2 < spec.b2; b2++) {
      var s2 = dataBytes.subarray(off, off + spec.d2);
      off += spec.d2;
      blocks.push({ d: s2, e: rsRemainder(s2, div) });
    }
    var inter = [];
    var maxD = Math.max(spec.d1, spec.d2);
    for (var di = 0; di < maxD; di++) {
      for (var bi = 0; bi < blocks.length; bi++) {
        if (di < blocks[bi].d.length) inter.push(blocks[bi].d[di]);
      }
    }
    for (var ei = 0; ei < spec.ec; ei++) {
      for (var bi2 = 0; bi2 < blocks.length; bi2++) inter.push(blocks[bi2].e[ei]);
    }

    var size = ver * 4 + 17;
    var mod = [];
    var fn = [];
    for (var r = 0; r < size; r++) {
      mod.push(new Array(size).fill(false));
      fn.push(new Array(size).fill(false));
    }
    function setFn(x, y, dark) {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      mod[y][x] = dark;
      fn[y][x] = true;
    }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFn(cx + dx, cy + dy, dist !== 2 && dist !== 4);
        }
      }
    }
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    for (var ti = 0; ti < size; ti++) {
      if (!fn[6][ti]) setFn(ti, 6, ti % 2 === 0);
      if (!fn[ti][6]) setFn(6, ti, ti % 2 === 0);
    }
    var al = spec.align;
    for (var ai = 0; ai < al.length; ai++) {
      for (var aj = 0; aj < al.length; aj++) {
        if ((ai === 0 && aj === 0) || (ai === 0 && aj === al.length - 1) || (ai === al.length - 1 && aj === 0)) continue;
        for (var ady = -2; ady <= 2; ady++) {
          for (var adx = -2; adx <= 2; adx++) {
            setFn(al[aj] + adx, al[ai] + ady, Math.max(Math.abs(adx), Math.abs(ady)) !== 1);
          }
        }
      }
    }
    for (var fi = 0; fi <= 8; fi++) {
      if (fi !== 6) {
        if (!fn[8][fi]) setFn(fi, 8, false);
        if (!fn[fi][8]) setFn(8, fi, false);
      }
    }
    for (var fi2 = 0; fi2 < 8; fi2++) {
      setFn(size - 1 - fi2, 8, false);
      if (fi2 < 7) setFn(8, size - 1 - fi2, false);
    }
    setFn(8, size - 8, true);

    if (ver >= 7) {
      var rem = ver;
      for (var vi = 0; vi < 12; vi++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      var vBits = (ver << 12) | rem;
      for (var vb = 0; vb < 18; vb++) {
        var bit = ((vBits >>> vb) & 1) !== 0;
        var va = size - 11 + (vb % 3);
        var vc = Math.floor(vb / 3);
        setFn(va, vc, bit);
        setFn(vc, va, bit);
      }
    }

    var bitIdx = 0;
    var totalBits = inter.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var col = 0; col < 2; col++) {
          var x = right - col;
          var up = ((right + 1) & 2) === 0;
          var y = up ? size - 1 - vert : vert;
          if (!fn[y][x] && bitIdx < totalBits) {
            mod[y][x] = ((inter[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
            bitIdx++;
          }
        }
      }
    }
    for (var my = 0; my < size; my++) {
      for (var mx = 0; mx < size; mx++) {
        if (!fn[my][mx] && (mx + my) % 2 === 0) mod[my][mx] = !mod[my][mx];
      }
    }
    var fmtData = (1 << 3) | 0;
    var fRem = fmtData;
    for (var fmi = 0; fmi < 10; fmi++) fRem = (fRem << 1) ^ ((fRem >> 9) * 0x537);
    var fmtBits = ((fmtData << 10) | fRem) ^ 0x5412;
    function fBit(n) { return ((fmtBits >>> n) & 1) !== 0; }
    for (var q = 0; q <= 5; q++) mod[8][q] = fBit(q);
    mod[8][7] = fBit(6);
    mod[8][8] = fBit(7);
    mod[7][8] = fBit(8);
    for (var q2 = 9; q2 < 15; q2++) mod[14 - q2][8] = fBit(q2);
    for (var q3 = 0; q3 < 8; q3++) mod[8][size - 1 - q3] = fBit(q3);
    for (var q4 = 8; q4 < 15; q4++) mod[size - 15 + q4][8] = fBit(q4);
    mod[size - 8][8] = true;

    var quiet = 2;
    var segs = [];
    for (var sy = 0; sy < size; sy++) {
      for (var sx = 0; sx < size; sx++) {
        if (mod[sy][sx]) segs.push('M' + (sx + quiet) + ',' + (sy + quiet) + 'h1v1h-1z');
      }
    }
    var vs = size + quiet * 2;
    var dim = pxSize || 196;
    return '<svg role="img" aria-label="Payment QR Code" width="' + dim + '" height="' + dim + '" viewBox="0 0 ' + vs + ' ' + vs + '" shape-rendering="crispEdges"><rect width="' + vs + '" height="' + vs + '" fill="#ffffff"/><path d="' + segs.join('') + '" fill="#1D1815"/></svg>';
  }

  /* ── Utility Functions ── */
  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uuid4() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    var bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function captureReferral() {
    try {
      var m = (new URLSearchParams(window.location.search).get('ref') || '').trim();
      if (/^[A-Za-z0-9]{6,16}$/.test(m)) {
        var up = m.toUpperCase();
        window.sessionStorage.setItem(REF_KEY, up);
        return up;
      }
      var saved = (window.sessionStorage.getItem(REF_KEY) || '').trim();
      if (/^[A-Za-z0-9]{6,16}$/.test(saved)) return saved.toUpperCase();
    } catch (e) {}
    return '';
  }

  function getToken() {
    try { return window.localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }

  function setToken(tok) {
    try {
      if (tok) window.localStorage.setItem(TOKEN_KEY, tok);
      else window.localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  function formatCredits(unitsStr) {
    try {
      var u = BigInt(unitsStr || '0');
      var neg = u < 0n;
      if (neg) u = -u;
      var whole = u / 1000000n;
      var frac = u % 1000000n;
      var wholeFmt = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      if (u > 0n && whole === 0n && frac < 10000n) {
        var f4 = frac.toString().padStart(6, '0').slice(0, 4);
        return (neg ? '-' : '') + '0.' + f4;
      }
      var f2 = frac.toString().padStart(6, '0').slice(0, 2);
      return (neg ? '-' : '') + wholeFmt + '.' + f2;
    } catch (e) {
      return '0.00';
    }
  }

  function formatMoney(minorVal, currency) {
    var sym = (currency || 'CNY') === 'USD' ? '$' : '¥';
    var n = Number(minorVal || 0) / 100;
    if (!Number.isFinite(n)) return sym + '0.00';
    return sym + (Number.isInteger(n) ? n.toString() : n.toFixed(2));
  }

  function formatTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString(IS_EN ? 'en-US' : 'zh-CN', {
      month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });
  }

  function detectIdentifierType(raw) {
    var s = String(raw || '').trim();
    return s.indexOf('@') !== -1 ? 'email' : 'phone';
  }

  function translateApiError(errData, status) {
    var code = (errData && errData.error) || '';
    if (code === 'invalid_credentials') return L.errInvalidCreds;
    if (code === 'invalid_verification_code') return L.errInvalidCode;
    if (code === 'verification_code_expired') return L.errExpiredCode;
    if (code === 'registration_conflict') return L.errConflict;
    if (code === 'user_not_found') return L.errNotFound;
    if (code === 'invalid_password') return L.errPwdPolicy;
    if (code === 'invalid_referral_code') return L.errRefInvalid;
    if (code === 'rate_limited' || status === 429) return L.errRateLimit;
    if (code === 'app_seat_required' || code === 'free_member_token_not_allowed') return L.errSeatRequired;
    return L.errGeneric + (code ? ' (' + code + ')' : '');
  }

  async function apiFetch(path, opts) {
    var options = opts || {};
    var headers = Object.assign({ Accept: 'application/json' }, options.headers || {});
    var tok = getToken();
    if (options.auth !== false && tok) {
      headers.Authorization = 'Bearer ' + tok;
    }
    var fetchOpts = {
      method: options.method || 'GET',
      headers: headers,
      credentials: 'same-origin'
    };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      fetchOpts.body = JSON.stringify(options.body);
    }
    var res = await fetch(API_BASE + path, fetchOpts);
    if (res.status === 204) return { ok: true, status: 204, data: null };
    var data = null;
    try { data = await res.json(); } catch (e) {}
    if (res.status === 401 && options.auth !== false && path !== '/native/login') {
      setToken('');
      state.session = null;
      syncHeaderSessionUI();
    }
    return { ok: res.ok, status: res.status, data: data };
  }

  /* ── Shared Client State ── */
  var state = {
    referral: captureReferral(),
    session: null,
    store: null,
    publicStore: null,
    keys: [],
    latestMintedKey: null,
    models: null,
    activity: null,
    activeTab: 'keys',
    storePreviewKind: 'personal',
    modelFilterOp: 'all',
    modelSearch: '',
    modalOpen: false,
    modalMode: 'auth', // 'auth' | 'quick-key' | 'topup'
    postAuthTarget: 'quick-key', // 'quick-key' | 'console' | 'close'
    pendingCheckout: null,
    topupOrder: null,
    topupPollTimer: null,
    auth: {
      tab: 'login', // 'login' | 'register' | 'forgot' | 'mfa' | 'accounts'
      loginSubmode: 'password', // 'password' | 'code'
      identifier: '',
      password: '',
      code: '',
      referralCode: '',
      verificationId: '',
      resendRemain: 0,
      resendTimer: null,
      authorizationId: '',
      accounts: [],
      mfaFactors: [],
      mfaSelectedFactor: 'Totp',
      loading: false,
      error: '',
      okMsg: ''
    }
  };
  state.auth.referralCode = state.referral;

  /* ── Header Session Pill Synchronization ── */
  function syncHeaderSessionUI() {
    var right = document.querySelector('.site-header .header-right');
    if (!right) return;
    var existing = right.querySelector('.uh-session-wrap');
    if (existing) existing.remove();
    var authed = Boolean(state.session && state.session.user);
    right.classList.toggle('uh-has-session', authed);

    if (authed) {
      var wrap = document.createElement('span');
      wrap.className = 'uh-session-wrap';
      var uName = state.session.user.name || state.session.user.email || state.session.user.phone || 'Developer';
      var acctName = (state.store && state.store.account && state.store.account.name) ? state.store.account.name : uName;
      var creditsHtml = '';
      if (state.store && state.store.credits) {
        creditsHtml = '<span class="uh-credits-tag">' + esc(formatCredits(state.store.credits.availableUnits)) + ' ' + esc(L.creditsUnit) + '</span>';
      }
      wrap.innerHTML =
        '<a class="uh-user-pill" href="' + CONSOLE_PATH + '?tab=plans" title="' + esc(L.console) + '">' +
          '<i class="uh-user-dot" aria-hidden="true"></i>' +
          '<span>' + esc(acctName) + '</span>' +
          creditsHtml +
        '</a>' +
        '<button type="button" class="uh-header-logout" data-uh-logout="1">' + esc(L.signOut) + '</button>';
      var langPill = right.querySelector('.lang-pill');
      if (langPill && langPill.nextSibling) {
        right.insertBefore(wrap, langPill.nextSibling);
      } else {
        right.appendChild(wrap);
      }
      var logoutBtn = wrap.querySelector('[data-uh-logout]');
      if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    }
  }

  async function handleLogout() {
    if (getToken()) {
      try { await apiFetch('/logout', { method: 'POST' }); } catch (e) {}
    }
    setToken('');
    state.session = null;
    state.store = null;
    state.keys = [];
    state.latestMintedKey = null;
    state.activity = null;
    syncHeaderSessionUI();
    if (document.getElementById('wanliu-console-app')) {
      renderConsoleApp();
    }
  }

  /* ── Data Loaders ── */
  async function loadSessionAndCore() {
    var tok = getToken();
    if (!tok) {
      state.session = null;
      syncHeaderSessionUI();
      return false;
    }
    try {
      var res = await apiFetch('/session');
      if (!res.ok || !res.data || !res.data.user) {
        setToken('');
        state.session = null;
        syncHeaderSessionUI();
        return false;
      }
      state.session = res.data;
      await Promise.all([loadStore(), loadKeys()]);
      syncHeaderSessionUI();
      return true;
    } catch (e) {
      return false;
    }
  }

  async function loadStore() {
    if (!getToken()) return loadPublicStore();
    try {
      var res = await apiFetch('/store');
      if (res.ok && res.data) {
        state.store = res.data;
        syncHeaderSessionUI();
      }
    } catch (e) {}
  }

  async function loadPublicStore() {
    if (state.publicStore) return;
    try {
      var res = await apiFetch('/public-store?appId=' + encodeURIComponent(APP_ID), { auth: false });
      if (res.ok && res.data) state.publicStore = res.data;
    } catch (e) {}
  }

  async function loadKeys() {
    if (!getToken()) return;
    try {
      var res = await apiFetch('/keys');
      if (res.ok && res.data && Array.isArray(res.data.keys)) {
        state.keys = res.data.keys;
      }
    } catch (e) {}
  }

  async function loadModels() {
    try {
      var path = getToken()
        ? '/models'
        : '/public-models?appId=' + encodeURIComponent(APP_ID);
      var res = await apiFetch(path, { auth: Boolean(getToken()) });
      if (res.ok && res.data && Array.isArray(res.data.models)) {
        state.models = res.data;
      }
    } catch (e) {}
  }

  async function loadActivity() {
    if (!getToken()) return;
    try {
      var res = await apiFetch('/activity');
      if (res.ok && res.data) state.activity = res.data;
    } catch (e) {}
  }

  /* ── Shared Auth Form HTML & Logic (Used in Both Modal and Inline Console) ── */
  function startResendCountdown(seconds) {
    if (state.auth.resendTimer) clearInterval(state.auth.resendTimer);
    state.auth.resendRemain = seconds || 60;
    state.auth.resendTimer = setInterval(function () {
      state.auth.resendRemain = Math.max(0, state.auth.resendRemain - 1);
      if (state.auth.resendRemain <= 0) {
        clearInterval(state.auth.resendTimer);
        state.auth.resendTimer = null;
      }
      document.querySelectorAll('[data-uh-send-code]').forEach(function (btn) {
        btn.disabled = state.auth.loading || state.auth.resendRemain > 0;
        btn.textContent = state.auth.resendRemain > 0
          ? L.resendIn.replace('{s}', String(state.auth.resendRemain))
          : L.sendCode;
      });
    }, 1000);
  }

  function renderAuthWidgetHtml() {
    var a = state.auth;
    var alertHtml = '';
    if (a.error) alertHtml += '<div class="uh-alert uh-alert-error" role="alert">' + esc(a.error) + '</div>';
    if (a.okMsg) alertHtml += '<div class="uh-alert uh-alert-ok" role="status">' + esc(a.okMsg) + '</div>';

    if (a.tab === 'accounts') {
      var items = a.accounts.map(function (acc) {
        var kindLabel = acc.kind === 'enterprise' ? L.enterpriseKind : L.personalKind;
        return '<button type="button" class="uh-account-option" data-uh-pick-account="' + esc(acc.id) + '">' +
          '<span class="uh-account-name">' + esc(acc.name || kindLabel) + '</span>' +
          '<span class="uh-account-kind">' + esc(kindLabel) + '</span>' +
        '</button>';
      }).join('');
      return alertHtml +
        '<h3 class="uh-modal-title">' + esc(L.chooseAccountTitle) + '</h3>' +
        '<p class="uh-modal-sub">' + esc(L.chooseAccountSub) + '</p>' +
        '<div class="uh-account-list">' + items + '</div>';
    }

    if (a.tab === 'mfa') {
      var factorPills = a.mfaFactors.length > 1 ? (
        '<div class="uh-pill-switch" style="margin-bottom:12px;">' +
        a.mfaFactors.map(function (f) {
          return '<button type="button" class="uh-pill-btn ' + (a.mfaSelectedFactor === f ? 'active' : '') + '" data-uh-mfa-factor="' + esc(f) + '">' + esc(f) + '</button>';
        }).join('') +
        '</div>'
      ) : '';
      return alertHtml +
        '<h3 class="uh-modal-title">' + esc(L.mfaTitle) + '</h3>' +
        '<p class="uh-modal-sub">' + esc(L.mfaSub) + '</p>' +
        factorPills +
        '<form data-uh-auth-form="mfa">' +
          '<div class="uh-field">' +
            '<input class="uh-input" type="text" name="mfaCode" autocomplete="one-time-code" placeholder="' + esc(L.mfaCodePh) + '" required>' +
          '</div>' +
          '<button type="submit" class="uh-btn uh-btn-primary uh-btn-block" ' + (a.loading ? 'disabled' : '') + '>' + esc(L.mfaSubmit) + '</button>' +
        '</form>';
    }

    if (a.tab === 'forgot') {
      var sendLabelF = a.resendRemain > 0 ? L.resendIn.replace('{s}', String(a.resendRemain)) : L.sendCode;
      return alertHtml +
        '<div style="margin-bottom:10px;"><button type="button" class="uh-text-btn" data-uh-switch-tab="login">' + esc(L.backToLogin) + '</button></div>' +
        '<h3 class="uh-modal-title">' + esc(L.resetPwdTitle) + '</h3>' +
        '<p class="uh-modal-sub">' + esc(L.resetPwdSub) + '</p>' +
        '<form data-uh-auth-form="forgot">' +
          '<div class="uh-field">' +
            '<label>' + esc(L.phoneOrEmail) + '</label>' +
            '<input class="uh-input" type="text" name="identifier" value="' + esc(a.identifier) + '" placeholder="' + esc(L.phoneOrEmailPh) + '" required>' +
          '</div>' +
          '<div class="uh-field">' +
            '<label>' + esc(L.verifyCode) + '</label>' +
            '<div class="uh-code-row">' +
              '<input class="uh-input" type="text" name="code" value="' + esc(a.code) + '" inputmode="numeric" autocomplete="one-time-code" placeholder="' + esc(L.verifyCodePh) + '" required>' +
              '<button type="button" class="uh-btn uh-btn-secondary" data-uh-send-code="forgot_password" ' + (a.loading || a.resendRemain > 0 ? 'disabled' : '') + '>' + esc(sendLabelF) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="uh-field">' +
            '<label>' + esc(L.newPassword) + '</label>' +
            '<input class="uh-input" type="password" name="password" autocomplete="new-password" placeholder="' + esc(L.newPasswordPh) + '" required>' +
          '</div>' +
          '<button type="submit" class="uh-btn uh-btn-primary uh-btn-block" ' + (a.loading ? 'disabled' : '') + '>' + esc(L.submitReset) + '</button>' +
        '</form>';
    }

    var tabsHtml =
      '<div class="uh-auth-tabs" role="tablist">' +
        '<button type="button" class="uh-auth-tab ' + (a.tab === 'login' ? 'active' : '') + '" data-uh-switch-tab="login">' + esc(L.signIn) + '</button>' +
        '<button type="button" class="uh-auth-tab ' + (a.tab === 'register' ? 'active' : '') + '" data-uh-switch-tab="register">' + esc(L.signUp) + '</button>' +
      '</div>';

    if (a.tab === 'register') {
      var sendLabelR = a.resendRemain > 0 ? L.resendIn.replace('{s}', String(a.resendRemain)) : L.sendCode;
      return tabsHtml + alertHtml +
        '<form data-uh-auth-form="register">' +
          '<div class="uh-field">' +
            '<label>' + esc(L.phoneOrEmail) + '</label>' +
            '<input class="uh-input" type="text" name="identifier" value="' + esc(a.identifier) + '" placeholder="' + esc(L.phoneOrEmailPh) + '" required>' +
          '</div>' +
          '<div class="uh-field">' +
            '<label>' + esc(L.verifyCode) + '</label>' +
            '<div class="uh-code-row">' +
              '<input class="uh-input" type="text" name="code" value="' + esc(a.code) + '" inputmode="numeric" autocomplete="one-time-code" placeholder="' + esc(L.verifyCodePh) + '" required>' +
              '<button type="button" class="uh-btn uh-btn-secondary" data-uh-send-code="register" ' + (a.loading || a.resendRemain > 0 ? 'disabled' : '') + '>' + esc(sendLabelR) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="uh-field">' +
            '<label>' + esc(L.newPassword) + '</label>' +
            '<input class="uh-input" type="password" name="password" autocomplete="new-password" placeholder="' + esc(L.newPasswordPh) + '" required>' +
          '</div>' +
          '<div class="uh-field">' +
            '<label>' + esc(L.referralLabel) + '</label>' +
            '<input class="uh-input" type="text" name="referralCode" value="' + esc(a.referralCode) + '" placeholder="' + esc(L.referralPh) + '">' +
          '</div>' +
          '<button type="submit" class="uh-btn uh-btn-primary uh-btn-block" ' + (a.loading ? 'disabled' : '') + '>' + esc(L.submitRegister) + '</button>' +
        '</form>';
    }

    /* Login Tab */
    var subSwitchHtml =
      '<div class="uh-submode-row">' +
        '<div class="uh-pill-switch">' +
          '<button type="button" class="uh-pill-btn ' + (a.loginSubmode === 'password' ? 'active' : '') + '" data-uh-login-mode="password">' + esc(L.pwdLogin) + '</button>' +
          '<button type="button" class="uh-pill-btn ' + (a.loginSubmode === 'code' ? 'active' : '') + '" data-uh-login-mode="code">' + esc(L.codeLogin) + '</button>' +
        '</div>' +
        '<button type="button" class="uh-text-btn" data-uh-switch-tab="forgot">' + esc(L.forgotPwd) + '</button>' +
      '</div>';

    if (a.loginSubmode === 'code') {
      var sendLabelL = a.resendRemain > 0 ? L.resendIn.replace('{s}', String(a.resendRemain)) : L.sendCode;
      return tabsHtml + subSwitchHtml + alertHtml +
        '<form data-uh-auth-form="login-code">' +
          '<div class="uh-field">' +
            '<label>' + esc(L.phoneOrEmail) + '</label>' +
            '<input class="uh-input" type="text" name="identifier" value="' + esc(a.identifier) + '" placeholder="' + esc(L.phoneOrEmailPh) + '" required>' +
          '</div>' +
          '<div class="uh-field">' +
            '<label>' + esc(L.verifyCode) + '</label>' +
            '<div class="uh-code-row">' +
              '<input class="uh-input" type="text" name="code" value="' + esc(a.code) + '" inputmode="numeric" autocomplete="one-time-code" placeholder="' + esc(L.verifyCodePh) + '" required>' +
              '<button type="button" class="uh-btn uh-btn-secondary" data-uh-send-code="login" ' + (a.loading || a.resendRemain > 0 ? 'disabled' : '') + '>' + esc(sendLabelL) + '</button>' +
            '</div>' +
          '</div>' +
          '<button type="submit" class="uh-btn uh-btn-primary uh-btn-block" ' + (a.loading ? 'disabled' : '') + '>' + esc(L.submitCodeLogin) + '</button>' +
        '</form>';
    }

    return tabsHtml + subSwitchHtml + alertHtml +
      '<form data-uh-auth-form="login-password">' +
        '<div class="uh-field">' +
          '<label>' + esc(L.emailOrUser) + '</label>' +
          '<input class="uh-input" type="text" name="identifier" value="' + esc(a.identifier) + '" autocomplete="username" placeholder="' + esc(L.emailPlaceholder) + '" required>' +
        '</div>' +
        '<div class="uh-field">' +
          '<label>' + esc(L.password) + '</label>' +
          '<input class="uh-input" type="password" name="password" autocomplete="current-password" placeholder="' + esc(L.passwordPh) + '" required>' +
        '</div>' +
        '<button type="submit" class="uh-btn uh-btn-primary uh-btn-block" ' + (a.loading ? 'disabled' : '') + '>' + esc(L.submitLogin) + '</button>' +
      '</form>';
  }

  async function processAuthContinuation(res) {
    if (!res.ok || !res.data) {
      state.auth.error = translateApiError(res.data, res.status);
      refreshActiveAuthSurfaces();
      return;
    }
    var d = res.data;
    if (d.status === 'password_reset') {
      state.auth.tab = 'login';
      state.auth.loginSubmode = 'password';
      state.auth.verificationId = '';
      state.auth.code = '';
      state.auth.error = '';
      state.auth.okMsg = L.pwdResetOk;
      refreshActiveAuthSurfaces();
      return;
    }
    if (d.status === 'mfa_required') {
      state.auth.tab = 'mfa';
      state.auth.authorizationId = d.authorizationId;
      state.auth.mfaFactors = d.factors || ['Totp'];
      state.auth.mfaSelectedFactor = state.auth.mfaFactors[0] || 'Totp';
      state.auth.error = '';
      state.auth.okMsg = '';
      refreshActiveAuthSurfaces();
      return;
    }
    if (d.status === 'account_required') {
      state.auth.tab = 'accounts';
      state.auth.authorizationId = d.authorizationId;
      state.auth.accounts = d.accounts || [];
      state.auth.error = '';
      state.auth.okMsg = '';
      refreshActiveAuthSurfaces();
      return;
    }
    if (d.status === 'issued' && d.accessToken) {
      setToken(d.accessToken);
      state.auth.error = '';
      state.auth.okMsg = '';
      state.auth.verificationId = '';
      state.auth.authorizationId = '';
      state.auth.tab = 'login';
      await loadSessionAndCore();
      if (state.modalOpen) {
        if (state.postAuthTarget === 'quick-key') {
          state.modalMode = 'quick-key';
          renderModal();
        } else {
          closeModal();
        }
      }
      if (document.getElementById('wanliu-console-app')) {
        renderConsoleApp();
      }
      return;
    }
    state.auth.error = L.errGeneric;
    refreshActiveAuthSurfaces();
  }

  function bindAuthWidgetEvents(root) {
    if (!root) return;
    root.querySelectorAll('[data-uh-switch-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.auth.tab = btn.getAttribute('data-uh-switch-tab');
        state.auth.error = '';
        state.auth.okMsg = '';
        state.auth.verificationId = '';
        refreshActiveAuthSurfaces();
      });
    });
    root.querySelectorAll('[data-uh-login-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.auth.loginSubmode = btn.getAttribute('data-uh-login-mode');
        state.auth.error = '';
        state.auth.okMsg = '';
        state.auth.verificationId = '';
        refreshActiveAuthSurfaces();
      });
    });
    root.querySelectorAll('[data-uh-mfa-factor]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.auth.mfaSelectedFactor = btn.getAttribute('data-uh-mfa-factor');
        refreshActiveAuthSurfaces();
      });
    });
    root.querySelectorAll('[data-uh-send-code]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var intent = btn.getAttribute('data-uh-send-code');
        var form = btn.closest('form');
        var idInput = form && form.querySelector('input[name="identifier"]');
        var refInput = form && form.querySelector('input[name="referralCode"]');
        var identifier = ((idInput && idInput.value) || '').trim();
        var refVal = ((refInput && refInput.value) || '').trim();
        state.auth.identifier = identifier;
        if (refInput) state.auth.referralCode = refVal;
        if (!identifier) {
          state.auth.error = L.errInputRequired;
          refreshActiveAuthSurfaces();
          return;
        }
        state.auth.loading = true;
        state.auth.error = '';
        state.auth.okMsg = '';
        refreshActiveAuthSurfaces();
        try {
          var res;
          if (state.auth.verificationId) {
            res = await apiFetch('/native/code/resend', {
              method: 'POST',
              auth: false,
              body: { appId: APP_ID, verificationId: state.auth.verificationId }
            });
          } else {
            var payload = {
              appId: APP_ID,
              intent: intent,
              identifierType: detectIdentifierType(identifier),
              identifier: identifier
            };
            if (intent === 'register' && refVal) payload.referralCode = refVal;
            res = await apiFetch('/native/code/send', { method: 'POST', auth: false, body: payload });
          }
          state.auth.loading = false;
          if (res.ok && res.data && res.data.verificationId) {
            state.auth.verificationId = res.data.verificationId;
            state.auth.okMsg = L.codeSentNotice.replace('{id}', res.data.identifier || identifier);
            startResendCountdown(res.data.resendAfter || 60);
          } else {
            state.auth.error = translateApiError(res.data, res.status);
          }
        } catch (e) {
          state.auth.loading = false;
          state.auth.error = L.errGeneric;
        }
        refreshActiveAuthSurfaces();
      });
    });

    root.querySelectorAll('[data-uh-pick-account]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var accountId = btn.getAttribute('data-uh-pick-account');
        state.auth.loading = true;
        state.auth.error = '';
        try {
          var res = await apiFetch('/native/authorize', {
            method: 'POST',
            auth: false,
            body: {
              appId: APP_ID,
              authorizationId: state.auth.authorizationId,
              accountId: accountId,
              shareProfile: true
            }
          });
          state.auth.loading = false;
          await processAuthContinuation(res);
        } catch (e) {
          state.auth.loading = false;
          state.auth.error = L.errGeneric;
          refreshActiveAuthSurfaces();
        }
      });
    });

    var form = root.querySelector('form[data-uh-auth-form]');
    if (form) {
      form.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        var kind = form.getAttribute('data-uh-auth-form');
        state.auth.error = '';
        state.auth.okMsg = '';

        if (kind === 'login-password') {
          var idVal = (form.identifier.value || '').trim();
          var pwVal = form.password.value || '';
          state.auth.identifier = idVal;
          if (!idVal || !pwVal) {
            state.auth.error = L.errInputRequired;
            refreshActiveAuthSurfaces();
            return;
          }
          state.auth.loading = true;
          refreshActiveAuthSurfaces();
          try {
            var res = await apiFetch('/native/login', {
              method: 'POST',
              auth: false,
              body: {
                appId: APP_ID,
                identifierType: idVal.indexOf('@') !== -1 ? 'email' : 'username',
                identifier: idVal,
                password: pwVal
              }
            });
            state.auth.loading = false;
            await processAuthContinuation(res);
          } catch (e) {
            state.auth.loading = false;
            state.auth.error = L.errGeneric;
            refreshActiveAuthSurfaces();
          }
          return;
        }

        if (kind === 'mfa') {
          var mfaCode = (form.mfaCode.value || '').trim();
          if (!mfaCode) return;
          state.auth.loading = true;
          refreshActiveAuthSurfaces();
          try {
            var mfaRes = await apiFetch('/native/mfa', {
              method: 'POST',
              auth: false,
              body: {
                appId: APP_ID,
                authorizationId: state.auth.authorizationId,
                factor: state.auth.mfaSelectedFactor,
                code: mfaCode
              }
            });
            state.auth.loading = false;
            await processAuthContinuation(mfaRes);
          } catch (e) {
            state.auth.loading = false;
            state.auth.error = L.errGeneric;
            refreshActiveAuthSurfaces();
          }
          return;
        }

        /* Verification-code based submit: login-code / register / forgot */
        var codeVal = ((form.code && form.code.value) || '').trim();
        var idFieldVal = ((form.identifier && form.identifier.value) || '').trim();
        var pwFieldVal = (form.password && form.password.value) || '';
        var refFieldVal = ((form.referralCode && form.referralCode.value) || '').trim();
        state.auth.identifier = idFieldVal;
        state.auth.code = codeVal;
        if (form.referralCode) state.auth.referralCode = refFieldVal;
        if (!state.auth.verificationId || !codeVal) {
          state.auth.error = L.errInputRequired;
          refreshActiveAuthSurfaces();
          return;
        }
        state.auth.loading = true;
        refreshActiveAuthSurfaces();
        try {
          var vBody = {
            appId: APP_ID,
            verificationId: state.auth.verificationId,
            code: codeVal
          };
          if (kind === 'register' || kind === 'forgot') vBody.password = pwFieldVal;
          if (kind === 'register' && refFieldVal) vBody.referralCode = refFieldVal;
          var vRes = await apiFetch('/native/code/verify', { method: 'POST', auth: false, body: vBody });
          state.auth.loading = false;
          await processAuthContinuation(vRes);
        } catch (e) {
          state.auth.loading = false;
          state.auth.error = L.errGeneric;
          refreshActiveAuthSurfaces();
        }
      });
    }
  }

  function refreshActiveAuthSurfaces() {
    if (state.modalOpen && state.modalMode === 'auth') renderModal();
    var inlineAuth = document.getElementById('console-inline-auth-mount');
    if (inlineAuth) {
      inlineAuth.innerHTML = renderAuthWidgetHtml();
      bindAuthWidgetEvents(inlineAuth);
    }
  }

  /* ── Newly Issued Key Reveal Box & Quick Actions ── */
  function renderMintedKeyRevealHtml(minted, allowFillPageSnippet) {
    if (!minted || !minted.plaintextKey) return '';
    var hasLocalKeyInput = allowFillPageSnippet && Boolean(document.getElementById('local-api-key'));
    return '<div class="uh-key-reveal">' +
      '<div class="uh-key-reveal-head">' +
        '<span class="uh-key-reveal-badge">● ' + esc(L.onlyOnce) + '</span>' +
        '<span style="font-size:12px;opacity:0.8;">' + esc((minted.key && minted.key.name) || 'API Key') + '</span>' +
      '</div>' +
      '<div class="uh-key-secret-box" data-uh-secret-text>' + esc(minted.plaintextKey) + '</div>' +
      '<div class="uh-key-actions">' +
        '<button type="button" class="uh-btn uh-btn-primary uh-btn-sm" data-uh-copy-secret="' + esc(minted.plaintextKey) + '">' + esc(L.copyKey) + '</button>' +
        (hasLocalKeyInput
          ? '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-uh-fill-page="' + esc(minted.plaintextKey) + '">' + esc(L.fillQuickstart) + '</button>'
          : '') +
        '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-uh-test-key="' + esc(minted.plaintextKey) + '">' + esc(L.testModelsBtn) + '</button>' +
      '</div>' +
      '<div data-uh-test-output style="margin-top:8px;font-size:12.5px;color:#ABEFC6;display:none;"></div>' +
    '</div>';
  }

  function bindKeyRevealActions(root) {
    if (!root) return;
    root.querySelectorAll('[data-uh-copy-secret]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-uh-copy-secret');
        if (val && navigator.clipboard) {
          navigator.clipboard.writeText(val).then(function () {
            var orig = btn.textContent;
            btn.textContent = L.copied;
            setTimeout(function () { btn.textContent = orig; }, 1400);
          });
        }
      });
    });
    root.querySelectorAll('[data-uh-fill-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-uh-fill-page');
        var inp = document.getElementById('local-api-key');
        if (inp && val) {
          inp.value = val;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          closeModal();
          var qs = document.getElementById('quickstart');
          if (qs) qs.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    root.querySelectorAll('[data-uh-test-key]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var val = btn.getAttribute('data-uh-test-key');
        var out = root.querySelector('[data-uh-test-output]');
        if (!val || !out) return;
        btn.disabled = true;
        var origText = btn.textContent;
        btn.textContent = L.testingModels;
        out.style.display = 'block';
        out.style.color = '#E89B76';
        out.textContent = L.testingModels;
        try {
          var t0 = performance.now();
          var r = await fetch('/v1/models', {
            headers: { Authorization: 'Bearer ' + val, Accept: 'application/json' }
          });
          var ms = Math.round(performance.now() - t0);
          var j = null;
          try { j = await r.json(); } catch (e) {}
          var count = (j && Array.isArray(j.data)) ? j.data.length : 0;
          if (r.ok) {
            out.style.color = '#ABEFC6';
            out.textContent = IS_EN
              ? '✓ HTTP ' + r.status + ' OK (' + ms + ' ms) · Connected to ' + count + ' authorized models!'
              : '✓ HTTP ' + r.status + ' 连通成功（耗时 ' + ms + ' ms）· 当前密钥可调用 ' + count + ' 个在线模型';
          } else {
            out.style.color = '#FDA29B';
            out.textContent = 'HTTP ' + r.status + ' · ' + ((j && j.error && (j.error.message || j.error)) || 'Check credit balance');
          }
        } catch (e) {
          out.style.color = '#FDA29B';
          out.textContent = IS_EN ? 'Network error while calling /v1/models' : '调用 /v1/models 网络异常';
        }
        btn.disabled = false;
        btn.textContent = origText;
      });
    });
  }

  /* ── Modal Controller (Auth / Instant Key Issue / QR Wallet Top-Up) ── */
  function ensureModalRoot() {
    var el = document.getElementById('wanliu-unihub-modal-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'wanliu-unihub-modal-root';
      document.body.appendChild(el);
    }
    return el;
  }

  function stopTopupPolling() {
    if (state.topupPollTimer) {
      clearInterval(state.topupPollTimer);
      state.topupPollTimer = null;
    }
  }

  function closeModal() {
    state.modalOpen = false;
    stopTopupPolling();
    var root = document.getElementById('wanliu-unihub-modal-root');
    if (root) root.innerHTML = '';
  }

  function openAuthOrKeyModal(intent) {
    state.modalOpen = true;
    state.auth.error = '';
    state.auth.okMsg = '';
    if (state.session && state.session.user) {
      state.modalMode = 'quick-key';
    } else {
      state.modalMode = 'auth';
      state.postAuthTarget = (intent === 'login-only') ? 'close' : 'quick-key';
      state.auth.tab = (intent === 'register') ? 'register' : 'login';
    }
    renderModal();
  }

  function openTopupModal(prefillMinor, pendingCheckout) {
    if (!state.session || !state.session.user) {
      openAuthOrKeyModal('login-only');
      return;
    }
    stopTopupPolling();
    state.modalOpen = true;
    state.modalMode = 'topup';
    state.pendingCheckout = pendingCheckout || null;
    var defaultMinor = prefillMinor && prefillMinor >= 100 ? prefillMinor : 10000;
    var providers = (state.store && Array.isArray(state.store.providers) && state.store.providers.length)
      ? state.store.providers
      : ['wechat', 'alipay'];
    state.topupOrder = {
      provider: providers[0],
      amountMinor: defaultMinor,
      qrUrl: '',
      orderId: '',
      status: 'idle',
      error: ''
    };
    renderModal();
  }

  function renderModal() {
    var root = ensureModalRoot();
    if (!state.modalOpen) {
      root.innerHTML = '';
      return;
    }

    var wideClass = state.modalMode === 'quick-key' ? ' uh-modal-wide' : '';
    var innerHtml = '';

    if (state.modalMode === 'auth') {
      var title = state.postAuthTarget === 'quick-key' ? L.authModalTitleKey : L.authModalTitleLogin;
      var showTopHead = state.auth.tab === 'login' || state.auth.tab === 'register';
      innerHtml =
        '<div class="uh-modal-brand">' +
          '<img src="/brand/llmrouter-symbol-color.svg" alt="" width="18" height="18">' +
          '<span>' + esc(L.brandTag) + '</span>' +
        '</div>' +
        (showTopHead ? '<h2 class="uh-modal-title">' + esc(title) + '</h2><p class="uh-modal-sub">' + esc(L.authModalSub) + '</p>' : '') +
        '<div id="uh-modal-auth-body">' + renderAuthWidgetHtml() + '</div>';
    } else if (state.modalMode === 'quick-key') {
      var activeKeys = state.keys.filter(function (k) { return k.status === 'active'; });
      var acctName = (state.store && state.store.account && state.store.account.name) ||
        (state.session && state.session.user && (state.session.user.name || state.session.user.email)) || '';
      var creditsText = (state.store && state.store.credits)
        ? formatCredits(state.store.credits.availableUnits) + ' ' + L.creditsUnit
        : '';
      var keyRows = activeKeys.length
        ? '<div class="console-table-wrap" style="margin-bottom:14px;"><table class="console-table"><thead><tr>' +
            '<th>' + esc(IS_EN ? 'Name' : '名称') + '</th>' +
            '<th>' + esc(IS_EN ? 'Key Prefix' : '密钥前缀') + '</th>' +
            '<th>' + esc(IS_EN ? 'Created' : '创建时间') + '</th>' +
          '</tr></thead><tbody>' +
          activeKeys.slice(0, 5).map(function (k) {
            return '<tr><td><strong>' + esc(k.name) + '</strong></td>' +
              '<td class="console-mono">' + esc(k.keyPrefix) + '••••••••</td>' +
              '<td>' + esc(formatTime(k.createdAt)) + '</td></tr>';
          }).join('') +
          '</tbody></table></div>'
        : '<div class="uh-alert uh-alert-info">' + esc(L.noKeysYet) + '</div>';

      innerHtml =
        '<div class="uh-modal-brand">' +
          '<img src="/brand/llmrouter-symbol-color.svg" alt="" width="18" height="18">' +
          '<span>' + esc(acctName) + (creditsText ? ' · ' + esc(creditsText) : '') + '</span>' +
        '</div>' +
        '<h2 class="uh-modal-title">' + esc(L.quickKeyTitle) + '</h2>' +
        '<p class="uh-modal-sub">' + esc(L.quickKeySub) + '</p>' +
        '<div id="uh-modal-key-error"></div>' +
        '<form id="uh-modal-mint-form" class="console-issue-bar">' +
          '<input class="uh-input" type="text" name="keyName" value="Claude-Code-Key" maxlength="80" placeholder="' + esc(L.keyNamePh) + '" required>' +
          '<button type="submit" class="uh-btn uh-btn-primary">' + esc(L.mintBtn) + '</button>' +
        '</form>' +
        renderMintedKeyRevealHtml(state.latestMintedKey, true) +
        '<div style="font-size:13px;font-weight:700;color:var(--ink-soft);margin-bottom:8px;">' + esc(L.yourActiveKeys) + ' (' + activeKeys.length + ')</div>' +
        keyRows +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:6px;">' +
          '<a class="uh-btn uh-btn-secondary uh-btn-sm" href="' + CONSOLE_PATH + '?tab=plans">' + esc(L.topUpBtn) + '</a>' +
          '<a class="uh-text-btn" href="' + CONSOLE_PATH + '">' + esc(L.openFullConsole) + '</a>' +
        '</div>';
    } else if (state.modalMode === 'topup') {
      var tp = state.topupOrder;
      var providers = (state.store && Array.isArray(state.store.providers) && state.store.providers.length)
        ? state.store.providers
        : ['wechat', 'alipay'];
      var presets = [5000, 10000, 30000, 50000, 100000];
      var yuanVal = (tp.amountMinor / 100).toFixed(tp.amountMinor % 100 === 0 ? 0 : 2);

      innerHtml =
        '<div class="uh-modal-brand">' +
          '<img src="/brand/llmrouter-symbol-color.svg" alt="" width="18" height="18">' +
          '<span>' + esc(L.brandTag) + '</span>' +
        '</div>' +
        '<h2 class="uh-modal-title">' + esc(L.topupModalTitle) + '</h2>' +
        '<p class="uh-modal-sub">' + esc(L.topupModalSub) + '</p>' +
        (state.pendingCheckout
          ? '<div class="uh-alert uh-alert-info">' + esc(L.shortfallNotice.replace('{amt}', formatMoney(tp.amountMinor, 'CNY'))) + '</div>'
          : '') +
        (tp.error ? '<div class="uh-alert uh-alert-error">' + esc(tp.error) + '</div>' : '') +
        '<div class="uh-pill-switch" style="margin-bottom:12px;">' +
          providers.map(function (pv) {
            var label = pv === 'alipay' ? L.alipay : L.wechatPay;
            return '<button type="button" class="uh-pill-btn ' + (tp.provider === pv ? 'active' : '') + '" data-uh-topup-pv="' + esc(pv) + '">' + esc(label) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="uh-amount-grid">' +
          presets.map(function (pm) {
            return '<button type="button" class="uh-amount-pill ' + (tp.amountMinor === pm ? 'active' : '') + '" data-uh-topup-amt="' + pm + '">¥' + (pm / 100) + '</button>';
          }).join('') +
        '</div>' +
        '<form id="uh-topup-gen-form" class="uh-code-row">' +
          '<input class="uh-input" type="number" step="0.01" min="1" max="50000" name="yuan" value="' + esc(yuanVal) + '" aria-label="' + esc(L.customAmount) + '" required>' +
          '<button type="submit" class="uh-btn uh-btn-primary" ' + (tp.status === 'creating' ? 'disabled' : '') + '>' + esc(L.generateQr) + '</button>' +
        '</form>' +
        (tp.qrUrl
          ? '<div class="uh-qr-stage">' +
              '<div class="uh-qr-box">' + renderQrSvg(tp.qrUrl, 192) + '</div>' +
              '<div style="font-size:15px;font-weight:800;color:var(--ink-deep);margin-bottom:4px;">' + esc(formatMoney(tp.amountMinor, 'CNY')) + ' · ' + esc(tp.provider === 'alipay' ? L.alipay : L.wechatPay) + '</div>' +
              '<div style="font-size:12.5px;color:' + (tp.status === 'paid' ? '#067647' : 'var(--muted)') + ';font-weight:600;">' +
                esc(tp.status === 'paid' ? L.paidSuccess : L.waitingScan) +
              '</div>' +
            '</div>'
          : '');
    }

    root.innerHTML =
      '<div class="uh-modal-backdrop" data-uh-backdrop="1">' +
        '<div class="uh-modal' + wideClass + '" role="dialog" aria-modal="true">' +
          '<button type="button" class="uh-modal-close" aria-label="Close" data-uh-close-modal="1">×</button>' +
          innerHtml +
        '</div>' +
      '</div>';

    var backdrop = root.querySelector('[data-uh-backdrop]');
    if (backdrop) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) closeModal();
      });
    }
    var closeBtn = root.querySelector('[data-uh-close-modal]');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    if (state.modalMode === 'auth') {
      bindAuthWidgetEvents(root.querySelector('#uh-modal-auth-body'));
    } else if (state.modalMode === 'quick-key') {
      bindKeyRevealActions(root);
      var mintForm = root.querySelector('#uh-modal-mint-form');
      if (mintForm) {
        mintForm.addEventListener('submit', async function (ev) {
          ev.preventDefault();
          var nameVal = (mintForm.keyName.value || '').trim() || 'Default-Key';
          var btn = mintForm.querySelector('button[type="submit"]');
          var errBox = root.querySelector('#uh-modal-key-error');
          if (btn) { btn.disabled = true; btn.textContent = L.minting; }
          if (errBox) errBox.innerHTML = '';
          var res = await apiFetch('/keys', { method: 'POST', body: { name: nameVal } });
          if (res.ok && res.data && res.data.plaintextKey) {
            state.latestMintedKey = res.data;
            await loadKeys();
            renderModal();
            if (document.getElementById('wanliu-console-app')) renderConsoleApp();
          } else {
            if (btn) { btn.disabled = false; btn.textContent = L.mintBtn; }
            if (errBox) {
              errBox.innerHTML = '<div class="uh-alert uh-alert-error">' + esc(translateApiError(res.data, res.status)) + '</div>';
            }
          }
        });
      }
    } else if (state.modalMode === 'topup') {
      root.querySelectorAll('[data-uh-topup-pv]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.topupOrder.provider = btn.getAttribute('data-uh-topup-pv');
          state.topupOrder.qrUrl = '';
          stopTopupPolling();
          renderModal();
        });
      });
      root.querySelectorAll('[data-uh-topup-amt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.topupOrder.amountMinor = Number(btn.getAttribute('data-uh-topup-amt'));
          state.topupOrder.qrUrl = '';
          stopTopupPolling();
          renderModal();
        });
      });
      var tpForm = root.querySelector('#uh-topup-gen-form');
      if (tpForm) {
        tpForm.addEventListener('submit', async function (ev) {
          ev.preventDefault();
          var yuan = parseFloat(tpForm.yuan.value);
          if (!Number.isFinite(yuan) || yuan < 0.01) return;
          var minor = Math.round(yuan * 100);
          state.topupOrder.amountMinor = minor;
          state.topupOrder.status = 'creating';
          state.topupOrder.error = '';
          stopTopupPolling();
          renderModal();
          var res = await apiFetch('/topups', {
            method: 'POST',
            body: {
              provider: state.topupOrder.provider,
              amountMinor: String(minor),
              idempotencyKey: uuid4()
            }
          });
          if (res.ok && res.data && res.data.checkoutSession && res.data.checkoutSession.codeUrl) {
            state.topupOrder.orderId = res.data.id;
            state.topupOrder.qrUrl = res.data.checkoutSession.codeUrl;
            state.topupOrder.status = res.data.status || 'pending';
            renderModal();
            startTopupPolling(res.data.id);
          } else {
            state.topupOrder.status = 'idle';
            state.topupOrder.error = translateApiError(res.data, res.status);
            renderModal();
          }
        });
      }
    }
  }

  function startTopupPolling(topupId) {
    stopTopupPolling();
    state.topupPollTimer = setInterval(async function () {
      if (!state.modalOpen || state.modalMode !== 'topup') {
        stopTopupPolling();
        return;
      }
      try {
        var res = await apiFetch('/topups/' + encodeURIComponent(topupId));
        if (res.ok && res.data) {
          var st = res.data.status;
          if (st === 'succeeded' || st === 'paid' || st === 'settled' || st === 'completed') {
            stopTopupPolling();
            state.topupOrder.status = 'paid';
            renderModal();
            await loadStore();
            if (state.pendingCheckout) {
              var pc = state.pendingCheckout;
              state.pendingCheckout = null;
              await executeCardCheckout(pc.versionId, pc.card, pc.quantity, pc.autoRenew);
            }
            setTimeout(function () {
              closeModal();
              if (document.getElementById('wanliu-console-app')) renderConsoleApp();
            }, 1100);
          }
        }
      } catch (e) {}
    }, 2500);
  }

  /* ── Store Checkout & Auto-Shortfall Top-Up ── */
  function hasActiveMembership() {
    var list = (state.store && state.store.memberships) || [];
    return list.some(function (m) { return m.current || m.status === 'active'; });
  }

  function currentActivePersonalSubscription() {
    if (!state.store || !state.store.account || state.store.account.kind !== 'personal') return null;
    var list = state.store.memberships || [];
    return list.find(function (m) { return m.current || m.status === 'active'; }) || null;
  }

  async function executeCardCheckout(versionId, card, quantity, autoRenew) {
    if (!state.session || !state.session.user) {
      openAuthOrKeyModal('login-only');
      return;
    }
    var qty = Math.max(1, parseInt(quantity || 1, 10) || 1);
    var rule = card.rule || {};
    var isPack = card.productType === 'credit_pack';
    var unitPrice = (isPack && hasActiveMembership() && rule.memberPriceMinor)
      ? Number(rule.memberPriceMinor)
      : ((!isPack && autoRenew && rule.recurringPriceMinor)
          ? Number(rule.recurringPriceMinor)
          : Number(rule.priceMinor || 0));
    var expectedTotal = unitPrice * qty;
    var activeSub = (!isPack) ? currentActivePersonalSubscription() : null;
    var isUpgrade = Boolean(activeSub && activeSub.tierId !== card.tierId && Number(card.tierRank || 0) > Number(activeSub.tierRank || 0));

    var checkoutBody = {
      versionId: versionId,
      tierId: card.tierId,
      idempotencyKey: uuid4()
    };
    if (qty > 1 || isPack || (state.store && state.store.account && state.store.account.kind === 'enterprise')) {
      checkoutBody.quantity = qty;
    }
    if (!isPack) {
      checkoutBody.autoRenew = Boolean(autoRenew);
    }

    if (isUpgrade) {
      var qRes = await apiFetch('/checkout', {
        method: 'POST',
        body: {
          operation: 'quote',
          versionId: versionId,
          tierId: card.tierId,
          autoRenew: Boolean(autoRenew)
        }
      });
      if (qRes.ok && qRes.data && qRes.data.quote) {
        var qt = qRes.data.quote;
        expectedTotal = Math.max(0, Number(qt.priceMinor || 0) - Number(qt.estimatedReturnMinor || 0));
        checkoutBody = {
          versionId: versionId,
          tierId: card.tierId,
          idempotencyKey: uuid4(),
          autoRenew: Boolean(autoRenew),
          upgrade: {
            oldSubscriptionId: qt.oldSubscriptionId,
            estimatedReturnMinor: String(qt.estimatedReturnMinor)
          }
        };
      }
    }

    var walletAvail = Number((state.store && state.store.wallet && state.store.wallet.availableMinor) || 0);
    if (expectedTotal > walletAvail) {
      var diff = expectedTotal - walletAvail;
      openTopupModal(diff, { versionId: versionId, card: card, quantity: qty, autoRenew: Boolean(autoRenew) });
      return;
    }

    var cRes = await apiFetch('/checkout', { method: 'POST', body: checkoutBody });
    if (cRes.ok) {
      await loadStore();
      var banner = document.getElementById('console-global-feedback');
      if (banner) {
        banner.innerHTML = '<div class="uh-alert uh-alert-ok">' +
          esc(IS_EN
            ? '✓ Order completed (' + ((cRes.data && cRes.data.order && cRes.data.order.orderNo) || 'fulfilled') + ')! Credits & entitlements are now active.'
            : '✓ 购买成功（订单号 ' + ((cRes.data && cRes.data.order && cRes.data.order.orderNo) || '已生效') + '）！积分与套餐权益已实时入账。') +
          '</div>';
      }
      renderConsoleApp();
    } else if (cRes.data && /insufficient/i.test(cRes.data.error || '')) {
      var diffFallback = Math.max(100, expectedTotal - walletAvail);
      openTopupModal(diffFallback, { versionId: versionId, card: card, quantity: qty, autoRenew: Boolean(autoRenew) });
    } else {
      var bannerErr = document.getElementById('console-global-feedback');
      if (bannerErr) {
        bannerErr.innerHTML = '<div class="uh-alert uh-alert-error">' + esc(translateApiError(cRes.data, cRes.status)) + '</div>';
      }
    }
  }

  /* ── Full Dedicated Console Workspace (/console/ & /en/console/) ── */
  function readInitialTabFromUrl() {
    var qs = new URLSearchParams(window.location.search);
    var qTab = (qs.get('tab') || '').toLowerCase();
    var hTab = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    var candidate = qTab || hTab;
    if (['keys', 'plans', 'models', 'usage'].indexOf(candidate) !== -1) return candidate;
    return 'keys';
  }

  function setConsoleTab(tab) {
    state.activeTab = tab;
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.pathname + url.search);
    } catch (e) {}
    if (tab === 'models' && !state.models) loadModels().then(renderConsoleApp);
    if (tab === 'plans' && !state.store && !state.publicStore) {
      (getToken() ? loadStore() : loadPublicStore()).then(renderConsoleApp);
    }
    if (tab === 'usage' && getToken() && !state.activity) loadActivity().then(renderConsoleApp);
    renderConsoleApp();
  }

  function renderConsoleKpiStrip() {
    if (!state.session || !state.store) return '';
    var avail = formatCredits(state.store.credits && state.store.credits.availableUnits);
    var held = formatCredits(state.store.credits && state.store.credits.heldUnits);
    var cash = formatMoney(state.store.wallet && state.store.wallet.availableMinor, state.store.currency);
    var activeSub = (state.store.memberships || []).find(function (m) { return m.current || m.status === 'active'; });

    return '<div class="console-kpi-grid">' +
      '<div class="console-kpi-card">' +
        '<div class="console-kpi-label">' + esc(L.availCredits) + '</div>' +
        '<div class="console-kpi-val" style="color:var(--accent-dark);">' + esc(avail) + '</div>' +
        '<div class="console-kpi-foot"><span>' + esc(L.heldCredits) + ': ' + esc(held) + '</span></div>' +
      '</div>' +
      '<div class="console-kpi-card">' +
        '<div class="console-kpi-label">' + esc(L.walletBalance) + '</div>' +
        '<div class="console-kpi-val">' + esc(cash) + '</div>' +
        '<div class="console-kpi-foot">' +
          '<button type="button" class="uh-text-btn" data-console-open-topup="1">' + esc(L.topUpBtn) + ' →</button>' +
        '</div>' +
      '</div>' +
      '<div class="console-kpi-card">' +
        '<div class="console-kpi-label">' + esc(L.activePlan) + '</div>' +
        '<div class="console-kpi-val" style="font-size:17px;">' + esc(activeSub ? activeSub.name : L.noActivePlan) + '</div>' +
        '<div class="console-kpi-foot">' +
          '<span>' + esc(activeSub ? ((IS_EN ? 'Expires ' : '到期 ') + formatTime(activeSub.periodEnd)) : (IS_EN ? 'Buy credit packs anytime' : '按量积分包无门槛即买即用')) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="console-kpi-card">' +
        '<div class="console-kpi-label">' + esc(L.yourActiveKeys) + '</div>' +
        '<div class="console-kpi-val">' + state.keys.filter(function (k) { return k.status === 'active'; }).length + '</div>' +
        '<div class="console-kpi-foot"><span>Base URL: <code>/v1</code></span></div>' +
      '</div>' +
    '</div>';
  }

  function renderKeysTabHtml() {
    if (!state.session || !state.session.user) {
      var bullets = IS_EN ? [
        'Powered directly by the UniHub unified identity & ledger: sign in with your existing UniHub account right on llmrouter.quukk.com and issue uh_live_* keys that sync two-way with UniHub in real time.',
        'Plug straight into SuperWagie, Claude Code (/v1/messages), Codex CLI (/v1/responses), and OpenAI SDKs.',
        'Scan WeChat Pay or Alipay QR codes inline to top up your shared UniHub wallet or purchase ¥62+ pay-as-you-go credit packs.',
        'Two-phase hold & settle protection: upstream timeouts or 5xx errors automatically release 100% of held credits.'
      ] : [
        '底层直连归一（UniHub）统一身份与账本底座：直接使用同一套 UniHub 账号（个人/企业空间通用）在万流站内一站式完成登录与 uh_live_* 密钥签发，与 unihub.quukk.com 实时双向同步。',
        '一把密钥同时打通 OpenAI (/v1/chat/completions)、Responses (/v1/responses) 与 Anthropic (/v1/messages) 协议。',
        '支持站内直接生成微信支付 / 支付宝二维码充值同一归一钱包、购买按量积分包或订阅套餐，实时入账。',
        '二阶段预扣与核销保护：流式中断、上游超时或报错 100% 自动释放冻结积分，异常零扣费。'
      ];
      return '<div class="console-auth-grid">' +
        '<div class="console-auth-card" id="console-inline-auth-mount">' + renderAuthWidgetHtml() + '</div>' +
        '<div class="console-feature-box">' +
          '<h3>' + esc(IS_EN ? 'One-Stop Unified Gateway Console' : '万流一站式开发者控制台') + '</h3>' +
          '<ul class="console-feature-list">' +
            bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') +
          '</ul>' +
          '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">' +
            '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-goto-tab="plans">' + esc(IS_EN ? 'Preview Credit Packs & Plans →' : '免登录预览套餐与积分包 →') + '</button>' +
            '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-goto-tab="models">' + esc(IS_EN ? 'Browse Live Model Pricing →' : '浏览实时在线模型费率 →') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    var sampleKey = (state.latestMintedKey && state.latestMintedKey.plaintextKey) || 'uh_live_your_api_key';
    var rowsHtml = state.keys.length
      ? '<div class="console-table-wrap"><table class="console-table"><thead><tr>' +
          '<th>' + esc(IS_EN ? 'Label' : '密钥名称') + '</th>' +
          '<th>' + esc(IS_EN ? 'Prefix' : '密钥前缀') + '</th>' +
          '<th>' + esc(IS_EN ? 'Status' : '状态') + '</th>' +
          '<th>' + esc(IS_EN ? 'Created' : '创建时间') + '</th>' +
          '<th>' + esc(IS_EN ? 'Last Used' : '最近调用') + '</th>' +
          '<th>' + esc(IS_EN ? 'Actions' : '操作') + '</th>' +
        '</tr></thead><tbody>' +
        state.keys.map(function (k) {
          var isAct = k.status === 'active';
          return '<tr>' +
            '<td><strong>' + esc(k.name) + '</strong></td>' +
            '<td class="console-mono">' + esc(k.keyPrefix) + '••••••••</td>' +
            '<td><span class="console-badge ' + (isAct ? 'console-badge-ok' : 'console-badge-muted') + '">' + esc(isAct ? L.statusActive : L.statusRevoked) + '</span></td>' +
            '<td>' + esc(formatTime(k.createdAt)) + '</td>' +
            '<td>' + esc(k.lastUsedAt ? formatTime(k.lastUsedAt) : L.neverUsed) + '</td>' +
            '<td>' +
              (isAct
                ? '<div style="display:flex;gap:6px;">' +
                    '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-rotate-key="' + esc(k.id) + '">' + esc(L.rotateBtn) + '</button>' +
                    '<button type="button" class="uh-btn uh-btn-danger uh-btn-sm" data-console-revoke-key="' + esc(k.id) + '">' + esc(L.revokeBtn) + '</button>' +
                  '</div>'
                : '—') +
            '</td>' +
          '</tr>';
        }).join('') +
        '</tbody></table></div>'
      : '<div class="uh-alert uh-alert-info">' + esc(L.noKeysYet) + '</div>';

    return '<div class="console-panel">' +
        '<div class="console-panel-head">' +
          '<div>' +
            '<h2>' + esc(IS_EN ? 'API Key Lifecycle Management' : 'API Key 签发与生命周期管理') + '</h2>' +
            '<p>' + esc(IS_EN ? 'Keys authenticate against https://llmrouter.quukk.com/v1 and /v1/messages with real-time credit settlement.' : '签发的 uh_live_* 密钥可同时请求 https://llmrouter.quukk.com/v1 与 Anthropic 原生 /v1/messages 接口。') + '</p>' +
          '</div>' +
        '</div>' +
        '<form id="console-mint-key-form" class="console-issue-bar">' +
          '<input class="uh-input" type="text" name="keyName" value="Claude-Code-Key" maxlength="80" placeholder="' + esc(L.keyNamePh) + '" required>' +
          '<button type="submit" class="uh-btn uh-btn-primary">' + esc(L.mintBtn) + '</button>' +
        '</form>' +
        renderMintedKeyRevealHtml(state.latestMintedKey, false) +
        rowsHtml +
      '</div>' +
      '<div class="console-panel">' +
        '<div class="console-panel-head">' +
          '<div>' +
            '<h2>' + esc(IS_EN ? 'One-Click Agent Configuration' : '极速填入智能体与 SDK') + '</h2>' +
            '<p>' + esc(IS_EN ? 'Copy pre-configured environment snippets populated with your latest key.' : '签发新密钥后下方示例自动填入明文令牌，一键复制即可在终端或代码中直连。') + '</p>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;">' +
          '<div class="code-block" style="margin:0;">' +
            '<button type="button" class="copy-btn" data-uh-copy-pre="1">' + esc(IS_EN ? 'Copy' : '复制') + '</button>' +
            '<pre># Claude Code (Anthropic Messages)\nexport ANTHROPIC_BASE_URL="https://llmrouter.quukk.com"\nexport ANTHROPIC_AUTH_TOKEN="' + esc(sampleKey) + '"\nexport ANTHROPIC_MODEL="kimi-for-coding-highspeed"\nclaude</pre>' +
          '</div>' +
          '<div class="code-block" style="margin:0;">' +
            '<button type="button" class="copy-btn" data-uh-copy-pre="1">' + esc(IS_EN ? 'Copy' : '复制') + '</button>' +
            '<pre># Codex CLI / OpenAI SDK / SuperWagie\nexport OPENAI_BASE_URL="https://llmrouter.quukk.com/v1"\nexport OPENAI_API_KEY="' + esc(sampleKey) + '"\ncurl -sS https://llmrouter.quukk.com/v1/models \\\n  -H "Authorization: Bearer ' + esc(sampleKey) + '"</pre>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderPlansTabHtml() {
    var loggedIn = Boolean(state.session && state.store);
    var catalog = null;
    var currency = 'CNY';
    if (loggedIn && state.store && state.store.catalog) {
      catalog = state.store.catalog;
      currency = state.store.currency || 'CNY';
    } else if (state.publicStore) {
      currency = state.publicStore.currency || 'CNY';
      catalog = state.storePreviewKind === 'enterprise' ? state.publicStore.enterprise : state.publicStore.personal;
    }

    var cards = (catalog && Array.isArray(catalog.cards)) ? catalog.cards : [];
    var versionId = (catalog && catalog.versionId) || '';
    var packs = cards.filter(function (c) { return c.productType === 'credit_pack'; });
    var subs = cards.filter(function (c) { return c.productType !== 'credit_pack'; });
    var isMember = hasActiveMembership();
    var activeSub = currentActivePersonalSubscription();

    var membershipsHtml = '';
    if (loggedIn && Array.isArray(state.store.memberships) && state.store.memberships.length) {
      membershipsHtml =
        '<div class="console-panel">' +
          '<div class="console-panel-head"><div>' +
            '<h2>' + esc(IS_EN ? 'Your Subscriptions & Auto-Renew' : '当前订阅与自动续费管理') + '</h2>' +
          '</div></div>' +
          '<div class="console-table-wrap"><table class="console-table"><thead><tr>' +
            '<th>' + esc(IS_EN ? 'Plan' : '订阅方案') + '</th>' +
            '<th>' + esc(IS_EN ? 'Status' : '状态') + '</th>' +
            '<th>' + esc(IS_EN ? 'Period End' : '当前周期截止') + '</th>' +
            '<th>' + esc(IS_EN ? 'Auto-Renew' : '到期自动续费') + '</th>' +
          '</tr></thead><tbody>' +
          state.store.memberships.map(function (m) {
            return '<tr>' +
              '<td><strong>' + esc(m.name) + '</strong></td>' +
              '<td><span class="console-badge ' + (m.current ? 'console-badge-ok' : 'console-badge-muted') + '">' + esc(m.status) + '</span></td>' +
              '<td>' + esc(formatTime(m.periodEnd)) + '</td>' +
              '<td>' +
                '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">' +
                  '<input type="checkbox" data-console-autorenew="' + esc(m.id) + '" ' + (m.autoRenew ? 'checked' : '') + '>' +
                  '<span>' + esc(m.autoRenew ? (IS_EN ? 'Enabled' : '已开启') : (IS_EN ? 'Off' : '未开启')) + '</span>' +
                '</label>' +
              '</td>' +
            '</tr>';
          }).join('') +
          '</tbody></table></div>' +
        '</div>';
    }

    function renderCardItem(card, idx) {
      var rule = card.rule || {};
      var disp = card.display || {};
      var isPack = card.productType === 'credit_pack';
      var priceMinor = Number(rule.priceMinor || 0);
      var memMinor = rule.memberPriceMinor ? Number(rule.memberPriceMinor) : null;
      var recurMinor = (!isPack && rule.recurringPriceMinor) ? Number(rule.recurringPriceMinor) : null;
      var effectiveMinor = (isPack && isMember && memMinor) ? memMinor : priceMinor;
      var isCurrentSub = Boolean(!isPack && activeSub && activeSub.tierId === card.tierId);
      var isUpgrade = Boolean(!isPack && activeSub && !isCurrentSub && Number(card.tierRank || 0) > Number(activeSub.tierRank || 0));
      var benefits = Array.isArray(disp.benefits) ? disp.benefits : [];

      return '<div class="store-card ' + (idx === 1 ? 'featured' : '') + '" data-store-card="' + esc(card.tierId) + '">' +
        '<div>' +
          '<h3 class="store-card-title">' + esc(disp.name || card.tierId) + '</h3>' +
          '<p class="store-card-desc">' + esc(disp.description || '') + '</p>' +
          '<div class="store-price-row">' +
            '<span class="store-price-main">' + esc(formatMoney(effectiveMinor, currency)) + '</span>' +
            (rule.validDays ? '<span class="store-price-unit">/ ' + esc(L.validDays.replace('{d}', String(rule.validDays))) + '</span>' : '') +
            (rule.billingCycle ? '<span class="store-price-unit">/ ' + esc(rule.billingCycle) + '</span>' : '') +
          '</div>' +
          (memMinor
            ? '<div style="margin-bottom:10px;"><span class="store-member-tag">' + esc(L.memberPrice.replace('{p}', formatMoney(memMinor, currency))) + '</span></div>'
            : (recurMinor
                ? '<div style="margin-bottom:10px;"><span class="store-member-tag">' + esc((IS_EN ? 'Auto-renew ' : '连续订阅优惠价 ') + formatMoney(recurMinor, currency)) + '</span></div>'
                : '')) +
          '<ul class="store-benefits">' +
            benefits.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
        '<div class="store-card-controls">' +
          (isPack
            ? '<div class="store-ctrl-inline"><span>' + esc(L.qtyLabel) + '</span>' +
                '<input class="uh-input" style="width:78px;padding:5px 8px;text-align:center;" type="number" min="1" max="20" value="1" data-card-qty="1">' +
              '</div>'
            : '<label class="store-ctrl-inline" style="cursor:pointer;"><span>' + esc(L.autoRenewLabel) + '</span>' +
                '<input type="checkbox" data-card-autorenew="1">' +
              '</label>') +
          '<button type="button" class="uh-btn ' + (idx === 1 ? 'uh-btn-primary' : 'uh-btn-secondary') + ' uh-btn-block" ' +
            (isCurrentSub ? 'disabled' : '') +
            ' data-buy-tier="' + esc(card.tierId) + '" data-buy-version="' + esc(versionId) + '">' +
            esc(!loggedIn ? L.signInToBuy : (isCurrentSub ? (IS_EN ? 'Current Active Plan' : '当前生效方案') : (isUpgrade ? L.upgradeNow : L.buyNow))) +
          '</button>' +
        '</div>' +
      '</div>';
    }

    var previewSwitch = !loggedIn ? (
      '<div class="uh-pill-switch">' +
        '<button type="button" class="uh-pill-btn ' + (state.storePreviewKind === 'personal' ? 'active' : '') + '" data-store-preview="personal">' + esc(L.personalPreview) + '</button>' +
        '<button type="button" class="uh-pill-btn ' + (state.storePreviewKind === 'enterprise' ? 'active' : '') + '" data-store-preview="enterprise">' + esc(L.enterprisePreview) + '</button>' +
      '</div>'
    ) : (
      '<button type="button" class="uh-btn uh-btn-primary uh-btn-sm" data-console-open-topup="1">' + esc(L.topUpBtn) + '</button>'
    );

    return membershipsHtml +
      '<div class="console-panel">' +
        '<div class="console-panel-head">' +
          '<div>' +
            '<h2>' + esc(IS_EN ? 'Credit Packs & Subscriptions Storefront' : '万流积分包与订阅商城') + '</h2>' +
            '<p>' + esc(IS_EN ? 'Instant in-site purchase with wallet balance or inline WeChat Pay / Alipay QR code.' : '支持钱包余额直购；余额不足时自动弹出微信支付 / 支付宝二维码补齐差额并一键完成开通。') + '</p>' +
          '</div>' +
          previewSwitch +
        '</div>' +
        (packs.length
          ? '<div class="store-section-title">● ' + esc(L.packSection) + '</div>' +
            '<div class="store-cards-grid">' + packs.map(renderCardItem).join('') + '</div>'
          : '') +
        (subs.length
          ? '<div class="store-section-title">● ' + esc(L.subSection) + '</div>' +
            '<div class="store-cards-grid">' + subs.map(renderCardItem).join('') + '</div>'
          : '') +
        (!cards.length
          ? '<div class="uh-alert uh-alert-info">' + esc(IS_EN ? 'Loading live storefront catalog…' : '正在加载实时套餐与积分包目录…') + '</div>'
          : '') +
      '</div>';
  }

  function formatPublicRateLine(p) {
    var raw = String((p && p.display) || (formatCredits(p && p.minLedgerUnits) + ' ' + L.creditsUnit + ' / ' + ((p && p.unit) || 'call')));
    if (/实扣金额|折算/.test(raw)) {
      return IS_EN ? 'Metered in Credits by actual request usage' : '按实际调用规格结算积分';
    }
    if (!IS_EN) return raw;
    return raw
      .replace(/缓存命中输入每百万 tokens[，,\s]*/g, 'Cache-hit input / 1M tokens: ')
      .replace(/缓存未命中输入每百万 tokens[，,\s]*/g, 'Input / 1M tokens: ')
      .replace(/输入每百万 tokens[，,\s]*/g, 'Input / 1M tokens: ')
      .replace(/输出每百万 tokens[，,\s]*/g, 'Output / 1M tokens: ')
      .replace(/空闲\s*/g, 'off-peak ')
      .replace(/[，,]\s*高峰\s*/g, ', peak ')
      .replace(/\s*积分/g, ' Credits')
      .replace(/\/\s*百万 tokens/g, '/ 1M tokens')
      .replace(/\/\s*张/g, '/ image')
      .replace(/\/\s*页/g, '/ page')
      .replace(/\/\s*秒/g, '/ sec')
      .replace(/字符/g, 'chars')
      .replace(/\/\s*次/g, '/ call');
  }

  function renderModelsTabHtml() {
    var list = (state.models && Array.isArray(state.models.models)) ? state.models.models : [];
    var opsSet = {};
    list.forEach(function (m) {
      (m.operations || []).forEach(function (op) { opsSet[op] = true; });
    });
    var ops = Object.keys(opsSet).sort();
    var q = (state.modelSearch || '').trim().toLowerCase();
    var filtered = list.filter(function (m) {
      var matchOp = state.modelFilterOp === 'all' || (m.operations || []).indexOf(state.modelFilterOp) !== -1;
      if (!matchOp) return false;
      if (!q) return true;
      var hay = (m.modelId + ' ' + (m.displayName || '') + ' ' + (m.operations || []).join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    return '<div class="console-panel">' +
      '<div class="console-panel-head">' +
        '<div>' +
          '<h2>' + esc(IS_EN ? 'Live Published Model Catalog & Credit Rates' : '实时在线模型目录与分项积分费率') + '</h2>' +
          '<p>' + esc(L.modelsCount.replace('{n}', String(list.length))) + ' · ' + esc(IS_EN ? 'Click any model ID to copy' : '点击任意模型 ID 即可一键复制') + '</p>' +
        '</div>' +
        '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-refresh-models="1">' + esc(L.refreshBtn) + '</button>' +
      '</div>' +
      '<div class="models-toolbar">' +
        '<input class="uh-input" type="search" id="console-model-search" value="' + esc(state.modelSearch) + '" placeholder="' + esc(L.searchModelsPh) + '">' +
        '<div class="uh-pill-switch">' +
          '<button type="button" class="uh-pill-btn ' + (state.modelFilterOp === 'all' ? 'active' : '') + '" data-model-op="all">' + esc(L.allOps) + '</button>' +
          ops.map(function (op) {
            return '<button type="button" class="uh-pill-btn ' + (state.modelFilterOp === op ? 'active' : '') + '" data-model-op="' + esc(op) + '">' + esc(op) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      (filtered.length
        ? '<div class="console-table-wrap"><table class="console-table"><thead><tr>' +
            '<th>' + esc(IS_EN ? 'Canonical Model ID' : '规范模型 ID') + '</th>' +
            '<th>' + esc(IS_EN ? 'Operations' : '模态类型') + '</th>' +
            '<th>' + esc(IS_EN ? 'Metered Credit Rates' : '分项计费标准（积分）') + '</th>' +
          '</tr></thead><tbody>' +
          filtered.map(function (m) {
            var rates = (m.pricing || []).map(function (p) {
              return '<div>' + esc(formatPublicRateLine(p)) + '</div>';
            }).join('');
            return '<tr>' +
              '<td><button type="button" class="model-id-chip" data-copy-modelid="' + esc(m.modelId) + '">' + esc(m.modelId) + '</button></td>' +
              '<td>' + (m.operations || []).map(function (op) { return '<span class="console-badge">' + esc(op) + '</span>'; }).join(' ') + '</td>' +
              '<td><div class="model-rate-list">' + rates + '</div></td>' +
            '</tr>';
          }).join('') +
          '</tbody></table></div>'
        : '<div class="uh-alert uh-alert-info">' + esc(IS_EN ? 'Loading or no matching models found.' : '正在加载或未找到匹配的模型。') + '</div>') +
    '</div>';
  }

  function renderUsageTabHtml() {
    if (!state.session || !state.session.user) {
      return '<div class="console-panel" style="text-align:center;padding:36px 20px;">' +
        '<h2 style="margin:0 0 8px;">' + esc(IS_EN ? 'Sign In to View Usage & Billing Ledger' : '登录后查看实时调用与二阶段核销账单') + '</h2>' +
        '<p style="color:var(--muted);margin:0 0 18px;font-size:13.5px;">' + esc(IS_EN ? 'Inspect per-request pre-authorization holds, actual settled credits, and automatic error releases.' : '逐笔核对每次请求的预扣冻结额度、实际结算积分与异常自动退回记录。') + '</p>' +
        '<button type="button" class="uh-btn uh-btn-primary" data-console-goto-tab="keys">' + esc(L.signIn) + ' / ' + esc(L.signUp) + '</button>' +
      '</div>';
    }
    var sum = (state.activity && state.activity.summary) || { calls: 0, settled: 0, currency: 'CNY', toppedUp: '0', spent: '0' };
    var entries = (state.activity && Array.isArray(state.activity.entries)) ? state.activity.entries : [];

    return '<div class="console-kpi-grid">' +
        '<div class="console-kpi-card"><div class="console-kpi-label">' + esc(L.callsTotal) + '</div><div class="console-kpi-val">' + esc(sum.calls) + '</div></div>' +
        '<div class="console-kpi-card"><div class="console-kpi-label">' + esc(L.callsSettled) + '</div><div class="console-kpi-val">' + esc(sum.settled) + '</div></div>' +
        '<div class="console-kpi-card"><div class="console-kpi-label">' + esc(L.cashToppedUp) + '</div><div class="console-kpi-val">' + esc(formatMoney(sum.toppedUp, sum.currency)) + '</div></div>' +
        '<div class="console-kpi-card"><div class="console-kpi-label">' + esc(L.cashSpent) + '</div><div class="console-kpi-val">' + esc(formatMoney(sum.spent, sum.currency)) + '</div></div>' +
      '</div>' +
      '<div class="console-panel">' +
        '<div class="console-panel-head">' +
          '<div>' +
            '<h2>' + esc(IS_EN ? 'Two-Phase Hold & Settlement Ledger' : '调用预扣与精确核销流水（最近 200 笔）') + '</h2>' +
          '</div>' +
          '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-refresh-usage="1">' + esc(L.refreshBtn) + '</button>' +
        '</div>' +
        (entries.length
          ? '<div class="console-table-wrap"><table class="console-table"><thead><tr>' +
              '<th>' + esc(IS_EN ? 'Time' : '时间') + '</th>' +
              '<th>' + esc(IS_EN ? 'Model / Capability' : '调用模型 / 能力') + '</th>' +
              '<th>' + esc(IS_EN ? 'Status' : '核销状态') + '</th>' +
              '<th>' + esc(IS_EN ? 'Held Credits' : '预扣上限') + '</th>' +
              '<th>' + esc(IS_EN ? 'Settled Credits' : '实扣积分') + '</th>' +
              '<th>Request ID</th>' +
            '</tr></thead><tbody>' +
            entries.map(function (row) {
              var u = row.usage || {};
              var modelLabel = u.modelId || u.model || u.serviceId || u.routeId || '—';
              var stOk = row.status === 'settled';
              return '<tr>' +
                '<td>' + esc(formatTime(row.createdAt)) + '</td>' +
                '<td class="console-mono">' + esc(modelLabel) + '</td>' +
                '<td><span class="console-badge ' + (stOk ? 'console-badge-ok' : 'console-badge-muted') + '">' + esc(row.status) + '</span></td>' +
                '<td>' + esc(formatCredits(row.authorizedUnits)) + '</td>' +
                '<td><strong>' + esc(formatCredits(row.settledUnits)) + '</strong></td>' +
                '<td class="console-mono" style="color:var(--muted);">' + esc((row.requestId || '').slice(0, 18)) + '</td>' +
              '</tr>';
            }).join('') +
            '</tbody></table></div>'
          : '<div class="uh-alert uh-alert-info">' + esc(L.noUsageYet) + '</div>') +
      '</div>';
  }

  function renderConsoleApp() {
    var mount = document.getElementById('wanliu-console-app');
    if (!mount) return;
    var loggedIn = Boolean(state.session && state.session.user);
    var acct = state.store && state.store.account;
    var kindText = acct ? (acct.kind === 'enterprise' ? L.enterpriseKind : L.personalKind) : '';
    var userLabel = loggedIn
      ? ((acct && acct.name) || state.session.user.name || state.session.user.email || state.session.user.phone || '')
      : '';

    var heroRight = loggedIn
      ? '<div class="console-account-bar">' +
          '<span class="console-badge console-badge-ok">● ' + esc(userLabel) + (kindText ? ' (' + esc(kindText) + ')' : '') + '</span>' +
          '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-open-topup="1">' + esc(L.topUpBtn) + '</button>' +
          '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-switch-acct="1">' + esc(L.switchWorkspace) + '</button>' +
          '<button type="button" class="uh-btn uh-btn-secondary uh-btn-sm" data-console-logout="1">' + esc(L.signOut) + '</button>' +
        '</div>'
      : '<div class="console-account-bar">' +
          '<span class="console-badge">' + esc(IS_EN ? 'Guest Preview · Sign in below to issue keys' : '访客预览中 · 在下方登录即可签发密钥与充值') + '</span>' +
        '</div>';

    var tabBody = '';
    if (state.activeTab === 'keys') tabBody = renderKeysTabHtml();
    else if (state.activeTab === 'plans') tabBody = renderPlansTabHtml();
    else if (state.activeTab === 'models') tabBody = renderModelsTabHtml();
    else tabBody = renderUsageTabHtml();

    mount.innerHTML =
      '<div class="console-hero">' +
        '<div>' +
          '<h1 class="console-hero-title">' +
            esc(IS_EN ? 'Wanliu LLMRouter Developer Console' : '万流 LLMRouter 开发者控制台') +
          '</h1>' +
          '<p class="console-hero-sub">' +
            esc(IS_EN
              ? 'Backed directly by the UniHub unified identity & billing ledger — manage uh_live_* API keys, credit packs, WeChat/Alipay QR top-ups, live model rates, and usage ledgers in one place without leaving llmrouter.quukk.com.'
              : '底层直连归一（UniHub）统一身份与计费账本——全程在万流站内一站式管理 uh_live_* 密钥、按量积分包与订阅、微信/支付宝扫码充值及核销账单，与 UniHub 门户实时互通。') +
          '</p>' +
        '</div>' +
        heroRight +
      '</div>' +
      '<div id="console-global-feedback"></div>' +
      renderConsoleKpiStrip() +
      '<div class="console-tabs" role="tablist">' +
        '<button type="button" class="console-tab ' + (state.activeTab === 'keys' ? 'active' : '') + '" data-console-tab="keys">' + esc(IS_EN ? '1. API Keys' : '1. API 密钥管理') + '</button>' +
        '<button type="button" class="console-tab ' + (state.activeTab === 'plans' ? 'active' : '') + '" data-console-tab="plans">' + esc(IS_EN ? '2. Credits, Plans & Top-Up' : '2. 额度、套餐与充值') + '</button>' +
        '<button type="button" class="console-tab ' + (state.activeTab === 'models' ? 'active' : '') + '" data-console-tab="models">' + esc(IS_EN ? '3. Live Models & Rates' : '3. 实时模型与费率') + '</button>' +
        '<button type="button" class="console-tab ' + (state.activeTab === 'usage' ? 'active' : '') + '" data-console-tab="usage">' + esc(IS_EN ? '4. Usage & Ledger' : '4. 调用与扣费明细') + '</button>' +
      '</div>' +
      '<div id="console-tab-stage">' + tabBody + '</div>';

    /* Bind Console Events */
    var inlineAuth = document.getElementById('console-inline-auth-mount');
    if (inlineAuth) bindAuthWidgetEvents(inlineAuth);
    bindKeyRevealActions(mount);

    mount.querySelectorAll('[data-console-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setConsoleTab(btn.getAttribute('data-console-tab'));
      });
    });
    mount.querySelectorAll('[data-console-goto-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setConsoleTab(btn.getAttribute('data-console-goto-tab'));
      });
    });
    mount.querySelectorAll('[data-console-open-topup]').forEach(function (btn) {
      btn.addEventListener('click', function () { openTopupModal(10000, null); });
    });
    var switchBtn = mount.querySelector('[data-console-switch-acct]');
    if (switchBtn) {
      switchBtn.addEventListener('click', function () {
        state.modalOpen = true;
        state.modalMode = 'auth';
        state.postAuthTarget = 'close';
        state.auth.tab = 'login';
        renderModal();
      });
    }
    var logoutBtn = mount.querySelector('[data-console-logout]');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    var mintForm = mount.querySelector('#console-mint-key-form');
    if (mintForm) {
      mintForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        var nameVal = (mintForm.keyName.value || '').trim() || 'Default-Key';
        var btn = mintForm.querySelector('button[type="submit"]');
        if (btn) { btn.disabled = true; btn.textContent = L.minting; }
        var res = await apiFetch('/keys', { method: 'POST', body: { name: nameVal } });
        if (res.ok && res.data && res.data.plaintextKey) {
          state.latestMintedKey = res.data;
          await loadKeys();
          renderConsoleApp();
        } else {
          if (btn) { btn.disabled = false; btn.textContent = L.mintBtn; }
          var fb = document.getElementById('console-global-feedback');
          if (fb) fb.innerHTML = '<div class="uh-alert uh-alert-error">' + esc(translateApiError(res.data, res.status)) + '</div>';
        }
      });
    }

    mount.querySelectorAll('[data-console-rotate-key]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        if (!window.confirm(L.confirmRotate)) return;
        var id = btn.getAttribute('data-console-rotate-key');
        btn.disabled = true;
        var res = await apiFetch('/keys/' + encodeURIComponent(id) + '/rotate', { method: 'POST' });
        if (res.ok && res.data && res.data.plaintextKey) {
          state.latestMintedKey = res.data;
          await loadKeys();
          renderConsoleApp();
        } else {
          btn.disabled = false;
        }
      });
    });

    mount.querySelectorAll('[data-console-revoke-key]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        if (!window.confirm(L.confirmRevoke)) return;
        var id = btn.getAttribute('data-console-revoke-key');
        btn.disabled = true;
        var res = await apiFetch('/keys/' + encodeURIComponent(id), { method: 'DELETE' });
        if (res.ok) {
          await loadKeys();
          renderConsoleApp();
        } else {
          btn.disabled = false;
        }
      });
    });

    mount.querySelectorAll('[data-uh-copy-pre]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pre = btn.parentElement.querySelector('pre');
        if (pre && navigator.clipboard) {
          navigator.clipboard.writeText(pre.textContent).then(function () {
            var orig = btn.textContent;
            btn.textContent = L.copied;
            setTimeout(function () { btn.textContent = orig; }, 1200);
          });
        }
      });
    });

    mount.querySelectorAll('[data-store-preview]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.storePreviewKind = btn.getAttribute('data-store-preview');
        renderConsoleApp();
      });
    });

    mount.querySelectorAll('[data-buy-tier]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!state.session || !state.session.user) {
          setConsoleTab('keys');
          return;
        }
        var tierId = btn.getAttribute('data-buy-tier');
        var versionId = btn.getAttribute('data-buy-version');
        var cardWrap = btn.closest('[data-store-card]');
        var qtyInput = cardWrap && cardWrap.querySelector('[data-card-qty]');
        var arInput = cardWrap && cardWrap.querySelector('[data-card-autorenew]');
        var cards = (state.store && state.store.catalog && state.store.catalog.cards) || [];
        var cardObj = cards.find(function (c) { return c.tierId === tierId; });
        if (cardObj && versionId) {
          executeCardCheckout(versionId, cardObj, qtyInput ? qtyInput.value : 1, arInput ? arInput.checked : false);
        }
      });
    });

    mount.querySelectorAll('[data-console-autorenew]').forEach(function (chk) {
      chk.addEventListener('change', async function () {
        var subId = chk.getAttribute('data-console-autorenew');
        chk.disabled = true;
        await apiFetch('/subscriptions/' + encodeURIComponent(subId) + '/auto-renew', {
          method: 'PUT',
          body: { autoRenew: Boolean(chk.checked) }
        });
        await loadStore();
        renderConsoleApp();
      });
    });

    var searchInput = mount.querySelector('#console-model-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var pos = searchInput.selectionStart;
        state.modelSearch = searchInput.value;
        renderConsoleApp();
        var next = document.getElementById('console-model-search');
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
    }
    mount.querySelectorAll('[data-model-op]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.modelFilterOp = btn.getAttribute('data-model-op');
        renderConsoleApp();
      });
    });
    mount.querySelectorAll('[data-copy-modelid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mid = btn.getAttribute('data-copy-modelid');
        if (mid && navigator.clipboard) {
          navigator.clipboard.writeText(mid).then(function () {
            var prev = btn.textContent;
            btn.textContent = L.copied + ' ' + mid;
            setTimeout(function () { btn.textContent = prev; }, 1200);
          });
        }
      });
    });
    var refreshModelsBtn = mount.querySelector('[data-console-refresh-models]');
    if (refreshModelsBtn) {
      refreshModelsBtn.addEventListener('click', function () {
        loadModels().then(renderConsoleApp);
      });
    }
    var refreshUsageBtn = mount.querySelector('[data-console-refresh-usage]');
    if (refreshUsageBtn) {
      refreshUsageBtn.addEventListener('click', function () {
        loadActivity().then(renderConsoleApp);
      });
    }
  }

  /* ── Global Click Delegation for In-Page Modal Triggers ── */
  function bindGlobalTriggers() {
    document.addEventListener('click', function (ev) {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var trigger = ev.target && ev.target.closest && ev.target.closest('[data-wanliu-action]');
      if (!trigger) return;
      var act = trigger.getAttribute('data-wanliu-action');
      var onConsolePage = Boolean(document.getElementById('wanliu-console-app'));
      if (act === 'issue-key') {
        ev.preventDefault();
        if (onConsolePage) {
          setConsoleTab('keys');
        } else {
          openAuthOrKeyModal('issue-key');
        }
      } else if (act === 'register') {
        ev.preventDefault();
        if (onConsolePage) {
          state.auth.tab = 'register';
          setConsoleTab('keys');
        } else {
          openAuthOrKeyModal('register');
        }
      } else if (act === 'login') {
        ev.preventDefault();
        if (onConsolePage) {
          state.auth.tab = 'login';
          setConsoleTab('keys');
        } else {
          openAuthOrKeyModal('login-only');
        }
      } else if (act === 'topup') {
        ev.preventDefault();
        openTopupModal(10000, null);
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.modalOpen) closeModal();
    });
  }

  /* ── Bootstrap ── */
  async function init() {
    bindGlobalTriggers();
    var consoleMount = document.getElementById('wanliu-console-app');
    if (consoleMount) {
      var qs = new URLSearchParams(window.location.search);
      if (qs.get('auth') === 'register') state.auth.tab = 'register';
      state.activeTab = readInitialTabFromUrl();
      renderConsoleApp();
    }

    var hasSess = await loadSessionAndCore();
    if (consoleMount) {
      if (!hasSess) await loadPublicStore();
      if (state.activeTab === 'models') await loadModels();
      if (state.activeTab === 'usage' && hasSess) await loadActivity();
      renderConsoleApp();
      if (new URLSearchParams(window.location.search).get('action') === 'topup' && hasSess) {
        openTopupModal(10000, null);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
