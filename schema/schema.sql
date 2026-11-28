/* 恶性肠梗阻患者与照护者工作台（小通宝 MboPal · CX-005）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 仅存放来源摘录或视角原话）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 恶性肠梗阻数据层安全边界（25 张表 · 0 主观判断列）：
 *   A. 全库不设任何主观判断类、分型推算类或入选资格类列名；
 *   B. 原发肿瘤、梗阻部位、CT 肠管扩张与气液平面、NG/PEG 减压、奥曲肽/止吐/激素三联及结肠支架 SEMS 仅原话照录；
 *   C. 9 大分组 27 项指标（含 BOWEL_TRANSIT_FLATUS_GRADE / VOMITING_DISTENSION_GRADE / ORAL_DIET_STEP_GRADE 离散散点）仅存客观记录值；
 *   D. 临床试验对照仅存核对项数（matched_count / checked_count / unknown_count），符合度展示层实时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key            TEXT PRIMARY KEY,
  name                   TEXT NOT NULL,
  gender                 TEXT,
  age_years              INTEGER,
  reporter_role          TEXT,            -- 本人 / 家属代记（如 女儿周小琳代记 / 本人+老伴共同记录）
  primary_tumor_verbatim TEXT,            -- 原发肿瘤与转移情况病历原话
  mbo_subtype_verbatim   TEXT,            -- 梗阻解剖部位与性质病历原话（工作台绝不推算）
  meta                   TEXT,            -- 侧栏简要标签
  headline               TEXT,            -- 看板顶部客观事实摘要
  anchor_date            TEXT,            -- 首次梗阻记录或支架/减压起点（YYYY-MM-DD，无则 NULL）
  anchor_label           TEXT,            -- 如「不全性小肠梗阻居家三联起点」「乙状结肠 SEMS 支架随访起点」
  action_plan            TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  care_prefs_verbatim    TEXT,            -- 患者与家属在意的事【原话照录】
  dash_keys              TEXT,            -- JSON 数组：看板快捷卡键序
  created_on             TEXT,
  is_demo                INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  short_title   TEXT,
  category      TEXT NOT NULL,   -- 9 大指标分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE / ESGE / MASCC 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、恶性肠梗阻核心临床与居家观察实体（10） ---------- */

/* 5. 梗阻发作独立事件与治疗泳道表（多次发作独立留痕，不合并历史） */
CREATE TABLE IF NOT EXISTS obstruction_episodes (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  episode_code      TEXT,              -- 如 E-001 / E-101
  course_kind       TEXT NOT NULL,     -- mbo_episode / ng_peg_decompression / triad_palliative / sems_colonic_stent / home_tpn_support / other
  title             TEXT NOT NULL,     -- 简短标签（用于一图秀泳道与发作列表）
  place_text        TEXT,              -- 急诊 / 住院 / 居家
  start_date        TEXT NOT NULL,
  end_date          TEXT,              -- NULL 表示进行中
  regimen_text      TEXT,              -- 处置或医嘱原话照录
  summary_verbatim  TEXT,              -- 发作经过原话照录
  cumulative_note   TEXT,              -- 管路/支架或营养补充说明
  status_text       TEXT,              -- 已缓解 / 进行中 / 居家随访中
  org               TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER,
  created_on        TEXT
);

/* 6. 每日排气排便、呕吐次数与性状原文、腹胀腹围及腹痛/恶心数值记录表 */
CREATE TABLE IF NOT EXISTS bowel_symptom_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                  TEXT NOT NULL,
  bowel_transit_flatus_grade INTEGER,         -- 排气排便通过状态分级（0–3 离散散点）
  vomiting_distension_grade  INTEGER,         -- 呕吐与腹胀负荷分级（0–3 离散散点）
  vomiting_daily_count       INTEGER,         -- 每日呕吐次数（次/天）
  vomitus_look_verbatim      TEXT,            -- 呕吐物性状原话（胃内容物 / 黄绿胆汁样 / 粪臭样 / 咖啡渣样）
  flatus_state_text          TEXT,            -- 有 / 少量间断 / 无 / 未观察
  stool_state_text           TEXT,            -- 成形软便 / 少量稀便 / 变细 / 无
  distension_self_text       TEXT,            -- 照护者或患者腹胀原话自述
  abdominal_girth_cm         REAL,            -- 脐周腹围（cm）
  abdominal_pain_nrs         REAL,            -- 腹痛数字记录（0–10）
  nausea_intensity_nrs       REAL,            -- 恶心数字记录（0–10）
  colic_episodes_daily       INTEGER,         -- 阵发性肠绞痛次数（次/天）
  body_temp_c                REAL,            -- 最高体温（℃，红旗核对）
  peritoneal_sign_flag       INTEGER NOT NULL DEFAULT 0, -- 腹部发硬/剧烈压痛反跳痛记录（0 无 / 1 有）
  fecaloid_vomit_flag        INTEGER NOT NULL DEFAULT 0, -- 粪臭样或血性呕吐记录（0 无 / 1 有）
  redflag_action_verbatim    TEXT,            -- 急诊联系或医嘱处理原话
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER
);

