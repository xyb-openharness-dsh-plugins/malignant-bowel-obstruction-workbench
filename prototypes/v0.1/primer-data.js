/* 36 号 · 疾病概要（恶性肠梗阻 Malignant Bowel Obstruction · 小通宝 MboPal · CX-005）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作临床判断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '恶性肠梗阻（Malignant Bowel Obstruction, MBO · 并发症线 CX-005 · ICD-10: K56.6）',
  brand: '小通宝 MboPal',
  updated: '2026-11-28',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供晚期腹盆腔恶性肿瘤合并恶性肠梗阻患者及家属照护者复诊沟通准备，不构成医学判断或处置意见。急诊安全边界：如出现持续加剧性剧烈腹痛、腹部发硬/压痛反跳痛（警惕绞窄或穿孔/腹膜炎）、高热寒战、呕吐物呈粪臭样或血性/咖啡渣样、完全停止排气排便伴腹胀迅速加重，请立即拨打 120 急诊救治！',
  sections: [
    {
      id: 'definition',
      title: '1. 定义与核心临床照护场景',
      intro: '恶性肠梗阻（Malignant Bowel Obstruction，MBO）指由原发或转移性恶性肿瘤本身（如肠腔内肿瘤阻塞、肠壁浸润、肠系膜或腹膜种植外压）或肿瘤治疗相关因素导致的肠内容物通过障碍。临床上常见于晚期卵巢癌、结直肠癌、胃癌及胰胆肿瘤患者，可表现为机械性梗阻、功能性梗阻或两者混合，且常呈「部分缓解—再次梗阻」的反复循环过程。',
      points: [
        '绞窄性肠梗阻与腹膜炎急诊红旗：当出现持续剧烈腹痛不缓解、腹肌紧绷发硬或松手反跳痛、高热（≥38.5℃）伴心慌低血压、呕吐物呈粪臭样或暗红血性时，提示可能存在肠缺血绞窄或消化道穿孔，必须立即呼叫 120 或就近急诊，严禁居家等待。',
        '排气排便、呕吐腹胀与独立发作记录：居家姑息照护需按日记录呕吐次数与性状原文、排气排便通过状态（BOWEL_TRANSIT_FLATUS_GRADE）、呕吐腹胀负荷（VOMITING_DISTENSION_GRADE）与脐周腹围（cm），每次梗阻发作独立留痕不合并。',
        '减压管路、对症打卡与营养过渡：部分患者涉及鼻胃管（NG）或经皮内镜姑息减压胃造瘘（Venting PEG）引流、抗分泌/止吐/激素三联医嘱打卡、NPO 禁食至清流质试饮阶梯（ORAL_DIET_STEP_GRADE）、家庭肠外营养（TPN）或结肠金属支架（SEMS）通畅观察。'
      ],
      sources: [
        {
          org: 'MASCC (Multinational Association of Supportive Care in Cancer)',
          doc: 'MASCC clinical practice guidance for the prevention and management of malignant bowel obstruction',
          version: '2022 公开指南入口',
          original: false,
          secondaryUrl: 'https://mascc.org/resources/mascc-guidelines/',
          note: 'MASCC 恶性肠梗阻多学科支持与姑息管理临床指南目录'
        },
        {
          org: 'ESGE (European Society of Gastrointestinal Endoscopy)',
          doc: 'Self-expandable metal stents for obstructing colonic and extracolonic cancer: ESGE Guideline — Update 2020',
          version: '2020 公开指南入口',
          original: false,
          secondaryUrl: 'https://www.esge.com/esge-guidelines/',
          note: 'ESGE 结肠与腔外肿瘤梗阻自膨式金属支架（SEMS）指南目录'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台严格对照 MASCC（2022）、ESGE（2020）及 ESMO 姑息与支持照护公开框架整理患者与照护者侧客观观察字段，仅原话照录腹部 CT 报告、支架记录与主管团队医嘱，所有手术、支架、减压管路及对症处方调整均归肿瘤内科、胃肠外科、消化内镜与安宁疗护主诊团队。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['MASCC', 'Prevention and Management of Malignant Bowel Obstruction', '2022', { url: 'https://mascc.org/resources/mascc-guidelines/', kind: 'hub', text: 'MASCC 官方指南目录 ↗', note: 'MASCC 指南合集官网入口，用于核对胃肠减压、抗分泌/止吐/激素与营养沟通框架' }, '对齐排气排便、呕吐腹胀、三联医嘱打卡与照护目标讨论边界'],
          ['ESGE', 'Self-expandable metal stents for obstructing colonic and extracolonic cancer', 'Update 2020', { url: 'https://www.esge.com/esge-guidelines/', kind: 'hub', text: 'ESGE 官方指南入口 ↗', note: 'ESGE 官网指南目录，涵盖结肠恶性梗阻 SEMS 适应证与并发症观察口径' }, '明确结肠支架 SEMS 排便通畅天数与再狭窄/穿孔红旗观察项'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '呕吐、恶心、腹胀、腹痛、低钾血症与感染炎症客观术语对照'],
          ['ClinicalTrials.gov', '恶性肠梗阻临床研究离线快照（6 项代表研究，全库检索 34 条）', '2026-11-28', { url: 'https://clinicaltrials.gov/search?cond=Malignant+Bowel+Obstruction', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供登记字段粗筛对账' }, '展示研究三要素与登记字段符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'MASCC',
          doc: 'MASCC Clinical Practice Guidelines',
          version: '官方入口',
          entry: true,
          url: 'https://mascc.org/resources/mascc-guidelines/',
          note: 'MASCC 支持治疗与恶性肠梗阻管理指南官网目录'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 目前治疗全景概要与居家安全边界',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.esge.com/esge-guidelines/',
        rationale: '严格按照 ESGE / MASCC 公开指南结构依次列出急性减压与通畅路径、药物对症支持路径、营养与水电解质支持路径及多学科照护目标沟通框架，平列无排序、不作个体推荐。'
      },
      intro: '文献与公开指南中围绕恶性肠梗阻的临床管理通常由多学科团队（肿瘤内科、胃肠外科、内镜科、营养科、安宁疗护）评估，居家侧仅负责客观观察记录与及时识别求助信号：',
      points: [
        '急性减压与通畅路径：包含鼻胃管（NG）短期胃肠减压、经皮内镜下姑息减压胃造瘘（Venting PEG）、消化内镜下结肠自膨式金属支架（SEMS）置入以及外科姑息性短路吻合/转流造口；居家仅记录 24 小时引流量（mL）与颜色性状原文，绝不自行冲管、调节负压或拔管。',
        '药物对症支持路径：公开指南提及生长抑素类似物（如奥曲肽、兰瑞肽）抑制消化液分泌、中枢/外周止吐药（完全性机械性梗阻需由医生严格把关促动力药禁忌）、短期糖皮质激素减轻肠壁炎性水肿及解痉镇痛药物；本台只照抄医嘱打卡，不改剂量。',
        '营养与水电解质支持路径：涵盖急性期禁食水（NPO）与静脉补液纠偏血钾/血钠、缓解期医嘱指导下的润口→清流质→低渣半流质阶梯试饮，以及经多学科评估开展的家庭肠外营养（TPN）与 24 小时尿量/体重监测。',
        '以上是文献与指南里列出的手段类别，按公开指南章节顺序平列，不代表任何一项适合你；选哪一个方案或如何调整，需要问你的医生。'
      ],
      sources: [
        {
          org: 'ESGE',
          doc: 'ESGE Guideline on Colonic SEMS Update 2020',
          version: 'Update 2020',
          original: false,
          url: 'https://www.esge.com/esge-guidelines/',
          secondaryUrl: 'https://www.esge.com/esge-guidelines/',
          note: '覆盖结肠恶性梗阻内镜金属支架通畅观察与并发症边界'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 发展趋势与实采登记事实',
      intro: '以下仅记录国际指南更新与临床试验注册库已发生的公开事实，不含疗效预测或主观展望：',
      points: [
        '2020 年欧洲胃肠内镜学会（ESGE）发布结肠及腔外恶性肿瘤梗阻自膨式金属支架（SEMS）更新版指南；2022 年国际癌症支持治疗学会（MASCC）发布恶性肠梗阻多学科预防与管理临床实践指导。',
        'SWOG S1316 前瞻性比较研究（NCT02270450）首次在多中心层面系统记录了恶性肠梗阻手术与非手术药物姑息路径的出院居家天数与进食恢复指标；另有围绕奥曲肽/兰瑞肽、姑息减压胃造瘘（Venting PEG）及家庭 TPN 的临床研究完成登记。',
        '截至 2026-11-27 实测检索 ClinicalTrials.gov（关键词 malignant bowel obstruction）共命中 34 条记录（其中状态标为招募中仅 1 条，且原始检索混有胆道梗阻等跨口径条目，本台离线快照已筛出 6 项 MBO 专属研究供字段对照）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Malignant Bowel Obstruction Clinical Trials Registry',
          version: '2026-11-28 快照',
          original: false,
          url: 'https://clinicaltrials.gov/search?cond=Malignant+Bowel+Obstruction',
          secondaryUrl: 'https://clinicaltrials.gov/search?cond=Malignant+Bowel+Obstruction',
          note: '登记状态一律未核实，请以官方登记页与主诊医生核实为准'
        }
      ]
    }
  ]
}
