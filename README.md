# 小通宝 MboPal · 恶性肠梗阻（MBO）患者与照护者工作台

> 跨病种并发症线 CX-005 · Issue #175 续建 ｜ `API_PREFIX = 'malignant-bowel-obstruction'` ｜ `PLUGIN_ID = 'malignant-bowel-obstruction-main'` ｜ `DB_FILE = 'malignant_bowel_obstruction_workbench.sqlite'`

面向中国大陆晚期肿瘤（卵巢、结直肠、胃、胰胆等）合并或疑似恶性肠梗阻（Malignant Bowel Obstruction，MBO）成人患者与家属照护者的本机优先个人健康工作台。品牌名称追认为**小通宝 MboPal**（由原占位名「小通宝 FlowPal」正式升级）。本工作台严格遵循 **ESGE / MASCC / ESMO** 国际指南与中国临床姑息照护安全边界，坚持**只记录客观事实、提供首屏求助出口、绝不替代医生诊断或处方**的三层信息边界（红线 K1–K6），覆盖六大核心照护场景：

- **绞窄性肠梗阻 / 腹膜炎 / 粪臭呕吐急诊红旗**：顶栏与首页零滚动常显急诊求助出口，不依赖会话、网络或数据目录；一键带走可空白使用的「急诊交接卡」，绝不做诊断、风险打分或「可在家继续观察」的安全排除结论；
- **排气排便与呕吐腹胀客观追踪**：按日/按次记录呕吐次数与性状原文、排气排便通过状态、腹胀自述、脐周腹围及腹痛/恶心数值，多次复发按独立发作事件泳道留痕，不合并、不覆盖历史；
- **胃肠减压 NG / 姑息减压 PEG 引流观察**：追踪鼻胃管或经皮内镜减压胃造瘘（Venting PEG）的 24 小时引流量（mL）、引流液颜色性状原文与管路通畅核对，绝不提供自行冲管、抽吸或拔管指导；
- **奥曲肽 / 止吐 / 激素三联对症打卡**：照处方原样抄录奥曲肽、止吐药、糖皮质激素及解痉镇痛药执行打卡与耐受观察（遵循医嘱边界，不推荐药物或调量，并提示完全性机械性梗阻用药须严格遵医嘱）；
- **NPO 禁食 / 清流质试饮阶梯与家庭肠外营养（TPN）**：记录经口进食阶梯耐受、每日饮液量、体重、24 小时尿量、家庭 TPN 静脉输注与电解质（K+、Na+、白蛋白）及炎症指标（CRP、WBC、ANC、PCT）化验原文；
- **结肠支架（SEMS）通畅观察与照护目标平列讨论**：记录结肠自膨式金属支架置入部位与排便通畅度、腹部 CT 报告原文照抄（不读片），以及手术/支架/药物姑息等复诊提问清单与患者偏好，平列无排序。

## 原型与生产架构

- **HTML 交互原型（M2 遗产完整保留）**：双击 [`prototypes/v0.1/index.html`](prototypes/v0.1/index.html) 即可打开（`file://` 无构建依赖），完整保留 11 个一级业务模块 + 设置页、19 条实测路由、整页疾病概要、CT 与炎症指标 3D 翻转卡及一图秀序列开关（走查证据见 [docs/PROTOTYPE-REVIEW.md](docs/PROTOTYPE-REVIEW.md)）。
- **生产工作台规划（M3–M7）**：见 [开发规划 DEV-PLAN.md](docs/DEV-PLAN.md)、[需求 BRIEF.md](docs/BRIEF.md)、[规格 SPEC.md](docs/SPEC.md)、[差异化矩阵 DIFF-MATRIX.md](docs/DIFF-MATRIX.md) 与 [数据契约 SCHEMA.md](docs/SCHEMA.md)；先读 [AGENTS.md](AGENTS.md)。
- **核心数据规模**：25 张 SQLite 表（0 主观判断列）、9 大指标分组共 27 项指标（含 `BOWEL_TRANSIT_FLATUS_GRADE`、`VOMITING_DISTENSION_GRADE`、`ORAL_DIET_STEP_GRADE` 3 项离散散点 `chartMode: 'dots'`），内置双合成 Demo 画像：**周淑芬**（62 岁，晚期卵巢癌腹膜种植 · 不全性小肠 MBO · 奥曲肽三联与家庭 TPN）与 **陈志远**（68 岁，晚期乙状结肠癌 · 结肠支架 SEMS 置入后通畅随访与再梗阻预警）。

## 疾病概要

恶性肠梗阻（Malignant Bowel Obstruction，MBO）是晚期腹盆腔恶性肿瘤常见的严重并发症之一。工作台顶栏「?」可打开**整页疾病概要**，四段固定：定义 → 医学资料规范和指南情况 → 目前治疗全景概要 → 发展趋势；口径约束见 [DISEASE-PRIMER.md](docs/DISEASE-PRIMER.md) 与 [M1-SOURCES-LEDGER.md](docs/research/M1-SOURCES-LEDGER.md)。

