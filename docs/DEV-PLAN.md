# DEV-PLAN · 小通宝 MboPal（CX-005 恶性肠梗阻患者与照护者工作台 · Issue #175 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)、[DEV-REQUIREMENTS.md](./DEV-REQUIREMENTS.md)、[PATIENT-FLOW.md](./PATIENT-FLOW.md)、[CLINICAL-DATA.md](./CLINICAL-DATA.md)）与 `prototypes/v0.1/` 原型精华（11 个一级业务模块、一级导航重名率 27.3%、首屏零滚动「立即求助」红旗卡与空白急诊交接卡、多次发作独立事件泳道不合并、腹部 CT 报告原文照抄不读片、CRP/WBC/ANC/PCT 炎症指标 3D 翻转卡、进食/体重/营养支持/引流四分栏、一图秀多序列独立归一化开关、整页疾病概要四段）。
> **生产基线**：对齐 `biliary-obstruction-workbench` / `vte-workbench` 架构（25 张 SQLite 表 · 0 主观判断列 · 9 大指标分组共 27 项指标 · 双 Demo 画像周淑芬/陈志远 · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与患者侧安全边界

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'malignant-bowel-obstruction'` | `/api/malignant-bowel-obstruction/*` 全部后端路由前缀 |
| `PLUGIN_ID` | `'malignant-bowel-obstruction-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'malignant_bowel_obstruction_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.MBO_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小通宝 MboPal** | 由原占位名「小通宝 FlowPal」正式追认升级，面向晚期肿瘤合并恶性肠梗阻患者本人及家属照护者 |

### ESGE / MASCC / ESMO 恶性肠梗阻患者侧安全边界（继承并深化红线 K1–K6）

严格坚守**三层信息边界（只做第 ① 层客观事实记录与第 ② 层指南口径解释，零第 ③ 层诊断/分级/处置判断）**，落到恶性肠梗阻（MBO）六大临床安全边界：

1. **绞窄性肠梗阻 / 腹膜炎 / 粪臭呕吐急诊红旗（K4 首屏零滚动可达）**：
   - 参考 MASCC（2022）/ ESMO 恶性肠梗阻姑息照护指南与中文专家共识，顶栏与看板首屏常驻「立即求助」急诊红旗提示：持续加剧性剧烈腹痛或腹部发硬/压痛反跳痛（警惕绞窄、缺血或穿孔/腹膜炎）、高热（≥38.5℃）伴寒战或明显心慌头晕/休克征象、呕吐物呈粪臭样或血性/咖啡渣样、完全停止排气排便持续超过 24 小时且腹胀进行性加重。
   - 求助出口不依赖登录、会话、数据目录或网络，一键打开可空白带走的「急诊交接卡」；**严禁系统输出「是/不是肠梗阻」「绞窄风险评分」或「目前可在家继续观察」等安全排除结论（K1/K2）**。
2. **排气排便与呕吐腹胀客观追踪（分次独立发作泳道）**：
   - 客观记录每日呕吐次数与性状原文（胃内容物、胆汁样、粪臭样）、恶心与腹痛数字记录（NRS 0–10，仅作数值追踪不作严重度分级）、脐周腹围（cm）、排气/排便通过状态及阵发性绞痛次数。
   - 恶性肠梗阻常呈「缓解—再梗阻」反复循环，每次发作按独立事件 ID 追加落库，**绝不合并或覆盖历史发作记录**。
3. **胃肠减压 NG 管 / 姑息减压 PEG 引流观察**：
   - 仅记录鼻胃管（NG）或经皮内镜姑息减压胃造瘘（Venting PEG）的 24 小时引流量（mL）、引流液颜色与性状原文、管路外露刻度/通畅核对事实；**严禁给出自行冲管、调节负压、拔管或重插管的操作指导（K3）**。
4. **奥曲肽 / 止吐 / 激素三联对症用药打卡**：
   - 照处方原样抄录生长抑素类似物（如奥曲肽皮下或长效制剂）、止吐药（如氟哌啶醇等；对完全性机械性梗阻需遵循医嘱避免自行使用促动力药如甲氧氯普胺）、糖皮质激素（如地塞米松）及解痉镇痛药（如东莨菪碱、阿片类）的每日执行打卡与耐受观察；**严禁推荐药物、调整剂量或给出停药建议（K3）**。
5. **NPO 禁食 / 清流质试饮阶梯与家庭肠外营养（TPN）**：
   - 客观记录医嘱安排下的经口进食阶梯（禁食水 NPO → 润口/含冰 → 清流质试饮 → 低渣半流质 → 软食）耐受反馈，同步追踪体重、24 小时尿量、家庭肠外营养（TPN 经 PICC/输液港输注体积）及电解质（K+、Na+、白蛋白）化验原文；**严禁给出热量配方计算、补液量建议或自行升级饮食的指令（K3）**。
6. **结肠支架（SEMS）通畅观察与照护目标平列讨论**：
   - 参考 ESGE（2020）结肠自膨式金属支架指南，记录 SEMS 置入日期、解剖部位、近 7 日顺畅排便天数及支架移位/再狭窄/迟发穿孔相关异常表现（排便变细、便血、新发腹胀腹痛），以及姑息转流造口每日排泄量。
   - 面对手术、结肠支架、药物姑息与减压 PEG 等照护目标选择，仅提供「复诊要问的问题清单」与「患者/家属在意的事」原文记录，**选项平列无排序、无打分、无倾向性推荐（K3）**。

---

## 2. 9 大指标分组与 27 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴，各自独立归一化、不跨指标比较）共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS`：

| 组别 Key | 组名 | 包含指标 Key（共 27 项，含 3 项 `chartMode: 'dots'`） | 临床与患者/照护者记录说明 |
|---|---|---|---|
| `1. bowel_transit_symptoms` | 1. 排气排便与梗阻核心症状（Bowel Transit & Core Symptoms） | `BOWEL_TRANSIT_FLATUS_GRADE` (级 0–3, **`dots`**)、`VOMITING_DISTENSION_GRADE` (级 0–3, **`dots`**)、`VOMITING_DAILY_COUNT` (次/天, curve)、`ABDOMINAL_GIRTH_CM` (cm, curve) | 排气排便通过状态、呕吐腹胀负荷、每日呕吐频次与脐周腹围客观追踪 |
| `2. decompression_drainage` | 2. 胃肠减压 NG / PEG 引流监测（Decompression NG / Venting PEG） | `NG_PEG_DRAINAGE_ML` (mL/天, curve)、`STOMA_OUTPUT_ML` (mL/天, curve)、`DRAINAGE_TUBE_PATENCY_RATE` (%, curve) | 鼻胃管/姑息减压 PEG 24 小时引流量、造口排泄量与管路通畅核对达标率 |
| `3. triad_symptom_meds` | 3. 奥曲肽 / 止吐 / 激素三联打卡（Octreotide / Antiemetic / Steroid Triad） | `OCTREOTIDE_ADHERENCE_PCT` (%, curve)、`ANTIEMETIC_STEROID_ADHERENCE_PCT` (%, curve)、`RESCUE_MED_DAILY_COUNT` (次/天, curve) | 奥曲肽医嘱执行率、止吐与激素联合打卡率及每日临时解救用药次数 |
| `4. oral_nutrition_tpn` | 4. NPO / 流质试饮阶梯与肠外营养 TPN（Oral Diet Step & Home TPN） | `ORAL_DIET_STEP_GRADE` (级 0–4, **`dots`**)、`ORAL_FLUID_INTAKE_ML` (mL/天, curve)、`TPN_INFUSION_VOLUME_ML` (mL/天, curve)、`BODY_WEIGHT_KG` (kg, curve) | 经口进食耐受阶梯、每日经口饮液量、家庭肠外营养/静脉补液量与体重 |
| `5. pain_nausea_comfort` | 5. 腹痛、恶心与居家舒适度（Pain, Nausea & Comfort） | `ABDOMINAL_PAIN_NRS` (分 0–10, curve)、`NAUSEA_INTENSITY_NRS` (分 0–10, curve)、`COLIC_EPISODES_DAILY` (次/天, curve) | 腹痛 NRS、恶心 NRS 与每日阵发性肠绞痛发作次数 |
| `6. hydration_electrolytes` | 6. 脱水监测与电解质/营养化验（Hydration, Electrolytes & Albumin） | `URINE_OUTPUT_24H_ML` (mL/天, curve)、`SERUM_POTASSIUM_MMOL` (mmol/L, curve)、`SERUM_SODIUM_MMOL` (mmol/L, curve)、`SERUM_ALBUMIN_GL` (g/L, curve) | 24 小时尿量与血钾、血钠、血清白蛋白报告原文抄录 |
| `7. inflammation_infection` | 7. 炎症与感染警示化验（Inflammation & Sepsis Labs） | `CRP_LEVEL_MGL` (mg/L, curve)、`WBC_COUNT_10E9` (×10⁹/L, curve)、`PCT_LEVEL_NGML` (ng/mL, curve) | C 反应蛋白、白细胞计数与降钙素原化验原文追踪（继承 v0.1 炎症指标卡） |
| `8. sems_imaging_patency` | 8. 结肠支架 SEMS 通畅与影像随访（SEMS Patency & CT Follow-up） | `SEMS_STOOL_PASSAGE_DAYS` (天/周, curve)、`CT_BOWEL_DILATION_MM` (mm, curve) | 结肠支架段近 7 日顺畅排便天数与腹部 CT 报告最大肠管扩张径原文 |
| `9. episodes_caregiver_qol` | 9. 梗阻复发循环与照护负荷（Recurrence Episodes & Caregiver QoL） | `EPISODE_FREE_DAYS_MONTH` (天/月, curve) | 近 30 日无急诊或住院梗阻发作的天数 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标定义（仅作客观观察状态映射，不构成临床分级结论）**：
> 1. `BOWEL_TRANSIT_FLATUS_GRADE`（排气排便通过状态分级，0–3 级）：
>    - 0 级：近 24 小时完全无排气、无排便（需重点核对急诊红旗并联系医生）
>    - 1 级：仅有少量间断排气，无排便
>    - 2 级：排气较通畅，间断排出少量稀便或糊状便
>    - 3 级：排气通畅且有规律成形/软便排出
> 2. `VOMITING_DISTENSION_GRADE`（呕吐与腹胀负荷分级，0–3 级）：
>    - 0 级：当日无呕吐，无明显腹胀
>    - 1 级：当日呕吐 1 次或仅轻度餐后腹胀，可自行缓解
>    - 2 级：当日呕吐 2–3 次，伴中度持续腹胀或反胃
>    - 3 级：当日呕吐 ≥4 次或喷射性/粪臭样呕吐，伴明显腹胀紧绷（触发急诊红旗提示）
> 3. `ORAL_DIET_STEP_GRADE`（经口进食阶梯耐受分级，0–4 级）：
>    - 0 级：严格禁食水（NPO），仅口腔湿润护理
>    - 1 级：少量润口、含冰片或医嘱下极少量清水试饮（≤100 mL/d）
>    - 2 级：清流质（米汤、澄清汤、口服补液盐）少量分次耐受
>    - 3 级：低渣半流质（烂面、蒸蛋、匀浆膳）少量多餐耐受
>    - 4 级：低渣软食基本耐受，餐后无明显加重腹胀或呕吐

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格遵循 `biliary-obstruction-workbench` / `vte-workbench` 25 表范式，**绝不设立 `severity` / `score` / `overall` / `diagnosis` / `risk_level` / `judgment` / `conclusion` / `verdict` / `recommendation` 等第 ③ 层主观判断列**：

1. `subjects` — 患者与照护者档案主表（化名、性别、出生年月、原发肿瘤原文、MBO 首次记录日期、记录主体本人/家属代记）
2. `section_titles` — 看板/页签自定义标题配置
3. `metric_defs` — 指标目录定义表（与 `METRIC_DEFS` 27 项同步）
4. `metric_group_titles` — 9 大指标分组目录表
5. `obstruction_episodes` — 梗阻发作独立事件表（发作 ID、起止日期、就诊地点、经过原文、revision，多次发作不合并）
6. `bowel_symptom_logs` — 每日排气排便、呕吐次数与性状原文、腹胀自述、脐周腹围及腹痛/恶心数值记录表
7. `decompression_drain_logs` — 鼻胃管 NG / 姑息减压 PEG / 造口 24 小时引流量（mL）、颜色性状原文与管路通畅核对表
8. `triad_medication_logs` — 奥曲肽、止吐药、糖皮质激素及解痉镇痛药三联打卡与耐受观察表
9. `oral_nutrition_tpn_logs` — NPO/清流质/半流质经口阶梯记录、饮液量、家庭肠外营养 TPN 输注记录与体重表
10. `sems_stent_patency_logs` — 结肠支架 SEMS 置入台账（部位、日期、型号原文）与支架通畅度/再发梗阻警示观察表
11. `hydration_lab_logs` — 24 小时尿量与血清钾、血清钠、肌酐、血清白蛋白化验原文抄录表
12. `inflammation_lab_logs` — 炎症化验（CRP、WBC、ANC、PCT）与报告来源/参考范围原文抄录表
13. `imaging_ct_logs` — 腹部增强 CT / 立位腹平片日期、最大肠管扩张径原文、报告结论原文与胶片存放位置表
14. `care_goal_questions` — 照护目标讨论问题清单与患者/家属在意事项表（平列无排序）
15. `feelings_logs` — 患者与照护者每日感受、情绪原话与居家照护压力记录表
16. `visit_prep_items` — 复诊与急诊交接准备清单表（携带资料、待问问题、导出状态）
17. `trials_matches` — MBO 姑息干预/支架/营养临床研究登记字段粗筛对照表（基于 ClinicalTrials.gov 实测快照）
18. `viewpoints` — ESGE / MASCC / ESMO 指南与中文共识口径摘录表（附来源 ID 与核验标记）
19. `reports` — 急诊交接卡与复诊摘要快照表
20. `hospitals` — 肿瘤内科、胃肠外科、消化内镜、安宁疗护与就近急诊医院台账表
21. `documents` — 腹部 CT 报告、支架置入记录、出院小结、化验单原始文件索引表
22. `meds` — 照处方抄录的药物台账表（奥曲肽、地塞米松、氟哌啶醇、东莨菪碱、止痛贴剂等）
23. `import_batches` — 文档解析导入批次表
24. `import_candidates` — 解析候选事实表
25. `app_setting` — 应用设置表（主题风格、字号、减少动效、当前激活档案 ID）

---

## 4. 双 Demo 画像规格（全合成示例，5 点纵向轨迹）

| 维度 | 画像 A：**周淑芬**（`profile-a` · 晚期卵巢癌伴腹膜种植 · 不全性小肠 MBO 三联姑息与家庭 TPN） | 画像 B：**陈志远**（`profile-b` · 晚期乙状结肠癌 · 结肠支架 SEMS 置入后通畅随访与再梗阻预警） |
|---|---|---|
| **基本信息与记录主体** | 女，62 岁；原发肿瘤：高级别浆液性卵巢癌伴腹膜种植转移（病程 2 年半）；记录主体：**女儿周小琳（家属代记）** | 男，68 岁；原发肿瘤：乙状结肠腺癌伴肝多发转移（病程 1 年 8 个月）；记录主体：**本人 + 老伴共同记录** |
| **梗阻病程与发作泳道** | 近 4 个月反复不全性小肠梗阻 2 次；腹部 CT 示回肠多发肠袢扩张伴气液平面（扩张径 42 → 31 mm），多学科评估不宜手术/支架，转入居家姑息保守管理 | 10 个月前因左侧结肠完全性恶性梗阻按 ESGE 路径置入结肠自膨式金属支架（SEMS）缓解；近 3 周出现排便变细与腹胀加重，CT 示支架近端肠管再扩张（54 → 62 mm） |
| **排气排便与呕吐腹胀（2 项 `dots`）** | 5 点纵向改善：`BOWEL_TRANSIT_FLATUS_GRADE` 1 → 1 → 2 → 2 → 3 级；`VOMITING_DISTENSION_GRADE` 3 → 2 → 2 → 1 → 1 级；呕吐 4 → 0 次/日；腹围 88 → 81 cm | 5 点纵向波动预警：`BOWEL_TRANSIT_FLATUS_GRADE` 3 → 3 → 2 → 2 → 1 级；`VOMITING_DISTENSION_GRADE` 0 → 0 → 1 → 2 → 2 级；呕吐 0 → 3 次/日；腹围 86 → 94 cm |
| **胃肠减压 NG / PEG 与造口** | 发作初期住院留置鼻胃管 NG 减压，引流量 920 → 560 → 280 mL/d（黄绿色转淡黄），症状缓解后遵医嘱拔管；无造口 | 目前未留置鼻胃管；支架段近 7 日顺畅排便天数由 6 天降至 2 天；复诊重点讨论二次内镜支架 vs 姑息减压 PEG 胃造瘘 |
| **奥曲肽 / 止吐 / 激素三联打卡** | 居家规律执行奥曲肽皮下注射 + 氟哌啶醇 + 短期地塞米松三联（奥曲肽执行率 86% → 96%，止吐激素执行率 88% → 95%），临时解救次数 3 → 0 次/日 | 维持止吐与解痉对症方案，近期因再梗阻倾向临时解救用药由 0 升至 2–3 次/日，已标记待医生复评是否加用奥曲肽/短期激素 |
| **NPO / 流质试饮与 TPN（第 3 项 `dots`）** | `ORAL_DIET_STEP_GRADE` 0（NPO）→ 1（润口）→ 2（清流质）→ 2 → 3（低渣半流质）；每日经口饮液 50 → 550 mL；夜间 PICC 家庭 TPN 1500 → 1200 mL/d；体重 49.8 → 50.6 kg | `ORAL_DIET_STEP_GRADE` 3（软食）→ 3 → 2（清流质）→ 2 → 1（少量润口试饮）；每日经口饮液 1200 → 260 mL；近期急诊静脉补液 1000 mL/d；体重 66.5 → 62.4 kg |
| **电解质、炎症与影像化验** | 尿量 950 → 1450 mL/d；血钾 3.3 → 4.0 mmol/L；白蛋白 32.0 → 34.8 g/L；CRP 68 → 14 mg/L；WBC 11.4 → 6.8 ×10⁹/L；PCT 0.38 → 0.08 ng/mL | 尿量 1550 → 880 mL/d；血钾 4.1 → 3.4 mmol/L；白蛋白 36.5 → 31.2 g/L；CRP 18 → 52 mg/L；WBC 6.9 → 10.6 ×10⁹/L；PCT 0.06 → 0.29 ng/mL |
| **照护目标与急诊交接重点** | 偏好「尽量在家陪伴、控制夜间呕吐与腹痛」；复诊问题聚焦 PICC 护理、清流质过渡节奏与长效奥曲肽可行性 | 偏好「尽量减少反复住院、保留下床活动能力」；复诊问题聚焦 SEMS 再狭窄处理选项与居家触发急诊红旗时的快速交接 |

---

## 5. M3–M7 实施与验收里程碑

| 里程碑 | 内容 | 门禁与验收标准 | 状态 |
|---|---|---|---|
| M0–M2 遗产 | 认领 #175、G1 草案文档、`prototypes/v0.1` 19 路由交互原型与 Playwright 走查 | 保留 `prototypes/v0.1/` 与既有 G1 文档不删减 | 已继承 |
| M3 数据模型 | `schema/0001_initial.sql` 与 `schema/schema.sql`（25 表逐字节一致、0 主观判断列、SHA-256 登记 `schema/freeze-contract.md`）；`lib/db.mjs` 自动建库并播种周淑芬/陈志远 5 点纵向数据 | `check-schema-words.mjs` 0 判读列 | 待 Builder 实施 |
| M4 后端契约 | `dsh/index.js`（`PLUGIN_ID = 'malignant-bowel-obstruction-main'`、`API_PREFIX = 'malignant-bowel-obstruction'`）、`dsh/server.js`、`lib/client.js`、`lib/layout.js`、`lib/privacy.mjs` | `check-route-prefix.mjs` + `smoke-activate.mjs` | 待 Builder 实施 |
| M5 前端生产迁移 | 迁移并重构 `public/`（看板首屏红旗求助、9 大分组 27 项 3D 翻面指标卡、多指标一图秀含 3 项 `dots` 散点与发作/减压泳道、NG/PEG 引流、三联打卡、NPO/TPN、SEMS 通畅与疾病概要四段） | `check-frontend-syntax.mjs` + `check-css-classes.mjs`（未定义类 ≤ 2）+ `check-ui-parity.mjs` | 待 Builder 实施 |
| M6 自动化门禁 | 补齐 `test/*.test.mjs` 全套契约测试，覆盖 25 表 0 判读列、双画像、私密隔离、临床研究粗筛与文案红线 | `npm test`（16/16 PASS）+ `npm run check`（25/25 PASS） | 待 Builder 实施 |
| M7 实渲视觉验收 | 运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` | Auditor 使用 `read_file` 亲自肉眼审阅全部截图 | 待 Auditor 验收 |
