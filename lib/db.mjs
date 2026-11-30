/**
 * 小通宝 MboPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql · 25 张表）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与周淑芬/陈志远双演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'obstruction_episodes', 'bowel_symptom_logs', 'decompression_drain_logs',
  'triad_medication_logs', 'oral_nutrition_tpn_logs', 'sems_stent_patency_logs',
  'hydration_lab_logs', 'inflammation_lab_logs', 'imaging_ct_logs',
  'care_goal_questions', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'bowel_transit_symptoms', title: '1. 排气排便与梗阻核心症状' },
  { key: 'decompression_drainage', title: '2. 胃肠减压 NG / PEG 引流监测' },
  { key: 'triad_symptom_meds', title: '3. 奥曲肽 / 止吐 / 激素三联打卡' },
  { key: 'oral_nutrition_tpn', title: '4. NPO / 流质试饮阶梯与肠外营养 TPN' },
  { key: 'pain_nausea_comfort', title: '5. 腹痛、恶心与居家舒适度' },
  { key: 'hydration_electrolytes', title: '6. 脱水监测与电解质/营养化验' },
  { key: 'inflammation_infection', title: '7. 炎症与感染警示化验' },
  { key: 'sems_imaging_patency', title: '8. 结肠支架 SEMS 通畅与影像随访' },
  { key: 'episodes_caregiver_qol', title: '9. 梗阻复发循环与照护负荷' },
]

export const DEFAULT_DASH_KEYS = [
  'BOWEL_TRANSIT_FLATUS_GRADE',
  'VOMITING_DISTENSION_GRADE',
  'ORAL_DIET_STEP_GRADE',
  'NG_PEG_DRAINAGE_ML',
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM app_setting WHERE key LIKE ?').run(`fact:${k}:%`)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, short_title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.shortTitle ?? m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#0f6b63', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, gender, age_years, reporter_role, primary_tumor_verbatim, mbo_subtype_verbatim,
       meta, headline, anchor_date, anchor_label, action_plan, care_prefs_verbatim, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insEpisode = db.prepare(`INSERT INTO obstruction_episodes
      (profile_key, episode_code, course_kind, title, place_text, start_date, end_date,
       regimen_text, summary_verbatim, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insSymptom = db.prepare(`INSERT INTO bowel_symptom_logs
      (profile_key, logged_on, bowel_transit_flatus_grade, vomiting_distension_grade, vomiting_daily_count,
       vomitus_look_verbatim, flatus_state_text, stool_state_text, distension_self_text,
       abdominal_girth_cm, abdominal_pain_nrs, nausea_intensity_nrs, colic_episodes_daily,
       body_temp_c, peritoneal_sign_flag, fecaloid_vomit_flag, redflag_action_verbatim, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insDrain = db.prepare(`INSERT INTO decompression_drain_logs
      (profile_key, logged_on, drain_route, ng_peg_drainage_ml, stoma_output_ml, drain_color_verbatim,
       tube_external_len_cm, drainage_tube_patency_rate, tube_care_note_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insTriad = db.prepare(`INSERT INTO triad_medication_logs
      (profile_key, logged_on, octreotide_regimen_verbatim, octreotide_adherence_pct,
       antiemetic_steroid_verbatim, antiemetic_steroid_adherence_pct, analgesic_spasmolytic_verbatim,
       rescue_med_daily_count, prokinetic_caution_verbatim, tolerance_note_verbatim, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insNutrition = db.prepare(`INSERT INTO oral_nutrition_tpn_logs
      (profile_key, logged_on, oral_diet_step_grade, oral_tolerance_verbatim, oral_fluid_intake_ml,
       tpn_access_route, tpn_infusion_volume_ml, body_weight_kg, nutrition_order_verbatim, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insSems = db.prepare(`INSERT INTO sems_stent_patency_logs
      (profile_key, logged_on, placed_on, anatomical_site_verbatim, stent_spec_verbatim,
       sems_stool_passage_days, stool_caliber_note_verbatim, reobstruction_alert_verbatim,
       planned_review_on, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insHydration = db.prepare(`INSERT INTO hydration_lab_logs
      (profile_key, logged_on, urine_output_24h_ml, serum_potassium_mmol, serum_sodium_mmol,
       serum_creatinine_umol, serum_albumin_gl, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insLab = db.prepare(`INSERT INTO inflammation_lab_logs
      (profile_key, record_kind, metric_key, measured_on, care_phase, value, value_text, unit,
       ref_low, ref_high, crp_level_mgl, wbc_count_10e9, anc_count_10e9, pct_level_ngml,
       method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insCt = db.prepare(`INSERT INTO imaging_ct_logs
      (profile_key, examined_on, exam_kind, ct_bowel_dilation_mm, transition_zone_verbatim,
       finding_verbatim, films_location_text, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insGoal = db.prepare(`INSERT INTO care_goal_questions
      (profile_key, question_code, question_verbatim, preference_verbatim, topic_tag, asked_flag, added_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insViewpoint = db.prepare(`INSERT INTO viewpoints
      (profile_key, scope, source_id, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length ? p.dashKeys : DEFAULT_DASH_KEYS
      insSubject.run(
        p.id, p.name, p.gender ?? null, p.ageYears ?? null, p.reporterRole ?? null,
        p.primaryTumorVerbatim ?? null, p.mboSubtypeVerbatim ?? null,
        p.tag ?? null, p.headline ?? null, p.anchorDate ?? null, p.anchorLabel ?? null,
        p.actionPlan ?? null, p.carePrefsVerbatim ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      for (const ep of p.treatments || []) {
        insEpisode.run(
          p.id, ep.episodeCode ?? null, ep.courseKind || 'mbo_episode', ep.title,
          ep.placeText ?? null, ep.startDate, ep.endDate ?? null,
          ep.regimenText ?? null, ep.summaryVerbatim ?? null, ep.cumulativeNote ?? null,
          ep.statusText ?? null, ep.org ?? null, ep.note ?? null, seed.TODAY,
        )
      }
      for (const s of p.bowelSymptomLogs || []) {
        insSymptom.run(
          p.id, s.loggedOn, s.bowelTransitFlatusGrade ?? null, s.vomitingDistensionGrade ?? null,
          s.vomitingDailyCount ?? null, s.vomitusLookVerbatim ?? null, s.flatusStateText ?? null,
          s.stoolStateText ?? null, s.distensionSelfText ?? null, s.abdominalGirthCm ?? null,
          s.abdominalPainNrs ?? null, s.nauseaIntensityNrs ?? null, s.colicEpisodesDaily ?? null,
          s.bodyTempC ?? null, s.peritonealSignFlag ? 1 : 0, s.fecaloidVomitFlag ? 1 : 0,
          s.redflagActionVerbatim ?? null, s.note ?? null, s.private ? 1 : 0,
        )
      }
      for (const d of p.decompressionDrainLogs || []) {
        insDrain.run(
          p.id, d.loggedOn, d.drainRoute ?? null, d.ngPegDrainageMl ?? null, d.stomaOutputMl ?? null,
          d.drainColorVerbatim ?? null, d.tubeExternalLenCm ?? null, d.drainageTubePatencyRate ?? null,
          d.tubeCareNoteVerbatim ?? null, d.org ?? null, d.note ?? null, d.private ? 1 : 0,
        )
      }
      for (const tm of p.triadMedicationLogs || []) {
        insTriad.run(
          p.id, tm.loggedOn, tm.octreotideRegimenVerbatim ?? null, tm.octreotideAdherencePct ?? null,
          tm.antiemeticSteroidVerbatim ?? null, tm.antiemeticSteroidAdherencePct ?? null,
          tm.analgesicSpasmolyticVerbatim ?? null, tm.rescueMedDailyCount ?? null,
          tm.prokineticCautionVerbatim ?? null, tm.toleranceNoteVerbatim ?? null,
          tm.note ?? null, tm.private ? 1 : 0,
        )
      }
      for (const on of p.oralNutritionTpnLogs || []) {
        insNutrition.run(
          p.id, on.loggedOn, on.oralDietStepGrade ?? null, on.oralToleranceVerbatim ?? null,
          on.oralFluidIntakeMl ?? null, on.tpnAccessRoute ?? null, on.tpnInfusionVolumeMl ?? null,
          on.bodyWeightKg ?? null, on.nutritionOrderVerbatim ?? null, on.note ?? null, on.private ? 1 : 0,
        )
      }
      for (const sm of p.semsStentPatencyLogs || []) {
        insSems.run(
          p.id, sm.loggedOn, sm.placedOn ?? null, sm.anatomicalSiteVerbatim ?? null,
          sm.stentSpecVerbatim ?? null, sm.semsStoolPassageDays ?? null,
          sm.stoolCaliberNoteVerbatim ?? null, sm.reobstructionAlertVerbatim ?? null,
          sm.plannedReviewOn ?? null, sm.org ?? null, sm.note ?? null, sm.private ? 1 : 0,
        )
      }
      for (const hy of p.hydrationLabLogs || []) {
        insHydration.run(
          p.id, hy.loggedOn, hy.urineOutput24hMl ?? null, hy.serumPotassiumMmol ?? null,
          hy.serumSodiumMmol ?? null, hy.serumCreatinineUmol ?? null, hy.serumAlbuminGl ?? null,
          hy.org ?? null, hy.note ?? null, hy.private ? 1 : 0,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, 'metric', l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null,
          l.metricKey === 'CRP_LEVEL_MGL' ? l.value : null,
          l.metricKey === 'WBC_COUNT_10E9' ? l.value : null,
          null,
          l.metricKey === 'PCT_LEVEL_NGML' ? l.value : null,
          l.method ?? null, l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const pnl of p.inflammationPanels || []) {
        insLab.run(
          p.id, 'panel', null, pnl.date ?? null, pnl.carePhase ?? null, null, null, null, null, null,
          pnl.crpLevelMgl ?? null, pnl.wbcCount10e9 ?? null, pnl.ancCount10e9 ?? null, pnl.pctLevelNgml ?? null,
          '血常规+炎症面板', pnl.org ?? null, pnl.reportId ?? null, pnl.private ? 1 : 0, pnl.note ?? null,
        )
      }
      for (const ct of p.imagingCtLogs || []) {
        insCt.run(
          p.id, ct.examinedOn, ct.examKind || '腹部增强 CT', ct.ctBowelDilationMm ?? null,
          ct.transitionZoneVerbatim ?? null, ct.findingVerbatim, ct.filmsLocationText ?? null,
          ct.org ?? null, ct.note ?? null, ct.private ? 1 : 0,
        )
      }
      for (const cg of p.careGoalQuestions || []) {
        insGoal.run(
          p.id, cg.questionCode ?? null, cg.questionVerbatim, cg.preferenceVerbatim ?? null,
          cg.topicTag ?? null, cg.askedFlag ? 1 : 0, cg.addedOn ?? seed.TODAY, cg.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '照护者', f.private === false ? 0 : 1)
      }
      for (const vp of p.viewpoints || []) {
        insViewpoint.run(p.id, vp.scope ?? 'guideline', vp.sourceId ?? null, vp.body, vp.author ?? '指南摘录', vp.private ? 1 : 0)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      if (Array.isArray(p.emergencyHospitals) && p.emergencyHospitals.length) {
        db.prepare("INSERT OR REPLACE INTO app_setting (key, value, updated_at) VALUES (?, ?, datetime('now'))")
          .run(`fact:${p.id}:emergency_hospitals_v2`, JSON.stringify(p.emergencyHospitals))
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    shortTitle: r.short_title || r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }

  const treatments = db.prepare('SELECT * FROM obstruction_episodes WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    episodeCode: r.episode_code,
    courseKind: r.course_kind,
    title: r.title,
    placeText: r.place_text,
    startDate: r.start_date,
    endDate: r.end_date,
    regimenText: r.regimen_text,
    summaryVerbatim: r.summary_verbatim,
    cumulativeNote: r.cumulative_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const bowelSymptomLogs = db.prepare('SELECT * FROM bowel_symptom_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    bowelTransitFlatusGrade: r.bowel_transit_flatus_grade,
    vomitingDistensionGrade: r.vomiting_distension_grade,
    vomitingDailyCount: r.vomiting_daily_count,
    vomitusLookVerbatim: r.vomitus_look_verbatim,
    flatusStateText: r.flatus_state_text,
    stoolStateText: r.stool_state_text,
    distensionSelfText: r.distension_self_text,
    abdominalGirthCm: r.abdominal_girth_cm,
    abdominalPainNrs: r.abdominal_pain_nrs,
    nauseaIntensityNrs: r.nausea_intensity_nrs,
    colicEpisodesDaily: r.colic_episodes_daily,
    bodyTempC: r.body_temp_c,
    peritonealSignFlag: Boolean(r.peritoneal_sign_flag),
    fecaloidVomitFlag: Boolean(r.fecaloid_vomit_flag),
    redflagActionVerbatim: r.redflag_action_verbatim,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const decompressionDrainLogs = db.prepare('SELECT * FROM decompression_drain_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    drainRoute: r.drain_route,
    ngPegDrainageMl: r.ng_peg_drainage_ml,
    stomaOutputMl: r.stoma_output_ml,
    drainColorVerbatim: r.drain_color_verbatim,
    tubeExternalLenCm: r.tube_external_len_cm,
    drainageTubePatencyRate: r.drainage_tube_patency_rate,
    tubeCareNoteVerbatim: r.tube_care_note_verbatim,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const triadMedicationLogs = db.prepare('SELECT * FROM triad_medication_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    octreotideRegimenVerbatim: r.octreotide_regimen_verbatim,
    octreotideAdherencePct: r.octreotide_adherence_pct,
    antiemeticSteroidVerbatim: r.antiemetic_steroid_verbatim,
    antiemeticSteroidAdherencePct: r.antiemetic_steroid_adherence_pct,
    analgesicSpasmolyticVerbatim: r.analgesic_spasmolytic_verbatim,
    rescueMedDailyCount: r.rescue_med_daily_count,
    prokineticCautionVerbatim: r.prokinetic_caution_verbatim,
    toleranceNoteVerbatim: r.tolerance_note_verbatim,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const oralNutritionTpnLogs = db.prepare('SELECT * FROM oral_nutrition_tpn_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    oralDietStepGrade: r.oral_diet_step_grade,
    oralToleranceVerbatim: r.oral_tolerance_verbatim,
    oralFluidIntakeMl: r.oral_fluid_intake_ml,
    tpnAccessRoute: r.tpn_access_route,
    tpnInfusionVolumeMl: r.tpn_infusion_volume_ml,
    bodyWeightKg: r.body_weight_kg,
    nutritionOrderVerbatim: r.nutrition_order_verbatim,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const semsStentPatencyLogs = db.prepare('SELECT * FROM sems_stent_patency_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    placedOn: r.placed_on,
    anatomicalSiteVerbatim: r.anatomical_site_verbatim,
    stentSpecVerbatim: r.stent_spec_verbatim,
    semsStoolPassageDays: r.sems_stool_passage_days,
    stoolCaliberNoteVerbatim: r.stool_caliber_note_verbatim,
    reobstructionAlertVerbatim: r.reobstruction_alert_verbatim,
    plannedReviewOn: r.planned_review_on,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const hydrationLabLogs = db.prepare('SELECT * FROM hydration_lab_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    urineOutput24hMl: r.urine_output_24h_ml,
    serumPotassiumMmol: r.serum_potassium_mmol,
    serumSodiumMmol: r.serum_sodium_mmol,
    serumCreatinineUmol: r.serum_creatinine_umol,
    serumAlbuminGl: r.serum_albumin_gl,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare("SELECT * FROM inflammation_lab_logs WHERE profile_key = ? AND record_kind = 'metric' ORDER BY measured_on, rowid").all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const inflammationPanels = db.prepare("SELECT * FROM inflammation_lab_logs WHERE profile_key = ? AND record_kind = 'panel' ORDER BY measured_on, rowid").all(profileKey).map((r) => ({
    id: r.id,
    date: r.measured_on,
    carePhase: r.care_phase,
    crpLevelMgl: r.crp_level_mgl,
    wbcCount10e9: r.wbc_count_10e9,
    ancCount10e9: r.anc_count_10e9,
    pctLevelNgml: r.pct_level_ngml,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const imagingCtLogs = db.prepare('SELECT * FROM imaging_ct_logs WHERE profile_key = ? ORDER BY examined_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    examinedOn: r.examined_on,
    examKind: r.exam_kind,
    ctBowelDilationMm: r.ct_bowel_dilation_mm,
    transitionZoneVerbatim: r.transition_zone_verbatim,
    findingVerbatim: r.finding_verbatim,
    filmsLocationText: r.films_location_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const careGoalQuestions = db.prepare('SELECT * FROM care_goal_questions WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    questionCode: r.question_code,
    questionVerbatim: r.question_verbatim,
    preferenceVerbatim: r.preference_verbatim,
    topicTag: r.topic_tag,
    askedFlag: Boolean(r.asked_flag),
    addedOn: r.added_on,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const viewpoints = db.prepare('SELECT * FROM viewpoints WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    scope: r.scope,
    sourceId: r.source_id,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const erHospRow = db.prepare('SELECT value FROM app_setting WHERE key = ?').get(`fact:${profileKey}:emergency_hospitals_v2`)
  const emergencyHospitals = parseJson(erHospRow?.value, null)
  const scoreInputsRow = db.prepare('SELECT value FROM app_setting WHERE key = ?').get(`fact:${profileKey}:unified_score_inputs_v2`)
  const scoreInputs = parseJson(scoreInputsRow?.value, null)

  const profile = {
    id: s.profile_key,
    name: s.name,
    gender: s.gender || '',
    ageYears: s.age_years,
    reporterRole: s.reporter_role || '本人/家属代记',
    primaryTumorVerbatim: s.primary_tumor_verbatim || '',
    mboSubtypeVerbatim: s.mbo_subtype_verbatim || '',
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    carePrefsVerbatim: s.care_prefs_verbatim || '',
    dashKeys: parseJson(s.dash_keys, DEFAULT_DASH_KEYS),
    isDemo: Boolean(s.is_demo),
    treatments,
    bowelSymptomLogs,
    decompressionDrainLogs,
    triadMedicationLogs,
    oralNutritionTpnLogs,
    semsStentPatencyLogs,
    hydrationLabLogs,
    labs,
    inflammationPanels,
    imagingCtLogs,
    careGoalQuestions,
    meds,
    visitPrep,
    feelings,
    viewpoints,
    reports,
    docs,
    hospitals,
    emergencyHospitals,
    scoreInputs,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, reporter_role, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患者姓名/称呼不能为空')
  const key = String(input.profileKey || ('mbo-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const gender = input.gender ? String(input.gender).trim() : null
  const reporterRole = String(input.reporterRole || '家属代记').trim()
  const primaryTumor = input.primaryTumorVerbatim ? String(input.primaryTumorVerbatim).trim() : null
  const mboSubtype = input.mboSubtypeVerbatim ? String(input.mboSubtypeVerbatim).trim() : null
  const meta = String(input.meta || input.tag || '新建恶性肠梗阻居家照护档案').trim()
  const headline = String(input.headline || `${name} 的本机恶性肠梗阻照护档案（${reporterRole}），可按日记录排气排便、呕吐腹胀、NG/PEG 引流、三联打卡、NPO/TPN 与 SEMS 通畅观察。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, gender, age_years, reporter_role, primary_tumor_verbatim, mbo_subtype_verbatim,
     meta, headline, anchor_date, anchor_label, action_plan, care_prefs_verbatim, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,NULL,NULL,?,?,0)`)
    .run(
      key, name, gender, Number.isFinite(ageYears) ? ageYears : null, reporterRole,
      primaryTumor, mboSubtype, meta, headline, anchorDate, anchorLabel,
      JSON.stringify(DEFAULT_DASH_KEYS), today,
    )

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM app_setting WHERE key LIKE ?').run(`fact:${key}:%`)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)
  const numOrNull = (v) => (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = numOrNull(p.value)
    const info = db.prepare(`INSERT INTO inflammation_lab_logs
      (profile_key, record_kind, metric_key, measured_on, care_phase, value, value_text, unit,
       ref_low, ref_high, crp_level_mgl, wbc_count_10e9, anc_count_10e9, pct_level_ngml,
       method, org, report_id, is_private, note, ver)
      VALUES (?,'metric',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '居家随访期',
        val, p.valueText ?? null, p.unit ?? null,
        numOrNull(p.refLow), numOrNull(p.refHigh),
        metricKey === 'CRP_LEVEL_MGL' ? val : null,
        metricKey === 'WBC_COUNT_10E9' ? val : null,
        null,
        metricKey === 'PCT_LEVEL_NGML' ? val : null,
        p.method || '手工登记', p.org || '患者/照护者自录', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'episode') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('梗阻发作或处置事件标题不能为空')
    const info = db.prepare(`INSERT INTO obstruction_episodes
      (profile_key, episode_code, course_kind, title, place_text, start_date, end_date,
       regimen_text, summary_verbatim, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.episodeCode ?? null, p.courseKind || 'mbo_episode', title, p.placeText || '居家/门诊',
        p.startDate || today, p.endDate || null, p.regimenText ?? null, p.summaryVerbatim ?? null,
        p.cumulativeNote ?? null, p.statusText || '进行中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'bowel_symptom') {
    const info = db.prepare(`INSERT INTO bowel_symptom_logs
      (profile_key, logged_on, bowel_transit_flatus_grade, vomiting_distension_grade, vomiting_daily_count,
       vomitus_look_verbatim, flatus_state_text, stool_state_text, distension_self_text,
       abdominal_girth_cm, abdominal_pain_nrs, nausea_intensity_nrs, colic_episodes_daily,
       body_temp_c, peritoneal_sign_flag, fecaloid_vomit_flag, redflag_action_verbatim, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, numOrNull(p.bowelTransitFlatusGrade), numOrNull(p.vomitingDistensionGrade),
        numOrNull(p.vomitingDailyCount), p.vomitusLookVerbatim ?? null, p.flatusStateText ?? null,
        p.stoolStateText ?? null, p.distensionSelfText ?? null, numOrNull(p.abdominalGirthCm),
        numOrNull(p.abdominalPainNrs), numOrNull(p.nauseaIntensityNrs), numOrNull(p.colicEpisodesDaily),
        numOrNull(p.bodyTempC), p.peritonealSignFlag ? 1 : 0, p.fecaloidVomitFlag ? 1 : 0,
        p.redflagActionVerbatim ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'decompression_drain') {
    const info = db.prepare(`INSERT INTO decompression_drain_logs
      (profile_key, logged_on, drain_route, ng_peg_drainage_ml, stoma_output_ml, drain_color_verbatim,
       tube_external_len_cm, drainage_tube_patency_rate, tube_care_note_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.drainRoute || '鼻胃管 NG',
        numOrNull(p.ngPegDrainageMl), numOrNull(p.stomaOutputMl), p.drainColorVerbatim ?? null,
        numOrNull(p.tubeExternalLenCm), numOrNull(p.drainageTubePatencyRate),
        p.tubeCareNoteVerbatim ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'triad_medication') {
    const info = db.prepare(`INSERT INTO triad_medication_logs
      (profile_key, logged_on, octreotide_regimen_verbatim, octreotide_adherence_pct,
       antiemetic_steroid_verbatim, antiemetic_steroid_adherence_pct, analgesic_spasmolytic_verbatim,
       rescue_med_daily_count, prokinetic_caution_verbatim, tolerance_note_verbatim, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.octreotideRegimenVerbatim ?? null, numOrNull(p.octreotideAdherencePct),
        p.antiemeticSteroidVerbatim ?? null, numOrNull(p.antiemeticSteroidAdherencePct),
        p.analgesicSpasmolyticVerbatim ?? null, numOrNull(p.rescueMedDailyCount),
        p.prokineticCautionVerbatim ?? null, p.toleranceNoteVerbatim ?? null,
        p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'oral_nutrition_tpn') {
    const info = db.prepare(`INSERT INTO oral_nutrition_tpn_logs
      (profile_key, logged_on, oral_diet_step_grade, oral_tolerance_verbatim, oral_fluid_intake_ml,
       tpn_access_route, tpn_infusion_volume_ml, body_weight_kg, nutrition_order_verbatim, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, numOrNull(p.oralDietStepGrade), p.oralToleranceVerbatim ?? null,
        numOrNull(p.oralFluidIntakeMl), p.tpnAccessRoute ?? null, numOrNull(p.tpnInfusionVolumeMl),
        numOrNull(p.bodyWeightKg), p.nutritionOrderVerbatim ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'sems_stent') {
    const info = db.prepare(`INSERT INTO sems_stent_patency_logs
      (profile_key, logged_on, placed_on, anatomical_site_verbatim, stent_spec_verbatim,
       sems_stool_passage_days, stool_caliber_note_verbatim, reobstruction_alert_verbatim,
       planned_review_on, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.placedOn ?? null, p.anatomicalSiteVerbatim ?? null,
        p.stentSpecVerbatim ?? null, numOrNull(p.semsStoolPassageDays),
        p.stoolCaliberNoteVerbatim ?? null, p.reobstructionAlertVerbatim ?? null,
        p.plannedReviewOn ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'hydration_lab') {
    const info = db.prepare(`INSERT INTO hydration_lab_logs
      (profile_key, logged_on, urine_output_24h_ml, serum_potassium_mmol, serum_sodium_mmol,
       serum_creatinine_umol, serum_albumin_gl, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, numOrNull(p.urineOutput24hMl), numOrNull(p.serumPotassiumMmol),
        numOrNull(p.serumSodiumMmol), numOrNull(p.serumCreatinineUmol), numOrNull(p.serumAlbuminGl),
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'imaging_ct') {
    const finding = String(p.findingVerbatim || '').trim()
    if (!finding) throw new Error('影像报告原文不能为空')
    const info = db.prepare(`INSERT INTO imaging_ct_logs
      (profile_key, examined_on, exam_kind, ct_bowel_dilation_mm, transition_zone_verbatim,
       finding_verbatim, films_location_text, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.examinedOn || today, p.examKind || '腹部增强 CT', numOrNull(p.ctBowelDilationMm),
        p.transitionZoneVerbatim ?? null, finding, p.filmsLocationText ?? null,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'care_goal') {
    const q = String(p.questionVerbatim || '').trim()
    if (!q) throw new Error('照护目标问题不能为空')
    const info = db.prepare(`INSERT INTO care_goal_questions
      (profile_key, question_code, question_verbatim, preference_verbatim, topic_tag, asked_flag, added_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.questionCode ?? null, q, p.preferenceVerbatim ?? null,
        p.topicTag || '照护目标讨论', p.askedFlag ? 1 : 0, p.addedOn || today, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '照护者', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '病历/检查原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'emergency_hospitals') {
    const list = Array.isArray(p.list) ? p.list : []
    db.prepare("INSERT OR REPLACE INTO app_setting (key, value, updated_at) VALUES (?, ?, datetime('now'))")
      .run(`fact:${key}:emergency_hospitals_v2`, JSON.stringify(list))
    return { ok: true, kind, count: list.length }
  }

  if (kind === 'unified_score') {
    const inputs = p.inputs || {}
    const measuredOn = inputs.date || today
    db.prepare("INSERT OR REPLACE INTO app_setting (key, value, updated_at) VALUES (?, ?, datetime('now'))")
      .run(`fact:${key}:unified_score_inputs_v2`, JSON.stringify(inputs))
    const insLab = db.prepare(`INSERT INTO inflammation_lab_logs
      (profile_key, record_kind, metric_key, measured_on, care_phase, value, value_text, unit,
       ref_low, ref_high, crp_level_mgl, wbc_count_10e9, anc_count_10e9, pct_level_ngml,
       method, org, report_id, is_private, note, ver)
      VALUES (?,'metric',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const hasMetric = db.prepare('SELECT 1 FROM metric_defs WHERE key = ?')
    for (const item of Array.isArray(p.labsToSave) ? p.labsToSave : []) {
      const val = Number(item.value)
      if (!item.metricKey || !Number.isFinite(val)) continue
      if (!hasMetric.get(item.metricKey)) continue
      insLab.run(
        key, item.metricKey, measuredOn, '急诊/快速评分录入', val, null, item.unit || '',
        null, null, null, null, null, null,
        inputs.sourceMode === 'voice' ? '语音/一句话录入' : '手工快速录入', '患者自录', null, 0, '同源评分同步写入',
      )
    }
    if (p.bowelSymptomLog) {
      const s = p.bowelSymptomLog
      db.prepare(`INSERT INTO bowel_symptom_logs
        (profile_key, logged_on, bowel_transit_flatus_grade, vomiting_distension_grade, vomiting_daily_count,
         vomitus_look_verbatim, flatus_state_text, stool_state_text, distension_self_text,
         abdominal_girth_cm, abdominal_pain_nrs, nausea_intensity_nrs, colic_episodes_daily,
         body_temp_c, peritoneal_sign_flag, fecaloid_vomit_flag, redflag_action_verbatim, note, is_private, ver)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1)`)
        .run(
          key, measuredOn,
          numOrNull(s.bowelTransitFlatusGrade), numOrNull(s.vomitingDistensionGrade), numOrNull(s.vomitingDailyCount),
          s.vomitusLookVerbatim ?? null, s.flatusStateText ?? null, s.stoolStateText ?? null, s.distensionSelfText ?? null,
          numOrNull(s.abdominalGirthCm), numOrNull(s.abdominalPainNrs), numOrNull(s.nauseaIntensityNrs), numOrNull(s.colicEpisodesDaily),
          numOrNull(s.bodyTempC), s.peritonealSignFlag ? 1 : 0, s.fecaloidVomitFlag ? 1 : 0,
          s.redflagActionVerbatim || '同源评分同步写入', s.note ?? null,
        )
    }
    return { ok: true, kind, measuredOn }
  }

  throw new Error('不支持的记录类型：' + kind)
}
