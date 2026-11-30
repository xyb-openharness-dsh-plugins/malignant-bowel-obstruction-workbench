/* 小通宝 MboPal · 恶性肠梗阻（CX-005）患者与照护者工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 首屏零滚动「立即求助」急诊红旗提示 + 可空白带走/导出「急诊交接卡」（红线 K1–K6）；
 *  3. 9 大指标分组（27 项）+ 3D 翻转卡 + 5 刻度一图秀（动态不重叠泳道 + padR=168 右侧防重叠标签 + 3 项 chartMode:'dots' 离散散点不连线）；
 *  4. 覆盖梗阻发作独立泳道、排气排便与呕吐腹胀、NG/PEG 引流观察、奥曲肽/止吐/激素三联打卡、NPO/流质试饮与家庭 TPN、SEMS 结肠支架通畅与 CT 原文、平列照护目标提问；
 *  5. 临床研究走 window.TRIAL_MATCH；私密记录走三出口隔离；全局挂载 window.MBO_APP。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'warm-cream', 'night-calm']
  var TEMP_URGENT_C = 38.5

  var SOS_SIGNS = [
    '持续加剧性剧烈腹痛，或腹部紧绷发硬、按压剧痛松手更痛（警惕肠缺血绞窄或穿孔/腹膜炎）',
    '呕吐越来越频繁，或呕吐物呈粪臭样、暗红血性或咖啡渣样外观',
    '完全停止排气、停止排便超过 24 小时且腹胀短时间内明显加重',
    '高热（≥38.5℃）伴寒战、明显心慌冷汗、头晕低血压或意识淡漠',
    '置入结肠支架者突发剧烈下腹痛或鲜血便，或鼻胃管/PEG 引流液突发鲜红血性'
  ]

  /* 纯客观急诊红旗提醒辅助函数（只提示客观求助信号，绝不作诊断或"可在家观察"排除结论） */
  function classifyMboRedFlag(rec) {
    if (!rec) return { level: 'none', why: '暂无当日红旗体征核对记录；一旦出现剧烈持续腹痛、腹部发硬、高热或粪臭呕吐请立即 120 急诊' }
    var temp = rec.bodyTempC != null ? Number(rec.bodyTempC) : null
    var highFever = temp != null && isFinite(temp) && temp >= TEMP_URGENT_C
    var perit = Boolean(rec.peritonealSignFlag)
    var fecal = Boolean(rec.fecaloidVomitFlag)
    var pain = rec.abdominalPainNrs != null ? Number(rec.abdominalPainNrs) : 0
    var zeroTransit = rec.bowelTransitFlatusGrade != null && Number(rec.bowelTransitFlatusGrade) === 0
    var highVomit = (rec.vomitingDistensionGrade != null && Number(rec.vomitingDistensionGrade) >= 3) || (rec.vomitingDailyCount != null && Number(rec.vomitingDailyCount) >= 4)

    if (perit || fecal || highFever || (pain >= 8 && zeroTransit)) {
      var reasons = []
      if (perit) reasons.push('腹部发硬/压痛反跳痛记录')
      if (fecal) reasons.push('粪臭样或血性呕吐记录')
      if (highFever) reasons.push('体温 ' + temp.toFixed(1) + '℃ (≥38.5℃)')
      if (pain >= 8) reasons.push('腹痛 NRS ' + pain + ' 分')
      if (zeroTransit) reasons.push('24h 完全无排气排便')
      return {
        level: 'urgent',
        why: '触发急诊红旗记录：' + reasons.join('、') + '——若当前存在上述表现，请立即前往急诊科或拨打 120'
      }
    }
    if (zeroTransit || highVomit || pain >= 6) {
      return {
        level: 'watch',
        why: '存在呕吐/腹胀或通气减少记录（呕吐 ' + (rec.vomitingDailyCount != null ? rec.vomitingDailyCount : '—') + ' 次/日 · 排气排便 ' + (rec.bowelTransitFlatusGrade != null ? rec.bowelTransitFlatusGrade + ' 级' : '—') + '），请备好急诊交接卡并及时联系主诊团队'
      }
    }
    return {
      level: 'none',
      why: '最近一次记录未勾选高热、粪臭呕吐或腹膜刺激征（本条仅反映已录事实，不代表安全排除）'
    }
  }

  var NAV_ITEMS = [
    {
      key: 'dashboard',
      label: '看板',
      sub: '首屏求助与居家观察总览',
      subs: [
        { key: 'overview', label: '全景总览与首屏红旗' },
        { key: 'emergency_handoff', label: '立即求助与空白急诊交接卡' }
      ]
    },
    {
      key: 'metrics',
      label: '指标',
      sub: '9大分组与3D翻转卡',
      subs: [
        { key: 'cards', label: '9组27项指标卡（点击翻转）' },
        { key: 'table', label: '全部公开测量明细' }
      ]
    },
    {
      key: 'timeline',
      label: '一图秀',
      sub: '发作泳道与离散散点',
      subs: [
        { key: 'chart', label: '多指标时间轴一图秀' },
        { key: 'discrete', label: '3项离散分级轨（排气/呕吐腹胀/进食）' }
      ]
    },
    {
      key: 'treatment',
      label: '路径对比与发作',
      sub: '4路径管理卡与发作/CT原文',
      subs: [
        { key: 'modality_cards', label: 'NG/PEG · 三联 · SEMS · 外科管理卡' },
        { key: 'regimen_plan', label: '发作与减压/支架泳道历程' },
        { key: 'etiology', label: '原发肿瘤与梗阻定位原话' },
        { key: 'ct_imaging', label: '腹部 CT 与立位平片原文' }
      ]
    },
    {
      key: 'care',
      label: '评分与居家观察',
      sub: '同源多评分/引流/三联/TPN/支架',
      subs: [
        { key: 'scores_unified', label: '同源多评分（保存并评分）' },
        { key: 'bowel_symptom', label: '排气排便与呕吐腹胀' },
        { key: 'decompression_drain', label: 'NG/PEG 引流与造口观察' },
        { key: 'triad_meds', label: '奥曲肽/止吐/激素三联打卡' },
        { key: 'oral_tpn', label: 'NPO流质试饮与家庭TPN/电解质' },
        { key: 'sems_stent', label: '结肠支架 SEMS 通畅观察' }
      ]
    },
    {
      key: 'trials',
      label: '临床研究',
      sub: 'MBO 登记字段粗筛',
      subs: [
        { key: 'match', label: '临床研究粗筛对照' },
        { key: 'saved', label: '已收藏待问' }
      ]
    },
    {
      key: 'records',
      label: '资料与设置',
      sub: '交接导出/用药/解析/设置',
      subs: [
        { key: 'docs', label: '报告原件与交接摘要导出' },
        { key: 'meds', label: '处方药物台账' },
        { key: 'hospitals', label: '就诊与急诊医院' },
        { key: 'import', label: '本机报告文本抽取' },
        { key: 'settings', label: '全局设置（目录/Token）' }
      ]
    },
    {
      key: 'visits',
      label: '照护目标与私密',
      sub: '平列提问与私密三出口隔离',
      subs: [
        { key: 'goals', label: '照护目标问题与在意的事' },
        { key: 'feelings', label: '私密感受（三出口隔离）' }
      ]
    }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'modality_cards',
      care: 'scores_unified',
      trials: 'match',
      records: 'docs',
      visits: 'goals'
    },
    selectedModality: 'NG_PEG',
    hospGroupFilter: 'all',
    scoreMode: 'manual',
    scoreDraft: null,
    voiceText: '',
    erModalOpen: false,
    dragHospId: null,
    sel: ['BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'ORAL_DIET_STEP_GRADE', 'NG_PEG_DRAINAGE_ML', 'CRP_LEVEL_MGL'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: [],
    mineruStatus: null,
    dataDir: ''
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function modalityGroups() { return data().HOSPITAL_MODALITY_GROUPS || [] }
  function pathwayModalities() { return data().PATHWAY_MODALITIES || [] }
  function groupInfoOf(key) {
    var gs = modalityGroups()
    for (var i = 0; i < gs.length; i++) if (gs[i].key === key) return gs[i]
    return { key: key || 'surgery', label: key || '应急医院组', shortLabel: key || '应急组', gatePrompt: '我已核实该院具备对应急诊处置能力' }
  }

  function getEmergencyHospitals(prof) {
    if (Array.isArray(prof.emergencyHospitals) && prof.emergencyHospitals.length) return prof.emergencyHospitals
    return (prof.hospitals || []).map(function (h, idx) {
      return {
        id: 'hosp-legacy-' + idx,
        rank: idx + 1,
        modalityGroup: 'palliative',
        name: h.name,
        dept: h.dept || '',
        doctor: '',
        phone: h.contact || '',
        address: '',
        greenChannel: '',
        capabilities: [],
        capabilityVerified: true,
        note: ''
      }
    })
  }

  function persistEmergencyHospitals(prof, list) {
    var normalized = list.map(function (item, idx) {
      item.rank = idx + 1
      return item
    })
    prof.emergencyHospitals = normalized
    render()
    if (window.MBO_LIVE_API) {
      fetch((window.MBO_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: 'emergency_hospitals', profileKey: prof.id, payload: { list: normalized } })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('应急医院顺位已保存至本机 SQLite')
      }).catch(function () { showToast('已更新应急医院排序（演示态）') })
    } else {
      showToast('已更新应急医院排序与首选标记')
    }
  }

  function getLatestVal(prof, key) {
    var rows = labsFor(prof, key, 'all')
    return rows.length ? rows[rows.length - 1].value : null
  }

  function defaultScoreInputs(prof) {
    if (prof.scoreInputs && typeof prof.scoreInputs === 'object') return prof.scoreInputs
    var sym = filterPublicRecords(prof.bowelSymptomLogs).slice(-1)[0] || {}
    var nut = filterPublicRecords(prof.oralNutritionTpnLogs).slice(-1)[0] || {}
    return {
      date: data().TODAY || '2026-11-30',
      abdominalPainNrs: sym.abdominalPainNrs != null ? sym.abdominalPainNrs : 3,
      vomitingDailyCount: sym.vomitingDailyCount != null ? sym.vomitingDailyCount : 0,
      bowelTransitFlatusGrade: sym.bowelTransitFlatusGrade != null ? sym.bowelTransitFlatusGrade : 2,
      vomitingDistensionGrade: sym.vomitingDistensionGrade != null ? sym.vomitingDistensionGrade : 1,
      oralDietStepGrade: nut.oralDietStepGrade != null ? nut.oralDietStepGrade : 2,
      bodyTempC: sym.bodyTempC != null ? sym.bodyTempC : 36.7,
      peritonealSignFlag: Boolean(sym.peritonealSignFlag),
      fecaloidVomitFlag: Boolean(sym.fecaloidVomitFlag),
      sourceMode: 'manual'
    }
  }

  function parseVoiceToScoreInputs(text, base) {
    var out = Object.assign({}, base, { sourceMode: 'voice' })
    var t = String(text || '')
    var mTemp = t.match(/体温[^0-9]{0,6}(\d{2}(?:\.\d+)?)/) || t.match(/(\d{2}(?:\.\d+)?)\s*[℃度]/)
    if (mTemp) out.bodyTempC = Number(mTemp[1])
    var mPain = t.match(/(?:腹痛|疼痛|NRS|痛感)[^0-9]{0,6}(\d+(?:\.\d+)?)/i)
    if (mPain) out.abdominalPainNrs = Math.min(10, Math.max(0, Number(mPain[1])))
    var mVomit = t.match(/(?:呕吐|吐了)[^0-9]{0,6}(\d+)\s*次/)
    if (mVomit) out.vomitingDailyCount = Number(mVomit[1])
    var mFlatus = t.match(/排气排便[^0-9]{0,6}([0-3])/)
    if (mFlatus) out.bowelTransitFlatusGrade = Number(mFlatus[1])
    else if (/无排气|停止排气|完全没排气/.test(t)) out.bowelTransitFlatusGrade = 0
    var mDist = t.match(/呕吐腹胀[^0-9]{0,6}([0-3])/)
    if (mDist) out.vomitingDistensionGrade = Number(mDist[1])
    var mDiet = t.match(/(?:经口进食|进食阶梯|试饮)[^0-9]{0,6}([0-3])/)
    if (mDiet) out.oralDietStepGrade = Number(mDiet[1])
    else if (/禁食|NPO/i.test(t)) out.oralDietStepGrade = 0
    if (/腹部发硬|压痛|反跳痛|板状腹|腹膜刺激/.test(t)) out.peritonealSignFlag = true
    if (/粪臭|血性呕吐|咖啡渣/.test(t)) out.fecaloidVomitFlag = true
    return out
  }

  function computeMboScores(inp) {
    var hasPain = inp.abdominalPainNrs != null && inp.abdominalPainNrs !== '' && Number.isFinite(Number(inp.abdominalPainNrs))
    var hasVomit = inp.vomitingDailyCount != null && inp.vomitingDailyCount !== '' && Number.isFinite(Number(inp.vomitingDailyCount))
    var hasTemp = inp.bodyTempC != null && inp.bodyTempC !== '' && Number.isFinite(Number(inp.bodyTempC))
    var pain = hasPain ? Number(inp.abdominalPainNrs) : 0
    var vomitCnt = hasVomit ? Number(inp.vomitingDailyCount) : 0
    var flatus = Number(inp.bowelTransitFlatusGrade != null ? inp.bowelTransitFlatusGrade : 2)
    var distGrade = Number(inp.vomitingDistensionGrade != null ? inp.vomitingDistensionGrade : 0)
    var dietGrade = Number(inp.oralDietStepGrade != null ? inp.oralDietStepGrade : 0)
    var temp = hasTemp ? Number(inp.bodyTempC) : 36.5
    var perit = Boolean(inp.peritonealSignFlag)
    var fecal = Boolean(inp.fecaloidVomitFlag)

    var redflagHits = []
    if (perit) redflagHits.push('腹部发硬/压痛反跳痛')
    if (fecal) redflagHits.push('粪臭/血性呕吐')
    if (hasTemp && temp >= TEMP_URGENT_C) redflagHits.push('高热 ' + temp.toFixed(1) + '℃')
    if (hasPain && pain >= 8) redflagHits.push('剧烈腹痛 NRS ' + pain)
    if (flatus === 0) redflagHits.push('24h 无排气排便')

    var symptomBurden = pain + distGrade * 2 + Math.min(vomitCnt, 5)
    var dietLabels = ['0级 NPO 禁食', '1级 仅啜饮清流', '2级 全流质试饮', '3级 低渣软食']
    var flatusLabels = ['0级 无排气排便', '1级 少量间断排气', '2级 排气通畅稀便', '3级 规律软便']
    return {
      redflagHits: redflagHits,
      redflagCount: redflagHits.length,
      symptomBurden: symptomBurden,
      pain: pain,
      vomitCnt: vomitCnt,
      distGrade: distGrade,
      flatus: flatus,
      flatusLabel: flatusLabels[flatus] || (flatus + ' 级'),
      dietGrade: dietGrade,
      dietLabel: dietLabels[dietGrade] || (dietGrade + ' 级'),
      temp: temp,
      perit: perit,
      fecal: fecal,
      hasPain: hasPain,
      hasVomit: hasVomit,
      hasTemp: hasTemp
    }
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [
      prof.feelings, prof.labs, prof.treatments, prof.bowelSymptomLogs,
      prof.decompressionDrainLogs, prof.triadMedicationLogs, prof.oralNutritionTpnLogs,
      prof.semsStentPatencyLogs, prof.hydrationLabLogs, prof.imagingCtLogs,
      prof.careGoalQuestions, prof.visitPrep, prof.reports, prof.docs, prof.meds
    ]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      mbo_episode: '#c05621',
      ng_peg_decompression: '#0f6b63',
      triad_palliative: '#1f7a8c',
      sems_colonic_stent: '#4f46e5',
      home_tpn_support: '#2b6cb0'
    }
    return map[kind] || '#4a6b65'
  }

  function courseKindLabel(kind) {
    var map = {
      mbo_episode: '梗阻发作事件（独立留痕）',
      ng_peg_decompression: 'NG 鼻胃管 / 姑息减压 PEG 引流',
      triad_palliative: '奥曲肽 / 止吐 / 激素三联对症支持',
      sems_colonic_stent: '结肠自膨式金属支架（SEMS）置入/随访',
      home_tpn_support: '家庭肠外营养（TPN）/ 静脉补液支持',
      other: '其他照护事件'
    }
    return map[kind] || kind || '病程事件'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function downloadMarkdown(name, text) {
    try {
      var blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
      var url = URL.createObjectURL(blob)
      var a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(function () { URL.revokeObjectURL(url) }, 1500)
      showToast('已导出文件：' + name)
    } catch (e) {
      showToast('导出失败，请复制正文保存')
    }
  }

  function copyPlainText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('已复制到剪贴板')
      }, function () {
        showToast('复制受限，请手动选择文本复制')
      })
      return
    }
    showToast('当前环境不支持自动复制，请手动选择文本')
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'malignant-bowel-obstruction:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（已排除私密记录）')
  }

  function buildEmergencyHandoffText(prof, blankMode) {
    if (blankMode || !prof || prof.id === 'empty') {
      return [
        '# 恶性肠梗阻急诊交接卡（空白速填版 · 不依赖建档）',
        '',
        '- 患者称呼 / 年龄：________________',
        '- 陪同记录人及电话：________________',
        '- 已知原发肿瘤与既往手术/支架史（照病历原话填）：________________',
        '- 本次急诊表现（勾选）：[ ] 剧烈持续腹痛/腹硬  [ ] 频繁或粪臭/血性呕吐  [ ] >24h无排气排便腹胀加重  [ ] 高热寒战',
        '- 最近一次呕吐次数与性状：________________',
        '- 当前管路（鼻胃管 NG / 减压 PEG / 结肠支架 SEMS / PICC / 输液港）：________________',
        '- 当前在用止痛/止吐/奥曲肽/抗凝药（照药盒原话填）：________________',
        '',
        '说明：本卡仅供家属向急诊分诊医护快速陈述客观观察事实，不含任何诊断、分级或处置结论。'
      ].join('\n')
    }
    var symList = filterPublicRecords(prof.bowelSymptomLogs)
    var lastSym = symList[symList.length - 1]
    var drList = filterPublicRecords(prof.decompressionDrainLogs)
    var lastDr = drList[drList.length - 1]
    var trList = filterPublicRecords(prof.treatments)
    var lastEp = trList[trList.length - 1]
    var meds = filterPublicRecords(prof.meds)
    return [
      '# 恶性肠梗阻急诊交接卡（客观观察事实 · 已排除私密记录）',
      '',
      '- 称呼：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '- 记录主体：' + (prof.reporterRole || '本人/家属代记'),
      '- 原发肿瘤病历原话：' + (prof.primaryTumorVerbatim || '【按病历原件核对】'),
      '- 既往梗阻/支架/减压病历原话：' + (prof.mboSubtypeVerbatim || '【按病历原件核对】'),
      '- 最近一次事件记录：' + (lastEp ? (lastEp.startDate + ' · ' + lastEp.title + '（' + (lastEp.statusText || '') + '）') : '暂无记录'),
      '- 最近一次排气排便与呕吐记录：' + (lastSym ? (lastSym.loggedOn + ' · 呕吐 ' + (lastSym.vomitingDailyCount != null ? lastSym.vomitingDailyCount : '—') + ' 次/日（' + (lastSym.vomitusLookVerbatim || '—') + '）· 排气「' + (lastSym.flatusStateText || '—') + '」· 排便「' + (lastSym.stoolStateText || '—') + '」· 腹围 ' + fmtNum(lastSym.abdominalGirthCm, 1) + ' cm') : '暂无记录'),
      '- 最近减压管路记录：' + (lastDr ? (lastDr.loggedOn + ' · ' + (lastDr.drainRoute || '—') + (lastDr.ngPegDrainageMl != null ? ' ' + lastDr.ngPegDrainageMl + ' mL/d' : '') + ' · ' + (lastDr.drainColorVerbatim || '')) : '当前无外置减压管路记录'),
      '- 当前处方药抄录：' + (meds.length ? meds.map(function (m) { return m.name + '（' + (m.schedule || '') + '）' }).join('；') : '以随身药盒原件为准'),
      '',
      '说明：以上均为患者或照护者记录的客观事实与病历原话，已过滤全部私密记录，不含诊断或处置意见。'
    ].join('\n')
  }

  function buildVisitDraft(prof) {
    var lines = [
      '【小通宝 MboPal · 恶性肠梗阻（CX-005）门诊交接客观摘要（已排除全部私密记录）】',
      '患者：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁 · ' + (prof.reporterRole || '') + '）' : ''),
      '原发肿瘤原话：' + (prof.primaryTumorVerbatim || '未登记'),
      '梗阻与减压/支架原话：' + (prof.mboSubtypeVerbatim || '未登记'),
      '最新核心观察与化验指标：'
    ]
    var keys = [
      'BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'VOMITING_DAILY_COUNT',
      'ABDOMINAL_GIRTH_CM', 'NG_PEG_DRAINAGE_ML', 'OCTREOTIDE_ADHERENCE_PCT',
      'ORAL_DIET_STEP_GRADE', 'TPN_INFUSION_VOLUME_ML', 'BODY_WEIGHT_KG',
      'URINE_OUTPUT_24H_ML', 'SERUM_POTASSIUM_MMOL', 'CRP_LEVEL_MGL',
      'SEMS_STOOL_PASSAGE_DAYS', 'CT_BOWEL_DILATION_MM'
    ]
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var goals = filterPublicRecords(prof.careGoalQuestions).filter(function (q) { return !q.askedFlag })
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (goals.length || openQ.length) {
      lines.push('待与肿瘤内科/胃肠外科/内镜/姑息团队平列讨论的问题：')
      goals.forEach(function (g, idx) { lines.push((idx + 1) + '. ' + g.questionVerbatim) })
      openQ.forEach(function (q, idx) { lines.push((goals.length + idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我将以上客观记录整理成条理清晰的复诊沟通用语（不要做是否肠梗阻的判断，不要排优劣，也不要给加减药或冲管/拔管指令）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'BOWEL_TRANSIT_FLATUS_GRADE') return v >= 3 ? '<span class="tag ok">3 级 · 排气排便通畅</span>' : (v === 2 ? '<span class="tag ok">2 级 · 排气通畅</span>' : (v === 1 ? '<span class="tag warn">1 级 · 仅少量排气</span>' : '<span class="tag danger">0 级 · 24h无排气便</span>'))
    if (def.key === 'VOMITING_DISTENSION_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 无吐无胀</span>' : (v === 1 ? '<span class="tag ok">1 级 · 轻度偶发</span>' : (v === 2 ? '<span class="tag warn">2 级 · 中度吐胀</span>' : '<span class="tag danger">3 级 · 重度核对红旗</span>'))
    if (def.key === 'VOMITING_DAILY_COUNT') return v === 0 ? '<span class="tag ok">0 次/天</span>' : (v >= 4 ? '<span class="tag warn">' + v + ' 次/天 频繁</span>' : '<span class="tag">' + v + ' 次/天</span>')
    if (def.key === 'ABDOMINAL_GIRTH_CM') return '<span class="tag">' + fmtNum(v, 1) + ' cm</span>'
    if (def.key === 'NG_PEG_DRAINAGE_ML') return '<span class="tag">' + fmtNum(v, 0) + ' mL/天</span>'
    if (def.key === 'STOMA_OUTPUT_ML') return v > 1500 ? '<span class="tag warn">&gt;1500 警惕脱水</span>' : '<span class="tag">' + fmtNum(v, 0) + ' mL/天</span>'
    if (def.key === 'DRAINAGE_TUBE_PATENCY_RATE') return v >= 95 ? '<span class="tag ok">' + fmtNum(v, 0) + '% 在位顺畅</span>' : '<span class="tag warn">' + fmtNum(v, 0) + '% 核对固定</span>'
    if (def.key === 'OCTREOTIDE_ADHERENCE_PCT' || def.key === 'ANTIEMETIC_STEROID_ADHERENCE_PCT') return v >= 90 ? '<span class="tag ok">' + fmtNum(v, 0) + '% 规律打卡</span>' : '<span class="tag">' + fmtNum(v, 0) + '%</span>'
    if (def.key === 'RESCUE_MED_DAILY_COUNT') return v === 0 ? '<span class="tag ok">0 次解救</span>' : '<span class="tag warn">' + v + ' 次/天</span>'
    if (def.key === 'ORAL_DIET_STEP_GRADE') {
      var stepLabels = ['0 级 · 禁食NPO', '1 级 · 润口试饮', '2 级 · 清流质', '3 级 · 低渣半流质', '4 级 · 低渣软食']
      return '<span class="tag ' + (v >= 2 ? 'ok' : '') + '">' + (stepLabels[v] || (v + ' 级')) + '</span>'
    }
    if (def.key === 'SERUM_POTASSIUM_MMOL') return (v >= 3.5 && v <= 5.3) ? '<span class="tag ok">参考窗内</span>' : '<span class="tag warn">' + fmtNum(v, 2) + ' 关注血钾</span>'
    if (def.key === 'CRP_LEVEL_MGL') return v <= 8.0 ? '<span class="tag ok">≤8.0</span>' : (v >= 40 ? '<span class="tag warn">' + fmtNum(v, 1) + ' 偏高</span>' : '<span class="tag">' + fmtNum(v, 1) + ' mg/L</span>')
    if (def.key === 'WBC_COUNT_10E9') return v <= 9.5 ? '<span class="tag ok">参考窗内</span>' : '<span class="tag warn">' + fmtNum(v, 2) + ' 偏高</span>'
    if (def.key === 'PCT_LEVEL_NGML') return v < 0.25 ? '<span class="tag ok">&lt;0.25</span>' : '<span class="tag warn">' + fmtNum(v, 2) + ' ng/mL</span>'
    if (def.key === 'SEMS_STOOL_PASSAGE_DAYS') return v >= 5 ? '<span class="tag ok">' + v + ' 天/周顺畅</span>' : '<span class="tag warn">' + v + ' 天/周 关注再窄</span>'
    if (def.key === 'CT_BOWEL_DILATION_MM') return v >= 55 ? '<span class="tag warn">' + fmtNum(v, 0) + ' mm 扩张显著</span>' : '<span class="tag">' + fmtNum(v, 0) + ' mm（原文）</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无该项记录（留空不补0）'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var symList = filterPublicRecords(prof.bowelSymptomLogs)
    var lastSym = symList[symList.length - 1]
    var rfStatus = classifyMboRedFlag(lastSym)

    if (sub === 'emergency_handoff') {
      var filledText = buildEmergencyHandoffText(prof, false)
      var blankText = buildEmergencyHandoffText(prof, true)
      return '<div class="redflag-banner" role="region" aria-label="立即求助信号清单">' +
        '<div><strong>🚨 先处理眼前，再补记录：出现以下任一表现请立即拨打 120 或就近急诊</strong>' +
        '<p>本页不依赖登录、网络、数据目录或 AI 会话；本台不做是否为肠梗阻的判断，也绝不输出「可在家继续观察」的安全排除结论。</p></div>' +
        '<button type="button" class="btn-ghost" data-action="copy-sos-signs">复制求助信号清单</button>' +
      '</div>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>照护者与患者可观察到的急诊红旗表现（MASCC / ESMO 安全边界）</h2><p>用于帮助家人向 120 或急诊分诊台快速讲清眼前事实</p></div></div>' +
        '<ul class="list">' + SOS_SIGNS.map(function (s, idx) {
          return '<li><div><strong>' + (idx + 1) + '. ' + esc(s) + '</strong></div></li>'
        }).join('') + '</ul>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>急诊交接卡（支持当前档案带走 / 空白速填带走）</h2><p>已自动过滤 is_private=1 私密记录；药名与病史以原件为准</p></div>' +
        '<div class="toolbar">' +
          '<button type="button" class="btn-ghost" data-action="copy-blank-handoff">复制空白交接卡</button>' +
          '<button type="button" class="btn-ghost" data-action="copy-handoff">复制当前档案交接卡</button>' +
          '<button type="button" class="btn-primary" data-action="export-handoff">导出急诊交接卡 (.md)</button>' +
        '</div></div>' +
        '<pre class="handoff-pre">' + esc(filledText) + '</pre>' +
        '<h3 class="sub-h3">空白速填模板（未建档也可直接打印或截图带走）</h3>' +
        '<pre class="handoff-pre">' + esc(blankText) + '</pre>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length)
      ? prof.dashKeys
      : ['BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'ORAL_DIET_STEP_GRADE', 'NG_PEG_DRAINAGE_ML']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    var loopBar = '<div class="loop-step-bar">' +
      '<button type="button" class="loop-step-pill active" data-action="go-sub" data-to="treatment" data-sub="modality_cards">① 4路径管理对比卡（NG/PEG·三联·SEMS·外科）</button>' +
      '<button type="button" class="loop-step-pill" data-action="go-sub" data-to="records" data-sub="hospitals">② 应急医院和医生（TOP 1-3 拖拽/防送错）</button>' +
      '<button type="button" class="loop-step-pill" data-action="open-sos">③ 🚨 急诊红旗与交接卡</button>' +
      '<button type="button" class="loop-step-pill" data-action="open-er-card">④ 🚑 30秒急诊医生接手卡</button>' +
      '<button type="button" class="loop-step-pill" data-action="go-sub" data-to="care" data-sub="scores_unified">⑤ 同源多评分（保存并评分）</button>' +
    '</div>'

    return '<div class="redflag-banner" role="region" aria-label="绞窄性肠梗阻与腹膜炎急诊红旗首屏提示">' +
      '<div><strong>🚨 绞窄性肠梗阻 / 腹膜炎 / 粪臭呕吐急诊红旗（首屏零滚动直达）</strong>' +
      '<p>若出现「剧烈持续腹痛或腹部发硬压痛反跳痛 + 高热 ≥38.5℃ 寒战 + 粪臭样或血性呕吐 + 连续 &gt;24h 无排气排便且腹胀迅速加重」，请<strong>立即拨打 120 或前往就近急诊</strong>，勿居家等待。最近核对：' + esc(rfStatus.why) + '</p></div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-primary" data-action="open-sos">打开急诊交接卡</button>' +
        '<button type="button" class="btn-ghost" data-action="add-bowel-symptom">＋ 记今日观察</button>' +
      '</div>' +
    '</div>' +
    loopBar +
    '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">CX-005 恶性肠梗阻（MBO）· ESGE / MASCC / ESMO 患者与照护者本机工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">记录主体：' + esc(prof.reporterRole || '本人/家属代记') + '</span>' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>主管团队行动预案（病历/出院医嘱原话照录 · 急症先赴急诊）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心观察与减压状态卡（点击 3D 翻转看定义与近 4 次记录）</h2><p>共覆盖 9 大恶性肠梗阻随访分组、' + metricDefs().length + ' 项客观指标（含排气排便、呕吐腹胀、经口进食阶梯 3 项离散散点）</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>六大场景快捷入口</h2><p>独立发作泳道、NG/PEG 引流、奥曲肽/止吐/激素三联打卡、NPO/TPN、SEMS 支架观察与平列照护目标提问</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开病情多指标一图秀</strong><span>5 刻度时间轴 + 独立发作/减压泳道 + 排气/吐胀/进食离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录新梗阻发作 / 减压 / 支架事件</strong><span>按次独立留痕，不合并历史发作，同步展示于一图秀泳道</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入居家观察、引流与三联打卡</strong><span>呕吐腹围、NG/PEG 引流量、奥曲肽三联、NPO/TPN 与 SEMS 排便天数</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成脱敏门诊交接草稿</strong><span>客观事实与照护目标问题一键填入 AI 面板（私密记录三出口隔离）</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，未测项留空不补 0</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>病程阶段</th><th>来源/机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看定义说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连折线不插值）</h2><p>' + esc(d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var trs = filterPublicRecords(prof.treatments || [])
    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      trs.forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var laneCount = state.showEpisodes ? Math.max(3, trs.length) : 0
    var padL = 46, padR = 168, padT = state.showEpisodes ? (22 + laneCount * 18) : 24, padB = 34
    var W = 840, H = 262 + padT
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes && trs.length) {
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 16 + idx * 18
        var color = swimColor(t.courseKind)
        var shortLbl = t.title.length > 26 ? t.title.slice(0, 26) + '…' : t.title
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.32"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(shortLbl) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(12, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.18" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(shortLbl) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#d2e4de" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? (def.key === 'ORAL_DIET_STEP_GRADE' ? 4 : 3) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#56736c" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && trs.length)
      ? '<div class="swim-legend">' + trs.map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '自录') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>恶性肠梗阻多指标时间轴一图秀（各指标自身独立归一化，禁止横向比较高低）</h2><p>顶部动态分层泳道展示独立发作/减压/三联/支架历程；排气排便、呕吐腹胀与经口进食阶梯 3 项严格以离散散点（dots）绘制不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示发作与减压泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="恶性肠梗阻多指标时间轴一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按本指标自身全期极值独立归一化（0–100%），不同指标线高度不可跨指标比较；右侧标签防重叠排布（padR=168）</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderModalityCardsSection(prof) {
    var mods = pathwayModalities()
    var activeMod = mods[0]
    for (var i = 0; i < mods.length; i++) if (mods[i].key === state.selectedModality) activeMod = mods[i]
    var allHosps = getEmergencyHospitals(prof)
    var linkedHosps = activeMod ? allHosps.filter(function (h) { return h.modalityGroup === activeMod.resourceGroup }) : []

    var cardsHtml = '<div class="modality-grid">' + mods.map(function (m) {
      var isAct = activeMod && m.key === activeMod.key
      var cnt = allHosps.filter(function (h) { return h.modalityGroup === m.resourceGroup }).length
      return '<button type="button" class="modality-card' + (isAct ? ' active' : '') + '" data-action="select-modality" data-modality="' + esc(m.key) + '">' +
        '<div class="modality-head"><strong>' + esc(m.title) + '</strong><span class="modality-badge">' + esc(m.badge) + '</span></div>' +
        '<div class="modality-rows">' +
          '<div><b>路径：</b>' + esc(m.pathAndPrinciple) + '</div>' +
          '<div><b>带管/生活：</b>' + esc(m.tubeAndQol) + '</div>' +
          '<div><b>风险提醒：</b>' + esc(m.complications) + '</div>' +
          '<div><b>关联医疗资源：</b>已绑定 ' + cnt + ' 家对应医院/专家组（点击查看明细 →）</div>' +
        '</div>' +
      '</button>'
    }).join('') + '</div>'

    var detailHtml = activeMod ? (
      '<div class="modality-detail-box">' +
        '<div class="card-head">' +
          '<div><h3>' + esc(activeMod.title) + ' — 适应情景、风险提醒与关联医疗资源</h3><p>以下仅作客观信息整理与患者提醒；具体干预路径选择、评估与结论由主诊医生做出。</p></div>' +
          '<button type="button" class="btn-primary" data-action="jump-hosp-group" data-group="' + esc(activeMod.resourceGroup) + '">管理该路径关联医院和医生 →</button>' +
        '</div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>常见讨论情景</span><strong>' + esc(activeMod.whenConsider) + '</strong></div>' +
          '<div class="kv-item"><span>营养与消化吸收通道</span><strong>' + esc(activeMod.nutritionAndTransit) + '</strong></div>' +
          '<div class="kv-item"><span>再次干预/通畅期与普及度</span><strong>' + esc(activeMod.reintervention + ' · ' + activeMod.thresholdAndAccess) + '</strong></div>' +
        '</div>' +
        '<h4 class="sub-h3">患者居家观察与防踩坑提醒</h4>' +
        '<ul class="list">' + activeMod.patientReminders.map(function (r) { return '<li><div>' + esc(r) + '</div></li>' }).join('') + '</ul>' +
        '<h4 class="sub-h3">复诊可带去问医生的问题</h4>' +
        '<ul class="list">' + activeMod.doctorQuestions.map(function (q) { return '<li><div>' + esc(q) + '</div></li>' }).join('') + '</ul>' +
        '<h4 class="sub-h3">该路径对应的医疗资源（' + esc(groupInfoOf(activeMod.resourceGroup).label) + '）</h4>' +
        (linkedHosps.length ? ('<ul class="list">' + linkedHosps.map(function (h, idx) {
          return '<li><div><strong>' + (idx === 0 ? '🏠❤️ ' : '') + esc(h.name) + ' · ' + esc(h.dept) + '</strong><small>专家/团队：' + esc(h.doctor || '值班团队') + ' · 电话：' + esc(h.phone || '—') + ' · 通道：' + esc(h.greenChannel || '—') + '</small></div></li>'
        }).join('') + '</ul>') : '<p class="muted">该路径暂未绑定医院，请点击右上角按钮添加。</p>') +
      '</div>'
    ) : ''

    var tableHtml = '<div class="table-wrap"><table class="compare-table">' +
      '<thead><tr><th>对比维度</th><th>NG/PEG-J 胃肠减压引流</th><th>奥曲肽+止吐+激素三联保守</th><th>内镜肠道 SEMS 支架置入</th><th>外科松解/捷径/肠造口</th></tr></thead>' +
      '<tbody>' +
        '<tr><td><b>操作路径与原理</b></td>' + mods.map(function (m) { return '<td>' + esc(m.pathAndPrinciple) + '</td>' }).join('') + '</tr>' +
        '<tr><td><b>体表带管与生活质量</b></td>' + mods.map(function (m) { return '<td>' + esc(m.tubeAndQol) + '</td>' }).join('') + '</tr>' +
        '<tr><td><b>营养与消化吸收通道</b></td>' + mods.map(function (m) { return '<td>' + esc(m.nutritionAndTransit) + '</td>' }).join('') + '</tr>' +
        '<tr><td><b>典型风险与并发症</b></td>' + mods.map(function (m) { return '<td>' + esc(m.complications) + '</td>' }).join('') + '</tr>' +
        '<tr><td><b>再次干预/通畅期</b></td>' + mods.map(function (m) { return '<td>' + esc(m.reintervention) + '</td>' }).join('') + '</tr>' +
        '<tr><td><b>医疗资源与普及度</b></td>' + mods.map(function (m) { return '<td>' + esc(m.thresholdAndAccess) + '</td>' }).join('') + '</tr>' +
      '</tbody></table></div>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>恶性肠梗阻 4 路径管理对比卡与 6 维横向表</h2><p>点击任意卡片了解适应情景、风险提醒与对应医疗资源；不同干预路径对应的医院与专家团队不同，评估与决策严格由医生做出。</p></div></div>' +
      cardsHtml + detailHtml +
      '<h3 class="sub-h3">四路径六维度横向对比一览表</h3>' + tableHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    if (sub === 'modality_cards') return renderModalityCardsSection(prof)
    if (sub === 'etiology') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>原发肿瘤、梗阻解剖部位与管理方案病历原话照录</h2><p>系统绝不自动推算梗阻性质、是否完全性梗阻或手术指征，全部照抄病历与出院小结原文</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>原发肿瘤与转移原话</span><strong>' + esc(prof.primaryTumorVerbatim || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>梗阻解剖部位与性质原话</span><strong>' + esc(prof.mboSubtypeVerbatim || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>记录主体与建档起点</span><strong>' + esc((prof.reporterRole || '—') + ' · ' + (prof.anchorDate || '—')) + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">主管团队行动预案与禁忌提示原话</h3><p class="para">' + esc(prof.actionPlan || '暂无抄录，请以医院病历原件为准') + '</p>' +
        '<h3 class="sub-h3">患者本人与家属在意的事（原话）</h3><p class="para">' + esc(prof.carePrefsVerbatim || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'ct_imaging') {
      var cts = filterPublicRecords(prof.imagingCtLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>腹部增强 CT / 立位腹平片报告原文照抄（共 ' + cts.length + ' 份）</h2><p>本台不读片、不解释气液平面或移行带术语；只照抄医院正式影像报告结论与原片存放位置</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-ct">＋ 抄一份影像检查</button></div>' +
        '<ul class="list">' + (cts.slice().reverse().map(function (c) {
          return '<li><div><strong>' + esc(c.examinedOn) + ' · ' + esc(c.examKind) + (c.ctBowelDilationMm != null ? ' · 报告最大肠管扩张径 ' + fmtNum(c.ctBowelDilationMm, 0) + ' mm' : '') + '</strong>' +
            '<p class="item-body">' + esc(c.findingVerbatim || '') + '</p>' +
            '<small>移行带/支架段原文：' + esc(c.transitionZoneVerbatim || '—') + ' · 原片存放：' + esc(c.filmsLocationText || '—') + (c.org ? ' · ' + esc(c.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无腹部 CT 或平片抄录记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = filterPublicRecords(prof.treatments)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>梗阻发作与减压/三联/支架独立事件历程（同步展示于一图秀泳道）</h2><p>恶性肠梗阻常呈缓解与再梗阻循环，每次发作独立编号留痕，不合并、不覆盖历史事件</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录发作/减压/支架事件</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';margin-right:6px;"></span>' + (t.episodeCode ? esc(t.episodeCode) + ' · ' : '') + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '记录中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || t.summaryVerbatim || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今（进行中）') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.placeText ? ' · ' + esc(t.placeText) : '') + (t.cumulativeNote ? ' · ' + esc(t.cumulativeNote) : '') + (t.org ? ' · ' + esc(t.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无发作或处置事件记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录发作/减压/支架事件</button></div>' +
    '</section>'
  }

  function renderScoreVar(label, valText, isMissing) {
    return '<div class="score-var' + (isMissing ? ' missing' : '') + '"><span>' + esc(label) + '</span><b>' + esc(isMissing ? '待补' : valText) + '</b></div>'
  }

  function renderScoreLiveArea(draft) {
    var sc = computeMboScores(draft)
    var cardsHtml = '<div class="score-cards-grid">' +
      '<div class="score-result-card">' +
        '<div class="fc-head"><strong>绞窄/穿孔红旗要素对照</strong><span class="tag ' + (sc.redflagCount >= 2 ? 'danger' : (sc.redflagCount === 1 ? 'warn' : 'ok')) + '">' + (sc.redflagCount ? '命中 ' + sc.redflagCount + ' 项红旗' : '未命中红旗') + '</span></div>' +
        '<div class="score-big-num">' + sc.redflagCount + ' <small>/ 5 项</small></div>' +
        '<div class="score-vars">' +
          renderScoreVar('腹膜刺激征（发硬/压痛反跳痛）', sc.perit ? '有 (+1 红旗)' : '无 (0)', false) +
          renderScoreVar('粪臭/血性呕吐', sc.fecal ? '有 (+1 红旗)' : '无 (0)', false) +
          renderScoreVar('体温 ≥ ' + TEMP_URGENT_C + '℃', sc.hasTemp ? (sc.temp.toFixed(1) + '℃ (' + (sc.temp >= TEMP_URGENT_C ? '+1 红旗' : '0') + ')') : '', !sc.hasTemp) +
          renderScoreVar('剧烈腹痛 NRS ≥ 8', sc.hasPain ? (sc.pain + ' 分 (' + (sc.pain >= 8 ? '+1 红旗' : '0') + ')') : '', !sc.hasPain) +
          renderScoreVar('24h 无排气排便 (0 级)', sc.flatus === 0 ? '0 级 (+1 红旗)' : (sc.flatus + ' 级 (0)'), false) +
        '</div>' +
        '<small>若命中腹膜刺激征、粪臭呕吐或高热 ≥' + TEMP_URGENT_C + '℃，请立即赴急诊</small>' +
      '</div>' +
      '<div class="score-result-card">' +
        '<div class="fc-head"><strong>MBO 症状负荷积分对照</strong><span class="tag ' + (sc.symptomBurden >= 12 ? 'danger' : (sc.symptomBurden >= 6 ? 'warn' : 'ok')) + '">负荷 ' + sc.symptomBurden + '</span></div>' +
        '<div class="score-big-num">' + sc.symptomBurden + ' <small>/ 21</small></div>' +
        '<div class="score-vars">' +
          renderScoreVar('腹痛 NRS (0-10)', sc.hasPain ? (sc.pain + ' 分 (+' + sc.pain + ')') : '', !sc.hasPain) +
          renderScoreVar('呕吐腹胀分级 (×2)', sc.distGrade + ' 级 (+' + (sc.distGrade * 2) + ')', false) +
          renderScoreVar('每日呕吐次数 (封顶 +5)', sc.hasVomit ? (sc.vomitCnt + ' 次 (+' + Math.min(sc.vomitCnt, 5) + ')') : '', !sc.hasVomit) +
        '</div>' +
        '<small>仅作已录客观数值算术累加对照，供主诊团队纵向对比</small>' +
      '</div>' +
      '<div class="score-result-card">' +
        '<div class="fc-head"><strong>肠道通畅与营养阶梯对照</strong><span class="tag ' + (sc.flatus === 0 ? 'danger' : (sc.dietGrade <= 1 ? 'warn' : 'ok')) + '">' + esc(sc.flatusLabel) + '</span></div>' +
        '<div class="score-big-num">' + sc.dietGrade + ' <small>/ 3 级进食</small></div>' +
        '<div class="score-vars">' +
          renderScoreVar('经口进食阶梯', sc.dietLabel, false) +
          renderScoreVar('排气排便分级', sc.flatusLabel, false) +
          renderScoreVar('呕吐腹胀分级', sc.distGrade + ' 级', false) +
          renderScoreVar('记录日期', draft.date || '', !draft.date) +
        '</div>' +
        '<small>与上表同源同步，不作饮食升级或拔管指令</small>' +
      '</div>' +
    '</div>'

    var sharedRows = [
      ['腹痛 NRS', '≥ 8 分 (+1 红旗)', '直接计分 (+0~10)', '—', sc.hasPain ? (sc.pain + ' 分') : '未登记'],
      ['每日呕吐次数', '—', '计分封顶 (+0~5)', '—', sc.hasVomit ? (sc.vomitCnt + ' 次/天') : '未登记'],
      ['呕吐腹胀分级', '—', '分级 × 2 (+0~6)', '通畅耐受参考', sc.distGrade + ' 级'],
      ['排气排便分级', '0 级 (+1 红旗)', '—', '肠道通畅状态', sc.flatusLabel],
      ['经口进食阶梯', '—', '—', '营养阶梯主指标 (0~3级)', sc.dietLabel],
      ['体温 / 腹膜征 / 粪臭吐', '≥' + TEMP_URGENT_C + '℃ / 发硬 / 粪臭 (+1/项)', '—', '—', [sc.hasTemp ? sc.temp.toFixed(1) + '℃' : '', sc.perit ? '腹膜刺激征' : '', sc.fecal ? '粪臭/血性呕吐' : ''].filter(Boolean).join(' · ') || '未登记']
    ].map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + esc(r[4]) + '</td></tr>'
    }).join('')

    return cardsHtml +
      '<section class="card" style="margin-top:16px">' +
        '<div class="card-head"><div><h3>三套量表共享变量实时对照表</h3><p>同一份记录同步驱动绞窄/穿孔红旗 · MBO 症状负荷 · 肠道通畅与营养阶梯</p></div></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>变量</th><th>绞窄/穿孔红旗</th><th>MBO 症状负荷</th><th>肠道通畅与营养阶梯</th><th>当前输入值</th></tr></thead><tbody>' +
        sharedRows +
        '</tbody></table></div>' +
        '<small style="display:block;margin-top:8px;color:var(--muted)">「未登记」不是「正常」；本台不会把没记录的字段当作正常值。</small>' +
      '</section>'
  }

  function renderScoresUnified(prof) {
    var draft = state.scoreDraft || defaultScoreInputs(prof)
    var modeTabs = '<div class="score-mode-tabs">' +
      '<button type="button" class="score-mode-btn' + (state.scoreMode === 'manual' ? ' active' : '') + '" data-action="set-score-mode" data-mode="manual">⌨️ 手工快速输入（实时算分）</button>' +
      '<button type="button" class="score-mode-btn' + (state.scoreMode === 'voice' ? ' active' : '') + '" data-action="set-score-mode" data-mode="voice">🎙️ 语音/一句话急诊后录入</button>' +
      '<span id="score-live-badge" class="score-live-badge">' + (state.scoreDraft ? '⚡ 实时试算中（未保存）' : '✓ 已同步本机档案/SQLite') + '</span>' +
    '</div>'

    var voiceHtml = '<div class="score-voice-box">' +
      '<label class="fld"><span>急诊后口述 / 粘贴一句话（支持语音转文字直接填入）</span>' +
      '<textarea id="unified-voice-input" rows="3" placeholder="例如：今天体温 38.6 度，腹痛 NRS 8 分，呕吐 4 次，排气排便 0 级，呕吐腹胀 3 级，进食阶梯 0 级，腹部发硬">' + esc(state.voiceText || '') + '</textarea></label>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-primary" data-action="save-voice-score">保存并评分</button>' +
        '<button type="button" class="btn-ghost" data-action="fill-voice-sample">填入急诊口述示例</button>' +
        '<small>解析后直接写入本机 SQLite，并同步更新下方 3 套评分与看板 3D 指标卡</small>' +
      '</div>' +
    '</div>'

    var formHtml = '<form id="unified-score-form">' +
      '<div class="score-form-grid">' +
        '<label class="fld"><span>日期</span><input name="date" type="date" value="' + esc(draft.date || '') + '"></label>' +
        '<label class="fld"><span>腹痛 NRS (0-10)</span><input name="abdominalPainNrs" type="number" min="0" max="10" step="1" value="' + (draft.abdominalPainNrs == null ? '' : esc(draft.abdominalPainNrs)) + '"></label>' +
        '<label class="fld"><span>每日呕吐次数</span><input name="vomitingDailyCount" type="number" min="0" step="1" value="' + (draft.vomitingDailyCount == null ? '' : esc(draft.vomitingDailyCount)) + '"></label>' +
        '<label class="fld"><span>排气排便分级 (0-3)</span><select name="bowelTransitFlatusGrade">' +
          '<option value="0"' + (Number(draft.bowelTransitFlatusGrade) === 0 ? ' selected' : '') + '>0级：24h无排气排便</option>' +
          '<option value="1"' + (Number(draft.bowelTransitFlatusGrade) === 1 ? ' selected' : '') + '>1级：少量间断排气</option>' +
          '<option value="2"' + (Number(draft.bowelTransitFlatusGrade) === 2 ? ' selected' : '') + '>2级：排气通畅稀便</option>' +
          '<option value="3"' + (Number(draft.bowelTransitFlatusGrade) === 3 ? ' selected' : '') + '>3级：规律软便</option>' +
        '</select></label>' +
        '<label class="fld"><span>呕吐腹胀分级 (0-3)</span><select name="vomitingDistensionGrade">' +
          '<option value="0"' + (Number(draft.vomitingDistensionGrade) === 0 ? ' selected' : '') + '>0级：无吐无胀</option>' +
          '<option value="1"' + (Number(draft.vomitingDistensionGrade) === 1 ? ' selected' : '') + '>1级：轻度餐后胀/吐1次</option>' +
          '<option value="2"' + (Number(draft.vomitingDistensionGrade) === 2 ? ' selected' : '') + '>2级：中度持续胀/吐2-3次</option>' +
          '<option value="3"' + (Number(draft.vomitingDistensionGrade) === 3 ? ' selected' : '') + '>3级：紧绷腹胀/吐≥4次</option>' +
        '</select></label>' +
        '<label class="fld"><span>经口进食阶梯 (0-3)</span><select name="oralDietStepGrade">' +
          '<option value="0"' + (Number(draft.oralDietStepGrade) === 0 ? ' selected' : '') + '>0级：NPO 禁食</option>' +
          '<option value="1"' + (Number(draft.oralDietStepGrade) === 1 ? ' selected' : '') + '>1级：仅啜饮清流</option>' +
          '<option value="2"' + (Number(draft.oralDietStepGrade) === 2 ? ' selected' : '') + '>2级：全流质试饮</option>' +
          '<option value="3"' + (Number(draft.oralDietStepGrade) === 3 ? ' selected' : '') + '>3级：低渣软食</option>' +
        '</select></label>' +
        '<label class="fld"><span>体温 (℃)</span><input name="bodyTempC" type="number" step="0.1" value="' + (draft.bodyTempC == null ? '' : esc(draft.bodyTempC)) + '"></label>' +
        '<label class="fld"><span>腹部发硬/腹膜刺激征</span><select name="peritonealSignFlag"><option value="0"' + (!draft.peritonealSignFlag ? ' selected' : '') + '>无</option><option value="1"' + (draft.peritonealSignFlag ? ' selected' : '') + '>有（急诊红旗）</option></select></label>' +
        '<label class="fld"><span>粪臭/血性呕吐</span><select name="fecaloidVomitFlag"><option value="0"' + (!draft.fecaloidVomitFlag ? ' selected' : '') + '>无</option><option value="1"' + (draft.fecaloidVomitFlag ? ' selected' : '') + '>有（急诊红旗）</option></select></label>' +
      '</div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-primary" data-action="save-unified-score">保存并评分</button>' +
        '<button type="button" class="btn-ghost" data-action="reset-unified-score">恢复档案已存值</button>' +
        '<small>修改上方任意字段，下方三套评分即时重算；点击保存后写入 SQLite</small>' +
      '</div>' +
    '</form>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>同源多评分统一工作台（绞窄红旗 + 症状负荷 + 营养通道）</h2><p>通过语音或手工快速录入同一组客观观察与体征，实时重算并点击「保存并评分」写入本机 SQLite</p></div></div>' +
      '<div class="score-unified-box">' + modeTabs + (state.scoreMode === 'voice' ? voiceHtml : formHtml) + '</div>' +
      '<div id="score-live-area">' + renderScoreLiveArea(draft) + '</div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'scores_unified') return renderScoresUnified(prof)
    if (sub === 'decompression_drain') {
      var drs = filterPublicRecords(prof.decompressionDrainLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>胃肠减压 NG / 姑息减压 PEG / 转流造口 24h 引流观察</h2><p>仅记录客观 mL 数值、颜色性状原文与外露刻度核对事实；本台严禁给出自行冲管、调节负压或拔管操作指导</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-drain">＋ 登记引流/造口观察</button></div>' +
        '<ul class="list">' + (drs.slice().reverse().map(function (d) {
          return '<li><div><strong>' + esc(d.loggedOn) + ' · ' + esc(d.drainRoute || '减压管路') +
            (d.ngPegDrainageMl != null ? ' · 引流量 ' + fmtNum(d.ngPegDrainageMl, 0) + ' mL/天' : '') +
            (d.stomaOutputMl != null ? ' · 造口量 ' + fmtNum(d.stomaOutputMl, 0) + ' mL/天' : '') +
            (d.tubeExternalLenCm != null ? ' · 外露刻度 ' + fmtNum(d.tubeExternalLenCm, 1) + ' cm' : '') + '</strong>' +
            '<p class="item-body">引流液颜色与性状原文：' + esc(d.drainColorVerbatim || '—') + '</p>' +
            '<small>管路核对备注：' + esc(d.tubeCareNoteVerbatim || '—') + (d.org ? ' · ' + esc(d.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 NG/PEG 或造口引流记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'triad_meds') {
      var tms = filterPublicRecords(prof.triadMedicationLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>奥曲肽 / 止吐 / 糖皮质激素及解痉镇痛三联医嘱打卡</h2><p>严格照处方原话记录执行情况与耐受表现；完全性机械性梗阻用药禁忌（如避免自行用促动力药）须遵主诊医嘱</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-triad">＋ 登记三联医嘱打卡</button></div>' +
        '<ul class="list">' + (tms.slice().reverse().map(function (m) {
          return '<li><div><strong>' + esc(m.loggedOn) +
            (m.octreotideAdherencePct != null ? ' · 奥曲肽执行率 ' + fmtNum(m.octreotideAdherencePct, 0) + '%' : '') +
            (m.antiemeticSteroidAdherencePct != null ? ' · 止吐/激素打卡率 ' + fmtNum(m.antiemeticSteroidAdherencePct, 0) + '%' : '') +
            ' · 临时解救 ' + esc(m.rescueMedDailyCount != null ? m.rescueMedDailyCount + ' 次/天' : '0 次/天') + '</strong>' +
            '<p class="item-body">抗分泌原话：' + esc(m.octreotideRegimenVerbatim || '—') + '；止吐/激素原话：' + esc(m.antiemeticSteroidVerbatim || '—') + '</p>' +
            '<small>解痉镇痛：' + esc(m.analgesicSpasmolyticVerbatim || '—') + ' · 医嘱边界提示：' + esc(m.prokineticCautionVerbatim || '—') + ' · 耐受：' + esc(m.toleranceNoteVerbatim || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无三联医嘱打卡记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'oral_tpn') {
      var ons = filterPublicRecords(prof.oralNutritionTpnLogs)
      var hys = filterPublicRecords(prof.hydrationLabLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>NPO 禁食 / 清流质试饮阶梯、家庭 TPN 与体重追踪</h2><p>只记录医嘱允许下的进食耐受原话、饮液量与静脉营养体积；不提供热量计算、配方或自行升级饮食意见</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-oral-tpn">＋ 登记进食阶梯与TPN</button></div>' +
        '<ul class="list">' + (ons.slice().reverse().map(function (o) {
          return '<li><div><strong>' + esc(o.loggedOn) + ' · 进食阶梯 ' + esc(o.oralDietStepGrade != null ? o.oralDietStepGrade + ' 级' : '—') +
            ' · 经口饮液 ' + fmtNum(o.oralFluidIntakeMl, 0) + ' mL/天 · TPN/补液 ' + fmtNum(o.tpnInfusionVolumeMl, 0) + ' mL/天 · 体重 ' + fmtNum(o.bodyWeightKg, 1) + ' kg</strong>' +
            '<p class="item-body">进食耐受原话：' + esc(o.oralToleranceVerbatim || '—') + '</p>' +
            '<small>通路：' + esc(o.tpnAccessRoute || '—') + ' · 营养医嘱原话：' + esc(o.nutritionOrderVerbatim || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无进食与 TPN 记录</li>') + '</ul>' +
        '<h3 class="sub-h3">24 小时尿量与电解质/白蛋白化验抄录（' + hys.length + ' 条）</h3>' +
        '<ul class="list">' + (hys.slice().reverse().map(function (h) {
          return '<li><div><strong>' + esc(h.loggedOn) + ' · 24h尿量 ' + fmtNum(h.urineOutput24hMl, 0) + ' mL · 血钾 ' + fmtNum(h.serumPotassiumMmol, 2) + ' mmol/L · 血钠 ' + fmtNum(h.serumSodiumMmol, 1) + ' mmol/L · 白蛋白 ' + fmtNum(h.serumAlbuminGl, 1) + ' g/L</strong>' +
            '<small>肌酐：' + fmtNum(h.serumCreatinineUmol, 0) + ' μmol/L · 检验机构：' + esc(h.org || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无尿量与电解质记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'sems_stent') {
      var sts = filterPublicRecords(prof.semsStentPatencyLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>结肠自膨式金属支架（SEMS）置入台账与通畅观察（ESGE 口径）</h2><p>记录支架部位、规格型号、近 7 日顺畅排便天数及大便变细/便血/再狭窄警示信号；严禁自行灌肠或用强刺激性泻药</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-sems">＋ 登记结肠支架观察</button></div>' +
        '<ul class="list">' + (sts.slice().reverse().map(function (s) {
          return '<li><div><strong>' + esc(s.loggedOn) + ' · ' + esc(s.anatomicalSiteVerbatim || '结肠支架') + ' · 近7日顺畅排便 ' + esc(s.semsStoolPassageDays != null ? s.semsStoolPassageDays + ' 天/周' : '—') + '</strong>' +
            '<p class="item-body">排便口径与性状原话：' + esc(s.stoolCaliberNoteVerbatim || '—') + '</p>' +
            '<small>置入日期：' + esc(s.placedOn || '—') + ' · 型号：' + esc(s.stentSpecVerbatim || '—') + ' · 再狭窄/红旗备注：' + esc(s.reobstructionAlertVerbatim || '—') + ' · 计划复查：' + esc(s.plannedReviewOn || '待定') + '</small></div></li>'
        }).join('') || '<li class="muted">当前档案未置入结肠支架（如小肠多节段梗阻不适用结肠 SEMS，可切换陈志远档案查看支架随访示例）</li>') + '</ul>' +
      '</section>'
    }

    var syms = filterPublicRecords(prof.bowelSymptomLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>每日排气排便、呕吐次数与性状原文、腹胀腹围及舒适度日志</h2><p>只记照护者与患者观察到的客观事实；若勾选高热、腹部发硬或粪臭/血性呕吐请立即赴急诊</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-bowel-symptom">＋ 记一条居家观察</button></div>' +
      '<ul class="list">' + (syms.slice().reverse().map(function (o) {
        var v = classifyMboRedFlag(o)
        var tagCls = v.level === 'urgent' ? 'danger' : (v.level === 'watch' ? 'warn' : 'ok')
        return '<li><div><strong>' + esc(o.loggedOn) + ' · 排气排便 ' + esc(o.bowelTransitFlatusGrade != null ? o.bowelTransitFlatusGrade + ' 级' : '—') +
          ' · 呕吐腹胀 ' + esc(o.vomitingDistensionGrade != null ? o.vomitingDistensionGrade + ' 级' : '—') +
          ' · 呕吐 ' + esc(o.vomitingDailyCount != null ? o.vomitingDailyCount + ' 次/天' : '—') +
          ' · 腹围 ' + fmtNum(o.abdominalGirthCm, 1) + ' cm · 腹痛NRS ' + fmtNum(o.abdominalPainNrs, 1) + '</strong> ' +
          '<span class="tag ' + tagCls + '">' + esc(v.level === 'urgent' ? '急诊红旗' : (v.level === 'watch' ? '重点关注' : '已核对')) + '</span>' +
          '<p class="item-body">排气「' + esc(o.flatusStateText || '—') + '」· 排便「' + esc(o.stoolStateText || '—') + '」· 呕吐物原话：' + esc(o.vomitusLookVerbatim || '—') + ' · 腹胀原话：' + esc(o.distensionSelfText || '—') + '</p>' +
          '<small>体温 ' + fmtNum(o.bodyTempC, 1) + '℃ · 绞痛 ' + esc(o.colicEpisodesDaily != null ? o.colicEpisodesDaily + ' 次/天' : '—') + ' · 处置/备注：' + esc(o.redflagActionVerbatim || '—') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无居家症状观察记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供复诊与主诊团队讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 对上 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.MboTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方向：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>恶性肠梗阻临床研究粗筛对照（快照精选 ' + (state.trialSnapshotTotal || records.length) + ' 项 · ClinicalTrials.gov 全库检索 34 条）</h2><p>仅对照客观登记字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实，不是入组资格」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="场景偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部恶性肠梗阻方向</option>' +
          '<option value="mbo_triad_antisecretory"' + (state.trialPrefs.subtype === 'mbo_triad_antisecretory' ? ' selected' : '') + '>奥曲肽/兰瑞肽与药物姑息三联</option>' +
          '<option value="mbo_colonic_sems"' + (state.trialPrefs.subtype === 'mbo_colonic_sems' ? ' selected' : '') + '>结直肠恶性梗阻内镜支架 SEMS</option>' +
          '<option value="mbo_venting_peg_ng"' + (state.trialPrefs.subtype === 'mbo_venting_peg_ng' ? ' selected' : '') + '>姑息减压 PEG / NG / 外科对比</option>' +
          '<option value="mbo_home_tpn_nutrition"' + (state.trialPrefs.subtype === 'mbo_home_tpn_nutrition' ? ' selected' : '') + '>家庭肠外营养 TPN 与阶梯饮水</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / S1316 / 奥曲肽 / SEMS / PEG / TPN…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>当前在用药物与营养处方原话台账</h2><p>照药盒与处方原话抄录，工作台绝不改剂量或给调药意见</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 登记处方药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>启用于 ' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无处方药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var allHosps = getEmergencyHospitals(prof)
      var groups = modalityGroups()
      var filteredHosps = state.hospGroupFilter === 'all'
        ? allHosps
        : allHosps.filter(function (h) { return h.modalityGroup === state.hospGroupFilter })

      var filterPills = '<div class="toolbar wrap">' +
        '<button type="button" class="loop-step-pill' + (state.hospGroupFilter === 'all' ? ' active' : '') + '" data-action="filter-hosp-group" data-group="all">全部路径资源（' + allHosps.length + '）</button>' +
        groups.map(function (g) {
          var c = allHosps.filter(function (h) { return h.modalityGroup === g.key }).length
          return '<button type="button" class="loop-step-pill' + (state.hospGroupFilter === g.key ? ' active' : '') + '" data-action="filter-hosp-group" data-group="' + esc(g.key) + '">' + esc(g.shortLabel) + '（' + c + '）</button>'
        }).join('') +
      '</div>'

      var hospCards = filteredHosps.map(function (h, idx) {
        var isTop = idx === 0
        var gInfo = groupInfoOf(h.modalityGroup)
        return '<div class="er-hosp-card' + (isTop ? ' top-choice' : '') + '" draggable="true" data-er-hosp-id="' + esc(h.id) + '">' +
          (isTop ? '<span class="er-heart-badge">🏠❤️ 首选送医</span>' : '<span class="er-heart-badge" style="background:var(--accent-soft);border-color:var(--line-strong);color:var(--accent-deep);">顺位 #' + (idx + 1) + '</span>') +
          '<div><span class="tag">' + esc(gInfo.shortLabel) + '</span></div>' +
          '<strong>' + esc(h.name) + '</strong>' +
          '<div class="er-hosp-meta">' +
            '<div>科室：' + esc(h.dept || '—') + '</div>' +
            '<div>医生/团队：' + esc(h.doctor || '值班团队') + '</div>' +
            '<div>急诊电话：<b>' + esc(h.phone || '120') + '</b></div>' +
            '<div>位置车程：' + esc(h.address || '—') + '</div>' +
            '<div>绿色通道：' + esc(h.greenChannel || '—') + '</div>' +
          '</div>' +
          '<div class="er-cap-list">' +
            (h.capabilityVerified ? '<span class="tag ok">✅ 已通过救治能力核查门禁</span>' : '<span class="tag danger">⚠️ 未完成救治能力核查</span>') +
            (h.capabilities || []).map(function (cap) { return '<span class="tag">' + esc(cap) + '</span>' }).join('') +
          '</div>' +
          (h.note ? '<small>' + esc(h.note) + '</small>' : '') +
          '<div class="er-hosp-actions">' +
            (!isTop ? '<button type="button" class="btn-mini" data-action="set-top-er-hosp" data-id="' + esc(h.id) + '">❤️ 设为首选</button>' : '') +
            '<button type="button" class="btn-mini" data-action="move-er-hosp" data-dir="up" data-id="' + esc(h.id) + '">↑</button>' +
            '<button type="button" class="btn-mini" data-action="move-er-hosp" data-dir="down" data-id="' + esc(h.id) + '">↓</button>' +
            '<button type="button" class="btn-mini" data-action="edit-er-hosp" data-id="' + esc(h.id) + '">编辑</button>' +
            '<button type="button" class="btn-mini" data-action="del-er-hosp" data-id="' + esc(h.id) + '">删除</button>' +
          '</div>' +
        '</div>'
      }).join('')

      return '<section class="card">' +
        '<div class="card-head"><div><h2>应急医院和医生（TOP 1–3 路径关联资源 · 可拖拽调序 · CRUD 存 SQLite）</h2><p>不同干预路径（胃肠外科手术 / 内镜 SEMS 支架 / PEG-J 与 TPN / 姑息支持安宁）对应不同的医院与专家团队；支持鼠标拖拽卡片调整送医顺位，排第 1 位自动亮起 🏠❤️ 首选送医</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-er-hosp">＋ 新增应急医院和医生</button></div>' +
        filterPills +
        '<div class="er-hosp-grid">' + (hospCards || '<p class="muted">当前分组暂无医院记录，请点击右上角「＋ 新增应急医院和医生」添加</p>') + '</div>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机报告文本解析（候选核对入库）</h2><p>粘贴电解质（血钾/血钠/白蛋白）、炎症（CRP/WBC/PCT）或引流护理文本，在本机抽取候选（in_use=0），核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\nC反应蛋白: 14.0 mg/L\n白细胞计数: 6.80 ×10⁹/L\n血清钾: 4.02 mmol/L\n血清白蛋白: 34.8 g/L"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    if (sub === 'settings') {
      var ms = state.mineruStatus
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全局设置（本机资料目录 · MinerU 云解析凭据 · 隐私三出口隔离）</h2><p>资料目录拒绝主目录本身/桌面/下载根/tmp；密钥只显示末尾 4 位掩码且永不落库或写入导出</p></div>' +
        '<button type="button" class="btn-ghost" data-action="refresh-settings">刷新状态</button></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>当前本机资料目录</span><strong>' + esc(state.dataDir || '默认安全目录（服务端 config.root / 演示态）') + '</strong></div>' +
          '<div class="kv-item"><span>MinerU Token 状态</span><strong>' + esc(ms ? (ms.configured ? '已配置（' + (ms.masked || '****') + ' · ' + (ms.source || 'file') + '）' : '未配置') : '离线演示态 / 点击刷新') + '</strong></div>' +
          '<div class="kv-item"><span>隐私隔离口径</span><strong>is_private=1 三出口强制隔离</strong></div>' +
        '</div>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="save-mineru-token">设置 / 更新 MinerU Token</button></div>' +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    var summaryMd = buildVisitDraft(prof)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>就诊交接摘要预览与导出（脱敏客观事实）</h2><p>仅列公开记录的症状、引流、化验与待问问题，不含判断、分数或私密感受</p></div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-ghost" data-action="copy-visit-summary">复制摘要全文</button>' +
        '<button type="button" class="btn-primary" data-action="export-visit-summary">导出为 Markdown (.md)</button>' +
      '</div></div>' +
      '<pre class="handoff-pre">' + esc(summaryMd) + '</pre>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>检查报告摘要与原件索引（报告 ' + reps.length + ' 份 · 原件 ' + docs.length + ' 件）</h2><p>CT、内镜支架记录与出院小结只摘录原话并记录存放位置</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>私密感受与照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会进入看板公开摘要、交接导出文件或 AI 对话上下文</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '照护者') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var goals = filterPublicRecords(prof.careGoalQuestions)
    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>我们在意的事（照护目标与生活偏好原话）</h2><p>围绕居家陪伴、夜间安睡、管路负担与活动意愿客观记录本人与家人原话</p></div></div>' +
      '<p class="para">' + esc(prof.carePrefsVerbatim || '尚未填写在意事项原话') + '</p>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>照护目标平列讨论问题与复诊清单（问题平列无排序、无倾向推荐）</h2><p>面对手术、结肠支架、减压 PEG/NG 或药物姑息等选择，整理要问多学科团队的问题</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-care-goal">＋ 新增照护目标问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (goals.map(function (g) {
        return '<li><div><strong>' + esc(g.questionVerbatim) + '</strong> <span class="tag ' + (g.askedFlag ? 'ok' : '') + '">' + (g.askedFlag ? '已问过' : '待讨论') + '</span><small>主题：' + esc(g.topicTag || '照护目标') + ' · ' + esc(g.addedOn || '') + '</small></div></li>'
      }).join('')) +
      (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已核对' : '待准备') + '</span><small>来源：' + esc(v.sourceRef || '复诊清单') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('')) +
      (!goals.length && !prep.length ? '<li class="muted">暂无待问问题</li>' : '') + '</ul>' +
    '</section>'
  }

  function renderErHandoffModal(prof) {
    if (!state.erModalOpen) return ''
    var drains = filterPublicRecords(prof.decompressionDrainLogs)
    var latestDrain = drains[drains.length - 1]
    var sems = filterPublicRecords(prof.semsStentPatencyLogs)
    var latestSems = sems[sems.length - 1]
    var sym = filterPublicRecords(prof.bowelSymptomLogs).slice(-1)[0]
    var rfStatus = classifyMboRedFlag(sym)
    var scores = computeMboScores(defaultScoreInputs(prof))
    var topHosp = getEmergencyHospitals(prof)[0]
    var pain = getLatestVal(prof, 'ABDOMINAL_PAIN_NRS')
    var vomit = getLatestVal(prof, 'VOMITING_DAILY_COUNT')
    var ngMl = getLatestVal(prof, 'NG_PEG_DRAINAGE_ML')

    return '<div class="er-modal-mask" id="er-modal-mask">' +
      '<div class="er-modal" role="dialog" aria-modal="true" aria-label="急诊医生 30 秒接手卡">' +
        '<div class="er-modal-head">' +
          '<h2>🚑 急诊医生 30 秒接手卡（恶性肠梗阻 MBO / 绞窄 / 穿孔预警）</h2>' +
          '<button type="button" class="icon-btn" data-action="close-er-card" aria-label="关闭">✕</button>' +
        '</div>' +
        '<div class="er-modal-body">' +
          '<div class="er-modal-box"><strong>1. 患者与梗阻定位原话：</strong>' + esc(prof.name) + (prof.ageYears ? '（' + prof.ageYears + '岁）' : '') + ' · ' + esc(prof.primaryTumorVerbatim || prof.tag || '未登记') + '；梗阻部位：' + esc(prof.mboSubtypeVerbatim || '待核') + '</div>' +
          '<div class="er-modal-grid">' +
            '<div class="er-modal-box"><strong>2. 当前减压 / SEMS 支架状态：</strong><br>管路：' + esc(latestDrain ? (latestDrain.drainRoute + ' · ' + (latestDrain.ngPegDrainageMl != null ? latestDrain.ngPegDrainageMl + ' mL/天' : '—')) : '无留置减压管') + '<br>结肠支架：' + esc(latestSems ? (latestSems.anatomicalSiteVerbatim + ' ' + (latestSems.stentSpecVerbatim || '')) : '无') + '</div>' +
            '<div class="er-modal-box"><strong>3. 绞窄红旗与客观体征：</strong><br>' + esc(rfStatus.why) + '<br>腹痛 NRS：<b>' + (pain != null ? pain : '—') + '</b> · 日呕吐：<b>' + (vomit != null ? vomit + ' 次' : '—') + '</b> · NG/PEG：<b>' + (ngMl != null ? ngMl + ' mL/d' : '—') + '</b></div>' +
            '<div class="er-modal-box"><strong>4. 同源评分算术对照：</strong><br>红旗要素命中：<b>' + scores.redflagCount + ' / 5 项</b>（' + esc(scores.redflagHits.join('、') || '无') + '）<br>症状负荷：<b>' + scores.symptomBurden + ' / 21</b> · 进食：' + esc(scores.dietLabel) + '</div>' +
            '<div class="er-modal-box"><strong>5. 🏠❤️ 首选接手医院与医生：</strong><br>' + (topHosp ? (esc(topHosp.name) + '（' + esc(topHosp.dept) + '）<br>专家：' + esc(topHosp.doctor) + ' · 电话：<b>' + esc(topHosp.phone) + '</b><br>通道：' + esc(topHosp.greenChannel)) : '未设置应急医院') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="er-modal-foot">' +
          '<button type="button" class="btn-ghost" data-action="go-sub" data-to="records" data-sub="hospitals">切换/管理应急医院</button>' +
          '<button type="button" class="btn-primary" data-action="close-er-card">已了解，关闭</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function openErHospitalDialog(prof, existing) {
    var groups = modalityGroups()
    var curGroup = (existing && existing.modalityGroup) || (state.hospGroupFilter !== 'all' ? state.hospGroupFilter : 'surgery')
    var gOptions = groups.map(function (g) {
      return '<option value="' + esc(g.key) + '"' + (g.key === curGroup ? ' selected' : '') + '>' + esc(g.label) + '</option>'
    }).join('')
    var gPrompt = groupInfoOf(curGroup).gatePrompt

    openDialog(existing ? '编辑应急医院和医生' : '新增应急医院和医生（TOP 1-3 送医卡）',
      '<label class="fld"><span>关联干预路径/救治组 *</span><select name="modalityGroup" id="er-hosp-group-sel">' + gOptions + '</select></label>' +
      '<label class="fld"><span>医院名称 *</span><input name="name" required value="' + esc(existing ? existing.name : '') + '" placeholder="如：华东示范肿瘤医院"></label>' +
      '<label class="fld"><span>接诊科室 *</span><input name="dept" required value="' + esc(existing ? existing.dept : '') + '" placeholder="如：胃肠外科急诊 / 消化内镜中心 / 肿瘤姑息科"></label>' +
      '<label class="fld"><span>主诊/值班医生团队</span><input name="doctor" value="' + esc(existing ? existing.doctor : '') + '" placeholder="如：林主任（MBO 姑息与营养团队）"></label>' +
      '<label class="fld"><span>24小时急诊/科室电话 *</span><input name="phone" required value="' + esc(existing ? existing.phone : '') + '" placeholder="如：021-6000-1120"></label>' +
      '<label class="fld"><span>位置与车程</span><input name="address" value="' + esc(existing ? existing.address : '') + '" placeholder="如：急诊楼 1 楼（距家 20 分钟）"></label>' +
      '<label class="fld"><span>绿色通道说明</span><input name="greenChannel" value="' + esc(existing ? existing.greenChannel : '') + '" placeholder="如：24h 急腹症手术 / 急诊 SEMS 支架通道"></label>' +
      '<label class="fld"><span>备忘说明</span><input name="note" value="' + esc(existing ? existing.note : '') + '" placeholder="如：原支架置入团队所在院区"></label>' +
      '<div class="er-cap-gate">' +
        '<strong>🔒 防送错医院救治能力强制打勾门禁</strong>' +
        '<label class="er-cap-check"><input type="checkbox" name="capabilityVerified" value="1"' + (existing && existing.capabilityVerified ? ' checked' : '') + '><span id="er-gate-prompt-text">' + esc(gPrompt) + '</span></label>' +
      '</div>',
      function (v) {
        if (v.capabilityVerified !== '1') {
          showToast('🔒 未通过防送错门禁：请先勾选确认该院具备对应路径救治能力！')
          return false
        }
        var list = getEmergencyHospitals(prof).slice()
        var rec = {
          id: existing ? existing.id : ('hosp-' + Date.now().toString(36)),
          rank: existing ? existing.rank : (list.length + 1),
          modalityGroup: v.modalityGroup || 'surgery',
          name: v.name.trim(),
          dept: v.dept.trim(),
          doctor: (v.doctor || '').trim(),
          phone: v.phone.trim(),
          address: (v.address || '').trim(),
          greenChannel: (v.greenChannel || '').trim(),
          capabilities: existing && Array.isArray(existing.capabilities) ? existing.capabilities : [groupInfoOf(v.modalityGroup).shortLabel + ' 专项救治能力已核'],
          capabilityVerified: true,
          note: (v.note || '').trim()
        }
        if (existing) {
          list = list.map(function (x) { return x.id === existing.id ? rec : x })
        } else {
          list.push(rec)
        }
        persistEmergencyHospitals(prof, list)
      })
    var sel = $('#er-hosp-group-sel')
    if (sel) sel.onchange = function () {
      var p = $('#er-gate-prompt-text')
      if (p) p.textContent = groupInfoOf(sel.value).gatePrompt
    }
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      if (onSubmit(obj) === false) return
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.MBO_LIVE_API) {
      fetch((window.MBO_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'open-sos') {
      state.page = 'dashboard'
      state.sub.dashboard = 'emergency_handoff'
      render()
      window.scrollTo(0, 0)
      return
    }
    if (act === 'copy-sos-signs') {
      copyPlainText(SOS_SIGNS.map(function (s, i) { return (i + 1) + '. ' + s }).join('\n'))
      return
    }
    if (act === 'copy-blank-handoff') { copyPlainText(buildEmergencyHandoffText(prof, true)); return }
    if (act === 'copy-handoff') { copyPlainText(buildEmergencyHandoffText(prof, false)); return }
    if (act === 'export-handoff') { downloadMarkdown('恶性肠梗阻急诊交接卡-' + prof.id + '.md', buildEmergencyHandoffText(prof, false)); return }
    if (act === 'copy-visit-summary') { copyPlainText(buildVisitDraft(prof)); return }
    if (act === 'export-visit-summary') { downloadMarkdown('恶性肠梗阻就诊交接摘要-' + prof.id + '.md', buildVisitDraft(prof)); return }

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'go-sub') {
      var gTo = el.getAttribute('data-to'), gSub = el.getAttribute('data-sub')
      state.erModalOpen = false
      if (gTo) state.page = gTo
      if (gTo && gSub) state.sub[gTo] = gSub
      render()
      return
    }
    if (act === 'open-er-card') { state.erModalOpen = true; render(); return }
    if (act === 'close-er-card') { state.erModalOpen = false; render(); return }
    if (act === 'select-modality') {
      state.selectedModality = el.getAttribute('data-modality') || 'NG_PEG'
      render()
      return
    }
    if (act === 'jump-hosp-group') {
      state.hospGroupFilter = el.getAttribute('data-group') || 'all'
      state.page = 'records'
      state.sub.records = 'hospitals'
      render()
      return
    }
    if (act === 'filter-hosp-group') {
      state.hospGroupFilter = el.getAttribute('data-group') || 'all'
      render()
      return
    }
    if (act === 'add-er-hosp') { openErHospitalDialog(prof, null); return }
    if (act === 'edit-er-hosp') {
      var eid = el.getAttribute('data-id')
      var foundH = getEmergencyHospitals(prof).filter(function (x) { return x.id === eid })[0] || null
      if (foundH) openErHospitalDialog(prof, foundH)
      return
    }
    if (act === 'del-er-hosp') {
      var did = el.getAttribute('data-id')
      persistEmergencyHospitals(prof, getEmergencyHospitals(prof).filter(function (x) { return x.id !== did }))
      return
    }
    if (act === 'set-top-er-hosp') {
      var tid = el.getAttribute('data-id')
      var curList = getEmergencyHospitals(prof).slice()
      var idxT = -1
      for (var ti = 0; ti < curList.length; ti++) if (curList[ti].id === tid) idxT = ti
      if (idxT > 0) {
        var picked = curList.splice(idxT, 1)[0]
        curList.unshift(picked)
        persistEmergencyHospitals(prof, curList)
      }
      return
    }
    if (act === 'move-er-hosp') {
      var mid = el.getAttribute('data-id'), dir = el.getAttribute('data-dir')
      var mList = getEmergencyHospitals(prof).slice()
      var mIdx = -1
      for (var mi = 0; mi < mList.length; mi++) if (mList[mi].id === mid) mIdx = mi
      if (mIdx >= 0) {
        var targetIdx = dir === 'up' ? mIdx - 1 : mIdx + 1
        if (targetIdx >= 0 && targetIdx < mList.length) {
          var tmp = mList[mIdx]
          mList[mIdx] = mList[targetIdx]
          mList[targetIdx] = tmp
          persistEmergencyHospitals(prof, mList)
        }
      }
      return
    }
    if (act === 'set-score-mode') {
      state.scoreMode = el.getAttribute('data-mode') || 'manual'
      render()
      return
    }
    if (act === 'fill-voice-sample') {
      state.voiceText = '今天体温 38.6 度，腹痛 NRS 8 分，呕吐 4 次，排气排便 0 级，呕吐腹胀 3 级，进食阶梯 0 级，腹部发硬'
      if ($('#unified-voice-input')) $('#unified-voice-input').value = state.voiceText
      showToast('已填入急诊口述示例')
      return
    }
    if (act === 'save-voice-score') {
      var vtxt = ($('#unified-voice-input') && $('#unified-voice-input').value) || state.voiceText || ''
      if (!vtxt.trim()) { showToast('请先输入或口述急诊信息'); return }
      var parsedInp = parseVoiceToScoreInputs(vtxt, state.scoreDraft || defaultScoreInputs(prof))
      saveUnifiedScoreInputs(prof, parsedInp)
      return
    }
    if (act === 'save-unified-score') {
      var formEl = $('#unified-score-form')
      if (!formEl) return
      saveUnifiedScoreInputs(prof, readUnifiedScoreForm(formEl))
      return
    }
    if (act === 'reset-unified-score') {
      state.scoreDraft = null
      render()
      showToast('已恢复为档案已存数据')
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建恶性肠梗阻照护档案',
        '<label class="fld"><span>患者称呼/化名 *</span><input name="name" required placeholder="如：王阿姨（不填身份证等敏感信息）"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="18" max="105" placeholder="如：65"></label>' +
        '<label class="fld"><span>记录主体</span><select name="reporterRole"><option value="家属代记">家属代记</option><option value="本人记录">本人记录</option><option value="本人 + 家属共同记录">本人 + 家属共同记录</option></select></label>' +
        '<label class="fld"><span>原发肿瘤与当前照护简要标签</span><input name="tag" placeholder="如：胃癌腹膜转移 · 居家三联与流质观察"></label>' +
        '<label class="fld"><span>随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'mbo-' + Date.now().toString(36)
          var newProf = {
            id: newId,
            name: v.name.trim(),
            ageYears: v.ageYears ? Number(v.ageYears) : null,
            reporterRole: v.reporterRole || '家属代记',
            isDemo: false,
            tag: v.tag || '新建恶性肠梗阻居家照护档案',
            headline: v.name.trim() + ' 的本机恶性肠梗阻照护档案（' + (v.reporterRole || '家属代记') + '），可按日记录排气排便、呕吐腹胀、NG/PEG 引流、三联打卡与 SEMS 通畅观察。',
            anchorDate: v.anchorDate || today,
            anchorLabel: '建档起点',
            dashKeys: ['BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'ORAL_DIET_STEP_GRADE', 'NG_PEG_DRAINAGE_ML'],
            treatments: [], bowelSymptomLogs: [], decompressionDrainLogs: [], triadMedicationLogs: [],
            oralNutritionTpnLogs: [], semsStentPatencyLogs: [], hydrationLabLogs: [], labs: [],
            inflammationPanels: [], imagingCtLogs: [], careGoalQuestions: [], meds: [], visitPrep: [],
            feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.MBO_LIVE_API) {
            fetch((window.MBO_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, reporterRole: newProf.reporterRole, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患者档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患者档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记随访指标测量值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>记录日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>客观记录数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>病程阶段</span><input name="carePhase" placeholder="如：NG减压期 / 居家三联维持期"></label>' +
        '<label class="fld"><span>来源或备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '居家随访期', method: '手工登记', org: '患者/照护者自录', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录新梗阻发作 / 减压 / 三联 / 支架事件（独立留痕并同步泳道）',
        '<label class="fld"><span>事件类别 *</span><select name="courseKind">' +
          '<option value="mbo_episode">梗阻发作事件（按次独立留痕）</option>' +
          '<option value="ng_peg_decompression">鼻胃管 NG / 姑息减压 PEG 引流</option>' +
          '<option value="triad_palliative">奥曲肽 / 止吐 / 激素三联对症支持</option>' +
          '<option value="sems_colonic_stent">结肠金属支架（SEMS）置入/随访</option>' +
          '<option value="home_tpn_support">家庭肠外营养（TPN）/ 静脉补液支持</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于一图秀泳道）*</span><input name="title" required placeholder="如：第3次不全梗阻急诊减压 / 置入乙状结肠SEMS"></label>' +
        '<label class="fld"><span>就诊地点</span><input name="placeText" placeholder="如：急诊留观 / 姑息病房 / 居家"></label>' +
        '<label class="fld"><span>经过与医嘱原话</span><textarea name="regimenText" rows="2" placeholder="照抄出院小结或门诊病历原话"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（进行中留空）</span><input name="endDate" type="date"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), placeText: v.placeText || '居家/门诊', regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, statusText: v.endDate ? '已缓解' : '进行中', org: '自录' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-bowel-symptom') {
      openDialog('记一条每日排气排便与呕吐腹胀观察',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>排气排便通过状态（0–3 级）</span><select name="bowelTransitFlatusGrade"><option value="3">3 级：排气通畅且规律软便</option><option value="2">2 级：排气通畅伴少量稀糊便</option><option value="1">1 级：仅少量间断排气，无排便</option><option value="0">0 级：24h 完全无排气无排便（核对急诊红旗）</option></select></label>' +
        '<label class="fld"><span>呕吐与腹胀负荷（0–3 级）</span><select name="vomitingDistensionGrade"><option value="0">0 级：无呕吐无明显腹胀</option><option value="1">1 级：呕吐1次或轻度腹胀</option><option value="2">2 级：呕吐2–3次伴中度腹胀</option><option value="3">3 级：呕吐≥4次或粪臭样呕吐伴明显紧绷</option></select></label>' +
        '<label class="fld"><span>当日呕吐次数（次/天）</span><input name="vomitingDailyCount" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>呕吐物颜色性状（照护者原话）</span><input name="vomitusLookVerbatim" placeholder="如：清亮胃液 / 黄绿胆汁样 / 无呕吐"></label>' +
        '<label class="fld"><span>脐周腹围 (cm)</span><input name="abdominalGirthCm" type="number" step="0.1" placeholder="如：83.5"></label>' +
        '<label class="fld"><span>腹痛数字记录 NRS（0–10）</span><input name="abdominalPainNrs" type="number" step="0.5" min="0" max="10" value="1"></label>' +
        '<label class="fld"><span>最高体温 (℃)</span><input name="bodyTempC" type="number" step="0.1" value="36.6"></label>',
        function (v) {
          var rec = {
            loggedOn: v.loggedOn || today,
            bowelTransitFlatusGrade: Number(v.bowelTransitFlatusGrade),
            vomitingDistensionGrade: Number(v.vomitingDistensionGrade),
            vomitingDailyCount: v.vomitingDailyCount !== '' ? Number(v.vomitingDailyCount) : 0,
            vomitusLookVerbatim: v.vomitusLookVerbatim || '未备注',
            flatusStateText: Number(v.bowelTransitFlatusGrade) >= 2 ? '排气通畅' : (Number(v.bowelTransitFlatusGrade) === 1 ? '少量排气' : '无排气'),
            stoolStateText: Number(v.bowelTransitFlatusGrade) >= 2 ? '有排便' : '无排便',
            distensionSelfText: '照护者/本人当日登记',
            abdominalGirthCm: v.abdominalGirthCm !== '' ? Number(v.abdominalGirthCm) : null,
            abdominalPainNrs: v.abdominalPainNrs !== '' ? Number(v.abdominalPainNrs) : null,
            bodyTempC: v.bodyTempC !== '' ? Number(v.bodyTempC) : null,
            redflagActionVerbatim: '日常居家观察登记'
          }
          persistRecord('bowel_symptom', rec, function (p) { p.bowelSymptomLogs = (p.bowelSymptomLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-drain') {
      openDialog('登记 NG / PEG 引流量或造口排泄量',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>管路类型</span><select name="drainRoute"><option value="鼻胃管 NG">鼻胃管 NG</option><option value="姑息减压胃造瘘 PEG">姑息减压胃造瘘 PEG</option><option value="回肠/结肠造口">回肠/结肠造口</option></select></label>' +
        '<label class="fld"><span>NG/PEG 24小时引流量 (mL)</span><input name="ngPegDrainageMl" type="number" min="0" step="10"></label>' +
        '<label class="fld"><span>引流液颜色与性状原文</span><input name="drainColorVerbatim" placeholder="照抄护理单或肉眼观察：如淡黄清亮 / 草绿色"></label>' +
        '<label class="fld"><span>体外外露固定刻度 (cm)</span><input name="tubeExternalLenCm" type="number" step="0.5"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, drainRoute: v.drainRoute, ngPegDrainageMl: v.ngPegDrainageMl !== '' ? Number(v.ngPegDrainageMl) : null, drainColorVerbatim: v.drainColorVerbatim || '', tubeExternalLenCm: v.tubeExternalLenCm !== '' ? Number(v.tubeExternalLenCm) : null, drainageTubePatencyRate: 100, tubeCareNoteVerbatim: '外露刻度已核对', org: '自录' }
          persistRecord('decompression_drain', rec, function (p) { p.decompressionDrainLogs = (p.decompressionDrainLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-triad') {
      openDialog('登记奥曲肽 / 止吐 / 激素三联医嘱打卡',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>奥曲肽/生长抑素处方原话</span><input name="octreotideRegimenVerbatim" placeholder="如：奥曲肽 0.1 mg q8h 皮下注射"></label>' +
        '<label class="fld"><span>奥曲肽医嘱执行率 (%)</span><input name="octreotideAdherencePct" type="number" min="0" max="100" value="100"></label>' +
        '<label class="fld"><span>止吐与激素处方原话</span><input name="antiemeticSteroidVerbatim" placeholder="如：奥氮平 2.5 mg qn / 氟哌啶醇"></label>' +
        '<label class="fld"><span>当日临时解救用药次数</span><input name="rescueMedDailyCount" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>耐受与医嘱禁忌备注</span><input name="toleranceNoteVerbatim" placeholder="如：口干润唇，遵医嘱未用促动力药"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, octreotideRegimenVerbatim: v.octreotideRegimenVerbatim || '', octreotideAdherencePct: v.octreotideAdherencePct !== '' ? Number(v.octreotideAdherencePct) : null, antiemeticSteroidVerbatim: v.antiemeticSteroidVerbatim || '', antiemeticSteroidAdherencePct: 95, rescueMedDailyCount: v.rescueMedDailyCount !== '' ? Number(v.rescueMedDailyCount) : 0, prokineticCautionVerbatim: '严格按医嘱执行', toleranceNoteVerbatim: v.toleranceNoteVerbatim || '' }
          persistRecord('triad_medication', rec, function (p) { p.triadMedicationLogs = (p.triadMedicationLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-oral-tpn') {
      openDialog('登记经口进食阶梯、饮液量与家庭 TPN',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>经口进食阶梯（0–4 级）</span><select name="oralDietStepGrade"><option value="0">0 级：严格禁食水 NPO</option><option value="1">1 级：润口/含冰或≤100mL清水试饮</option><option value="2">2 级：清流质少量分次耐受</option><option value="3">3 级：低渣半流质耐受</option><option value="4">4 级：低渣软食耐受</option></select></label>' +
        '<label class="fld"><span>进食耐受照护者原话</span><input name="oralToleranceVerbatim" placeholder="如：米汤半小碗分3次慢饮无呕吐"></label>' +
        '<label class="fld"><span>每日经口饮液总量 (mL)</span><input name="oralFluidIntakeMl" type="number" min="0" value="300"></label>' +
        '<label class="fld"><span>家庭 TPN / 静脉补液量 (mL)</span><input name="tpnInfusionVolumeMl" type="number" min="0" value="1200"></label>' +
        '<label class="fld"><span>当日体重 (kg)</span><input name="bodyWeightKg" type="number" step="0.1"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, oralDietStepGrade: Number(v.oralDietStepGrade), oralToleranceVerbatim: v.oralToleranceVerbatim || '', oralFluidIntakeMl: v.oralFluidIntakeMl !== '' ? Number(v.oralFluidIntakeMl) : null, tpnAccessRoute: '遵医嘱静脉通路', tpnInfusionVolumeMl: v.tpnInfusionVolumeMl !== '' ? Number(v.tpnInfusionVolumeMl) : null, bodyWeightKg: v.bodyWeightKg !== '' ? Number(v.bodyWeightKg) : null, nutritionOrderVerbatim: '按营养/主管团队医嘱执行' }
          persistRecord('oral_nutrition_tpn', rec, function (p) { p.oralNutritionTpnLogs = (p.oralNutritionTpnLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-sems') {
      openDialog('登记结肠支架 SEMS 通畅观察',
        '<label class="fld"><span>记录日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>支架部位与型号原话</span><input name="anatomicalSiteVerbatim" value="乙状结肠 SEMS 支架段"></label>' +
        '<label class="fld"><span>近 7 日顺畅排便天数（0–7 天）</span><input name="semsStoolPassageDays" type="number" min="0" max="7" value="5"></label>' +
        '<label class="fld"><span>大便粗细与性状观察原话</span><input name="stoolCaliberNoteVerbatim" placeholder="如：黄色软便 / 变细如手指"></label>' +
        '<label class="fld"><span>再狭窄或复查预约备注</span><input name="reobstructionAlertVerbatim"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, anatomicalSiteVerbatim: v.anatomicalSiteVerbatim || '结肠支架段', semsStoolPassageDays: v.semsStoolPassageDays !== '' ? Number(v.semsStoolPassageDays) : null, stoolCaliberNoteVerbatim: v.stoolCaliberNoteVerbatim || '', reobstructionAlertVerbatim: v.reobstructionAlertVerbatim || '' }
          persistRecord('sems_stent', rec, function (p) { p.semsStentPatencyLogs = (p.semsStentPatencyLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-ct') {
      openDialog('照抄一份腹部 CT 或立位腹平片报告原文',
        '<label class="fld"><span>检查日期 *</span><input name="examinedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>检查项目</span><select name="examKind"><option value="腹部增强 CT">腹部增强 CT</option><option value="腹部平扫 CT">腹部平扫 CT</option><option value="腹部立位平片">腹部立位平片</option></select></label>' +
        '<label class="fld"><span>报告记载最大肠管扩张径 (mm，未写可留空)</span><input name="ctBowelDilationMm" type="number" min="0"></label>' +
        '<label class="fld"><span>报告结论原文（严格照抄）*</span><textarea name="findingVerbatim" rows="3" required placeholder="照抄影像报告结论文字，不写个人理解"></textarea></label>' +
        '<label class="fld"><span>胶片/云胶片存放位置</span><input name="filmsLocationText" placeholder="如：手机电子云胶片 / 文件袋"></label>',
        function (v) {
          var rec = { examinedOn: v.examinedOn || today, examKind: v.examKind, ctBowelDilationMm: v.ctBowelDilationMm !== '' ? Number(v.ctBowelDilationMm) : null, findingVerbatim: v.findingVerbatim.trim(), filmsLocationText: v.filmsLocationText || '' }
          persistRecord('imaging_ct', rec, function (p) { p.imagingCtLogs = (p.imagingCtLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-care-goal') {
      openDialog('新增照护目标平列讨论问题',
        '<label class="fld"><span>想问医疗团队的问题（原话即可，平列不分先后）*</span><textarea name="questionVerbatim" rows="3" required placeholder="例如：现阶段居家减压与营养管理有哪些可选方式，各自利弊是什么？"></textarea></label>' +
        '<label class="fld"><span>讨论主题标签</span><input name="topicTag" placeholder="如：减压管路 / 支架通畅 / 居家营养 / 舒适镇痛"></label>',
        function (v) {
          var rec = { questionVerbatim: v.questionVerbatim.trim(), topicTag: v.topicTag || '照护目标讨论', askedFlag: false, addedOn: today }
          persistRecord('care_goal', rec, function (p) { p.careGoalQuestions = (p.careGoalQuestions || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条私密感受（is_private=1 三出口严格隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：夜里照护疲惫或对造口/鼻胃管的顾虑"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '私密随记', body: v.body.trim(), author: prof.reporterRole || '照护者', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('登记处方药物',
        '<label class="fld"><span>药物名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>处方用法原话</span><input name="schedule" placeholder="照抄药盒标签或出院带药单原文"></label>' +
        '<label class="fld"><span>备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_腹部增强CT报告与电解质单.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊与急诊医院',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：肿瘤姑息科 / 胃肠外科 / 消化内镜 / 24h急诊"></label>' +
        '<label class="fld"><span>门诊/急诊联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.MBO_LIVE_API) {
            fetch((window.MBO_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记医院信息')
        })
      return
    }

    if (act === 'refresh-settings') {
      if (window.MBO_LIVE_API) {
        var base = window.MBO_API_BASE || ''
        Promise.all([
          fetch(base + '/api/mineru/status').then(function (r) { return r.ok ? r.json() : null }),
          fetch(base + '/api/root').then(function (r) { return r.ok ? r.json() : null })
        ]).then(function (res) {
          if (res[0]) state.mineruStatus = res[0]
          if (res[1] && res[1].dir) state.dataDir = res[1].dir
          render()
          showToast('已刷新本机设置状态')
        }).catch(function () { showToast('当前为离线演示态') })
      } else {
        showToast('离线演示态无服务端配置')
      }
      return
    }

    if (act === 'save-mineru-token') {
      openDialog('保存 MinerU 云解析 Token（仅存本机密钥文件 0600）',
        '<label class="fld"><span>MinerU API Token *</span><input name="token" type="password" required placeholder="从 mineru.net/apiManage/token 获取"></label>',
        function (v) {
          if (!window.MBO_LIVE_API) { showToast('离线演示态不支持持久化密钥'); return }
          fetch((window.MBO_API_BASE || '') + '/api/mineru/token', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ token: v.token })
          }).then(function (r) { return r.json() }).then(function (res) {
            if (res.ok) {
              state.mineruStatus = { configured: true, source: 'file', masked: res.masked }
              render()
              showToast('Token 已保存（' + (res.masked || '****') + '）')
            } else {
              showToast(res.error || 'Token 保存失败')
            }
          }).catch(function () { showToast('保存失败') })
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出恶性肠梗阻核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
      if (state.erModalOpen) main.innerHTML += renderErHandoffModal(prof)
    }
  }

  function readUnifiedScoreForm(formEl) {
    var fd = new FormData(formEl)
    var numOrNull = function (key) {
      var raw = fd.get(key)
      if (raw == null || String(raw).trim() === '') return null
      var n = Number(raw)
      return Number.isFinite(n) ? n : null
    }
    return {
      date: fd.get('date') || today,
      abdominalPainNrs: numOrNull('abdominalPainNrs'),
      vomitingDailyCount: numOrNull('vomitingDailyCount'),
      bowelTransitFlatusGrade: Number(fd.get('bowelTransitFlatusGrade')),
      vomitingDistensionGrade: Number(fd.get('vomitingDistensionGrade')),
      oralDietStepGrade: Number(fd.get('oralDietStepGrade')),
      bodyTempC: numOrNull('bodyTempC'),
      peritonealSignFlag: fd.get('peritonealSignFlag') === '1',
      fecaloidVomitFlag: fd.get('fecaloidVomitFlag') === '1',
      sourceMode: state.scoreMode
    }
  }

  function applyUnifiedScoreLiveUpdate() {
    var formEl = $('#unified-score-form')
    if (!formEl) return
    state.scoreDraft = readUnifiedScoreForm(formEl)
    var area = $('#score-live-area')
    if (area) area.innerHTML = renderScoreLiveArea(state.scoreDraft)
    var badge = $('#score-live-badge')
    if (badge) badge.textContent = state.scoreDraft ? '⚡ 实时试算中（未保存）' : '✓ 已同步本机档案/SQLite'
  }

  function saveUnifiedScoreInputs(prof, inp) {
    prof.scoreInputs = inp
    state.scoreDraft = null
    var labsToSave = [
      { metricKey: 'ABDOMINAL_PAIN_NRS', value: inp.abdominalPainNrs, unit: '分' },
      { metricKey: 'VOMITING_DAILY_COUNT', value: inp.vomitingDailyCount, unit: '次/天' },
      { metricKey: 'BOWEL_TRANSIT_FLATUS_GRADE', value: inp.bowelTransitFlatusGrade, unit: '级' },
      { metricKey: 'VOMITING_DISTENSION_GRADE', value: inp.vomitingDistensionGrade, unit: '级' },
      { metricKey: 'ORAL_DIET_STEP_GRADE', value: inp.oralDietStepGrade, unit: '级' },
      { metricKey: 'BODY_TEMP_C', value: inp.bodyTempC, unit: '℃' }
    ]
    labsToSave.forEach(function (item) {
      if (item.value == null || !isFinite(item.value)) return
      prof.labs = (prof.labs || []).concat([{ metricKey: item.metricKey, date: inp.date, value: item.value, unit: item.unit, carePhase: '急诊/快速评分录入', method: inp.sourceMode === 'voice' ? '语音/一句话录入' : '手工快速录入', org: '患者/照护者自录' }])
    })
    var symRec = {
      loggedOn: inp.date,
      bowelTransitFlatusGrade: inp.bowelTransitFlatusGrade,
      vomitingDistensionGrade: inp.vomitingDistensionGrade,
      vomitingDailyCount: inp.vomitingDailyCount != null ? inp.vomitingDailyCount : 0,
      abdominalPainNrs: inp.abdominalPainNrs != null ? inp.abdominalPainNrs : 0,
      bodyTempC: inp.bodyTempC != null ? inp.bodyTempC : 36.5,
      peritonealSignFlag: inp.peritonealSignFlag,
      fecaloidVomitFlag: inp.fecaloidVomitFlag,
      redflagActionVerbatim: '同源评分同步写入'
    }
    prof.bowelSymptomLogs = (prof.bowelSymptomLogs || []).concat([symRec])
    render()
    if (window.MBO_LIVE_API) {
      fetch((window.MBO_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: 'unified_score', profileKey: prof.id, payload: { inputs: inp, labsToSave: labsToSave, bowelSymptomLog: symRec } })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已保存并完成 3 项同源评分（写入 SQLite）')
      }).catch(function () { showToast('已保存并更新评分（当前演示态）') })
    } else {
      showToast('已保存并完成 3 项同源评分')
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length)
          ? prof.dashKeys.slice()
          : ['BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'ORAL_DIET_STEP_GRADE', 'NG_PEG_DRAINAGE_ML']
        state.pinnedPoint = null
        state.scoreDraft = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render()
      } else if (t.closest && t.closest('#unified-score-form')) { applyUnifiedScoreLiveUpdate() }
    })

    document.addEventListener('input', function (ev) {
      var t = ev.target
      if (t.id === 'trial-kw') { state.trialPrefs.keyword = t.value; render(); return }
      if (t.id === 'unified-voice-input') { state.voiceText = t.value; return }
      if (t.closest && t.closest('#unified-score-form')) { applyUnifiedScoreLiveUpdate() }
    })

    document.addEventListener('dragstart', function (ev) {
      var card = ev.target.closest('.er-hosp-card[data-er-hosp-id]')
      if (!card) return
      state.dragHospId = card.getAttribute('data-er-hosp-id')
      if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'move'
    })
    document.addEventListener('dragover', function (ev) {
      var card = ev.target.closest('.er-hosp-card[data-er-hosp-id]')
      if (card) ev.preventDefault()
    })
    document.addEventListener('drop', function (ev) {
      var card = ev.target.closest('.er-hosp-card[data-er-hosp-id]')
      if (!card || !state.dragHospId) return
      ev.preventDefault()
      var targetId = card.getAttribute('data-er-hosp-id')
      if (targetId && targetId !== state.dragHospId) {
        var prof = currentProfile()
        var list = getEmergencyHospitals(prof).slice()
        var fromIdx = -1, toIdx = -1
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === state.dragHospId) fromIdx = i
          if (list[i].id === targetId) toIdx = i
        }
        if (fromIdx >= 0 && toIdx >= 0) {
          var moved = list.splice(fromIdx, 1)[0]
          list.splice(toIdx, 0, moved)
          persistEmergencyHospitals(prof, list)
        }
      }
      state.dragHospId = null
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.documentElement.classList.toggle('large-font', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.MBO_APP = {
    info: APP_INFO,
    state: state,
    render: render,
    classifyMboRedFlag: classifyMboRedFlag
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.MBO_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.MBO_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.MBO_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[mbopal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.MBO_APP) {
      window.MBO_APP.state.trialRecords = t.records
      if (t.total) window.MBO_APP.state.trialSnapshotTotal = t.total
      if (window.MBO_APP.state.page === 'trials') window.MBO_APP.render()
    }
  }).catch(function () {})
  fetch(apiBase + '/api/mineru/status').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (m) {
    if (m && window.MBO_APP) {
      window.MBO_APP.state.mineruStatus = m
      if (window.MBO_APP.state.page === 'records') window.MBO_APP.render()
    }
  }).catch(function () {})
  fetch(apiBase + '/api/root').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (d) {
    if (d && d.dir && window.MBO_APP) {
      window.MBO_APP.state.dataDir = d.dir
    }
  }).catch(function () {})
})()