/* 7. 鼻胃管 NG / 姑息减压 PEG / 造口 24h 引流量、颜色性状与管路通畅核对表 */
CREATE TABLE IF NOT EXISTS decompression_drain_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                  TEXT NOT NULL,
  drain_route                TEXT,            -- 鼻胃管 NG / 姑息减压胃造瘘 PEG / 回肠或结肠造口
  ng_peg_drainage_ml         REAL,            -- NG/PEG 24 小时引流量（mL/天）
  stoma_output_ml            REAL,            -- 造口 24 小时排泄量（mL/天，无造口则 NULL）
  drain_color_verbatim       TEXT,            -- 引流液颜色与性状原话（黄绿色清亮 / 淡黄 / 暗红混浊）
  tube_external_len_cm       REAL,            -- 管路体外固定刻度（cm）
  drainage_tube_patency_rate REAL,            -- 管路通畅核对达标率（%）
  tube_care_note_verbatim    TEXT,            -- 医护管路维护原话（本台不提供自行冲管/拔管指导）
  org                        TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER
);

/* 8. 奥曲肽 / 止吐药 / 糖皮质激素及解痉镇痛三联对症打卡表 */
CREATE TABLE IF NOT EXISTS triad_medication_logs (
  id                              INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                     TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                       TEXT NOT NULL,
  octreotide_regimen_verbatim     TEXT,       -- 奥曲肽/兰瑞肽处方原话（如 奥曲肽 0.1mg q8h 皮下）
  octreotide_adherence_pct        REAL,       -- 奥曲肽医嘱执行率（%）
  antiemetic_steroid_verbatim     TEXT,       -- 止吐药与激素处方原话（如 氟哌啶醇 + 地塞米松）
  antiemetic_steroid_adherence_pct REAL,      -- 止吐与激素联合打卡率（%）
  analgesic_spasmolytic_verbatim  TEXT,       -- 解痉与镇痛处方原话（如 东莨菪碱 / 芬太尼透皮贴）
  rescue_med_daily_count          INTEGER,    -- 每日临时解救用药次数（次/天）
  prokinetic_caution_verbatim     TEXT,       -- 医嘱禁忌提示原话（如 机械性梗阻停用甲氧氯普胺）
  tolerance_note_verbatim         TEXT,       -- 口干、嗜睡或局部注射部位观察原话
  note                            TEXT,
  is_private                      INTEGER NOT NULL DEFAULT 0,
  ver                             INTEGER NOT NULL DEFAULT 1,
  superseded_by                   INTEGER
);

/* 9. NPO 禁食 / 清流质试饮阶梯、经口饮液、家庭 TPN 与体重记录表 */
CREATE TABLE IF NOT EXISTS oral_nutrition_tpn_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  oral_diet_step_grade     INTEGER,           -- 经口进食阶梯耐受分级（0–4 离散散点）
  oral_tolerance_verbatim  TEXT,              -- 进食耐受照护者原话（如 NPO润口 / 米汤50mL分次无呕吐）
  oral_fluid_intake_ml     REAL,              -- 每日经口饮液量（mL/天）
  tpn_access_route         TEXT,              -- PICC / 输液港 PORT / 外周静脉补液 / 无静脉营养
  tpn_infusion_volume_ml   REAL,              -- 家庭 TPN 或静脉补液输注体积（mL/天）
  body_weight_kg           REAL,              -- 体重（kg）
  nutrition_order_verbatim TEXT,              -- 营养门诊或主管医生医嘱原话（本台不计算配方热量）
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 10. 结肠支架 SEMS 置入台账与通畅观察表 */
CREATE TABLE IF NOT EXISTS sems_stent_patency_logs (
  id                           INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                  TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                    TEXT NOT NULL,
  placed_on                    TEXT,          -- SEMS 置入日期
  anatomical_site_verbatim     TEXT,          -- 支架置入解剖部位原话（如 乙状结肠狭窄段）
  stent_spec_verbatim          TEXT,          -- 支架型号与规格原话（如 未覆膜自膨金属支架 22×90mm）
  sems_stool_passage_days      INTEGER,       -- 近 7 日顺畅排便天数（天/周）
  stool_caliber_note_verbatim  TEXT,          -- 大便性状/变细/便血观察原话
  reobstruction_alert_verbatim TEXT,          -- 再狭窄/移位/穿孔红旗核对与内镜随访原话
  planned_review_on            TEXT,          -- 预约消化内镜/外科复诊日期
  org                          TEXT,
  note                         TEXT,
  is_private                   INTEGER NOT NULL DEFAULT 0,
  ver                          INTEGER NOT NULL DEFAULT 1,
  superseded_by                INTEGER
);