### 定义

恶性肠梗阻指由原发或转移性恶性肿瘤本身（如肠腔内肿瘤阻塞、肠壁浸润、肠系膜/腹膜种植外压）或肿瘤治疗相关因素导致的肠内容物通过障碍。临床上常见于晚期卵巢癌、结直肠癌、胃癌及胰胆肿瘤患者，可表现为机械性梗阻、功能性梗阻或两者混合，且常呈「部分缓解—再次梗阻」的反复过程。本段仅作名词概念说明，具体诊断口径与影像判读以医院病历及主诊医生结论为准。来源：MASCC 恶性肠梗阻多学科临床共识框架（2022，二次口径核对中）；ESMO 肿瘤急症与姑息照护指南体系；中文临床肿瘤姑息诊疗共识框架。

### 医学资料规范和指南情况

- **国际指南（结肠支架专项）**：欧洲胃肠内镜学会（ESGE）《Self-expandable metal stents for obstructing colonic and extracolonic cancer: ESGE Guideline — Update 2020》（*Endoscopy* 2020），涵盖结肠恶性梗阻自膨式金属支架（SEMS）作为姑息减压或手术桥梁的临床规范；本台仅用于支架通畅观察与复诊提问边界，不替代治疗决策。
- **国际指南（姑息与多学科管理）**：国际癌症支持治疗学会（MASCC）《Multinational Association of Supportive Care in Cancer (MASCC) clinical practice guidance for the prevention and management of malignant bowel obstruction》（2022）及欧洲肿瘤内科学会（ESMO）姑息与支持照护指南体系，涵盖胃肠减压、抗分泌/止吐/激素对症支持、营养评估与照护目标沟通框架。
- **中文规范与临床试验登记**：中国抗癌协会/CSCO 肿瘤姑息治疗与恶性肠梗阻相关专家共识框架（原件页码持续核验中）；ClinicalTrials.gov `query.cond=malignant bowel obstruction` 实测检索快照（2026-11-27，总计 34 条，其中招募中 1 条，详见 [docs/research/M1-SOURCES-LEDGER.md](docs/research/M1-SOURCES-LEDGER.md)）。

### 目前治疗全景概要

按**受累器官与病情轻重**分组，只列文献与指南里提及的手段类别（不排序、不比较优劣、不给个人方案建议）：

- **急性减压与通畅路径**：鼻胃管（NG）短期减压、经皮内镜下姑息减压胃造瘘（Venting PEG）、消化内镜下结肠自膨式金属支架（SEMS）置入、姑息性肠切除/短路吻合或转流造口手术。
- **药物对症支持路径**：生长抑素类似物等抗分泌药物类别、中枢/外周止吐药物类别、短期糖皮质激素减轻肠壁水肿类别、解痉与规范化癌痛镇痛药物类别（完全性机械性梗阻的药物禁忌严格由医生把握）。
- **营养与水电解质支持路径**：急性期禁食水（NPO）与静脉补液纠偏电解质、缓解期阶梯式经口清流质/低渣饮食过渡、经多学科评估后的居家肠外营养（TPN）支持。
- **安宁疗护与照护目标沟通**：多学科团队（MDT：肿瘤内科、胃肠外科、内镜科、营养科、安宁疗护）联合评估、居家症状管理预案与照护目标（Goals of Care）预先沟通。

> 以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。

### 发展趋势

只记录**已发生的事实**：2020 年欧洲胃肠内镜学会（ESGE）发布结肠恶性梗阻自膨式金属支架（SEMS）更新版指南（Update 2020）；2022 年国际癌症支持治疗学会（MASCC）发布恶性肠梗阻多学科预防与管理临床实践指导；截至 2026-11-27，ClinicalTrials.gov 以 `query.cond=malignant bowel obstruction` 可检索到 34 条登记研究（含 COMPLETED 7 条、NOT_YET_RECRUITING 5 条、ACTIVE_NOT_RECRUITING 1 条、RECRUITING 1 条等，命中项需按口径人工筛除胆道梗阻等非肠梗阻条目）。上述为已发生事实记录，不含展望、预测或优劣判断。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 `node:sqlite` 版本条件。

```bash
npm install
npm run check
npm test
npm run release:check
```

`npm run check` 首两项门禁前置 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs`（未定义 CSS 类 ≤ 2），确保前端零语法错误且外观对齐基线；`npm test` 验证 25 张 SQLite 表（0 主观判断列）、双画像（周淑芬、陈志远）、三出口私密隔离、临床研究粗筛与路由前缀同源。交付前须运行 `node scripts/capture-shots.mjs` 生成看板、3D 翻转指标卡与一图秀实渲截图，并亲自通过 `read_file` 审阅验收。

Logo 来源与使用限制见 [assets/README.md](assets/README.md)。感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。
