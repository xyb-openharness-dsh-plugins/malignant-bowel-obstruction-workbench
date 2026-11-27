/* 小通宝 FlowPal · 恶性肠梗阻工作台 · 演示原型（v0.1）
   纯静态单页：双击 index.html 即可打开，不需要构建与服务端。
   所有医学内容为占位，标【待核】；所有人名/记录为合成示例，不对应真实患者。 */
(function () {
  'use strict'

  var VERSION = '0.1.0-demo'
  var STORE_KEY = 'flowpal.demo.ui'
  var SUB_LABELS = {
    signs: '求助信号', handoff: '急诊交接卡', lane: '事件泳道', list: '发作记录',
    today: '最近', all: '全部记录', food: '进食饮水', weight: '体重', support: '营养支持',
    drain: '胃管与引流', ct: '腹部 CT', cards: '指标卡', table: '全部记录',
    questions: '要问的问题', prefs: '我们在意的事', profile: '基础档案',
    check: '匹配检查', result: '结果分析', files: '资料', summary: '交接摘要',
    store: '配置目录', subject: '档案'
  }
  var NAV = [
    { key: 'dash', label: '看板' },
    { key: 'help', label: '立即求助' },
    { key: 'episode', label: '梗阻发作' },
    { key: 'observe', label: '居家观察' },
    { key: 'intake', label: '进食与营养' },
    { key: 'imaging', label: '检查与影像' },
    { key: 'labs', label: '炎症指标' },
    { key: 'goals', label: '照护目标' },
    { key: 'chart', label: '病情一图秀' },
    { key: 'trial', label: '临床研究' },
    { key: 'docs', label: '资料与交接' },
    { key: 'settings', label: '设置' }
  ]

  /* ---------------- 合成示例数据（A 刚确诊记录少 / B 长期随访记录多） ---------------- */
  var DEMO = {
    A: {
      id: 'A',
      subject: '林女士（合成）',
      reporter: '家属代记',
      note: '刚确诊 6 周，记录较少；正在决定下一步照护方向。',
      episodes: [
        { id: 'E-001', start: '2026-11-04', end: '2026-11-06', place: '急诊', summary: '首次发作，留置胃管减压', note: '出院时胃管已拔除' }
      ],
      obs: [
        { id: 'O-001', date: '2026-11-10', vomit: 1, flatus: '有', stool: '无', bloat: '轻度（自述）', oral: '半流食少量' },
        { id: 'O-002', date: '2026-11-14', vomit: 2, flatus: '有', stool: '无', bloat: '中度（自述）', oral: '流食少量' },
        { id: 'O-003', date: '2026-11-20', vomit: 1, flatus: '有', stool: '少量', bloat: '轻度（自述）', oral: '半流食半碗' }
      ],
      drain: [
        { id: 'D-001', date: '2026-11-06', amount: 700, look: '黄绿色混浊（原文）', kind: '胃管' },
        { id: 'D-002', date: '2026-11-07', amount: 420, look: '黄绿色（原文）', kind: '胃管' }
      ],
      goals: [
        { id: 'Q-001', text: '现在这个阶段，优先考虑的是舒服一点，还是再试一次手术？', done: false },
        { id: 'Q-002', text: '胃管需要带多久？回家后谁负责护理？', done: true }
      ],
      prefs: '希望能在家多待一些时间，夜里疼痛要能压得住。',
      ct: [
        { id: 'CT-001', date: '2026-11-04', kind: '腹部 CT（增强）', place: '急诊影像科（合成）',
          finding: '原文（合成示例）：小肠肠管扩张，可见气液平面；未见明确穿孔征象。', films: '手机相册（合成）' },
        { id: 'CT-002', date: '2026-11-18', kind: '腹部立位平片', place: '门诊影像科（合成）',
          finding: '原文（合成示例）：肠管积气较前减少。', films: '文件袋（合成）' }
      ],
      labs: [
        { id: 'L-001', date: '2026-11-04', crp: 48, wbc: 11.2, anc: 8.6, pct: 0.42, source: '急诊化验（合成）' },
        { id: 'L-002', date: '2026-11-10', crp: 22, wbc: 8.1, anc: 5.4, pct: 0.18, source: '门诊复查（合成）' },
        { id: 'L-003', date: '2026-11-20', crp: 9, wbc: 6.4, anc: 3.8, pct: 0.06, source: '门诊复查（合成）' }
      ],
      weight: [
        { date: '2026-11-04', kg: 58.2 }, { date: '2026-11-10', kg: 56.9 }, { date: '2026-11-20', kg: 57.4 }
      ],
      support: [
        { id: 'N-001', from: '2026-11-04', to: '2026-11-06', mode: '肠外营养（住院，原文）', detail: '出院小结原文：住院期间静脉营养支持。' },
        { id: 'N-002', from: '2026-11-07', to: '', mode: '口服营养补充（原文）', detail: '门诊原文：可少量多餐，具体方案由营养门诊随访。' }
      ],
      docs: [
        { id: 'F-001', name: '腹部 CT 报告（合成）', date: '2026-11-04', kind: '影像报告', place: '手机相册' },
        { id: 'F-002', name: '出院小结（合成）', date: '2026-11-06', kind: '住院资料', place: '文件袋' }
      ]
    },
    B: {
      id: 'B',
      subject: '陈先生（合成）',
      reporter: '本人 + 家属代记',
      note: '随访 14 个月，反复发作 4 次；有引流记录与多轮照护目标讨论。',
      episodes: [
        { id: 'E-011', start: '2025-09-18', end: '2025-09-25', place: '住院', summary: '第一次发作，保守处理后缓解', note: '' },
        { id: 'E-012', start: '2025-12-02', end: '2025-12-09', place: '住院', summary: '第二次发作，置入肠道支架', note: '' },
        { id: 'E-013', start: '2026-04-11', end: '2026-04-15', place: '急诊', summary: '第三次发作，胃管减压 4 天', note: '' },
        { id: 'E-014', start: '2026-10-22', end: '', place: '居家', summary: '第四次发作，居家照护中', note: '胃管在位，每周随访' }
      ],
      obs: [
        { id: 'O-101', date: '2026-08-02', vomit: 0, flatus: '有', stool: '有', bloat: '无（自述）', oral: '软食大半碗' },
        { id: 'O-102', date: '2026-08-16', vomit: 1, flatus: '有', stool: '有', bloat: '轻度（自述）', oral: '软食半碗' },
        { id: 'O-103', date: '2026-09-06', vomit: 2, flatus: '有', stool: '少量', bloat: '中度（自述）', oral: '半流食少量' },
        { id: 'O-104', date: '2026-09-27', vomit: 3, flatus: '无', stool: '无', bloat: '明显（自述）', oral: '仅饮水' },
        { id: 'O-105', date: '2026-10-18', vomit: 1, flatus: '有', stool: '无', bloat: '中度（自述）', oral: '流食少量' },
        { id: 'O-106', date: '2026-11-01', vomit: 2, flatus: '有', stool: '无', bloat: '中度（自述）', oral: '流食半碗' },
        { id: 'O-107', date: '2026-11-15', vomit: 1, flatus: '有', stool: '少量', bloat: '轻度（自述）', oral: '半流食半碗' },
        { id: 'O-108', date: '2026-11-24', vomit: 4, flatus: '无', stool: '无', bloat: '明显（自述）', oral: '仅饮水' }
      ],
      drain: [
        { id: 'D-101', date: '2026-10-22', amount: 900, look: '黄绿色（原文）', kind: '胃管' },
        { id: 'D-102', date: '2026-10-24', amount: 650, look: '黄绿色（原文）', kind: '胃管' },
        { id: 'D-103', date: '2026-10-27', amount: 480, look: '淡黄（原文）', kind: '胃管' },
        { id: 'D-104', date: '2026-11-02', amount: 520, look: '黄绿色（原文）', kind: '胃管' },
        { id: 'D-105', date: '2026-11-09', amount: 380, look: '淡黄（原文）', kind: '胃管' },
        { id: 'D-106', date: '2026-11-16', amount: 610, look: '黄绿色（原文）', kind: '胃管' },
        { id: 'D-107', date: '2026-11-23', amount: 720, look: '黄绿色（原文）', kind: '胃管' }
      ],
      goals: [
        { id: 'Q-101', text: '支架还能维持多久？再堵了怎么办？', done: true },
        { id: 'Q-102', text: '如果不再住院，家里的引流护理谁来做？', done: false },
        { id: 'Q-103', text: '现在最应该抓住的是哪件事？', done: false },
        { id: 'Q-104', text: '止痛方案调整找谁？多久复评一次？', done: false },
        { id: 'Q-105', text: '营养上一天至少要吃进多少？', done: false }
      ],
      prefs: '尽量少跑医院；能自己下床走几步就不想长期卧床。',
      ct: [
        { id: 'CT-101', date: '2025-09-18', kind: '腹部 CT（增强）', place: '住院影像科（合成）',
          finding: '原文（合成示例）：小肠肠管扩张伴气液平面，移行带位于回肠。', films: '文件袋（合成）' },
        { id: 'CT-102', date: '2025-12-02', kind: '腹部 CT（增强）', place: '住院影像科（合成）',
          finding: '原文（合成示例）：结肠支架在位，近端肠管扩张。', films: '文件袋（合成）' },
        { id: 'CT-103', date: '2026-10-22', kind: '腹部 CT（增强）', place: '急诊影像科（合成）',
          finding: '原文（合成示例）：小肠肠管扩张，可见气液平面；支架段未见明确狭窄加重。', films: '手机相册（合成）' }
      ],
      labs: [
        { id: 'L-101', date: '2025-09-18', crp: 96, wbc: 13.4, anc: 10.2, pct: 0.85, source: '住院化验（合成）' },
        { id: 'L-102', date: '2025-09-24', crp: 41, wbc: 9.2, anc: 6.1, pct: 0.22, source: '住院复查（合成）' },
        { id: 'L-103', date: '2025-12-03', crp: 63, wbc: 10.8, anc: 8.0, pct: 0.31, source: '住院化验（合成）' },
        { id: 'L-104', date: '2026-04-12', crp: 58, wbc: 9.9, anc: 7.2, pct: 0.28, source: '急诊化验（合成）' },
        { id: 'L-105', date: '2026-10-22', crp: 74, wbc: 11.6, anc: 8.9, pct: 0.36, source: '急诊化验（合成）' },
        { id: 'L-106', date: '2026-11-23', crp: 46, wbc: 9.4, anc: 6.5, pct: 0.14, source: '居家随访化验（合成）' }
      ],
      weight: [
        { date: '2025-09-18', kg: 71.5 }, { date: '2025-12-03', kg: 69.2 }, { date: '2026-04-12', kg: 67.8 },
        { date: '2026-08-02', kg: 66.0 }, { date: '2026-10-22', kg: 63.4 }, { date: '2026-11-23', kg: 62.7 }
      ],
      support: [
        { id: 'N-101', from: '2025-09-18', to: '2025-09-25', mode: '肠外营养（住院，原文）', detail: '出院小结原文：禁食期间静脉营养。' },
        { id: 'N-102', from: '2025-12-02', to: '2025-12-09', mode: '肠外营养（住院，原文）', detail: '出院小结原文：支架置入后短期静脉营养。' },
        { id: 'N-103', from: '2026-10-25', to: '', mode: '肠内营养（居家，原文）', detail: '随访单原文：经胃管少量肠内营养，耐受情况记录在随访单。' }
      ],
      docs: [
        { id: 'F-101', name: '肠道支架置入记录（合成）', date: '2025-12-04', kind: '手术记录', place: '文件袋' },
        { id: 'F-102', name: '腹部 CT（2026-10）（合成）', date: '2026-10-22', kind: '影像报告', place: '手机相册' },
        { id: 'F-103', name: '居家护理随访单（合成）', date: '2026-11-23', kind: '随访记录', place: '文件袋' }
      ]
    }
  }

  /* ---------------- 状态 ---------------- */
  var ui = loadUi()
  var state = {
    profile: 'B',
    route: 'dash',
    sub: '',
    style: ui.style || 'C',
    paneOpen: false,
    paneW: ui.paneW || 340,
    series: ui.series || { vomit: true, drain: true, oral: false, weight: true, crp: false },
    seq: 1000
  }

  function loadUi() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') } catch (e) { return {} }
  }
  function saveUi() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ style: state.style, paneW: state.paneW, series: state.series })) } catch (e) {}
  }

  var $ = function (id) { return document.getElementById(id) }
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }
  function profile() { return DEMO[state.profile] }

  function toast(msg) {
    var t = $('toast')
    t.textContent = msg
    t.hidden = false
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { t.hidden = true }, 2600)
  }

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '')
    var parts = raw.split('/').filter(Boolean)
    var root = parts[0] || 'dash'
    if (!NAV.some(function (n) { return n.key === root })) root = 'dash'
    return { route: root, sub: parts[1] || '' }
  }
  function go(route, sub) {
    var h = '#/' + route + (sub ? '/' + sub : '')
    if (location.hash === h) render()
    else location.hash = h
  }

  /* ---------------- AI 面板 ---------------- */
  function openPane() {
    state.paneOpen = true
    var pane = $('pane')
    pane.hidden = false
    pane.style.width = state.paneW + 'px'
    $('aiToggle').setAttribute('aria-expanded', 'true')
    $('aiState').textContent = '开'
  }
  function closePane() {
    state.paneOpen = false
    $('pane').hidden = true
    $('aiToggle').setAttribute('aria-expanded', 'false')
    $('aiState').textContent = '关'
  }
  function draft(text) {
    openPane()
    $('aiInput').value = text
    $('aiInput').focus()
    $('aiInput').setSelectionRange(text.length, text.length)
  }

  /* ---------------- 公共片段 ---------------- */
  function pageHead(title, sub, actionsHtml) {
    return '<div class="page-head">' +
      '<div><h1 class="page-title">' + esc(title) + '</h1>' +
      (sub ? '<div class="page-sub">' + esc(sub) + '</div>' : '') + '</div>' +
      '<div class="page-actions">' +
      '<button class="btn btn-sm" type="button" data-act="discuss" data-page="' + state.route + '">和 AI 讨论</button>' +
      (actionsHtml || '') +
      '</div></div>'
  }
  function demoBanner() {
    var p = profile()
    return '<div class="row"><div class="row-main">' +
      '<div class="row-title">当前档案：' + esc(p.subject) + ' <span class="tag">合成示例</span></div>' +
      '<div class="row-meta">' + esc(p.reporter) + ' · ' + esc(p.note) + '</div></div>' +
      '<div class="row-actions"><button class="btn btn-sm" type="button" data-act="switch-profile">切换到' +
      (state.profile === 'A' ? '长期随访档案' : '刚确诊档案') + '</button></div></div>'
  }
  function aiExample(label, prompt) {
    return '<button class="btn btn-sm" type="button" data-act="ai-example" data-prompt="' + esc(prompt) + '">' +
      esc(label) + '</button>'
  }
  function footNote() {
    return '<div class="foot">演示原型 · 版本 ' + esc(VERSION) + ' · 合成示例数据，不代表真实患者 · 医学内容均待临床审核' +
      ' · 本台只做信息整理与就诊准备，不做判断</div>'
  }

  /* ---------------- 页面：看板 ---------------- */
  function pageDash() {
    var p = profile()
    var last = p.obs[p.obs.length - 1]
    var lastEp = p.episodes[p.episodes.length - 1]
    var openQ = p.goals.filter(function (q) { return !q.done }).length
    return '<section class="page">' +
      pageHead('看板', '一句话看清：现在要不要去医院、今天记了什么、下次复诊问什么') +
      demoBanner() +
      '<div class="hero" style="margin-top:12px">' +
      '<div class="hero-sos">' +
      '<div><h2 class="hero-title">先看这一条：出现这些情况，先去医院</h2>' +
      '<p class="hero-text">反复呕吐、腹胀明显加重、停止排气排便、腹痛剧烈或发热 —— 具体表述与阈值<b>【待核】</b>，本台不判断是否发生梗阻。</p></div>' +
      '<div class="hero-actions">' +
      '<button class="btn btn-sos" type="button" data-go="help/signs">打开求助页</button>' +
      '<button class="btn" type="button" data-go="help/handoff">带走急诊交接卡</button>' +
      '</div></div></div>' +
      '<div class="grid grid-3">' +
      card('今天的观察', last ? esc(last.date) + ' 记录：呕吐 ' + last.vomit + ' 次 · 排气 ' + esc(last.flatus) : '还没有记录',
        '<div class="card-actions">' + aiExample('用一句话记一条（示例）', '帮我记一条今天的观察：') +
        '<button class="btn btn-sm" type="button" data-go="observe/today">打开</button></div>') +
      card('最近一次发作', lastEp ? esc(lastEp.start) + ' · ' + esc(lastEp.summary) : '没有发作记录',
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="episode/lane">发作泳道</button></div>') +
      card('复诊要问', openQ + ' 个问题还没勾掉',
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="goals/questions">整理问题</button></div>') +
      '</div>' +
      '<div class="grid grid-2">' +
      card('病情一图秀', '呕吐次数、引流量、进食耐受三条线各自归一化，不跨指标比较',
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="chart">查看</button></div>') +
      card('交接摘要', '把最近的观察事实整理成一页，可复制或导出文件',
        '<div class="card-actions">' + aiExample('帮我整理交接摘要（示例）', '帮我把最近两周的观察记录整理成就诊交接摘要，只列事实：') +
        '<button class="btn btn-sm" type="button" data-go="docs/summary">生成</button></div>') +
      '</div>' +
      '<div class="grid grid-3">' +
      card('检查与影像（' + p.ct.length + ' 份）', '最近：' + esc(p.ct[p.ct.length - 1].date + ' ' + p.ct[p.ct.length - 1].kind),
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="imaging/ct">打开</button></div>') +
      card('炎症指标', '最近 CRP ' + esc(p.labs[p.labs.length - 1].crp) + ' mg/L · ' + esc(p.labs[p.labs.length - 1].date),
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="labs/cards">看卡片</button></div>') +
      card('进食与营养', '最近体重 ' + esc(p.weight[p.weight.length - 1].kg) + ' kg · ' + esc(p.weight[p.weight.length - 1].date),
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="intake/weight">打开</button></div>') +
      '</div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">全部模块</h3>' +
      '<span class="card-meta">每个入口都能打开</span></div><div class="module-grid">' +
      NAV.filter(function (n) { return n.key !== 'settings' && n.key !== 'dash' }).map(function (n) {
        return '<button class="module" type="button" data-go="' + n.key + '">' +
          '<span class="module-name">' + esc(n.label) + '</span>' +
          '<span class="module-desc">' + esc(moduleDesc(n.key)) + '</span></button>'
      }).join('') + '</div></div>' + footNote() + '</section>'
  }
  function moduleDesc(key) {
    var d = {
      help: '先求助，再记录', episode: '按次记录发作', observe: '呕吐、排气、排便、腹胀',
      intake: '进食、体重、营养与引流', imaging: 'CT 与报告原文', labs: 'CRP、WBC、ANC、PCT',
      goals: '要问的问题与在意的事', chart: '多指标时间轴', trial: '登记字段与检索记录',
      docs: '资料存放与交接摘要'
    }
    return d[key] || ''
  }
  function card(title, body, actionsHtml) {
    return '<div class="card"><div class="card-head"><h3 class="card-title">' + esc(title) + '</h3></div>' +
      '<div class="card-body">' + body + '</div>' + (actionsHtml || '') + '</div>'
  }

  /* ---------------- 页面：立即求助 ---------------- */
  var SOS_SIGNS = [
    '呕吐越来越频繁，或呕吐物有粪样外观【待核】',
    '腹胀在短时间内明显加重，腹部发硬【待核】',
    '停止排气、停止排便超过一天（照护者观察）【待核】',
    '腹痛剧烈，或按下去很痛、松手更痛【待核】',
    '发热、明显心慌、头晕或站不稳【待核】'
  ]
  function pageHelp(sub) {
    if (sub === 'handoff') return pageHandoff()
    var p = profile()
    return '<section class="page">' + pageHead('立即求助', '先处理眼前，再补记录；这一页不依赖档案、网络或 AI') +
      '<div class="hero"><h2 class="hero-title">如果正在发生：先联系急救或就近急诊</h2>' +
      '<p class="hero-text">下面是帮助家人向医护人员讲清情况的提示。条目全部标【待核】，不作为判断依据，也不替代分诊。</p>' +
      '<div class="hero-actions"><button class="btn btn-sos" type="button" data-go="help/handoff">打开空白交接卡</button>' +
      '<button class="btn" type="button" data-act="copy-signs">复制求助清单</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">照护者可以观察到的表现</h3>' +
      '<span class="card-meta">来源待补 · 全部【待核】</span></div>' +
      '<div class="list">' + SOS_SIGNS.map(function (s, i) {
        return '<div class="row"><div class="row-main"><div class="row-title">' + (i + 1) + '. ' + esc(s) + '</div></div></div>'
      }).join('') + '</div>' +
      '<p class="hint">这些条目只用于提醒「该联系谁」，不构成判断，也不给出在家处理的做法。</p></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">当前档案最近一次发作</h3></div>' +
      '<div class="card-body">' + (p.episodes.length ? esc(p.episodes[p.episodes.length - 1].start) + ' · ' + esc(p.episodes[p.episodes.length - 1].summary) : '没有记录') + '</div>' +
      '<div class="card-actions"><button class="btn btn-sm" type="button" data-act="discuss" data-page="help">把最近病程带进 AI 对话</button></div></div>' +
      footNote() + '</section>'
  }
  function pageHandoff() {
    var p = profile()
    var last = p.obs[p.obs.length - 1]
    return '<section class="page">' + pageHead('急诊交接卡', '可以空白带走；不要求先记录完整') +
      '<div class="card"><div class="card-head"><h3 class="card-title">基本信息（演示）</h3><span class="card-meta">合成示例</span></div>' +
      '<div class="table"><table><tbody>' +
      '<tr><td class="th">称呼</td><td class="td">' + esc(p.subject) + '</td></tr>' +
      '<tr><td class="th">谁在记录</td><td class="td">' + esc(p.reporter) + '</td></tr>' +
      '<tr><td class="th">已知诊断（原话）</td><td class="td">【按病历原文照抄，本台不填】</td></tr>' +
      '<tr><td class="th">最近一次发作</td><td class="td">' + (p.episodes.length ? esc(p.episodes[p.episodes.length - 1].start) + ' ' + esc(p.episodes[p.episodes.length - 1].summary) : '【留空】') + '</td></tr>' +
      '<tr><td class="th">最近的观察</td><td class="td">' + (last ? esc(last.date) + '：呕吐 ' + last.vomit + ' 次，排气 ' + esc(last.flatus) + '，排便 ' + esc(last.stool) : '【留空】') + '</td></tr>' +
      '<tr><td class="th">正在用的药（原话）</td><td class="td">【按药盒原文照抄，本台不给用药意见】</td></tr>' +
      '</tbody></table></div>' +
      '<div class="card-actions">' +
      '<button class="btn btn-primary" type="button" data-act="copy-handoff">复制这张卡</button>' +
      '<button class="btn" type="button" data-act="export-handoff">导出为文本文件</button>' +
      '<button class="btn btn-ghost" type="button" data-go="dash">回到看板</button>' +
      '</div></div>' + footNote() + '</section>'
  }

  /* ---------------- 页面：梗阻发作 ---------------- */
  function pageEpisode(sub) {
    var p = profile()
    if (sub === 'lane') return pageLane()
    return '<section class="page">' + pageHead('梗阻发作', '按次记录，不覆盖历史；每次都是一条独立事件',
      '<button class="btn btn-sm btn-primary" type="button" data-act="add-episode">＋ 记一次发作</button>') +
      '<div class="note">发作之间互相独立，本台不合并、不判断严重程度；「改这一条」会在原记录上留新版本。</div>' +
      '<div class="list">' + (p.episodes.length ? p.episodes.slice().reverse().map(function (e) {
        return '<div class="row"><div class="row-main">' +
          '<div class="row-title">' + esc(e.id) + ' · ' + esc(e.start) + (e.end ? ' → ' + esc(e.end) : '（进行中）') + '</div>' +
          '<div class="row-meta">' + esc(e.place) + ' · ' + esc(e.summary) + (e.note ? ' · ' + esc(e.note) : '') + '</div></div>' +
          '<div class="row-actions"><button class="more" type="button" aria-label="更多" data-act="edit-episode" data-id="' + esc(e.id) + '">⋯</button></div></div>'
      }).join('') : '<div class="empty">还没有发作记录</div>') + '</div>' +
      '<p class="hint">点「⋯」可以改这一条；不做删除。</p>' + footNote() + '</section>'
  }
  function pageLane() {
    var p = profile()
    var min = '2025-09-01', max = '2026-11-30'
    function pos(d) {
      var t = Date.parse(d), a = Date.parse(min), b = Date.parse(max)
      return Math.max(0, Math.min(96, (t - a) / (b - a) * 100))
    }
    var rows = '<div class="lane-row"><span class="lane-name">发作</span><div class="lane-track">' +
      p.episodes.map(function (e) {
        var w = e.end ? Math.max(2, pos(e.end) - pos(e.start)) : 2
        return '<span class="node" style="left:' + pos(e.start).toFixed(1) + '%;width:' + w.toFixed(1) + '%" title="' +
          esc(e.id + ' ' + e.start) + '">' + esc(e.id) + '</span>'
      }).join('') + '</div></div>' +
      '<div class="lane-row"><span class="lane-name">引流记录</span><div class="lane-track">' +
      p.drain.map(function (d) {
        return '<span class="node node-ghost" style="left:' + pos(d.date).toFixed(1) + '%;width:1.6%" title="' +
          esc(d.date + ' ' + d.amount + ' mL') + '"></span>'
      }).join('') + '</div></div>' +
      '<div class="tickrow"><span>' + esc(min) + '</span><span>' + esc(max) + '</span></div>'
    return '<section class="page">' + pageHead('梗阻发作 · 事件泳道', '把多次发作与引流记录放在同一条时间轴上') +
      '<div class="chart"><div class="chart-head"><span class="chart-title">事件泳道</span>' +
      '<span class="chart-note">只画时间位置，不表示严重程度；发作与引流分层</span></div>' +
      '<div class="lane">' + rows + '</div>' +
      '<div class="legend"><span class="legend-item"><span class="dot dot-a"></span>发作事件</span>' +
      '<span class="legend-item"><span class="dot dot-b"></span>引流记录</span></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">这次发作的经过</h3></div>' +
      '<div class="card-body">点泳道上的节点可以查看该次发作的原文记录。演示数据只有 ' + p.episodes.length + ' 次。</div></div>' +
      footNote() + '</section>'
  }

  /* ---------------- 页面：居家观察 ---------------- */
  function pageObserve(sub) {
    var p = profile()
    var rows = sub === 'today' ? p.obs.slice(-3) : p.obs.slice().reverse()
    return '<section class="page">' + pageHead('居家观察', '只记看到的事实与照护者的原话，不做判断',
      '<button class="btn btn-sm btn-primary" type="button" data-act="add-obs">＋ 记一条</button>') +
      '<div class="tabs"><button class="tab ' + (sub === 'today' ? 'active' : '') + '" type="button" data-go="observe/today">最近</button>' +
      '<button class="tab ' + (sub === 'all' ? 'active' : '') + '" type="button" data-go="observe/all">全部记录</button></div>' +
      (rows.length ? '<div class="table"><table><thead><tr><th class="th">日期</th><th class="th">呕吐（次/日）</th>' +
        '<th class="th">排气</th><th class="th">排便</th><th class="th">腹胀（自述）</th><th class="th">进食耐受</th><th class="th"></th></tr></thead><tbody>' +
        rows.map(function (o) {
          return '<tr><td class="td">' + esc(o.date) + '</td><td class="td td-num">' + o.vomit + '</td>' +
            '<td class="td">' + esc(o.flatus) + '</td><td class="td">' + esc(o.stool) + '</td>' +
            '<td class="td">' + esc(o.bloat) + '</td><td class="td">' + esc(o.oral) + '</td>' +
            '<td class="td"><button class="more" type="button" aria-label="更多" data-act="edit-obs" data-id="' + esc(o.id) + '">⋯</button></td></tr>'
        }).join('') + '</tbody></table></div>' : '<div class="empty">还没有观察记录</div>') +
      '<div class="note">「⋯ 更多」里可以改这一条。空着的项保持为空，不补 0，也不推算。</div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">换个说法记</h3></div>' +
      '<div class="card-body">不知道怎么填时，说一句话就行，AI 会先给候选，你逐项核对后再保存。</div>' +
      '<div class="card-actions">' + aiExample('试试：昨晚吐了两次（示例）', '帮我记一条：昨晚吐了两次，没排气，肚子胀得厉害，只喝了几口水。') + '</div></div>' +
      footNote() + '</section>'
  }

  /* ---------------- 页面：进食与引流 ---------------- */
  function pageIntake(sub) {
    var p = profile()
    var tab = (sub === 'weight' || sub === 'support' || sub === 'drain') ? sub : 'food'
    var body
    if (tab === 'drain') {
      body = p.drain.length ? '<div class="table"><table><thead><tr><th class="th">日期</th><th class="th">方式</th>' +
        '<th class="th">引流量（mL）</th><th class="th">性状（原文）</th><th class="th"></th></tr></thead><tbody>' +
        p.drain.slice().reverse().map(function (d) {
          return '<tr><td class="td">' + esc(d.date) + '</td><td class="td">' + esc(d.kind) + '</td>' +
            '<td class="td td-num">' + d.amount + '</td><td class="td">' + esc(d.look) + '</td>' +
            '<td class="td"><button class="more" type="button" aria-label="更多" data-act="edit-drain" data-id="' + esc(d.id) + '">⋯</button></td></tr>'
        }).join('') + '</tbody></table></div>' : '<div class="empty">还没有引流记录</div>'
      body += '<div class="note">引流量只记录数字与原文描述，不判断多少是否正常。</div>' +
        '<div class="card-actions" style="margin-top:8px">' +
        aiExample('用一句话记引流量（示例）', '帮我记一条引流：今天胃管引流出 420 毫升，淡黄色。') +
        '<button class="btn btn-sm btn-primary" type="button" data-act="add-drain">＋ 记一条</button></div>'
    } else if (tab === 'weight') {
      var ws = p.weight
      body = '<div class="chart"><div class="chart-head"><span class="chart-title">体重记录</span>' +
        '<span class="chart-note">' + (ws.length ? ws.length + ' 次 · 最近 ' + esc(ws[ws.length - 1].date) : '没有记录') + '</span></div>' +
        (ws.length ? spark(ws.map(function (w) { return w.kg }), 560, 90) : '<div class="empty">还没有体重记录</div>') +
        '<div class="table"><table><thead><tr><th class="th">日期</th><th class="th">体重（kg）</th><th class="th">较上次</th></tr></thead><tbody>' +
        ws.slice().reverse().map(function (w, i, arr) {
          var prev = arr[i + 1]
          var d = prev ? Math.round((w.kg - prev.kg) * 10) / 10 : null
          return '<tr><td class="td">' + esc(w.date) + '</td><td class="td td-num">' + w.kg + '</td>' +
            '<td class="td td-num">' + (d == null ? '—' : (d > 0 ? '+' : '') + d) + '</td></tr>'
        }).join('') + '</tbody></table></div>' +
        '<div class="note">体重按时间记录，不换算、不推断；称重条件（同一台秤、同一时间）建议保持稳定。</div>' +
        '<div class="card-actions" style="margin-top:8px">' +
        '<button class="btn btn-sm btn-primary" type="button" data-act="add-weight">＋ 记一次体重</button></div>'
    } else if (tab === 'support') {
      body = '<div class="list">' + (p.support.length ? p.support.slice().reverse().map(function (n) {
        return '<div class="row"><div class="row-main">' +
          '<div class="row-title">' + esc(n.mode) + '</div>' +
          '<div class="row-meta">' + esc(n.from) + (n.to ? ' → ' + esc(n.to) : ' → 进行中') + '</div>' +
          '<div class="row-meta">' + esc(n.detail) + '</div></div></div>'
      }).join('') : '<div class="empty">还没有营养支持记录</div>') + '</div>' +
        '<div class="note warn-note">这里只记录「医生或营养团队已经安排的方式」及其原文，本台不给配方、热量或补液建议；调整请找治疗团队。</div>' +
        '<div class="card-actions" style="margin-top:8px">' +
        '<button class="btn btn-sm btn-primary" type="button" data-act="add-support">＋ 记一段营养支持</button>' +
        aiExample('把医嘱抄下来（示例）', '帮我记一段营养支持：从 2026-10-25 开始居家肠内营养，经胃管，随访单上的原文我贴给你。') + '</div>'
    } else {
      var food = p.obs.filter(function (o) { return o.oral })
      body = '<div class="table"><table><thead><tr><th class="th">日期</th><th class="th">进食耐受（照护者原话）</th></tr></thead><tbody>' +
        (food.length ? food.slice().reverse().map(function (o) {
          return '<tr><td class="td">' + esc(o.date) + '</td><td class="td">' + esc(o.oral) + '</td></tr>'
        }).join('') : '<tr><td class="td" colspan="2">还没有记录</td></tr>') + '</tbody></table></div>' +
        '<div class="note">进食记录只是照护者的观察，不构成任何饮食指导；需要调整时与治疗团队沟通。营养支持方式见「营养支持」页。</div>' +
        '<div class="card-actions" style="margin-top:8px">' +
        aiExample('用一句话记进食（示例）', '帮我记一条进食：中午半流食吃了半碗，晚上只喝了几口水。') + '</div>'
    }
    return '<section class="page">' + pageHead('进食与营养', '记进食耐受、体重与医嘱里的营养支持方式；不给配方与补液建议') +
      '<div class="tabs">' +
      '<button class="tab ' + (tab === 'food' ? 'active' : '') + '" type="button" data-go="intake/food">进食饮水</button>' +
      '<button class="tab ' + (tab === 'weight' ? 'active' : '') + '" type="button" data-go="intake/weight">体重</button>' +
      '<button class="tab ' + (tab === 'support' ? 'active' : '') + '" type="button" data-go="intake/support">营养支持</button>' +
      '<button class="tab ' + (tab === 'drain' ? 'active' : '') + '" type="button" data-go="intake/drain">胃管与引流</button></div>' +
      body + footNote() + '</section>'
  }


  /* ---------------- 页面：检查与影像（CT） ---------------- */
  function pageImaging(sub) {
    var p = profile()
    var tab = sub === 'all' ? 'all' : 'ct'
    var rows = tab === 'all' ? p.ct : p.ct.filter(function (r) { return r.kind.indexOf('CT') >= 0 })
    return '<section class="page">' + pageHead('检查与影像', '报告结论只照抄原文；原片与正式报告以医院为准',
      '<button class="btn btn-sm btn-primary" type="button" data-act="add-ct">＋ 记一份检查</button>') +
      '<div class="tabs"><button class="tab ' + (tab === 'ct' ? 'active' : '') + '" type="button" data-go="imaging/ct">腹部 CT</button>' +
      '<button class="tab ' + (tab === 'all' ? 'active' : '') + '" type="button" data-go="imaging/all">全部检查</button></div>' +
      (rows.length ? '<div class="table"><table><thead><tr><th class="th">日期</th><th class="th">检查</th>' +
        '<th class="th">机构</th><th class="th">报告结论（原文）</th><th class="th">原片/报告存放</th><th class="th"></th></tr></thead><tbody>' +
        rows.slice().reverse().map(function (r) {
          return '<tr><td class="td">' + esc(r.date) + '</td><td class="td">' + esc(r.kind) + '</td>' +
            '<td class="td">' + esc(r.place) + '</td><td class="td">' + esc(r.finding) + '</td>' +
            '<td class="td">' + esc(r.films) + '</td>' +
            '<td class="td"><button class="more" type="button" aria-label="更多" data-act="edit-ct" data-id="' + esc(r.id) + '">⋯</button></td></tr>'
        }).join('') + '</tbody></table></div>' : '<div class="empty">还没有检查记录</div>') +
      '<div class="note warn-note">本台不读片、不判断是否为肠梗阻，也不解释影像术语；「原文」一栏只允许照抄报告，不写自己的理解。报告上的参考结论以医生解释为准。</div>' +
      '<div class="card-actions" style="margin-top:8px">' +
      aiExample('用一句话记一份 CT（示例）', '帮我记一份检查：2026-11-04 急诊做了腹部增强 CT，报告原文我贴给你，原片存在手机相册。') +
      '</div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">和团队讨论时可以问</h3></div>' +
      '<div class="card-body">这份报告里哪些描述对现在的照护安排重要？下次复查建议隔多久、查什么？把答案记到「照护目标」里。</div>' +
      '<div class="card-actions"><button class="btn btn-sm" type="button" data-go="goals/questions">去记问题</button></div></div>' +
      footNote() + '</section>'
  }

  /* ---------------- 页面：炎症指标 ---------------- */
  var LAB_DEFS = [
    { k: 'crp', name: 'C 反应蛋白（CRP）', unit: 'mg/L' },
    { k: 'wbc', name: '白细胞（WBC）', unit: '×10⁹/L' },
    { k: 'anc', name: '中性粒细胞绝对值（ANC）', unit: '×10⁹/L' },
    { k: 'pct', name: '降钙素原（PCT）', unit: 'ng/mL' }
  ]
  var LAB_REF = {
    crp: '0–5 mg/L（报告原文·待核）',
    wbc: '3.5–9.5 ×10⁹/L（报告原文·待核）',
    anc: '1.8–6.3 ×10⁹/L（报告原文·待核）',
    pct: '<0.05 ng/mL（报告原文·待核）'
  }
  function labRows() {
    return profile().labs.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1 })
  }
  function spark(vals, w, h, color) {
    w = w || 150; h = h || 44; color = color || '#1f7a6a'
    var nums = vals.filter(function (v) { return v != null })
    if (!nums.length) return '<div class="empty">没有数据</div>'
    var lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums)
    var step = vals.length > 1 ? (w - 16) / (vals.length - 1) : 0
    var pts = vals.map(function (v, i) {
      if (v == null) return null
      return [(8 + i * step), (h - 6 - (v - lo) / (hi - lo || 1) * (h - 12))]
    })
    var dots = pts.map(function (pt) { return pt ? '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="2.6" fill="' + color + '"/>' : '' }).join('')
    var line = pts.filter(Boolean).length > 1
      ? '<polyline fill="none" stroke="' + color + '" stroke-width="1.6" points="' + pts.filter(Boolean).map(function (pt) {
          return pt[0].toFixed(1) + ',' + pt[1].toFixed(1)
        }).join(' ') + '"/>'
      : ''
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="该指标全期趋势">' + line + dots + '</svg>'
  }
  function pageLabs(sub) {
    var p = profile()
    var rows = labRows()
    var tab = sub === 'table' ? 'table' : 'cards'
    var body
    if (tab === 'cards') {
      body = '<div class="grid grid-2">' + LAB_DEFS.map(function (def) {
        var vals = rows.map(function (r) { return r[def.k] })
        var last = rows[rows.length - 1]
        var prev = rows[rows.length - 2]
        var delta = (last && prev && last[def.k] != null && prev[def.k] != null) ? last[def.k] - prev[def.k] : null
        var shown = last && last[def.k] != null ? last[def.k] : '未记录'
        return '<div class="mcard" data-act="flip-card" tabindex="0" role="button" aria-label="' + esc(def.name) + ' 指标卡，翻面查看趋势">' +
          '<div class="mcard-inner">' +
          '<div class="mcard-face mcard-front">' +
          '<div class="mcard-name">' + esc(def.name) + '</div>' +
          '<div class="mcard-val">' + esc(shown) + '<span class="mcard-unit"> ' + esc(def.unit) + '</span></div>' +
          '<div class="mcard-delta">' + (delta == null ? '无可比的上一次' : '较上次 ' + (delta > 0 ? '+' : '') + (Math.round(delta * 100) / 100) + ' ' + def.unit) + '</div>' +
          '<div class="mcard-meta">' + vals.filter(function (v) { return v != null }).length + ' 次 · 最近 ' + (last ? esc(last.date) : '—') + ' · ' + (last ? esc(last.source) : '—') + '</div>' +
          '<div class="mcard-hint">翻面看趋势</div>' +
          '</div>' +
          '<div class="mcard-face mcard-back">' +
          '<div class="mcard-name">' + esc(def.name) + ' · 全期趋势</div>' +
          spark(vals) +
          '<div class="mcard-meta">按本指标全期最小/最大归一化；点间不补值</div>' +
          '</div></div></div>'
      }).join('') + '</div>' +
        '<div class="note">参考范围：' + LAB_DEFS.map(function (d) { return esc(d.name) + ' ' + esc(LAB_REF[d.k]) }).join('；') +
        '。参考范围只照抄报告单原文，尚未核对，本台不据此判断高低，也不启用分级。</div>'
    } else {
      body = '<div class="table"><table><thead><tr><th class="th">日期</th><th class="th">CRP（mg/L）</th><th class="th">WBC（×10⁹/L）</th>' +
        '<th class="th">ANC（×10⁹/L）</th><th class="th">PCT（ng/mL）</th><th class="th">来源</th></tr></thead><tbody>' +
        rows.slice().reverse().map(function (r) {
          return '<tr><td class="td">' + esc(r.date) + '</td><td class="td td-num">' + esc(r.crp) + '</td>' +
            '<td class="td td-num">' + esc(r.wbc) + '</td><td class="td td-num">' + esc(r.anc) + '</td>' +
            '<td class="td td-num">' + esc(r.pct) + '</td><td class="td">' + esc(r.source) + '</td></tr>'
        }).join('') + '</tbody></table></div>' +
        '<div class="note">同一份报告的数字放在同一行；换医院或换检测平台时，趋势会拆成不同可比组（本演示只有一组）。</div>'
    }
    return '<section class="page">' + pageHead('炎症指标', '照抄报告单的数字与参考范围；不判断高低、不做分级',
      '<button class="btn btn-sm btn-primary" type="button" data-act="add-lab">＋ 抄一次化验</button>') +
      '<div class="tabs"><button class="tab ' + (tab === 'cards' ? 'active' : '') + '" type="button" data-go="labs/cards">指标卡</button>' +
      '<button class="tab ' + (tab === 'table' ? 'active' : '') + '" type="button" data-go="labs/table">全部记录</button></div>' +
      body +
      '<div class="card-actions" style="margin-top:8px">' +
      aiExample('把这次化验抄进去（示例）', '帮我抄一次化验：CRP 46，白细胞 9.4，中性粒细胞绝对值 6.5，降钙素原 0.14，日期 2026-11-23。') +
      '</div>' + footNote() + '</section>'
  }

  /* ---------------- 页面：照护目标 ---------------- */
  function pageGoals(sub) {
    var p = profile()
    var tab = sub === 'prefs' ? 'prefs' : 'questions'
    var body
    if (tab === 'prefs') {
      body = '<div class="card"><div class="card-head"><h3 class="card-title">我们在意的事</h3><span class="card-meta">照护者的原话</span></div>' +
        '<div class="card-body">' + esc(p.prefs) + '</div>' +
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-act="edit-prefs">改这一条</button></div></div>' +
        '<div class="note">这一段只在本人与家属之间使用，不会出现在交接摘要里，除非你勾选带上。</div>'
    } else {
      body = '<div class="list">' + (p.goals.length ? p.goals.map(function (q) {
        return '<div class="row"><div class="row-main"><div class="row-title">' +
          (q.done ? '<s>' + esc(q.text) + '</s>' : esc(q.text)) + '</div>' +
          '<div class="row-meta">' + (q.done ? '已问过' : '还没问') + '</div></div>' +
          '<div class="row-actions"><button class="btn btn-sm" type="button" data-act="toggle-goal" data-id="' + esc(q.id) + '">' +
          (q.done ? '改回未问' : '标记已问') + '</button>' +
          '<button class="more" type="button" aria-label="更多" data-act="edit-goal" data-id="' + esc(q.id) + '">⋯</button></div></div>'
      }).join('') : '<div class="empty">还没有问题</div>') + '</div>' +
        '<div class="note">问题平列，不分轻重，也没有所谓「最该问的」。问哪些由你和家人决定。</div>' +
        '<div class="card-actions" style="margin-top:8px">' +
        '<button class="btn btn-sm btn-primary" type="button" data-act="add-goal">＋ 加一个问题</button>' +
        aiExample('让 AI 帮我列几个问题（示例）', '我想准备下次复诊的问题，围绕照护目标和居家照护，帮我列成问题，不要给建议：') + '</div>'
    }
    return '<section class="page">' + pageHead('照护目标', '把「我们现在最在意什么」记下来，带去和团队讨论') +
      '<div class="tabs"><button class="tab ' + (tab === 'questions' ? 'active' : '') + '" type="button" data-go="goals/questions">要问的问题</button>' +
      '<button class="tab ' + (tab === 'prefs' ? 'active' : '') + '" type="button" data-go="goals/prefs">我们在意的事</button></div>' +
      body + footNote() + '</section>'
  }

  /* ---------------- 页面：一图秀 ---------------- */
  function pageChart() {
    var p = profile()
    var ALL = [
      { key: 'vomit', name: '呕吐次数/日', color: 'dot-a', data: p.obs.map(function (o) { return { d: o.date, v: o.vomit } }) },
      { key: 'drain', name: '引流量 mL', color: 'dot-b', data: p.drain.map(function (o) { return { d: o.date, v: o.amount } }) },
      { key: 'oral', name: '进食耐受（1–3）', color: 'dot-c', data: p.obs.map(function (o) { return { d: o.date, v: oralScore(o.oral) } }) },
      { key: 'weight', name: '体重 kg', color: 'dot-d', data: p.weight.map(function (w) { return { d: w.date, v: w.kg } }) },
      { key: 'crp', name: 'CRP mg/L', color: 'dot-e', data: p.labs.map(function (l) { return { d: l.date, v: l.crp } }) }
    ]
    var active = ALL.filter(function (s) { return state.series[s.key] })
    return '<section class="page">' + pageHead('病情一图秀', '每条线各按自己全期的最大最小值归一化，不能横向比较') +
      '<div class="chart"><div class="chart-head"><span class="chart-title">' + esc(p.subject) + ' · 观察时间轴</span>' +
      '<span class="chart-note">纵轴为各指标自身 0–100% 相对位置；单点不连线；空窗口留空</span></div>' +
      '<div class="chip-row">' + ALL.map(function (s) {
        return '<button class="chip chip-toggle' + (state.series[s.key] ? ' chip-on' : '') + '" type="button" ' +
          'data-act="toggle-series" data-key="' + s.key + '" aria-pressed="' + (state.series[s.key] ? 'true' : 'false') + '">' +
          esc(s.name) + '</button>'
      }).join('') + '</div>' +
      (active.length ? chartSvg(active) : '<div class="empty" style="margin-top:10px">至少选一条线</div>') +
      '<div class="legend">' + active.map(function (s) {
        return '<span class="legend-item"><span class="dot ' + s.color + '"></span>' + esc(s.name) + '（' + s.data.length + ' 点）</span>'
      }).join('') + '</div></div>' +
      '<div class="chart" style="margin-top:12px"><div class="chart-head"><span class="chart-title">照护阶段（分层，不与数据叠加）</span></div>' +
      '<div class="lane"><div class="lane-row"><span class="lane-name">阶段</span><div class="lane-track">' +
      phaseBands(p) + '</div></div></div>' +
      '<p class="hint">阶段条只标时间范围，不表示好转或加重。</p></div>' +
      '<div class="note">每条线的两端是它自己全期的最小值与最大值；不同线的高度没有可比性。演示数据为合成示例。</div>' +
      footNote() + '</section>'
  }
  function oralScore(t) {
    if (!t) return null
    if (t.indexOf('仅饮水') >= 0) return 1
    if (t.indexOf('流食') >= 0) return 1.5
    if (t.indexOf('半流食') >= 0) return 2
    if (t.indexOf('软食') >= 0 || t.indexOf('大半碗') >= 0) return 2.7
    return 2.5
  }
  function chartSvg(series) {
    var W = 720, H = 220, L = 44, R = 16, T = 14, B = 30
    var all = []
    series.forEach(function (s) { s.data.forEach(function (d) { all.push(d.d) }) })
    if (!all.length) return '<div class="empty">还没有可以画的记录</div>'
    var t0 = Math.min.apply(null, all.map(Date.parse)), t1 = Math.max.apply(null, all.map(Date.parse))
    if (t1 === t0) t1 = t0 + 86400000
    var x = function (d) { return L + (Date.parse(d) - t0) / (t1 - t0) * (W - L - R) }
    var y = function (v, lo, hi) { return T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B) }
    var paths = series.map(function (s) {
      var vals = s.data.map(function (d) { return d.v }).filter(function (v) { return v != null })
      if (!vals.length) return ''
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals)
      var pts = s.data.filter(function (d) { return d.v != null }).map(function (d) {
        return [x(d.d), y(d.v, lo, hi)]
      })
      var color = s.color === 'dot-a' ? '#1f7a6a' : s.color === 'dot-b' ? '#c98a2b' : '#8b6fb3'
      var line = ''
      if (pts.length > 1) {
        line = '<polyline fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points="' +
          pts.map(function (pt) { return pt[0].toFixed(1) + ',' + pt[1].toFixed(1) }).join(' ') + '"/>'
      }
      var dots = pts.map(function (pt) {
        return '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="3.2" fill="' + color + '"/>'
      }).join('')
      return line + dots
    }).join('')
    var grid = ''
    for (var i = 0; i <= 3; i++) {
      var gy = T + i * (H - T - B) / 3
      grid += '<line x1="' + L + '" y1="' + gy + '" x2="' + (W - R) + '" y2="' + gy + '" stroke="#e7e8e3" stroke-width="1"/>'
    }
    var first = new Date(t0), last = new Date(t1)
    var fmt = function (d) { return (d.getMonth() + 1) + '/' + d.getDate() }
    return '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="三条指标各自归一化的时间轴">' +
      '<rect class="band" x="0" y="0" width="' + W + '" height="' + H + '"/>' + grid +
      '<text x="' + L + '" y="' + (H - 8) + '" font-size="11" fill="#78837c">' + fmt(first) + '</text>' +
      '<text x="' + (W - R) + '" y="' + (H - 8) + '" font-size="11" fill="#78837c" text-anchor="end">' + fmt(last) + '</text>' +
      paths + '</svg>'
  }
  function phaseBands(p) {
    var min = '2025-09-01', max = '2026-11-30'
    function pos(d) { return Math.max(0, Math.min(100, (Date.parse(d) - Date.parse(min)) / (Date.parse(max) - Date.parse(min)) * 100)) }
    var phases = [
      { label: '诱导缓解', from: '2025-09-01', to: '2025-12-31' },
      { label: '居家随访', from: '2026-01-01', to: '2026-09-30' },
      { label: '再发照护', from: '2026-10-01', to: '2026-11-30' }
    ]
    return phases.map(function (ph, i) {
      var l = pos(ph.from), r = pos(ph.to)
      return '<span class="node' + (i === 1 ? ' node-ghost' : '') + '" style="left:' + l.toFixed(1) + '%;width:' +
        (r - l).toFixed(1) + '%">' + esc(ph.label) + '</span>'
    }).join('')
  }

  /* ---------------- 页面：临床研究 ---------------- */
  var TRIAL_FIELDS = [
    { k: '部位', need: '结直肠', got: '结直肠', state: 'match' },
    { k: '既往治疗', need: '至少一线系统治疗', got: '已记录 2 线', state: 'match' },
    { k: '梗阻状态', need: '影像提示梗阻', got: '有 CT 报告', state: 'pending' },
    { k: 'ECOG 体力评分', need: '0–2', got: '未记录', state: 'pending' },
    { k: '年龄', need: '≥18 岁', got: '已记录', state: 'match' }
  ]
  function pageTrial(sub) {
    var tab = sub || 'profile'
    var body
    if (tab === 'check') {
      body = '<div class="card"><div class="card-head"><h3 class="card-title">逐项对照登记字段</h3>' +
        '<span class="card-meta">只对照登记信息，不判断是否符合入组</span></div>' +
        '<div class="table"><table><thead><tr><th class="th">登记字段</th><th class="th">试验要求（登记原文）</th>' +
        '<th class="th">本档记录</th><th class="th">对照</th></tr></thead><tbody>' +
        TRIAL_FIELDS.map(function (f) {
          return '<tr><td class="td">' + esc(f.k) + '</td><td class="td">' + esc(f.need) + '</td><td class="td">' +
            esc(f.got) + '</td><td class="td">' + (f.state === 'match' ? '对得上' : '待确认') + '</td></tr>'
        }).join('') + '</tbody></table></div>' +
        '<p class="hint">「待确认」表示记录里没有这项，需要向医院或试验团队核实。</p></div>'
    } else if (tab === 'result') {
      var m = TRIAL_FIELDS.filter(function (f) { return f.state === 'match' }).length
      var pct = TRIAL_FIELDS.length < 2 ? null : Math.round(m / TRIAL_FIELDS.length * 100)
      body = '<div class="card"><div class="card-head"><h3 class="card-title">登记字段符合度</h3></div>' +
        '<div class="card-body">' +
        (pct == null ? '<div class="empty">登记字段少于 2 项，不计算</div>'
          : '<div class="score">' + pct + '%</div>') +
        '<div class="denom">' + m + ' / ' + TRIAL_FIELDS.length + ' 项对得上 · ' +
        (TRIAL_FIELDS.length - m) + ' 项待确认</div>' +
        '<p class="hint">这是登记字段的对照结果，不代表能参加任何研究；最终由研究团队按方案评估。</p></div></div>' +
        '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">登记库检索记录</h3>' +
        '<span class="card-meta">检索于 2026-11-27</span></div><div class="card-body">' +
        'ClinicalTrials.gov：检索词「malignant bowel obstruction」命中 <b>34</b> 条，其中「招募中」<b>1</b> 条；' +
        '命中包含胆道梗阻、结直肠支架等本台口径外的研究，需逐条筛选。</div>' +
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-act="discuss" data-page="trial">和 AI 讨论如何准备问试验团队</button></div></div>'
    } else {
      var p = profile()
      body = '<div class="card"><div class="card-head"><h3 class="card-title">试验基础档案</h3>' +
        '<span class="card-meta">只放登记需要的信息</span></div>' +
        '<div class="table"><table><tbody>' +
        '<tr><td class="th">部位 / 来源</td><td class="td">结直肠（演示）</td></tr>' +
        '<tr><td class="th">既往治疗线数</td><td class="td">2 线（演示）</td></tr>' +
        '<tr><td class="th">当前照护阶段</td><td class="td">' + esc(p.episodes[p.episodes.length - 1].place) + '照护（演示）</td></tr>' +
        '<tr><td class="th">体力评分</td><td class="td">未记录</td></tr>' +
        '<tr><td class="th">可联系的医院</td><td class="td">未记录</td></tr>' +
        '</tbody></table></div>' +
        '<div class="card-actions"><button class="btn btn-sm" type="button" data-act="edit-trial">补一项记录</button></div></div>' +
        '<div class="note">这里只整理登记字段；是否适合某个研究，由研究团队按方案评估。</div>'
    }
    return '<section class="page">' + pageHead('临床研究', '把登记字段整理好，去问研究团队；不做入选判断') +
      '<div class="tabs"><button class="tab ' + (tab === 'profile' ? 'active' : '') + '" type="button" data-go="trial/profile">基础档案</button>' +
      '<button class="tab ' + (tab === 'check' ? 'active' : '') + '" type="button" data-go="trial/check">匹配检查</button>' +
      '<button class="tab ' + (tab === 'result' ? 'active' : '') + '" type="button" data-go="trial/result">结果分析</button></div>' +
      body + footNote() + '</section>'
  }

  /* ---------------- 页面：资料与交接 ---------------- */
  function pageDocs(sub) {
    if (sub === 'summary') return pageSummary()
    var p = profile()
    return '<section class="page">' + pageHead('资料与交接', '报告与记录只抄名称、日期和存放位置；结论以原件为准') +
      '<div class="list">' + (p.docs.length ? p.docs.map(function (f) {
        return '<div class="row"><div class="row-main"><div class="row-title">' + esc(f.name) + '</div>' +
          '<div class="row-meta">' + esc(f.date) + ' · ' + esc(f.kind) + ' · 存放：' + esc(f.place) + '</div></div>' +
          '<div class="row-actions"><button class="more" type="button" aria-label="更多" data-act="edit-doc" data-id="' + esc(f.id) + '">⋯</button></div></div>'
      }).join('') : '<div class="empty">还没有资料记录</div>') + '</div>' +
      '<div class="note">报告导入与自动提取（MinerU）本版未接入：按钮禁用并说明原因，不用假解析结果占位。</div>' +
      '<div class="card-actions" style="margin-top:8px">' +
      '<button class="btn btn-sm" type="button" disabled title="本演示未接入解析服务">导入报告（未接入）</button>' +
      '<button class="btn btn-sm btn-primary" type="button" data-go="docs/summary">生成交接摘要</button></div>' +
      footNote() + '</section>'
  }
  function summaryText() {
    var p = profile()
    var lines = []
    lines.push('# 就诊交接摘要（合成示例）')
    lines.push('')
    lines.push('- 称呼：' + p.subject)
    lines.push('- 谁在记录：' + p.reporter)
    lines.push('- 生成时间：' + new Date().toLocaleString('zh-CN'))
    lines.push('')
    lines.push('## 最近的观察记录')
    p.obs.slice(-5).forEach(function (o) {
      lines.push('- ' + o.date + '：呕吐 ' + o.vomit + ' 次/日；排气 ' + o.flatus + '；排便 ' + o.stool +
        '；腹胀 ' + o.bloat + '；进食 ' + o.oral)
    })
    lines.push('')
    lines.push('## 最近的引流记录')
    p.drain.slice(-3).forEach(function (d) {
      lines.push('- ' + d.date + '：' + d.kind + ' ' + d.amount + ' mL，' + d.look)
    })
    lines.push('')
    lines.push('## 想和团队讨论的问题')
    p.goals.forEach(function (q) { lines.push('- ' + q.text + (q.done ? '（已问过）' : '') ) })
    lines.push('')
    lines.push('## 说明')
    lines.push('- 以上均为照护者记录的事实与原文，不含判断、分级或处置意见。')
    lines.push('- 医学名称与结论请以病历原件为准。')
    return lines.join('\n')
  }
  function pageSummary() {
    var text = summaryText()
    return '<section class="page">' + pageHead('交接摘要', '只列事实与来源；不写判断、不写处置、不写分数') +
      '<div class="card"><div class="card-head"><h3 class="card-title">预览</h3><span class="card-meta">合成示例</span></div>' +
      '<pre class="note" style="white-space:pre-wrap;font-family:inherit">' + esc(text) + '</pre>' +
      '<div class="card-actions">' +
      '<button class="btn btn-primary" type="button" data-act="export-summary">导出为 Markdown 文件</button>' +
      '<button class="btn" type="button" data-act="copy-summary">复制全文</button>' +
      '<button class="btn btn-ghost" type="button" data-go="dash">回到看板</button></div></div>' +
      '<div class="note">导出的是真实文件（.md）；是否带去就诊由你决定。</div>' + footNote() + '</section>'
  }

  /* ---------------- 页面：设置 ---------------- */
  function pageSettings() {
    var p = profile()
    return '<section class="page">' + pageHead('设置', '配置目录、档案与显示偏好') +
      '<div class="card"><div class="card-head"><h3 class="card-title">配置目录</h3>' +
      '<span class="card-meta"><span class="chip chip-warn">未接入</span></span></div>' +
      '<div class="card-body">演示原型不读写磁盘。真实版本会调用宿主目录选择器，并拒绝主目录、桌面、下载根与临时目录；' +
      '服务端会二次校验。现在点按钮只会给出说明。</div>' +
      '<div class="card-actions"><button class="btn btn-sm" type="button" data-act="pick-dir">选择目录（演示）</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">档案</h3>' +
      '<span class="card-meta">当前：' + esc(p.subject) + '（合成）</span></div>' +
      '<div class="card-body">演示里有两份合成档案：A 刚确诊、记录少；B 长期随访、记录多。切换会整页联动。</div>' +
      '<div class="card-actions"><button class="btn btn-sm" type="button" data-act="switch-profile">切换档案</button>' +
      '<button class="btn btn-sm" type="button" data-act="add-subject">＋ 新建档案</button></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">风格</h3>' +
      '<span class="card-meta">默认 C · 可切换</span></div>' +
      '<div class="style-picker">' +
      styleOpt('A', '清爽白', '白底、细边框、信息密度高') +
      styleOpt('B', '暖纸感', '米色底、暖灰字、适合夜间') +
      styleOpt('C', '安心绿（当前默认）', '低饱和绿、卡片分明、按钮克制') +
      '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">关于</h3></div>' +
      '<div class="card-body">版本 ' + esc(VERSION) + ' · 演示原型（M2 前）<br>' +
      '只做信息整理与就诊准备，不做判断；医学内容未过临床审核。</div></div>' +
      footNote() + '</section>'
  }
  function styleOpt(k, name, desc) {
    return '<button class="style-opt ' + (state.style === k ? 'active' : '') + '" type="button" data-act="set-style" data-style="' + k + '">' +
      '<strong>' + esc(k) + ' · ' + esc(name) + '</strong>' + esc(desc) + '</button>'
  }

  /* ---------------- 渲染 ---------------- */
  function render() {
    var r = parseHash()
    state.route = r.route
    state.sub = r.sub
    setNav()
    var html = ''
    switch (r.route) {
      case 'dash': html = pageDash(); break
      case 'help': html = pageHelp(r.sub); break
      case 'episode': html = pageEpisode(r.sub); break
      case 'observe': html = pageObserve(r.sub); break
      case 'intake': html = pageIntake(r.sub); break
      case 'imaging': html = pageImaging(r.sub); break
      case 'labs': html = pageLabs(r.sub); break
      case 'goals': html = pageGoals(r.sub); break
      case 'chart': html = pageChart(); break
      case 'trial': html = pageTrial(r.sub); break
      case 'docs': html = pageDocs(r.sub); break
      case 'settings': html = pageSettings(); break
      default: html = pageDash()
    }
    $('main').innerHTML = html
    $('statusLine').textContent = '演示原型 · ' + navLabel(r.route) + (r.sub ? ' · ' + (SUB_LABELS[r.sub] || r.sub) : '') + ' · 未接宿主 · 未过临床审核'
    window.scrollTo(0, 0)
  }
  function navLabel(k) {
    var hit = NAV.filter(function (n) { return n.key === k })[0]
    return hit ? hit.label : ''
  }
  function setNav() {
    var items = document.querySelectorAll('.nav-item')
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle('active', items[i].getAttribute('data-nav') === state.route)
    }
  }

  /* ---------------- 弹窗（固定外壳） ---------------- */
  var modalReturn = null
  function openModal(title, bodyHtml, footHtml) {
    modalReturn = document.activeElement
    $('modalTitle').textContent = title
    $('modalBody').innerHTML = bodyHtml
    $('modalFoot').innerHTML = footHtml || '<button class="btn" type="button" data-act="close-modal">取消</button>'
    $('modal').hidden = false
    var first = $('modalBody').querySelector('input,textarea,select')
    if (first) first.focus()
  }
  function closeModal() {
    $('modal').hidden = true
    if (modalReturn && modalReturn.focus) modalReturn.focus()
    modalReturn = null
  }
  function field(label, inner) { return '<label class="field"><span class="label">' + esc(label) + '</span>' + inner + '</label>' }

  function obsForm() {
    return '<div class="form">' +
      field('日期', '<input class="input" id="f-date" type="date" value="' + new Date().toISOString().slice(0, 10) + '">') +
      '<div class="form-row">' +
      field('呕吐次数（次/日）', '<input class="num" id="f-vomit" type="number" inputmode="numeric" min="0" step="1" value="0">') +
      field('排气', '<select class="select" id="f-flatus"><option>有</option><option>无</option><option>未观察</option></select>') +
      '</div>' +
      '<div class="form-row">' +
      field('排便', '<select class="select" id="f-stool"><option>无</option><option>少量</option><option>有</option><option>未观察</option></select>') +
      field('腹胀（自述）', '<select class="select" id="f-bloat"><option>无（自述）</option><option>轻度（自述）</option><option>中度（自述）</option><option>明显（自述）</option></select>') +
      '</div>' +
      field('进食耐受（照护者原话）', '<input class="input" id="f-oral" type="text" placeholder="例如：半流食半碗">') +
      '</div>'
  }
  function addObs() {
    openModal('记一条观察', obsForm(),
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-obs">保存这一条</button>')
  }
  function saveObs() {
    var p = profile()
    var o = {
      id: 'O-' + (++state.seq),
      date: $('f-date').value || new Date().toISOString().slice(0, 10),
      vomit: Number($('f-vomit').value || 0),
      flatus: $('f-flatus').value,
      stool: $('f-stool').value,
      bloat: $('f-bloat').value,
      oral: $('f-oral').value || ''
    }
    p.obs.push(o)
    closeModal()
    render()
    toast('已添加 1 条（演示，刷新后回到初始示例）')
  }
  function addDrain() {
    openModal('记一条引流',
      '<div class="form">' +
      field('日期', '<input class="input" id="f-ddate" type="date" value="' + new Date().toISOString().slice(0, 10) + '">') +
      field('方式', '<select class="select" id="f-kind"><option>胃管</option><option>引流袋</option><option>其他（原文）</option></select>') +
      field('引流量（mL）', '<input class="num" id="f-amount" type="number" inputmode="numeric" min="0" step="10">') +
      field('性状（原文）', '<input class="input" id="f-look" type="text" placeholder="照抄护理记录上的描述">') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-drain">保存这一条</button>')
  }
  function saveDrain() {
    var p = profile()
    p.drain.push({
      id: 'D-' + (++state.seq),
      date: $('f-ddate').value || new Date().toISOString().slice(0, 10),
      kind: $('f-kind').value,
      amount: Number($('f-amount').value || 0),
      look: $('f-look').value || ''
    })
    closeModal()
    render()
    toast('已添加 1 条引流记录（演示）')
  }
  function addGoal() {
    openModal('加一个问题',
      '<div class="form">' + field('想问的问题（原话即可）', '<textarea class="textarea" id="f-q" rows="3"></textarea>') + '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-goal">保存</button>')
  }
  function saveGoal() {
    var p = profile()
    var t = $('f-q').value.trim()
    if (!t) { toast('写一句话再保存'); return }
    p.goals.push({ id: 'Q-' + (++state.seq), text: t, done: false })
    closeModal()
    render()
    toast('已加 1 个问题')
  }
  function editEpisode(id) {
    var p = profile()
    var e = p.episodes.filter(function (x) { return x.id === id })[0]
    if (!e) return
    openModal('改这一条（' + e.id + '）',
      '<div class="form">' +
      field('开始日期', '<input class="input" id="f-estart" type="date" value="' + esc(e.start) + '">') +
      field('结束日期（可空）', '<input class="input" id="f-eend" type="date" value="' + esc(e.end) + '">') +
      field('地点', '<input class="input" id="f-eplace" type="text" value="' + esc(e.place) + '">') +
      field('经过（原话）', '<textarea class="textarea" id="f-esum" rows="3">' + esc(e.summary) + '</textarea>') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-episode" data-id="' + esc(id) + '">保存新版本</button>')
  }
  function saveEpisode(id) {
    var p = profile()
    var e = p.episodes.filter(function (x) { return x.id === id })[0]
    if (!e) return
    e.start = $('f-estart').value || e.start
    e.end = $('f-eend').value || ''
    e.place = $('f-eplace').value || e.place
    e.summary = $('f-esum').value || e.summary
    closeModal(); render(); toast('已保存为新的版本（旧值仍可在原记录看到）')
  }
  function editObs(id) {
    var p = profile()
    var o = p.obs.filter(function (x) { return x.id === id })[0]
    if (!o) return
    openModal('改这一条（' + o.id + '）',
      '<div class="form">' +
      field('日期', '<input class="input" id="f-odate" type="date" value="' + esc(o.date) + '">') +
      field('呕吐次数（次/日）', '<input class="num" id="f-ovomit" type="number" inputmode="numeric" min="0" value="' + o.vomit + '">') +
      field('进食耐受（原话）', '<input class="input" id="f-ooral" type="text" value="' + esc(o.oral) + '">') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-obs2" data-id="' + esc(id) + '">保存新版本</button>')
  }
  function saveObs2(id) {
    var p = profile()
    var o = p.obs.filter(function (x) { return x.id === id })[0]
    if (!o) return
    o.date = $('f-odate').value || o.date
    o.vomit = Number($('f-ovomit').value || 0)
    o.oral = $('f-ooral').value || ''
    closeModal(); render(); toast('已保存为新的版本')
  }
  function editDrain(id) {
    var d = profile().drain.filter(function (x) { return x.id === id })[0]
    if (!d) return
    openModal('改这一条（' + d.id + '）',
      '<div class="form">' +
      field('日期', '<input class="input" id="f-ddate2" type="date" value="' + esc(d.date) + '">') +
      field('引流量（mL）', '<input class="num" id="f-damount2" type="number" inputmode="numeric" min="0" value="' + d.amount + '">') +
      field('性状（原文）', '<input class="input" id="f-dlook2" type="text" value="' + esc(d.look) + '">') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-drain2" data-id="' + esc(id) + '">保存新版本</button>')
  }
  function saveDrain2(id) {
    var d = profile().drain.filter(function (x) { return x.id === id })[0]
    if (!d) return
    d.date = $('f-ddate2').value || d.date
    d.amount = Number($('f-damount2').value || 0)
    d.look = $('f-dlook2').value || d.look
    closeModal(); render(); toast('已保存为新的版本')
  }
  function editGoal(id) {
    var q = profile().goals.filter(function (x) { return x.id === id })[0]
    if (!q) return
    openModal('改这一条（' + q.id + '）',
      '<div class="form">' + field('问题', '<textarea class="textarea" id="f-q2" rows="3">' + esc(q.text) + '</textarea>') + '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-goal2" data-id="' + esc(id) + '">保存新版本</button>')
  }
  function saveGoal2(id) {
    var q = profile().goals.filter(function (x) { return x.id === id })[0]
    if (!q) return
    q.text = $('f-q2').value || q.text
    closeModal(); render(); toast('已保存为新的版本')
  }
  function editPrefs() {
    openModal('改这一条（我们在意的事）',
      '<div class="form">' + field('原话', '<textarea class="textarea" id="f-prefs" rows="4">' + esc(profile().prefs) + '</textarea>') + '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-prefs">保存新版本</button>')
  }
  function ctForm(rec) {
    rec = rec || { date: new Date().toISOString().slice(0, 10), kind: '腹部 CT（增强）', place: '', finding: '', films: '' }
    return '<div class="form">' +
      field('日期', '<input class="input" id="f-ctdate" type="date" value="' + esc(rec.date) + '">') +
      field('检查', '<select class="select" id="f-ctkind"><option>腹部 CT（增强）</option><option>腹部 CT（平扫）</option><option>腹部立位平片</option><option>其他（原文）</option></select>') +
      field('机构', '<input class="input" id="f-ctplace" type="text" value="' + esc(rec.place) + '" placeholder="医院/科室">') +
      field('报告结论（只照抄原文）', '<textarea class="textarea" id="f-ctfind" rows="3">' + esc(rec.finding) + '</textarea>') +
      field('原片/报告存放', '<input class="input" id="f-ctfilms" type="text" value="' + esc(rec.films) + '" placeholder="例如：文件袋、手机相册">') +
      '</div>'
  }
  function addCt() {
    openModal('记一份检查', ctForm(null),
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-ct">保存</button>')
  }
  function editCt(id) {
    var r = profile().ct.filter(function (x) { return x.id === id })[0]
    if (!r) return
    openModal('改这一条（' + r.id + '）', ctForm(r),
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-ct2" data-id="' + esc(id) + '">保存新版本</button>')
  }
  function saveCt(isEdit, id) {
    var p = profile()
    var rec = isEdit ? p.ct.filter(function (x) { return x.id === id })[0] : null
    if (!rec) { rec = { id: 'CT-' + (++state.seq) }; p.ct.push(rec) }
    rec.date = $('f-ctdate').value || rec.date
    rec.kind = $('f-ctkind').value
    rec.place = $('f-ctplace').value
    rec.finding = $('f-ctfind').value
    rec.films = $('f-ctfilms').value
    closeModal(); render(); toast(isEdit ? '已保存为新的版本' : '已添加 1 份检查（演示）')
  }
  function addLab() {
    var today = new Date().toISOString().slice(0, 10)
    openModal('抄一次化验',
      '<div class="form">' +
      field('采样日期', '<input class="input" id="f-ldate" type="date" value="' + today + '">') +
      '<div class="form-row">' +
      field('CRP（mg/L）', '<input class="num" id="f-lcrp" type="number" inputmode="decimal" step="0.1">') +
      field('WBC（×10⁹/L）', '<input class="num" id="f-lwbc" type="number" inputmode="decimal" step="0.1">') +
      '</div><div class="form-row">' +
      field('ANC（×10⁹/L）', '<input class="num" id="f-lanc" type="number" inputmode="decimal" step="0.1">') +
      field('PCT（ng/mL）', '<input class="num" id="f-lpct" type="number" inputmode="decimal" step="0.01">') +
      '</div>' +
      field('来源（医院/科室）', '<input class="input" id="f-lsource" type="text" placeholder="报告单上的机构">') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-lab">保存</button>')
  }
  function saveLab() {
    var p = profile()
    p.labs.push({
      id: 'L-' + (++state.seq),
      date: $('f-ldate').value || new Date().toISOString().slice(0, 10),
      crp: $('f-lcrp').value === '' ? null : Number($('f-lcrp').value),
      wbc: $('f-lwbc').value === '' ? null : Number($('f-lwbc').value),
      anc: $('f-lanc').value === '' ? null : Number($('f-lanc').value),
      pct: $('f-lpct').value === '' ? null : Number($('f-lpct').value),
      source: $('f-lsource').value || '（未填来源）'
    })
    closeModal(); render(); toast('已抄 1 次化验（未填项保持空）')
  }
  function addWeight() {
    openModal('记一次体重',
      '<div class="form">' +
      field('日期', '<input class="input" id="f-wdate" type="date" value="' + new Date().toISOString().slice(0, 10) + '">') +
      field('体重（kg）', '<input class="num" id="f-wkg" type="number" inputmode="decimal" step="0.1">') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-weight">保存</button>')
  }
  function saveWeight() {
    var kg = $('f-wkg').value
    if (!kg) { toast('填一个体重数字'); return }
    profile().weight.push({ date: $('f-wdate').value || new Date().toISOString().slice(0, 10), kg: Number(kg) })
    closeModal(); render(); toast('已记 1 次体重（演示）')
  }
  function addSupport() {
    openModal('记一段营养支持',
      '<div class="form">' +
      field('开始日期', '<input class="input" id="f-nfrom" type="date" value="' + new Date().toISOString().slice(0, 10) + '">') +
      field('结束日期（进行中可空）', '<input class="input" id="f-nto" type="date">') +
      field('方式（照抄医嘱）', '<select class="select" id="f-nmode"><option>肠内营养（原文）</option><option>肠外营养（原文）</option><option>口服营养补充（原文）</option><option>其他（原文）</option></select>') +
      field('医嘱或随访单原文', '<textarea class="textarea" id="f-ndetail" rows="3"></textarea>') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-support">保存</button>')
  }
  function saveSupport() {
    profile().support.push({
      id: 'N-' + (++state.seq),
      from: $('f-nfrom').value || new Date().toISOString().slice(0, 10),
      to: $('f-nto').value || '',
      mode: $('f-nmode').value,
      detail: $('f-ndetail').value || '（未写原文）'
    })
    closeModal(); render(); toast('已记 1 段营养支持')
  }
  function addEpisode() {
    openModal('记一次发作',
      '<div class="form">' +
      field('开始日期', '<input class="input" id="f-nes" type="date" value="' + new Date().toISOString().slice(0, 10) + '">') +
      field('地点', '<select class="select" id="f-nplace"><option>居家</option><option>急诊</option><option>住院</option></select>') +
      field('经过（原话）', '<textarea class="textarea" id="f-nsum" rows="3"></textarea>') +
      '</div>',
      '<button class="btn" type="button" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" type="button" data-act="save-episode-new">保存</button>')
  }
  function saveNewEpisode() {
    var p = profile()
    p.episodes.push({
      id: 'E-' + (++state.seq),
      start: $('f-nes').value || new Date().toISOString().slice(0, 10),
      end: '',
      place: $('f-nplace').value,
      summary: $('f-nsum').value || '（未写经过）',
      note: ''
    })
    closeModal(); render(); toast('已记一次发作')
  }

  /* ---------------- 疾病概要整页 ---------------- */
  var pvOpen = false
  function openPrimer() {
    pvOpen = true
    $('pv').hidden = false
    $('pvBody').innerHTML = primerHtml()
    history.pushState({ pv: true }, '', location.hash)
    $('pvBack').focus()
  }
  function closePrimer(useHistory) {
    if (!pvOpen) return
    pvOpen = false
    $('pv').hidden = true
    $('primerBtn').focus()
    if (useHistory) history.back()
  }
  function primerHtml() {
    return '<div class="pv-body">' +
      '<section class="pv-section"><h2 class="pv-h2">定义</h2>' +
      '<p class="pv-p">恶性肠梗阻通常指由恶性肿瘤或其治疗相关的机械性或功能性因素导致的肠内容物通过受阻。具体定义与诊断口径以临床资料为准，本页只作名词解释。【待核】</p></section>' +
      '<section class="pv-section"><h2 class="pv-h2">医学资料规范和指南情况</h2>' +
      '<p class="pv-p">已核对的来源：登记册初筛提到 ESGE 2020（仅覆盖结肠支架方向）。中文共识、国际共识定义的原文尚未取得，相关段落留空。【待核】</p></section>' +
      '<section class="pv-section"><h2 class="pv-h2">目前治疗全景概要</h2>' +
      '<p class="pv-p">公开资料里通常围绕减压（胃管、引流）、支架、手术与姑息照护展开，具体到个人由治疗团队决定。本台只用于准备提问和记录事实，不给方案排序。【待核】</p></section>' +
      '<section class="pv-section"><h2 class="pv-h2">发展趋势</h2>' +
      '<p class="pv-p">登记库检索（2026-11-27）显示「招募中」的研究很少，命中条目里还混有胆道梗阻等其他方向。趋势段落待补来源。【待核】</p></section>' +
      '<div class="card-actions"><button class="btn" type="button" data-act="discuss-primer">和 AI 讨论这个</button></div>' +
      '<p class="hint">本页只解释名词，不构成判断，也不替代医生的解释。</p>' +
      '</div>'
  }

  /* ---------------- 导出与复制 ---------------- */
  function download(name, text) {
    var blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
    var url = URL.createObjectURL(blob)
    var a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(function () { URL.revokeObjectURL(url) }, 1500)
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { toast('已复制') }, function () { toast('复制失败，请手动选择文本') })
    }
    toast('当前环境不支持自动复制，请手动选择文本')
  }

  /* ---------------- 事件 ---------------- */
  document.addEventListener('click', function (ev) {
    var navHit = ev.target.closest('[data-nav]')
    if (navHit) { go(navHit.getAttribute('data-nav')); return }
    var t = ev.target.closest('[data-go],[data-act]')
    if (!t) return
    var goTo = t.getAttribute('data-go')
    if (goTo) {
      var parts = goTo.split('/')
      go(parts[0], parts[1] || '')
      return
    }
    var act = t.getAttribute('data-act')
    switch (act) {
      case 'discuss': draft(discussFacts(t.getAttribute('data-page'))); break
      case 'discuss-primer': draft('我想弄明白恶性肠梗阻的基本概念。以下是我这边的记录：' + briefFacts() + '。请只做名词解释，不要给处置意见。'); break
      case 'ai-example': draft(t.getAttribute('data-prompt') || ''); break
      case 'switch-profile': state.profile = state.profile === 'A' ? 'B' : 'A'; render(); toast('已切换档案（合成）'); break
      case 'add-obs': addObs(); break
      case 'save-obs': saveObs(); break
      case 'add-drain': addDrain(); break
      case 'save-drain': saveDrain(); break
      case 'add-ct': addCt(); break
      case 'save-ct': saveCt(false); break
      case 'edit-ct': editCt(t.getAttribute('data-id')); break
      case 'save-ct2': saveCt(true, t.getAttribute('data-id')); break
      case 'add-lab': addLab(); break
      case 'save-lab': saveLab(); break
      case 'add-weight': addWeight(); break
      case 'save-weight': saveWeight(); break
      case 'add-support': addSupport(); break
      case 'save-support': saveSupport(); break
      case 'toggle-series': {
        var key = t.getAttribute('data-key')
        state.series[key] = !state.series[key]
        saveUi(); render()
        break
      }
      case 'flip-card': { var mc = t.closest('.mcard'); if (mc) { var on = mc.classList.toggle('flipped'); mc.setAttribute('aria-pressed', on ? 'true' : 'false') } break }
      case 'add-goal': addGoal(); break
      case 'save-goal': saveGoal(); break
      case 'add-episode': addEpisode(); break
      case 'save-episode-new': saveNewEpisode(); break
      case 'edit-episode': editEpisode(t.getAttribute('data-id')); break
      case 'save-episode': saveEpisode(t.getAttribute('data-id')); break
      case 'edit-obs': editObs(t.getAttribute('data-id')); break
      case 'save-obs2': saveObs2(t.getAttribute('data-id')); break
      case 'edit-drain': editDrain(t.getAttribute('data-id')); break
      case 'save-drain2': saveDrain2(t.getAttribute('data-id')); break
      case 'edit-goal': editGoal(t.getAttribute('data-id')); break
      case 'save-goal2': saveGoal2(t.getAttribute('data-id')); break
      case 'toggle-goal': {
        var q = profile().goals.filter(function (x) { return x.id === t.getAttribute('data-id') })[0]
        if (q) { q.done = !q.done; render() }
        break
      }
      case 'edit-prefs': editPrefs(); break
      case 'save-prefs': profile().prefs = $('f-prefs').value; closeModal(); render(); toast('已保存'); break
      case 'edit-trial': openModal('补一项记录',
        '<div class="form">' + field('体力评分（由医生填写，照抄）', '<input class="input" id="f-ecog" type="text" placeholder="例如：1">') + '</div>',
        '<button class="btn" type="button" data-act="close-modal">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save-trial">保存</button>'); break
      case 'save-trial': closeModal(); toast('演示态：未写入（真实版进 SQLite）'); break
      case 'close-modal': closeModal(); break
      case 'copy-signs': copyText(SOS_SIGNS.map(function (s, i) { return (i + 1) + '. ' + s }).join('\n')); break
      case 'copy-handoff': copyText(handoffText()); break
      case 'export-handoff': download('急诊交接卡-合成示例.md', handoffText()); break
      case 'copy-summary': copyText(summaryText()); break
      case 'export-summary': download('就诊交接摘要-合成示例.md', summaryText()); break
      case 'pick-dir': toast('演示态未接入宿主目录选择器；真实版会调用并做二次校验'); break
      case 'add-subject': openModal('新建档案（演示）',
        '<div class="form">' + field('称呼（不写真实姓名）', '<input class="input" id="f-new-name" type="text" placeholder="例如：王女士">') +
        field('谁在记录', '<select class="select" id="f-new-rep"><option>本人</option><option>家属代记</option></select>') + '</div>',
        '<button class="btn" type="button" data-act="close-modal">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save-subject">保存</button>'); break
      case 'save-subject': closeModal(); toast('演示态：未落库（真实版会写入 SQLite）'); break
      case 'set-style': state.style = t.getAttribute('data-style'); saveUi(); applyStyle(); render(); toast('已切换风格（演示）'); break
      default: break
    }
  })

  function handoffText() {
    var p = profile()
    var last = p.obs[p.obs.length - 1]
    var lines = ['# 急诊交接卡（合成示例）', '', '- 称呼：' + p.subject, '- 谁在记录：' + p.reporter,
      '- 最近一次发作：' + (p.episodes.length ? p.episodes[p.episodes.length - 1].start + ' ' + p.episodes[p.episodes.length - 1].summary : '未填'),
      '- 最近的观察：' + (last ? last.date + ' 呕吐 ' + last.vomit + ' 次，排气 ' + last.flatus + '，排便 ' + last.stool : '未填'),
      '- 正在用的药：以药盒原文照抄（本表不填建议）', '',
      '说明：以上为照护者记录的事实，不含判断；医学名称与结论以病历原件为准。']
    return lines.join('\n')
  }
  function briefFacts() {
    var p = profile()
    var last = p.obs[p.obs.length - 1]
    return p.subject + '；最近一次发作 ' + (p.episodes.length ? p.episodes[p.episodes.length - 1].start : '无记录') +
      '；最近观察 ' + (last ? last.date + ' 呕吐 ' + last.vomit + ' 次、排气 ' + last.flatus : '无记录')
  }
  function discussFacts(page) {
    var prefix = '我想讨论「' + navLabel(page || state.route) + '」这一页。以下是我这边的记录事实：'
    return prefix + briefFacts() + '。请不要给处置意见，也不要判断病情。'
  }

  /* ---------------- 风格 ---------------- */
  function applyStyle() {
    var root = document.documentElement
    root.setAttribute('data-style', state.style)
    if (state.style === 'A') {
      root.style.setProperty('--bg', '#f7f9fa')
      root.style.setProperty('--surface', '#ffffff')
      root.style.setProperty('--brand', '#2a6f97')
      root.style.setProperty('--brand-soft', '#e8f1f7')
      root.style.setProperty('--brand-ink', '#1b4f6e')
    } else if (state.style === 'B') {
      root.style.setProperty('--bg', '#f7f3ea')
      root.style.setProperty('--surface', '#fffdf7')
      root.style.setProperty('--brand', '#8a6a2f')
      root.style.setProperty('--brand-soft', '#f3ead6')
      root.style.setProperty('--brand-ink', '#5f4718')
    } else {
      root.style.setProperty('--bg', '#f6f7f5')
      root.style.setProperty('--surface', '#ffffff')
      root.style.setProperty('--brand', '#1f7a6a')
      root.style.setProperty('--brand-soft', '#e6f2ee')
      root.style.setProperty('--brand-ink', '#12564b')
    }
  }

  /* 窄屏：面板改为覆盖式，清除拖动留下的内联宽度并收起 */
  function syncNarrow() {
    var narrow = window.innerWidth < 900
    if (narrow) {
      $('pane').style.width = ''
      if (state.paneOpen) closePane()
    } else if (state.paneOpen) {
      $('pane').style.width = state.paneW + 'px'
    }
  }

  /* ---------------- 拖动面板 ---------------- */
  function initDrag() {
    var handle = $('paneHandle'), pane = $('pane')
    var dragging = false
    handle.addEventListener('mousedown', function (e) {
      dragging = true
      e.preventDefault()
      document.body.style.userSelect = 'none'
    })
    window.addEventListener('mousemove', function (e) {
      if (!dragging) return
      var w = window.innerWidth - e.clientX
      w = Math.max(260, Math.min(520, w))
      state.paneW = w
      pane.style.width = w + 'px'
    })
    window.addEventListener('mouseup', function () {
      if (!dragging) return
      dragging = false
      document.body.style.userSelect = ''
      saveUi()
    })
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    $('verChip').textContent = '版本 ' + VERSION
    window.addEventListener('hashchange', render)
    window.addEventListener('popstate', function () {
      if (pvOpen) {
        pvOpen = false
        $('pv').hidden = true
        $('primerBtn').focus()
      }
    })
    $('sosBtn').addEventListener('click', function () { go('help', 'signs') })
    $('primerBtn').addEventListener('click', openPrimer)
    $('pvBack').addEventListener('click', function () { closePrimer(true) })
    $('pvClose').addEventListener('click', function () { closePrimer(true) })
    $('aiToggle').addEventListener('click', function () { state.paneOpen ? closePane() : openPane() })
    $('paneClose').addEventListener('click', closePane)
    $('modalClose').addEventListener('click', closeModal)
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return
      if (!$('modal').hidden) { closeModal(); return }
      if (pvOpen) { closePrimer(true); return }
      if (state.paneOpen) { closePane() }
    })
    $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal() })
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return
      var mc = e.target.closest && e.target.closest('.mcard')
      if (!mc) return
      e.preventDefault()
      mc.classList.toggle('flipped')
    })
    initDrag()
    window.addEventListener('resize', syncNarrow)
    syncNarrow()
    applyStyle()
    saveUi()
    if (!location.hash) location.hash = '#/dash'
    render()
  }

  init()
})()