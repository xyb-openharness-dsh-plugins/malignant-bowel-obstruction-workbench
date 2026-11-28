/* 35 号 · 恶性肠梗阻（MBO）临床试验粗筛纯函数（小通宝 MboPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /malignant\s+bowel\s+obstruct|colonic\s+obstruct|digestive\s+obstruct|inoperable.*obstruct|peritoneal\s+carcinomatos|colonic\s+stent|venting\s+peg|decompressive.*gastrostomy|octreotide|lanreotide|home\s+parenteral\s+nutrition|\bmbo\b|恶性肠梗阻|结肠梗阻|消化道梗阻|结肠支架|姑息减压|胃造瘘|奥曲肽|兰瑞肽|家庭肠外营养/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds + ' ' + (Array.isArray(facts && facts.interventions) ? facts.interventions.join(' / ') : '')
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isMboSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（恶性肠梗阻 MBO / 结肠支架 SEMS / 减压 PEG-NG / 奥曲肽三联 / 家庭 TPN）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Malignant Bowel Obstruction / Colonic Stent / Venting PEG / Octreotide / Home TPN 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是恶性肠梗阻患者临床研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|bowel|colonic|obstruction|octreotide|治疗性|肠梗阻|支架/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为恶性肠梗阻患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照晚期肿瘤合并恶性肠梗阻姑息减压、对症药物、结肠支架及营养研究；健康人群或预防性疫苗试验不适用'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 恶性肠梗阻细分场景偏好 */
    if (prefSubtype === 'mbo_triad_antisecretory') {
      var mTriad = /octreotide|lanreotide|somatostatin|dexamethasone|medical\s+management|奥曲肽|兰瑞肽|激素|药物姑息/i.test(haystack)
      out.push({
        state: mTriad ? '✓' : '?',
        label: '登记词条涉及奥曲肽/兰瑞肽抗分泌联合激素/止吐药物姑息管理',
        hard: false,
        got: mTriad ? '标题/干预字段含奥曲肽、兰瑞肽或非手术药物姑息词条' : '快照摘要未结构化标注抗分泌三联要求，标为待确认',
        req: '档案关注不可手术 MBO 药物姑息对症研究，以方案原文为准'
      })
    } else if (prefSubtype === 'mbo_colonic_sems') {
      var mSems = /stent|sems|colonic|colorectal|结肠支架|金属支架|左半结肠/i.test(haystack)
      out.push({
        state: mSems ? '✓' : '?',
        label: '登记词条涉及结直肠恶性梗阻内镜自膨式金属支架（SEMS）',
        hard: false,
        got: mSems ? '标题/干预字段含结肠支架 SEMS 减压或通畅随访词条' : '快照摘要未结构化标注结肠支架要求，标为待确认',
        req: '档案关注结肠支架 SEMS 置入与长期通畅随访研究'
      })
    } else if (prefSubtype === 'mbo_venting_peg_ng') {
      var mPeg = /peg|gastrostomy|nasogastric|decompression|surgery|surgical|胃造瘘|鼻胃管|减压|外科/i.test(haystack)
      out.push({
        state: mPeg ? '✓' : '?',
        label: '登记词条涉及姑息减压胃造瘘（Venting PEG）、鼻胃管或外科减压对比',
        hard: false,
        got: mPeg ? '标题/干预字段含 Venting PEG、鼻胃管减压或外科对比词条' : '快照摘要未结构化标注减压管路要求，标为待确认',
        req: '档案关注胃肠减压管路或外科对比研究'
      })
    } else if (prefSubtype === 'mbo_home_tpn_nutrition') {
      var mTpn = /parenteral\s+nutrition|tpn|oral\s+fluid|hydration|肠外营养|流质|营养/i.test(haystack)
      out.push({
        state: mTpn ? '✓' : '?',
        label: '登记词条涉及家庭肠外营养（Home TPN）与阶梯饮水耐受观察',
        hard: false,
        got: mTpn ? '标题/干预字段含家庭肠外营养 TPN 或饮水耐受词条' : '快照摘要未结构化标注家庭 TPN 要求，标为待确认',
        req: '档案关注不可手术 MBO 家庭营养与水电解质研究'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合全部梗阻部位、体能评分、器官功能与入排标准——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为恶性肠梗阻患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.MboTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