/* 11. 脱水监测（24h 尿量）与电解质/白蛋白化验原文抄录表 */
CREATE TABLE IF NOT EXISTS hydration_lab_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on              TEXT NOT NULL,
  urine_output_24h_ml    REAL,                -- 24 小时尿量（mL/天）
  serum_potassium_mmol   REAL,                -- 血清钾 K+（mmol/L）
  serum_sodium_mmol      REAL,                -- 血清钠 Na+（mmol/L）
  serum_creatinine_umol  REAL,                -- 血清肌酐 SCr（μmol/L）
  serum_albumin_gl       REAL,                -- 血清白蛋白 ALB（g/L）
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 12. 炎症化验面板与全量纵向指标观测表（CRP/WBC/ANC/PCT 及 27 项指标统一时序点位） */
CREATE TABLE IF NOT EXISTS inflammation_lab_logs (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key     TEXT NOT NULL REFERENCES subjects(profile_key),
  record_kind     TEXT NOT NULL DEFAULT 'metric', -- metric（指标时序点位） / panel（炎症化验整行抄录）
  metric_key      TEXT REFERENCES metric_defs(key),
  measured_on     TEXT,                           -- YYYY-MM-DD，未知则 NULL
  care_phase      TEXT,                           -- 发作急性期 / 减压缓解期 / 居家三联维持期 / 再梗阻预警期
  value           REAL,                           -- 客观数值
  value_text      TEXT,                           -- 补充文本
  unit            TEXT,
  ref_low         REAL,                           -- 报告自带参考下限
  ref_high        REAL,                           -- 报告自带参考上限
  crp_level_mgl   REAL,                           -- C 反应蛋白 CRP（mg/L）
  wbc_count_10e9  REAL,                           -- 白细胞 WBC（×10⁹/L）
  anc_count_10e9  REAL,                           -- 中性粒细胞绝对值 ANC（×10⁹/L）
  pct_level_ngml  REAL,                           -- 降钙素原 PCT（ng/mL）
  method          TEXT,
  org             TEXT,
  report_id       TEXT,
  is_private      INTEGER NOT NULL DEFAULT 0,
  note            TEXT,
  ver             INTEGER NOT NULL DEFAULT 1,
  superseded_by   INTEGER
);

/* 13. 腹部增强 CT / 立位平片报告原文照抄表（不读片、不解释术语） */
CREATE TABLE IF NOT EXISTS imaging_ct_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  examined_on              TEXT NOT NULL,
  exam_kind                TEXT NOT NULL,     -- 腹部增强 CT / 腹部平扫 CT / 腹部立位平片
  ct_bowel_dilation_mm     REAL,              -- 报告记载最大肠管扩张内径（mm，未记载则 NULL）
  transition_zone_verbatim TEXT,              -- 移行带/支架段报告原话
  finding_verbatim         TEXT NOT NULL,     -- 影像报告结论原话照抄
  films_location_text      TEXT,              -- 原片/电子云胶片存放位置
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 14. 照护目标讨论问题清单与患者在意事项表（平列无排序、无推荐倾向） */
CREATE TABLE IF NOT EXISTS care_goal_questions (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  question_code       TEXT,
  question_verbatim   TEXT NOT NULL,          -- 待与医疗团队讨论的问题原话
  preference_verbatim TEXT,                   -- 患者/家属在意事项原话补充
  topic_tag           TEXT,                   -- 减压管路 / 支架通畅 / 居家营养 / 舒适镇痛 / 急诊预案
  asked_flag          INTEGER NOT NULL DEFAULT 0,
  added_on            TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* ---------- 三、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / ng_burden / night_vomit_anxiety / caregiver_stress
  noted_on      TEXT NOT NULL,
  topic         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,            -- 患者 / 家属照护者
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / handoff
  content             TEXT NOT NULL,
  source_ref          TEXT,
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  source_id     TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 四、资料档案、用药、医院、导入与设置（7） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 腹部增强 CT / 内镜支架记录 / 出院小结 / 急诊交接卡快照
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 合成示例
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id        INTEGER NOT NULL REFERENCES import_batches(id),
  target_table    TEXT NOT NULL,
  payload         TEXT NOT NULL,
  in_use          INTEGER NOT NULL DEFAULT 0,
  conflict_kind   TEXT,          -- duplicate / unit_mismatch / method_mismatch
  conflict_detail TEXT,
  is_private      INTEGER NOT NULL DEFAULT 0,
  review_note     TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 五、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_mbo_episodes_profile ON obstruction_episodes(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_mbo_symptoms_profile ON bowel_symptom_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mbo_drain_profile ON decompression_drain_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mbo_triad_profile ON triad_medication_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mbo_nutrition_profile ON oral_nutrition_tpn_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mbo_sems_profile ON sems_stent_patency_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mbo_hydration_profile ON hydration_lab_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mbo_inflam_metric ON inflammation_lab_logs(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_mbo_ct_profile ON imaging_ct_logs(profile_key, examined_on);
CREATE INDEX IF NOT EXISTS idx_mbo_goals_profile ON care_goal_questions(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_mbo_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_mbo_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_mbo_trials_profile ON trials_matches(profile_key, is_saved);
