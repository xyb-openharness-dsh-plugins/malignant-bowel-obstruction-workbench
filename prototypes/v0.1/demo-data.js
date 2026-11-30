/* 小通宝 MboPal · 恶性肠梗阻（CX-005）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双档案（周淑芬、陈志远）均为贴合 ESGE / MASCC / ESMO 指南边界的虚构合成随访示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-30'

  var HOSPITAL_MODALITY_GROUPS = [
    {
      key: 'surgery',
      label: '胃肠外科急诊手术组',
      shortLabel: '胃肠外科手术',
      gatePrompt: '我已核实该院具备 24 小时急诊胃肠外科剖腹探查/绞窄减压/造口/捷径吻合手术能力'
    },
    {
      key: 'sems',
      label: '消化内镜 SEMS 支架组',
      shortLabel: '内镜 SEMS 支架',
      gatePrompt: '我已核实该院消化内镜中心具备急诊肠道自膨式金属支架（SEMS）置入与透视复位能力'
    },
    {
      key: 'peg_tpn',
      label: '介入/营养 PEG-J 与 TPN 组',
      shortLabel: 'PEG-J 与 TPN',
      gatePrompt: '我已核实该院具备姑息减压 PEG/PEG-J 置管、鼻肠/鼻胃管维护及家庭 TPN 营养支持通路能力'
    },
    {
      key: 'palliative',
      label: '姑息支持与安宁组',
      shortLabel: '姑息支持安宁',
      gatePrompt: '我已核实该院或社区团队具备恶性肠梗阻三联控分泌（奥曲肽/止吐/激素）及居家症状支持能力'
    }
  ]

  var PATHWAY_MODALITIES = [
    {
      key: 'NG_PEG',
      title: 'NG/PEG-J 胃肠减压引流',
      badge: '近端减压 · 快速卸压',
      resourceGroup: 'peg_tpn',
      pathAndPrinciple: '经鼻置入鼻胃管（NG）或经皮内镜/影像引导行姑息减压胃造瘘（Venting PEG/PEG-J），直接引出潴留的胃肠液与气体，降低肠腔内压。',
      tubeAndQol: 'NG 经鼻腔留置易有咽喉异物感与黏膜压迫，多用于急性期短期减压；PEG/PEG-J 经腹壁造口可隐藏于衣物下，免除鼻咽不适，更利居家长期带管。',
      nutritionAndTransit: '以减压引流为主，部分患者可在医嘱下少量经口啜饮清流质（经造瘘管流出满足口感），但主要能量与水电解质常需联合家庭静脉补液或 TPN。',
      complications: '鼻胃管移位/脱出、鼻翼压疮、电解质丢失与脱水；PEG 造口周围渗漏、皮肤红肿、管腔堵塞（严禁居家自行高压冲管）。',
      reintervention: 'NG 长期留置需定期更换；PEG 硅胶管通常可维持数月，若出现外露刻度明显变化或突发引流骤停需返院核查或换管。',
      thresholdAndAccess: 'NG 在各级医院急诊/病房均高度普及；姑息减压 PEG/PEG-J 需三甲消化内镜或介入营养团队评估腹水与胃壁贴合条件。',
      whenConsider: '高位/近端梗阻、反复大量呕吐或药物三联仍无法控制腹胀呕吐、且不具备手术或结肠支架条件时的常见讨论路径。',
      patientReminders: [
        '每日同一时间记录 24h 引流总量（mL）、颜色性状与外露刻度（cm），发现鲜红血性或骤停立即联系医院。',
        '保留引流袋低于造口/胃部水平且避免折弯受压；严禁居家自行高压冲管、拔管或随意夹闭。',
        '若出现口干尿少、乏力抽搐或引流量持续 >1500 mL/天，及时复查血钾血钠并由医生调整补液。'
      ],
      doctorQuestions: [
        '目前鼻胃管减压若需长期带管，是否具备改置腹壁姑息减压 PEG-J 的解剖条件？',
        '当前每日引流液量下，静脉补液或家庭 TPN 的补钾、补钠及总液量目标应如何核对？'
      ]
    },
    {
      key: 'TRIAD_MED',
      title: '奥曲肽+止吐+激素三联控分泌内科保守',
      badge: '无创保守 · 居家主力',
      resourceGroup: 'palliative',
      pathAndPrinciple: '联合生长抑素类似物（如奥曲肽减少消化液分泌）、中枢/外周止吐药（如氟哌啶醇/奥氮平）与短期糖皮质激素（减轻肠壁水肿），缓解呕吐与肠绞痛。',
      tubeAndQol: '无体表引流管或造口负担，多采用皮下注射或长效缓释制剂居家执行，活动自由度高、舒适度较好。',
      nutritionAndTransit: '若水肿缓解后恢复排气排便，可在医嘱指导下由 NPO 逐步过渡到清流质/低渣饮食；若持续不完全通畅，仍需静脉营养或补液兜底。',
      complications: '高血糖（激素相关）、口干嗜睡、注射部位硬结；完全性机械性梗阻若误用胃肠促动力药（如甲氧氯普胺）可能诱发剧烈肠绞痛或穿孔风险。',
      reintervention: '属于按日或按周期执行的持续控症方案；若三联足疗程后呕吐仍 ≥3–4 次/天或出现绞窄红旗，需及时转急诊重新评估减压/外科路径。',
      thresholdAndAccess: '肿瘤内科、姑息支持科及部分社区安宁居家团队均可开展，药物可及性高，需提前核对居家皮下注射或护理站衔接。',
      whenConsider: '多节段腹膜种植粘连、广泛性小肠不全梗阻或患者不适合有创操作时，常作为一线无创症状控制方案。',
      patientReminders: [
        '严格按处方原话时间完成奥曲肽、止吐与激素打卡，不自行增减剂量或擅自加用促胃肠动力药。',
        '每日核对呕吐次数、排气排便分级与腹围变化，若持续加重或出现高热、腹部发硬立即赴急诊。',
        '使用糖皮质激素期间留意口渴、多饮或血糖波动，复诊时向医生反馈。'
      ],
      doctorQuestions: [
        '若短效奥曲肽皮下注射控制平稳，后续是否可评估换用长效缓释制剂以减少每日注射次数？',
        '当前处方中哪些属于完全性梗阻时应停用的药物（如促动力药/强刺激性泻药），居家红旗触发时如何处理？'
      ]
    },
    {
      key: 'SEMS',
      title: '内镜肠道自膨式金属支架置入',
      badge: '微创扩腔 · 恢复经肛排便',
      resourceGroup: 'sems',
      pathAndPrinciple: '在结肠镜及 X 线透视引导下，将未覆膜或覆膜自膨式金属支架（SEMS）跨越单部位局限性狭窄段释放，撑开肠腔恢复粪便气体通过。',
      tubeAndQol: '体表无造口袋或鼻胃管，保留自然经肛门排便通路，短期生活质量与尊严感提升明显。',
      nutritionAndTransit: '支架顺利展开并恢复排气排便后，通常可在医生指导下逐步恢复低渣软食经口营养，无需长期依赖鼻胃管或全静脉营养。',
      complications: '穿孔（约数个百分点，与既往/同步抗血管或放疗史相关）、支架移位/滑脱、肿瘤向网眼内生长导致再狭窄、粪便嵌塞及里急后重。',
      reintervention: '中位通畅期常以数月计，需持续监测大便变细、排便天数减少或腹胀复发；再梗阻时可讨论内镜下再置入支架或转外科造口。',
      thresholdAndAccess: '依赖具备急诊结肠镜及透视条件的消化内镜中心与熟练团队，基层医院普及度有限，需提前锁定具备该能力的定点医院。',
      whenConsider: '单部位结直肠或十二指肠局限性恶性狭窄（尤其左侧结肠梗阻且未合并穿孔/弥漫腹膜炎）时重点讨论的微创路径。',
      patientReminders: [
        '记录支架置入日期、规格型号及每周顺畅排便天数，若大便突然变细、排便中断或出现鲜血便/剧烈下腹痛立即急诊。',
        '饮食需严格遵循低渣软食原则，避免粗纤维蔬菜、整粒坚果或柿子等易致支架粪石嵌塞的食物。',
        '严禁自行高压灌肠或使用强刺激性泻药，避免诱发支架段肠壁穿孔。'
      ],
      doctorQuestions: [
        '支架置入后目前计划何时复查腹平片/CT 或内镜评估通畅度？后续全身方案（如抗血管药物）与支架穿孔风险如何权衡？',
        '若出现大便变细或连续 48 小时无排便，应当直接联系哪位内镜值班医生或急诊通道？'
      ]
    },
    {
      key: 'SURGERY_STOMA',
      title: '外科松解/捷径吻合/肠造口',
      badge: '急诊兜底 · 解除绞窄',
      resourceGroup: 'surgery',
      pathAndPrinciple: '通过开腹或腹腔镜行粘连松解、梗阻近远端肠管旁路捷径吻合，或行转流性回肠/结肠造口，直接绕过或切除梗阻段并处理缺血坏死肠管。',
      tubeAndQol: '若行捷径吻合则无体外造口；若行肠造口需佩戴造口袋并学习造口护理，但可彻底解除梗阻痛吐；术后早期伴随切口恢复期。',
      nutritionAndTransit: '成功解除梗阻或转流后常可恢复经口进食；高位小肠造口可能出现高流量排泄（>1500 mL/天），需密切监测脱水与电解质。',
      complications: '吻合口漏、切口感染、腹腔粘连再发梗阻、造口脱垂/回缩或高流量造口所致肾前性脱水及低钾低钠。',
      reintervention: '单次手术旨在获得较长缓解期，但晚期腹膜广泛转移患者术后再梗阻或无法关瘘风险仍需术前充分沟通。',
      thresholdAndAccess: '各级三甲医院胃肠外科急诊均具备基本手术条件，但针对既往多次腹部手术或广泛肿瘤粘连的姑息手术，需经验丰富的胃肠外科团队评估。',
      whenConsider: '怀疑绞窄性肠梗阻/肠缺血/穿孔（急诊绝对指征），或局限性单一梗阻且体力状态（PS 评分）尚可耐受麻醉手术时由外科医生评估。',
      patientReminders: [
        '一旦出现剧烈持续腹痛、腹部发硬压痛反跳痛、高热寒战或呕吐粪臭物，立即送往具备急诊胃肠外科手术能力的医院。',
        '带齐既往手术记录、最近一次腹部增强 CT 胶片/二维码与用药清单，供急诊外科医生 30 秒判断手术指征。',
        '术后留置造口者每日记录造口 24h 排泄量与尿量，警惕高流量造口脱水。'
      ],
      doctorQuestions: [
        '结合最近一次增强 CT 与体格检查，当前是否存在局限性梗阻可考虑外科捷径吻合或造口？',
        '若发生急性绞窄或穿孔急诊入院，家属应在第一时间向急诊外科提供哪些关键既往手术与病理信息？'
      ]
    }
  ]

  var METRIC_GROUPS = [
    { key: 'bowel_transit_symptoms', title: '1. 排气排便与梗阻核心症状' },
    { key: 'decompression_drainage', title: '2. 胃肠减压 NG / PEG 引流监测' },
    { key: 'triad_symptom_meds', title: '3. 奥曲肽 / 止吐 / 激素三联打卡' },
    { key: 'oral_nutrition_tpn', title: '4. NPO / 流质试饮阶梯与肠外营养 TPN' },
    { key: 'pain_nausea_comfort', title: '5. 腹痛、恶心与居家舒适度' },
    { key: 'hydration_electrolytes', title: '6. 脱水监测与电解质/营养化验' },
    { key: 'inflammation_infection', title: '7. 炎症与感染警示化验' },
    { key: 'sems_imaging_patency', title: '8. 结肠支架 SEMS 通畅与影像随访' },
    { key: 'episodes_caregiver_qol', title: '9. 梗阻复发循环与照护负荷' }
  ]

  var METRIC_DEFS = [
    /* 组 1：排气排便与梗阻核心症状 */
    {
      key: 'BOWEL_TRANSIT_FLATUS_GRADE',
      title: '排气排便通过状态分级（0–3 级）',
      shortTitle: '排气排便分级',
      category: 'bowel_transit_symptoms',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#0f6b63',
      ctcaeTerm: null,
      note: '离散散点（0–3 级）：0=24h完全无排气无排便（核对红旗） · 1=仅少量间断排气无排便 · 2=排气通畅伴少量稀糊便 · 3=排气通畅且规律软便。'
    },
    {
      key: 'VOMITING_DISTENSION_GRADE',
      title: '呕吐与腹胀负荷分级（0–3 级）',
      shortTitle: '呕吐腹胀分级',
      category: 'bowel_transit_symptoms',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Vomiting',
      note: '离散散点（0–3 级）：0=无呕吐无明显腹胀 · 1=日呕吐1次或轻度餐后腹胀 · 2=日呕吐2–3次伴中度持续腹胀 · 3=日呕吐≥4次或粪臭样呕吐伴明显紧绷腹胀。'
    },
    {
      key: 'VOMITING_DAILY_COUNT',
      title: '每日呕吐次数',
      shortTitle: '每日呕吐次数',
      category: 'bowel_transit_symptoms',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d97706',
      ctcaeTerm: 'Vomiting',
      note: '照护者按日记录客观呕吐频次，同时在观察日志备注呕吐物颜色与气味原话。'
    },
    {
      key: 'ABDOMINAL_GIRTH_CM',
      title: '脐周腹围监测',
      shortTitle: '脐周腹围',
      category: 'bowel_transit_symptoms',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#475569',
      ctcaeTerm: 'Abdominal distension',
      note: '每日固定时间平卧经脐水平测量腹围，客观反映肠腔积气积液或腹水变化。'
    },

    /* 组 2：胃肠减压 NG / PEG 引流监测 */
    {
      key: 'NG_PEG_DRAINAGE_ML',
      title: '鼻胃管 NG / 减压 PEG 每日引流量',
      shortTitle: 'NG/PEG引流量',
      category: 'decompression_drainage',
      unit: 'mL/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0d9488',
      ctcaeTerm: null,
      note: '留置鼻胃管（NG）或姑息减压胃造瘘（Venting PEG）期间记录 24 小时引流总量；拔管后不填数值（留 NULL）。'
    },
    {
      key: 'STOMA_OUTPUT_ML',
      title: '转流造口 24 小时排泄量',
      shortTitle: '造口排泄量',
      category: 'decompression_drainage',
      unit: 'mL/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: '有回肠或结肠造口者记录 24 小时排泄量（警惕高流量造口脱水或骤减堵塞）；无造口者保持为空。'
    },
    {
      key: 'DRAINAGE_TUBE_PATENCY_RATE',
      title: '减压管路在位与通畅核对达标率',
      shortTitle: '管路通畅核对率',
      category: 'decompression_drainage',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#059669',
      ctcaeTerm: null,
      note: '外露刻度无移位、引流袋连接顺畅无折弯的班次核对比例；严禁居家自行高压冲管。'
    },

    /* 组 3：奥曲肽 / 止吐 / 激素三联打卡 */
    {
      key: 'OCTREOTIDE_ADHERENCE_PCT',
      title: '生长抑素类似物（奥曲肽等）医嘱执行率',
      shortTitle: '奥曲肽执行率',
      category: 'triad_symptom_meds',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1f7a8c',
      ctcaeTerm: null,
      note: '按处方医嘱时间完成皮下注射或缓释制剂打卡的比例，本台不提供加减量意见。'
    },
    {
      key: 'ANTIEMETIC_STEROID_ADHERENCE_PCT',
      title: '止吐与糖皮质激素医嘱联合打卡率',
      shortTitle: '止吐激素打卡率',
      category: 'triad_symptom_meds',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: null,
      note: '按处方原话记录氟哌啶醇/奥氮平及短期地塞米松打卡率；完全性机械性梗阻须遵医嘱避免促动力药。'
    },
    {
      key: 'RESCUE_MED_DAILY_COUNT',
      title: '每日爆发症状临时解救用药次数',
      shortTitle: '临时解救次数',
      category: 'triad_symptom_meds',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9c4221',
      ctcaeTerm: null,
      note: '记录按医嘱预案使用临时止吐、解痉或爆发痛解救药物的客观次数，供复诊医生评估控制平稳度。'
    },

    /* 组 4：NPO / 流质试饮阶梯与肠外营养 TPN */
    {
      key: 'ORAL_DIET_STEP_GRADE',
      title: '经口进食阶梯耐受分级（0–4 级）',
      shortTitle: '经口进食阶梯',
      category: 'oral_nutrition_tpn',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#7c3aed',
      ctcaeTerm: null,
      note: '离散散点（0–4 级）：0=禁食水NPO仅湿润口腔 · 1=润口/含冰或≤100mL清水试饮 · 2=清流质少量分次耐受 · 3=低渣半流质耐受 · 4=低渣软食耐受。'
    },
    {
      key: 'ORAL_FLUID_INTAKE_ML',
      title: '每日经口饮液总量',
      shortTitle: '经口饮液量',
      category: 'oral_nutrition_tpn',
      unit: 'mL/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0284c7',
      ctcaeTerm: null,
      note: '记录医嘱允许范围内每日实际经口摄入清水、米汤、澄清汤或口服补液量。'
    },
    {
      key: 'TPN_INFUSION_VOLUME_ML',
      title: '家庭肠外营养 TPN / 静脉补液输注量',
      shortTitle: 'TPN/静脉补液量',
      category: 'oral_nutrition_tpn',
      unit: 'mL/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2563eb',
      ctcaeTerm: null,
      note: '经 PICC/输液港或静脉按营养团队处方实际输注的液体体积，本台不计算营养配方。'
    },
    {
      key: 'BODY_WEIGHT_KG',
      title: '体重变化监测',
      shortTitle: '体重',
      category: 'oral_nutrition_tpn',
      unit: 'kg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: 'Weight loss',
      note: '同一台秤清晨空腹或固定时段测量体重，关注短期快速脱水掉秤或水钠潴留波动。'
    },

    /* 组 5：腹痛、恶心与居家舒适度 */
    {
      key: 'ABDOMINAL_PAIN_NRS',
      title: '腹痛数字评分记录（NRS 0–10）',
      shortTitle: '腹痛NRS',
      category: 'pain_nausea_comfort',
      unit: '分',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#dc2626',
      ctcaeTerm: 'Abdominal pain',
      note: '0 分无痛，10 分难以忍受；仅作患者自评数值记录，若突发持续剧痛或腹部发硬须立即急诊。'
    },
    {
      key: 'NAUSEA_INTENSITY_NRS',
      title: '恶心程度数字记录（NRS 0–10）',
      shortTitle: '恶心NRS',
      category: 'pain_nausea_comfort',
      unit: '分',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#ea580c',
      ctcaeTerm: 'Nausea',
      note: '0 分无恶心，10 分极重度持续恶心；反映抗分泌与止吐方案期间的主观舒适度变化。'
    },
    {
      key: 'COLIC_EPISODES_DAILY',
      title: '阵发性肠绞痛发作次数',
      shortTitle: '阵发绞痛次数',
      category: 'pain_nausea_comfort',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b45309',
      ctcaeTerm: null,
      note: '机械性梗阻常见阵发性痉挛性腹痛伴高调肠鸣，记录每日发作频次供解痉镇痛复诊参考。'
    },

    /* 组 6：脱水监测与电解质/营养化验 */
    {
      key: 'URINE_OUTPUT_24H_ML',
      title: '24 小时尿量监测',
      shortTitle: '24h尿量',
      category: 'hydration_electrolytes',
      unit: 'mL/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0891b2',
      ctcaeTerm: null,
      note: '居家禁食或呕吐引流期间观察肾脏灌注与补液平衡的重要客观指标（<500–800 mL/d 需及时反馈医生）。'
    },
    {
      key: 'SERUM_POTASSIUM_MMOL',
      title: '血清钾（K+）',
      shortTitle: '血清钾K+',
      category: 'hydration_electrolytes',
      unit: 'mmol/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'Hypokalemia',
      note: '常见参考范围 3.50–5.30 mmol/L；反复呕吐与胃肠减压易致低钾，而低钾又会加重肠麻痹。'
    },
    {
      key: 'SERUM_SODIUM_MMOL',
      title: '血清钠（Na+）',
      shortTitle: '血清钠Na+',
      category: 'hydration_electrolytes',
      unit: 'mmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3b82f6',
      ctcaeTerm: 'Hyponatremia',
      note: '常见参考范围 137.0–147.0 mmol/L；照抄化验单数值，辅助核对消化液丢失与补液状态。'
    },
    {
      key: 'SERUM_ALBUMIN_GL',
      title: '血清白蛋白（ALB）',
      shortTitle: '血清白蛋白',
      category: 'hydration_electrolytes',
      unit: 'g/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#16a34a',
      ctcaeTerm: 'Hypoalbuminemia',
      note: '常见参考范围 40.0–55.0 g/L；反映全身营养储备与肠壁水肿相关的胶体渗透压背景。'
    },

    /* 组 7：炎症与感染警示化验 */
    {
      key: 'CRP_LEVEL_MGL',
      title: 'C 反应蛋白（CRP）',
      shortTitle: 'C反应蛋白CRP',
      category: 'inflammation_infection',
      unit: 'mg/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#e11d48',
      ctcaeTerm: null,
      note: '常见参考范围 0–8.0 mg/L；照抄报告单原文，若伴发热腹痛陡升需警惕肠壁缺血或腹腔感染。'
    },
    {
      key: 'WBC_COUNT_10E9',
      title: '外周血白细胞计数（WBC）',
      shortTitle: '白细胞WBC',
      category: 'inflammation_infection',
      unit: '×10⁹/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#9f1239',
      ctcaeTerm: 'Leukocytosis',
      note: '常见参考范围 3.50–9.50 ×10⁹/L；照抄血常规报告数字，结合体温与腹部体征供医生核对。'
    },
    {
      key: 'PCT_LEVEL_NGML',
      title: '降钙素原（PCT）',
      shortTitle: '降钙素原PCT',
      category: 'inflammation_infection',
      unit: 'ng/mL',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#be123c',
      ctcaeTerm: null,
      note: '常见参考范围 <0.05–0.50 ng/mL；照抄报告单原文，肠道菌群移位或腹膜炎时常升高。'
    },

    /* 组 8：结肠支架 SEMS 通畅与影像随访 */
    {
      key: 'SEMS_STOOL_PASSAGE_DAYS',
      title: '结肠支架段近 7 日顺畅排便天数',
      shortTitle: '支架排便天数',
      category: 'sems_imaging_patency',
      unit: '天/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4f46e5',
      ctcaeTerm: null,
      note: '置入结肠自膨式金属支架（SEMS）患者记录近 7 天顺畅排便天数；若持续变细或骤减需联系内镜/外科复查。'
    },
    {
      key: 'CT_BOWEL_DILATION_MM',
      title: '腹部 CT 报告最大肠管扩张内径',
      shortTitle: 'CT肠管扩张径',
      category: 'sems_imaging_patency',
      unit: 'mm',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6366f1',
      ctcaeTerm: null,
      note: '严格照抄腹部 CT 报告原文记载的扩张小肠或近端结肠最大内径（mm），本台绝不自行量片或读片。'
    },

    /* 组 9：梗阻复发循环与照护负荷 */
    {
      key: 'EPISODE_FREE_DAYS_MONTH',
      title: '近 30 日居家无急诊/住院梗阻发作天数',
      shortTitle: '月度无发作天数',
      category: 'episodes_caregiver_qol',
      unit: '天/月',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#15803d',
      ctcaeTerm: null,
      note: '参考 SWOG S1316 临床研究「院外平稳天数」思路，客观统计近 30 天未因梗阻急性加重返院的天数。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT02270450',
      recordId: 'CTGOV:NCT02270450',
      title: 'SWOG S1316：晚期恶性肠梗阻（MBO）外科干预对比非手术药物姑息管理前瞻性比较研究',
      fullTitle: 'Prospective Comparative Effectiveness Trial for Malignant Bowel Obstruction (SWOG S1316)',
      conditions: ['Malignant Bowel Obstruction', 'Advanced Intra-Abdominal or Pelvic Cancer', 'Ovarian or Colorectal Neoplasm'],
      interventions: ['Surgical Management', 'Non-Surgical Medical Management (Somatostatin Analogue + Antiemetic + Corticosteroid)'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isMboSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT02270450'
    },
    {
      nctId: 'NCT01126879',
      recordId: 'CTGOV:NCT01126879',
      title: '奥曲肽联合地塞米松对比安慰剂联合地塞米松用于不可手术恶性肠梗阻呕吐缓解双盲对照研究',
      fullTitle: 'Double-Blind Randomized Controlled Trial of Octreotide and Dexamethasone in Inoperable Malignant Bowel Obstruction',
      conditions: ['Inoperable Malignant Bowel Obstruction', 'Intractable Vomiting', 'Peritoneal Carcinomatosis'],
      interventions: ['Parenteral Octreotide + Dexamethasone + Ranitidine', 'Placebo + Dexamethasone + Ranitidine'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isMboSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT01126879'
    },
    {
      nctId: 'NCT03468504',
      recordId: 'CTGOV:NCT03468504',
      title: '内镜下自膨式金属支架（SEMS）用于左侧结直肠恶性肠梗阻姑息减压与长期通畅随访研究',
      fullTitle: 'Self-Expandable Metal Stent (SEMS) Placement for Palliative Decompression in Left-Sided Malignant Colonic Obstruction',
      conditions: ['Malignant Colonic Obstruction', 'Colorectal Cancer', 'Colonic Stent Patency'],
      interventions: ['Endoscopic Uncovered/Covered Colonic SEMS', 'Decompressive Stoma Cohort'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isMboSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03468504'
    },
    {
      nctId: 'NCT03981146',
      recordId: 'CTGOV:NCT03981146',
      title: '经皮内镜姑息减压胃造瘘（Venting PEG）用于妇科及消化道肿瘤难治性恶性肠梗阻居家照护研究',
      fullTitle: 'Palliative Decompressive Percutaneous Endoscopic Gastrostomy (Venting PEG) in Refractory Malignant Bowel Obstruction',
      conditions: ['Malignant Bowel Obstruction', 'Ovarian Cancer', 'Gastric and Peritoneal Metastasis'],
      interventions: ['Decompressive Venting PEG Tube', 'Standard Nasogastric Tube Decompression'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isMboSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03981146'
    },
    {
      nctId: 'NCT00682552',
      recordId: 'CTGOV:NCT00682552',
      title: '缓释兰瑞肽（Lanreotide Autogel）治疗腹膜转移不可手术恶性消化道梗阻随机对照研究',
      fullTitle: 'Study of Lanreotide Autogel 30 mg in Patients With Inoperable Malignant Digestive Obstruction Due to Peritoneal Carcinomatosis',
      conditions: ['Malignant Bowel Obstruction', 'Peritoneal Carcinomatosis', 'Gastrointestinal Decompression'],
      interventions: ['Lanreotide Autogel Microparticles', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isMboSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT00682552'
    },
    {
      nctId: 'NCT03586921',
      recordId: 'CTGOV:NCT03586921',
      title: '不可手术恶性肠梗阻患者家庭肠外营养（Home TPN）与阶梯饮水耐受多中心观察登记研究',
      fullTitle: 'Home Parenteral Nutrition and Stepwise Oral Fluid Tolerance in Advanced Cancer Patients With Malignant Bowel Obstruction',
      conditions: ['Malignant Bowel Obstruction', 'Home Parenteral Nutrition', 'Cancer Cachexia'],
      interventions: ['Individualized Home TPN + Electrolyte Monitoring'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isMboSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03586921'
    }
  ]

  function mkLabs(seriesMap, orgDefault) {
    var out = []
    Object.keys(seriesMap).forEach(function (metricKey) {
      var def = null
      for (var i = 0; i < METRIC_DEFS.length; i++) if (METRIC_DEFS[i].key === metricKey) def = METRIC_DEFS[i]
      var pts = seriesMap[metricKey]
      pts.forEach(function (pt) {
        out.push({
          metricKey: metricKey,
          date: pt[0],
          value: pt[1],
          unit: def ? def.unit : '',
          carePhase: pt[2] || '随访期',
          method: pt[3] || '客观抄录',
          org: pt[4] || orgDefault,
          note: pt[5] || ''
        })
      })
    })
    return out
  }

  var PROFILE_A = {
    id: 'profile-a',
    name: '周淑芬（模拟档案 A）',
    gender: '女',
    ageYears: 62,
    reporterRole: '女儿周小琳（家属代记）',
    primaryTumorVerbatim: '高级别浆液性卵巢癌 IIIC 期术后复发伴广泛腹膜种植转移（病程 2 年 6 个月，病历原话）',
    mboSubtypeVerbatim: '多节段不全性小肠恶性梗阻（回肠多发肠袢扩张伴气液平面，MDT 会诊记录不宜外科切除或内镜支架）',
    tag: '62岁女 · 卵巢癌腹膜种植不全性小肠MBO · 女儿代记 · 三联打卡+家庭TPN',
    headline: '近 4 个月经历 2 次不全性小肠梗阻发作；住院短期鼻胃管 NG 减压（920→280 mL/d）后拔管，转居家奥曲肽+氟哌啶醇+短期地塞米松三联打卡与夜间 PICC 家庭 TPN，目前排气恢复（3级）、经口过渡至低渣半流质（3级）。',
    anchorDate: '2026-09-12',
    anchorLabel: '第2次不全性小肠MBO姑息减压起点',
    actionPlan: '出院医嘱原话：1. 居家按时执行奥曲肽 0.1mg q8h 皮下注射及止吐护胃方案，经 PICC 输注家庭肠外营养液并每周复查电解质（重点盯防血钾 <3.5 mmol/L）；2. 经口仅限医嘱允许的少量分次清流质/低渣半流质，餐后吐或胀立即暂停经口；3. 若出现剧烈持续腹痛、腹部发硬、发热 ≥38.5℃、呕吐粪臭样物或连续 >24 小时完全无排气排便伴腹胀加剧，立即携急诊交接卡赴急诊科。',
    carePrefsVerbatim: '母亲希望尽量在家住、在熟悉房间休息，最在意夜里不要反复吐醒、腹痛能压得住，不想长期插着鼻胃管。',
    dashKeys: ['BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'ORAL_DIET_STEP_GRADE', 'NG_PEG_DRAINAGE_ML'],
    isDemo: true,
    treatments: [
      {
        episodeCode: 'E-001',
        courseKind: 'mbo_episode',
        title: '首次不全性小肠梗阻住院保守缓解',
        placeText: '妇瘤科病房',
        startDate: '2026-07-18',
        endDate: '2026-07-26',
        regimenText: '禁食水 NPO + 短期鼻胃管减压 + 静脉补液纠偏低钾，第 6 天恢复排气排便拔管出院',
        summaryVerbatim: '首次呕吐伴脐周阵发绞痛入院，保守减压 8 天后缓解',
        cumulativeNote: '首次发作独立留痕',
        statusText: '已缓解',
        org: '华东示范肿瘤医院妇瘤科'
      },
      {
        episodeCode: 'E-002',
        courseKind: 'ng_peg_decompression',
        title: '第2次发作：鼻胃管NG减压（920→280mL拔管）',
        placeText: '急诊留观转姑息病房',
        startDate: '2026-09-12',
        endDate: '2026-09-29',
        regimenText: '14Fr 鼻胃管负压引流（920→560→280 mL/d，黄绿色转淡黄清亮），第 17 天夹管试饮耐受后遵医嘱拔除鼻胃管',
        summaryVerbatim: '第 2 次发作入院减压，MDT 评估多节段腹膜外压不宜手术，确立居家三联姑息方案',
        cumulativeNote: '累计留置 NG 17 天后拔管',
        statusText: '已完成拔管',
        org: '华东示范肿瘤医院姑息支持科'
      },
      {
        episodeCode: 'T-003',
        courseKind: 'triad_palliative',
        title: '奥曲肽+氟哌啶醇+短期激素三联对症维持',
        placeText: '居家姑息照护',
        startDate: '2026-09-14',
        endDate: null,
        regimenText: '奥曲肽注射液 0.1 mg q8h 皮下注射 + 氟哌啶醇片/滴剂止吐 + 地塞米松短期递减消水肿（医嘱注明停用甲氧氯普胺）',
        summaryVerbatim: '呕吐由每日 4 次降至 0 次，腹胀减轻，夜间能连续睡 6 小时',
        cumulativeNote: '医嘱打卡率 86%→96%',
        statusText: '进行中',
        org: '姑息支持门诊随访'
      },
      {
        episodeCode: 'N-004',
        courseKind: 'home_tpn_support',
        title: '夜间PICC家庭TPN与阶梯流质试饮',
        placeText: '居家营养护理',
        startDate: '2026-09-20',
        endDate: null,
        regimenText: '右上臂 PICC 夜间泵注全合一肠外营养液（1500→1200 mL/d），白天由润口逐步过渡至米汤、蒸蛋半流质少量多餐',
        summaryVerbatim: '体重企稳回升至 50.6 kg，血钾稳定在 4.0 mmol/L',
        cumulativeNote: '每周社区/门诊 PICC 冲封管换膜',
        statusText: '进行中',
        org: '临床营养科与安宁居家团队'
      }
    ],
    bowelSymptomLogs: [
      {
        loggedOn: '2026-09-12',
        bowelTransitFlatusGrade: 1,
        vomitingDistensionGrade: 3,
        vomitingDailyCount: 4,
        vomitusLookVerbatim: '黄绿色苦味胆汁样胃内容物，无粪臭、无血丝（原话）',
        flatusStateText: '仅晨起极少量排气',
        stoolStateText: '连续2天无排便',
        distensionSelfText: '中上腹明显胀满但按压尚软（家属记录）',
        abdominalGirthCm: 88.0,
        abdominalPainNrs: 6.5,
        nauseaIntensityNrs: 7.5,
        colicEpisodesDaily: 6,
        bodyTempC: 37.3,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '当日携既往病历赴急诊留观，留置鼻胃管减压并抽血查电解质/CRP'
      },
      {
        loggedOn: '2026-09-26',
        bowelTransitFlatusGrade: 1,
        vomitingDistensionGrade: 2,
        vomitingDailyCount: 2,
        vomitusLookVerbatim: '少量清亮胃液，无粪臭味（原话）',
        flatusStateText: '午后间断排气2–3次',
        stoolStateText: '无自主排便',
        distensionSelfText: '中度腹胀，引流后较前松软',
        abdominalGirthCm: 85.5,
        abdominalPainNrs: 4.0,
        nauseaIntensityNrs: 4.5,
        colicEpisodesDaily: 3,
        bodyTempC: 36.8,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '住院减压及三联用药第 2 周，准备尝试夹管润口'
      },
      {
        loggedOn: '2026-10-18',
        bowelTransitFlatusGrade: 2,
        vomitingDistensionGrade: 2,
        vomitingDailyCount: 1,
        vomitusLookVerbatim: '晚餐喝汤稍快后吐出少量米汤，无胆汁（原话）',
        flatusStateText: '每日排气通畅',
        stoolStateText: '隔日少量糊状便',
        distensionSelfText: '傍晚轻中度胀气，排气后缓解',
        abdominalGirthCm: 83.2,
        abdominalPainNrs: 3.0,
        nauseaIntensityNrs: 3.0,
        colicEpisodesDaily: 2,
        bodyTempC: 36.6,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '居家平稳观察，减慢饮汤速度后未再吐'
      },
      {
        loggedOn: '2026-11-08',
        bowelTransitFlatusGrade: 2,
        vomitingDistensionGrade: 1,
        vomitingDailyCount: 0,
        vomitusLookVerbatim: '全天无呕吐',
        flatusStateText: '排气顺畅',
        stoolStateText: '少量稀软便1次',
        distensionSelfText: '餐后轻度饱胀，半小时消退',
        abdominalGirthCm: 82.0,
        abdominalPainNrs: 2.0,
        nauseaIntensityNrs: 1.5,
        colicEpisodesDaily: 1,
        bodyTempC: 36.5,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '无急诊红旗体征，按期门诊复诊'
      },
      {
        loggedOn: '2026-11-26',
        bowelTransitFlatusGrade: 3,
        vomitingDistensionGrade: 1,
        vomitingDailyCount: 0,
        vomitusLookVerbatim: '全天无呕吐',
        flatusStateText: '排气通畅',
        stoolStateText: '黄色软便1次',
        distensionSelfText: '腹部平软，仅晚间轻微腹胀（原话）',
        abdominalGirthCm: 81.0,
        abdominalPainNrs: 1.5,
        nauseaIntensityNrs: 1.0,
        colicEpisodesDaily: 0,
        bodyTempC: 36.6,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '无红旗表现，继续按医嘱记录居家观察'
      }
    ],
    decompressionDrainLogs: [
      {
        loggedOn: '2026-09-13',
        drainRoute: '鼻胃管 NG（14Fr）',
        ngPegDrainageMl: 920,
        stomaOutputMl: null,
        drainColorVerbatim: '草绿色至黄绿色胆汁样液，偶见少量絮状胃内容物（护理单原文）',
        tubeExternalLenCm: 55.0,
        drainageTubePatencyRate: 95,
        tubeCareNoteVerbatim: '护士核对鼻翼固定胶贴完好，外露刻度 55 cm，负压盒引流顺畅',
        org: '华东示范肿瘤医院病房'
      },
      {
        loggedOn: '2026-09-20',
        drainRoute: '鼻胃管 NG（14Fr）',
        ngPegDrainageMl: 560,
        stomaOutputMl: null,
        drainColorVerbatim: '淡黄绿色清亮液体（护理单原文）',
        tubeExternalLenCm: 55.0,
        drainageTubePatencyRate: 100,
        tubeCareNoteVerbatim: '启用奥曲肽后引流量较前明显减少，管路固定在位',
        org: '华东示范肿瘤医院病房'
      },
      {
        loggedOn: '2026-09-28',
        drainRoute: '鼻胃管 NG（拔管前夹管评估）',
        ngPegDrainageMl: 280,
        stomaOutputMl: null,
        drainColorVerbatim: '淡黄色清亮胃液（护理单原文）',
        tubeExternalLenCm: 55.0,
        drainageTubePatencyRate: 100,
        tubeCareNoteVerbatim: '医生评估引流量 <300 mL/d 且间断夹管无呕吐，次日医嘱拔除鼻胃管',
        org: '华东示范肿瘤医院姑息支持科'
      }
    ],
    triadMedicationLogs: [
      {
        loggedOn: '2026-09-26',
        octreotideRegimenVerbatim: '醋酸奥曲肽注射液 0.1 mg q8h 上臂/大腿轮换皮下注射',
        octreotideAdherencePct: 86,
        antiemeticSteroidVerbatim: '氟哌啶醇 1 mg q12h + 地塞米松 4 mg qd 晨起静滴（住院短期）',
        antiemeticSteroidAdherencePct: 88,
        analgesicSpasmolyticVerbatim: '丁溴东莨菪碱按需 + 芬太尼透皮贴剂 25 μg/h q72h',
        rescueMedDailyCount: 3,
        prokineticCautionVerbatim: '医嘱特别标注：存在机械性小肠狭窄段，禁用甲氧氯普胺等促胃肠动力药',
        toleranceNoteVerbatim: '轻度口干，勤用棉签温水润唇缓解'
      },
      {
        loggedOn: '2026-10-18',
        octreotideRegimenVerbatim: '醋酸奥曲肽注射液 0.1 mg q8h 皮下注射（家属规范培训后执行）',
        octreotideAdherencePct: 92,
        antiemeticSteroidVerbatim: '奥氮平口崩片 2.5 mg qn + 地塞米松已按医嘱阶梯停用',
        antiemeticSteroidAdherencePct: 92,
        analgesicSpasmolyticVerbatim: '芬太尼透皮贴剂 25 μg/h q72h 外用',
        rescueMedDailyCount: 1,
        prokineticCautionVerbatim: '继续遵守禁用促动力药医嘱',
        toleranceNoteVerbatim: '夜间睡眠改善，注射部位无红肿硬结'
      },
      {
        loggedOn: '2026-11-26',
        octreotideRegimenVerbatim: '醋酸奥曲肽注射液 0.1 mg q8h 皮下注射（拟下次复诊咨询是否换长效微球）',
        octreotideAdherencePct: 96,
        antiemeticSteroidVerbatim: '奥氮平口崩片 2.5 mg qn 口服',
        antiemeticSteroidAdherencePct: 95,
        analgesicSpasmolyticVerbatim: '芬太尼透皮贴剂 25 μg/h q72h 外用',
        rescueMedDailyCount: 0,
        prokineticCautionVerbatim: '严格按处方原样执行，未自行加减药',
        toleranceNoteVerbatim: '耐受平稳，全周无临时止吐解救'
      }
    ],
    oralNutritionTpnLogs: [
      {
        loggedOn: '2026-09-12',
        oralDietStepGrade: 0,
        oralToleranceVerbatim: '严格禁食水（NPO），仅柠檬水棉签湿润口唇',
        oralFluidIntakeMl: 0,
        tpnAccessRoute: '右上臂 PICC 导管',
        tpnInfusionVolumeMl: 1500,
        bodyWeightKg: 49.8,
        nutritionOrderVerbatim: '住院营养科医嘱：全肠外营养 1500 mL/d 恒速泵注，补钾纠偏'
      },
      {
        loggedOn: '2026-09-26',
        oralDietStepGrade: 1,
        oralToleranceVerbatim: '含服少量碎冰片并试饮温水每次 15 mL，全天共 60 mL',
        oralFluidIntakeMl: 60,
        tpnAccessRoute: '右上臂 PICC 导管',
        tpnInfusionVolumeMl: 1500,
        bodyWeightKg: 49.5,
        nutritionOrderVerbatim: '医嘱允许拔管前小口清水润喉试饮（≤100 mL/d）'
      },
      {
        loggedOn: '2026-10-18',
        oralDietStepGrade: 2,
        oralToleranceVerbatim: '澄清米汤、过滤蔬菜清汤每次 50–80 mL 分 5 次慢饮，偶有轻微胀气',
        oralFluidIntakeMl: 320,
        tpnAccessRoute: '右上臂 PICC 夜间家庭泵注',
        tpnInfusionVolumeMl: 1350,
        bodyWeightKg: 50.1,
        nutritionOrderVerbatim: '营养门诊随访单原话：清流质少量多餐 + 夜间 12h 家庭肠外营养补充'
      },
      {
        loggedOn: '2026-11-26',
        oralDietStepGrade: 3,
        oralToleranceVerbatim: '嫩蒸蛋羹半碗、过滤藕粉与烂面汤分 5–6 餐进食，餐后无呕吐',
        oralFluidIntakeMl: 550,
        tpnAccessRoute: '右上臂 PICC 夜间家庭泵注',
        tpnInfusionVolumeMl: 1200,
        bodyWeightKg: 50.6,
        nutritionOrderVerbatim: '营养门诊原话：维持低渣半流质，严忌粗纤维茎叶菜、坚果及糯米年糕'
      }
    ],
    semsStentPatencyLogs: [],
    hydrationLabLogs: [
      { loggedOn: '2026-09-12', urineOutput24hMl: 950, serumPotassiumMmol: 3.30, serumSodiumMmol: 133.0, serumCreatinineUmol: 78, serumAlbuminGl: 32.0, org: '华东示范肿瘤医院急诊检验' },
      { loggedOn: '2026-10-18', urineOutput24hMl: 1280, serumPotassiumMmol: 3.85, serumSodiumMmol: 137.5, serumCreatinineUmol: 66, serumAlbuminGl: 33.6, org: '华东示范肿瘤医院门诊检验' },
      { loggedOn: '2026-11-26', urineOutput24hMl: 1450, serumPotassiumMmol: 4.02, serumSodiumMmol: 139.0, serumCreatinineUmol: 62, serumAlbuminGl: 34.8, org: '社区联合检验中心' }
    ],
    inflammationPanels: [
      { date: '2026-09-12', carePhase: '第2次发作急诊期', crpLevelMgl: 68.0, wbcCount10e9: 11.40, ancCount10e9: 8.92, pctLevelNgml: 0.38, org: '华东示范肿瘤医院急诊检验' },
      { date: '2026-09-26', carePhase: '减压缓解期', crpLevelMgl: 31.5, wbcCount10e9: 8.20, ancCount10e9: 5.80, pctLevelNgml: 0.16, org: '华东示范肿瘤医院住院复查' },
      { date: '2026-11-26', carePhase: '居家三联维持期', crpLevelMgl: 14.0, wbcCount10e9: 6.80, ancCount10e9: 4.45, pctLevelNgml: 0.08, org: '华东示范肿瘤医院门诊复查' }
    ],
    imagingCtLogs: [
      {
        examinedOn: '2026-09-12',
        examKind: '全腹盆腔增强 CT',
        ctBowelDilationMm: 42,
        transitionZoneVerbatim: '远端回肠及盆腔多处外压性狭窄移行带（报告原文）',
        findingVerbatim: '报告结论原文：腹膜及大网膜多发结节状增厚；中远段小肠多发肠袢扩张积液伴多发气液平面，最大扩张小肠内径约 42 mm；未见膈下游离气体，少量盆腔积液。',
        filmsLocationText: '医院电子云胶片二维码 + 家属文件袋第2格',
        org: '华东示范肿瘤医院影像科'
      },
      {
        examinedOn: '2026-11-08',
        examKind: '腹部立位平片 + 平扫 CT',
        ctBowelDilationMm: 31,
        transitionZoneVerbatim: '盆腔回肠受压段较前无明显新发闭袢（报告原文）',
        findingVerbatim: '报告结论原文：小肠积气积液较 2026-09-12 片有所减轻，扩张肠管最大内径约 31 mm，结肠框内可见少量气体影。',
        filmsLocationText: '手机电子胶片夹（周小琳保存）',
        org: '华东示范肿瘤医院门诊影像科'
      }
    ],
    careGoalQuestions: [
      { questionCode: 'Q-001', questionVerbatim: '母亲目前每日皮下打 3 针奥曲肽比较辛苦，现阶段是否适合评估转换为每月一次的缓释长效生长抑素制剂？', topicTag: '对症药物讨论', askedFlag: false, addedOn: '2026-11-20' },
      { questionCode: 'Q-002', questionVerbatim: '如果后续再次出现反复呕吐且不想重新插鼻胃管，姑息减压胃造瘘（Venting PEG）在腹膜种植情况下有条件做吗？', topicTag: '减压路径比较', askedFlag: false, addedOn: '2026-11-22' },
      { questionCode: 'Q-003', questionVerbatim: '夜间家庭 TPN 从 1500 mL 调到 1200 mL 后，电解质和肝功建议隔几周抽一次血？', topicTag: '居家营养监测', askedFlag: true, addedOn: '2026-11-08' }
    ],
    labs: mkLabs({
      BOWEL_TRANSIT_FLATUS_GRADE: [['2026-09-12', 1, '发作急性期'], ['2026-09-26', 1, 'NG减压期'], ['2026-10-18', 2, '流质过渡期'], ['2026-11-08', 2, '居家维持期'], ['2026-11-26', 3, '居家平稳期']],
      VOMITING_DISTENSION_GRADE: [['2026-09-12', 3, '发作急性期'], ['2026-09-26', 2, 'NG减压期'], ['2026-10-18', 2, '流质过渡期'], ['2026-11-08', 1, '居家维持期'], ['2026-11-26', 1, '居家平稳期']],
      VOMITING_DAILY_COUNT: [['2026-09-12', 4], ['2026-09-26', 2], ['2026-10-18', 1], ['2026-11-08', 0], ['2026-11-26', 0]],
      ABDOMINAL_GIRTH_CM: [['2026-09-12', 88.0], ['2026-09-26', 85.5], ['2026-10-18', 83.2], ['2026-11-08', 82.0], ['2026-11-26', 81.0]],
      NG_PEG_DRAINAGE_ML: [['2026-09-13', 920, 'NG置管初期'], ['2026-09-20', 560, '三联起效期'], ['2026-09-28', 280, '拔管前评估']],
      DRAINAGE_TUBE_PATENCY_RATE: [['2026-09-13', 95], ['2026-09-20', 100], ['2026-09-28', 100]],
      OCTREOTIDE_ADHERENCE_PCT: [['2026-09-16', 86], ['2026-09-26', 90], ['2026-10-18', 92], ['2026-11-08', 95], ['2026-11-26', 96]],
      ANTIEMETIC_STEROID_ADHERENCE_PCT: [['2026-09-16', 88], ['2026-09-26', 90], ['2026-10-18', 92], ['2026-11-08', 94], ['2026-11-26', 95]],
      RESCUE_MED_DAILY_COUNT: [['2026-09-12', 3], ['2026-09-26', 2], ['2026-10-18', 1], ['2026-11-08', 0], ['2026-11-26', 0]],
      ORAL_DIET_STEP_GRADE: [['2026-09-12', 0, '禁食水NPO'], ['2026-09-26', 1, '碎冰润口'], ['2026-10-18', 2, '清流质试饮'], ['2026-11-08', 2, '清流质稳定'], ['2026-11-26', 3, '低渣半流质']],
      ORAL_FLUID_INTAKE_ML: [['2026-09-12', 0], ['2026-09-26', 60], ['2026-10-18', 320], ['2026-11-08', 460], ['2026-11-26', 550]],
      TPN_INFUSION_VOLUME_ML: [['2026-09-12', 1500], ['2026-09-26', 1500], ['2026-10-18', 1350], ['2026-11-08', 1200], ['2026-11-26', 1200]],
      BODY_WEIGHT_KG: [['2026-09-12', 49.8], ['2026-09-26', 49.5], ['2026-10-18', 50.1], ['2026-11-08', 50.4], ['2026-11-26', 50.6]],
      ABDOMINAL_PAIN_NRS: [['2026-09-12', 6.5], ['2026-09-26', 4.0], ['2026-10-18', 3.0], ['2026-11-08', 2.0], ['2026-11-26', 1.5]],
      NAUSEA_INTENSITY_NRS: [['2026-09-12', 7.5], ['2026-09-26', 4.5], ['2026-10-18', 3.0], ['2026-11-08', 1.5], ['2026-11-26', 1.0]],
      COLIC_EPISODES_DAILY: [['2026-09-12', 6], ['2026-09-26', 3], ['2026-10-18', 2], ['2026-11-08', 1], ['2026-11-26', 0]],
      URINE_OUTPUT_24H_ML: [['2026-09-12', 950], ['2026-09-26', 1180], ['2026-10-18', 1280], ['2026-11-08', 1390], ['2026-11-26', 1450]],
      SERUM_POTASSIUM_MMOL: [['2026-09-12', 3.30], ['2026-09-26', 3.68], ['2026-10-18', 3.85], ['2026-11-08', 3.96], ['2026-11-26', 4.02]],
      SERUM_SODIUM_MMOL: [['2026-09-12', 133.0], ['2026-09-26', 136.0], ['2026-10-18', 137.5], ['2026-11-08', 138.2], ['2026-11-26', 139.0]],
      SERUM_ALBUMIN_GL: [['2026-09-12', 32.0], ['2026-09-26', 32.5], ['2026-10-18', 33.6], ['2026-11-08', 34.2], ['2026-11-26', 34.8]],
      CRP_LEVEL_MGL: [['2026-09-12', 68.0], ['2026-09-26', 31.5], ['2026-10-18', 21.0], ['2026-11-08', 16.5], ['2026-11-26', 14.0]],
      WBC_COUNT_10E9: [['2026-09-12', 11.40], ['2026-09-26', 8.20], ['2026-10-18', 7.45], ['2026-11-08', 7.10], ['2026-11-26', 6.80]],
      PCT_LEVEL_NGML: [['2026-09-12', 0.38], ['2026-09-26', 0.16], ['2026-10-18', 0.11], ['2026-11-08', 0.09], ['2026-11-26', 0.08]],
      CT_BOWEL_DILATION_MM: [['2026-09-12', 42], ['2026-11-08', 31]],
      EPISODE_FREE_DAYS_MONTH: [['2026-09-30', 13], ['2026-10-31', 30], ['2026-11-26', 30]]
    }, '华东示范肿瘤医院 / 家属自录'),
    meds: [
      { name: '醋酸奥曲肽注射液', schedule: '0.1 mg 每 8 小时 1 次（q8h）皮下注射（处方原文）', since: '2026-09-14', note: '冷藏保存，上臂/大腿外侧轮换注射' },
      { name: '奥氮平口崩片', schedule: '2.5 mg 每晚睡前 1 次舌下含服（处方原文）', since: '2026-10-02', note: '止吐及助眠对症' },
      { name: '芬太尼透皮贴剂', schedule: '25 μg/h 每 72 小时更换 1 贴（处方原文）', since: '2026-09-15', note: '发热时须联系医生防止吸收加速' },
      { name: '全合一肠外营养液（个体化配方）', schedule: '1200 mL 每晚经 PICC 输液泵 12 小时匀速滴注（处方原文）', since: '2026-09-20', note: '营养科调配处方' }
    ],
    visitPrep: [
      { kind: 'question', content: '目前每日 3 次皮下注射奥曲肽控制无呕吐已满 4 周，下阶段能否评估换用每月 1 次缓释微球？', sourceRef: '奥曲肽打卡记录', addedOn: '2026-11-20', answeredOn: null, selectedForExport: true },
      { kind: 'question', content: '已能耐受每日半碗嫩蒸蛋羹和米汤，是否维持当前低渣半流质，哪些食物绝对不能碰？', sourceRef: '经口进食阶梯 3 级', addedOn: '2026-11-24', answeredOn: null, selectedForExport: true },
      { kind: 'checklist', content: '复诊随身携带近 2 周排便/饮液/尿量表、PICC 维护手册及 11 月腹部平扫 CT 云胶片', sourceRef: '交接清单', addedOn: '2026-11-25', answeredOn: null, selectedForExport: true }
    ],
    feelings: [
      {
        kind: 'caregiver_stress',
        notedOn: '2026-11-19',
        topic: '夜里听见母亲翻身还是会猛醒担心她又吐（私密随记）',
        body: '虽然拔掉胃管这一个月妈妈没再吐过，但我半夜听见她咳嗽一声还是会立刻惊醒。这些照护焦虑只留在我们母女私密本里，导出给医生的单子只放客观数据。',
        author: '女儿周小琳',
        private: true
      }
    ],
    reports: [
      { reportKey: 'R-A01', title: '2026-09-12 全腹盆腔增强 CT 报告', kind: '腹部增强 CT', reportedOn: '2026-09-12', sourceState: '原件已登记', keyFinding: '腹膜多发种植结节；中远段小肠多发肠袢扩张伴气液平面（最大径 42 mm），未见穿孔征象。' },
      { reportKey: 'R-A02', title: '2026-09-30 姑息支持科出院小结', kind: '住院出院小结', reportedOn: '2026-09-30', sourceState: '原件已登记', keyFinding: '留置鼻胃管减压 17 天后夹管拔除，确立奥曲肽+止吐三联及 PICC 家庭肠外营养随访计划。' },
      { reportKey: 'R-A03', title: '2026-11-08 门诊腹部立位平片与复查 CT', kind: '影像复查报告', reportedOn: '2026-11-08', sourceState: '原件已登记', keyFinding: '小肠积气积液较前减轻，最大扩张肠管内径约 31 mm，结肠框内见少量气体。' }
    ],
    docs: [
      { name: '2026-09-30_卵巢癌合并MBO姑息支持科出院小结.pdf', docType: '出院小结原件', docDate: '2026-09-30', state: '已登记' },
      { name: '2026-11-08_腹部平扫CT报告与电子胶片码.png', docType: '影像报告原件', docDate: '2026-11-08', state: '已核对' },
      { name: '2026-11-26_电解质血钾与CRP门诊化验单.pdf', docType: '化验单原件', docDate: '2026-11-26', state: '已登记' }
    ],
    hospitals: [
      { name: '华东示范肿瘤医院', dept: '妇瘤内科 / 肿瘤姑息支持科 / 临床营养门诊', contact: '周三上午姑息联合门诊 · 急诊绿色通道 24h' },
      { name: '静安社区卫生服务中心安宁居家护理站', dept: 'PICC 导管维护与居家上门随访', contact: '每周二上午上门冲封管换膜' }
    ],
    emergencyHospitals: [
      {
        id: 'hosp-a-1',
        rank: 1,
        modalityGroup: 'palliative',
        name: '华东示范肿瘤医院（姑息与营养联合中心）',
        dept: '肿瘤姑息支持科 / 临床营养与日间输液中心',
        doctor: '林主任（MBO 三联控症与居家 TPN 团队）',
        phone: '021-6000-1120',
        address: '住院部 6 楼姑息病房（距家 20 分钟车程）',
        greenChannel: '24h 姑息急诊绿色通道 · PICC 维护与 TPN 处方',
        capabilities: ['奥曲肽/止吐/激素三联', '家庭 TPN 与电解质纠偏'],
        capabilityVerified: true,
        note: '主诊团队所在院区，掌握全部卵巢癌腹膜转移及既往减压病史'
      },
      {
        id: 'hosp-a-2',
        rank: 2,
        modalityGroup: 'peg_tpn',
        name: '华东示范综合医院（介入与消化营养科）',
        dept: '消化内镜与介入营养通路组 / 急诊留观室',
        doctor: '张副主任医师（PEG-J 减压置管专家）',
        phone: '021-6000-2120',
        address: '门急诊楼 2 楼内镜介入区（距家 28 分钟车程）',
        greenChannel: '急诊鼻胃管/PEG-J 评估与置管通道',
        capabilities: ['NG 置管减压', '姑息减压 PEG/PEG-J'],
        capabilityVerified: true,
        note: '若三联保守无法压住呕吐、需长期居家减压时优先对接'
      },
      {
        id: 'hosp-a-3',
        rank: 3,
        modalityGroup: 'surgery',
        name: '市第一示范医院（急诊胃肠外科）',
        dept: '胃肠外科急诊抢救区',
        doctor: '急诊胃肠外科值班二线团队',
        phone: '021-6000-3120',
        address: '急诊楼 1 楼创伤与急腹症抢救区（距家 15 分钟）',
        greenChannel: '24h 急腹症/绞窄穿孔急诊 CT 与手术绿道',
        capabilities: ['24h 急诊剖腹探查', '绞窄减压/造口'],
        capabilityVerified: true,
        note: '出现剧烈腹痛、腹部发硬压痛反跳痛或高热粪臭呕吐时就近急诊兜底'
      }
    ],
    savedTrials: [
      {
        nctId: 'NCT01126879',
        recordId: 'CTGOV:NCT01126879',
        tierLabel: '字段都对得上',
        matchedCount: 3,
        checkedCount: 3,
        unknownCount: 1,
        statusNote: 'COMPLETED（登记状态，未核实）'
      },
      {
        nctId: 'NCT03981146',
        recordId: 'CTGOV:NCT03981146',
        tierLabel: '字段都对得上',
        matchedCount: 3,
        checkedCount: 3,
        unknownCount: 1,
        statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）'
      }
    ]
  }

  var PROFILE_B = {
    id: 'profile-b',
    name: '陈志远（模拟档案 B）',
    gender: '男',
    ageYears: 68,
    reporterRole: '本人 + 老伴刘阿姨共同记录',
    primaryTumorVerbatim: '乙状结肠中分化腺癌伴肝双叶多发转移（RAS 突变型，病程 1 年 8 个月，病历原话）',
    mboSubtypeVerbatim: '左侧乙状结肠恶性梗阻内镜自膨式金属支架（SEMS 22×90mm）置入术后 10 个月，近 3 周支架近端肠管再扩张预警',
    tag: '68岁男 · 乙状结肠癌SEMS支架术后10个月 · 本人+老伴记录 · 支架再梗阻预警',
    headline: '10 个月前因急性左半结肠梗阻按 ESGE 路径置入金属支架（SEMS）缓解；近 3 周顺畅排便由每周 6 天降至 2 天、大便变细伴呕吐腹胀回升（腹围 86→94 cm，CT 近端结肠扩张 54→62 mm），已预约内镜与外科复诊平列讨论二次套叠支架或减压方案。',
    anchorDate: '2026-01-28',
    anchorLabel: '乙状结肠SEMS金属支架置入起点',
    actionPlan: '内镜与肿瘤内科随访医嘱原话：1. 近期大便变细、支架近端扩张加重期间暂停固体及粗纤维饮食，改为医嘱下少量清流质润口并配合门诊静脉补液纠偏低钾；2. 严禁自行使用强刺激性泻药或灌肠（防支架移位/结肠穿孔）；3. 一旦出现突发刀割样剧烈腹痛、腹部板状发硬、鲜血便、高热寒战或呕吐粪臭样液体，立即拨打 120 急诊排除支架相关穿孔或绞窄闭袢梗阻。',
    carePrefsVerbatim: '尽量少长期住院，只要能自己下床在客厅走几步、保持头脑清醒和家人说话，希望能优先选择创伤小、恢复快的方式。',
    dashKeys: ['BOWEL_TRANSIT_FLATUS_GRADE', 'VOMITING_DISTENSION_GRADE', 'SEMS_STOOL_PASSAGE_DAYS', 'CT_BOWEL_DILATION_MM'],
    isDemo: true,
    treatments: [
      {
        episodeCode: 'E-101',
        courseKind: 'sems_colonic_stent',
        title: '首次左半结肠完全梗阻：急诊内镜置入SEMS金属支架',
        placeText: '消化内镜中心 / 胃肠外科',
        startDate: '2026-01-28',
        endDate: '2026-02-05',
        regimenText: '结肠镜联合 X 线透视下于乙状结肠狭窄段置入未覆膜自膨式金属支架（USEMS 22×90 mm），术后当日大量排气排便解除急性梗阻',
        summaryVerbatim: '置架后腹胀迅速消退，顺利衔接全身抗肿瘤二线治疗',
        cumulativeNote: 'SEMS 22×90 mm 在位',
        statusText: '已完成置入',
        org: '华南示范大学附属医院消化内镜中心'
      },
      {
        episodeCode: 'E-102',
        courseKind: 'mbo_episode',
        title: '春季短暂粪块嵌顿不全梗阻（低压温盐水内镜疏通）',
        placeText: '急诊与内镜门诊',
        startDate: '2026-06-16',
        endDate: '2026-06-20',
        regimenText: '进食竹笋后排便中断 2 天，内镜复查见支架腔内粪石嵌顿予内镜下清理，调整聚乙二醇缓泻软化大便医嘱',
        summaryVerbatim: '非肿瘤长入，清理后恢复每日软便',
        cumulativeNote: '第 2 次独立发作事件',
        statusText: '已缓解',
        org: '华南示范大学附属医院消化内镜中心'
      },
      {
        episodeCode: 'E-103',
        courseKind: 'mbo_episode',
        title: '近3周支架段肿瘤内生再狭窄不全梗阻预警',
        placeText: '急诊补液 + 居家严密观察',
        startDate: '2026-11-08',
        endDate: null,
        regimenText: '排便呈铅笔样变细至数日无便，伴恶心呕吐 2–3 次/日；急诊增强 CT 示支架在位但腔内软组织影增厚、近端降结肠扩张至 62 mm，予静脉补液止吐并预约下周二多学科复诊',
        summaryVerbatim: '第三次发作进行中，严密盯防闭袢穿孔红旗',
        cumulativeNote: '待 MDT 讨论二次支架 vs 转流造口/减压',
        statusText: '进行中',
        org: '华南示范大学附属医院急诊与肿瘤科'
      },
      {
        episodeCode: 'T-104',
        courseKind: 'triad_palliative',
        title: '日间急诊静脉补液纠钾+止吐解痉对症过渡',
        placeText: '日间输液室 + 居家',
        startDate: '2026-11-10',
        endDate: null,
        regimenText: '日间静脉补液 1000 mL（含氯化钾）+ 昂丹司琼/氟哌啶醇止吐 + 间苯三酚解痉，经口降级为少量温水与澄清补液盐试饮',
        summaryVerbatim: '等待内镜评估期间控制呕吐与脱水',
        cumulativeNote: '临时解救 2–3 次/日',
        statusText: '进行中',
        org: '华南示范大学附属医院日间治疗室'
      }
    ],
    bowelSymptomLogs: [
      {
        loggedOn: '2026-02-15',
        bowelTransitFlatusGrade: 3,
        vomitingDistensionGrade: 0,
        vomitingDailyCount: 0,
        vomitusLookVerbatim: '无呕吐',
        flatusStateText: '每日排气顺畅',
        stoolStateText: '每日黄褐软便1–2次',
        distensionSelfText: '无腹胀（本人记录）',
        abdominalGirthCm: 86.0,
        abdominalPainNrs: 1.0,
        nauseaIntensityNrs: 0.0,
        colicEpisodesDaily: 0,
        bodyTempC: 36.5,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: 'SEMS 支架置入后满半月，通畅平稳'
      },
      {
        loggedOn: '2026-06-20',
        bowelTransitFlatusGrade: 3,
        vomitingDistensionGrade: 0,
        vomitingDailyCount: 0,
        vomitusLookVerbatim: '无呕吐',
        flatusStateText: '排气通畅',
        stoolStateText: '内镜疏通粪块后恢复软便',
        distensionSelfText: '轻度胀气已消退',
        abdominalGirthCm: 86.8,
        abdominalPainNrs: 1.5,
        nauseaIntensityNrs: 0.5,
        colicEpisodesDaily: 0,
        bodyTempC: 36.6,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '内镜清理粪块后出院随访'
      },
      {
        loggedOn: '2026-10-12',
        bowelTransitFlatusGrade: 2,
        vomitingDistensionGrade: 1,
        vomitingDailyCount: 0,
        vomitusLookVerbatim: '无呕吐，偶有餐后反胃嗳气',
        flatusStateText: '有排气但较前费力',
        stoolStateText: '大便变细呈条带状，每2天1次',
        distensionSelfText: '左下腹与脐周轻度胀感（本人自述）',
        abdominalGirthCm: 89.2,
        abdominalPainNrs: 2.5,
        nauseaIntensityNrs: 2.0,
        colicEpisodesDaily: 2,
        bodyTempC: 36.7,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '提前联系门诊开具腹部增强 CT 复查单'
      },
      {
        loggedOn: '2026-11-10',
        bowelTransitFlatusGrade: 2,
        vomitingDistensionGrade: 2,
        vomitingDailyCount: 2,
        vomitusLookVerbatim: '吐出胃内容物及黄绿苦水，无粪臭、无鲜血（老伴记录）',
        flatusStateText: '间断少量排气',
        stoolStateText: '仅排出极少量稀水样便（警惕假性腹泻/支架不全阻塞）',
        distensionSelfText: '中下腹中度鼓胀，阵发肠鸣音亢进',
        abdominalGirthCm: 92.0,
        abdominalPainNrs: 4.5,
        nauseaIntensityNrs: 5.5,
        colicEpisodesDaily: 4,
        bodyTempC: 37.1,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '当日赴急诊查 CT 与电解质，启动静脉补液并降级经口饮食'
      },
      {
        loggedOn: '2026-11-25',
        bowelTransitFlatusGrade: 1,
        vomitingDistensionGrade: 2,
        vomitingDailyCount: 3,
        vomitusLookVerbatim: '黄绿色胆汁样液 3 次，暂未见粪臭样物（老伴核对）',
        flatusStateText: '仅有微弱排气，近36小时无成形排便',
        stoolStateText: '无排便',
        distensionSelfText: '腹部明显膨隆（94 cm），目前按压无反跳痛但胀痛明显',
        abdominalGirthCm: 94.0,
        abdominalPainNrs: 5.5,
        nauseaIntensityNrs: 6.5,
        colicEpisodesDaily: 5,
        bodyTempC: 37.4,
        peritonealSignFlag: false,
        fecaloidVomitFlag: false,
        redflagActionVerbatim: '已备妥急诊交接卡放门口玄关，联系内镜中心加急安排评估；若腹痛加剧或发热即刻 120'
      }
    ],
    decompressionDrainLogs: [
      {
        loggedOn: '2026-11-25',
        drainRoute: '暂未留置鼻胃管 NG（待内镜/外科复诊评估）',
        ngPegDrainageMl: null,
        stomaOutputMl: null,
        drainColorVerbatim: '当前无外置引流管及造口；记录呕吐物为黄绿胆汁样液',
        tubeExternalLenCm: null,
        drainageTubePatencyRate: null,
        tubeCareNoteVerbatim: '复诊待讨论：若不宜二次置入结肠支架，比较短期 NG 减压、姑息减压 PEG 或横结肠造口',
        org: '居家记录'
      }
    ],
    triadMedicationLogs: [
      {
        loggedOn: '2026-11-10',
        octreotideRegimenVerbatim: '暂未开具奥曲肽（待下周二肿瘤姑息门诊评估是否加用）',
        octreotideAdherencePct: null,
        antiemeticSteroidVerbatim: '盐酸昂丹司琼 8 mg 静滴（日间输液室）+ 氟哌啶醇片 1 mg bid 口服',
        antiemeticSteroidAdherencePct: 90,
        analgesicSpasmolyticVerbatim: '间苯三酚注射液 80 mg 日间静滴解痉 + 羟考酮缓释片 10 mg q12h',
        rescueMedDailyCount: 2,
        prokineticCautionVerbatim: '急诊医嘱红线：左半结肠支架段不全梗阻期间严禁使用刺激性泻药、灌肠及甲氧氯普胺',
        toleranceNoteVerbatim: '日间输液后痉挛痛减轻，傍晚仍有恶心'
      },
      {
        loggedOn: '2026-11-25',
        octreotideRegimenVerbatim: '待门诊医师评估是否联合生长抑素类似物及短期地塞米松减轻支架端水肿',
        octreotideAdherencePct: null,
        antiemeticSteroidVerbatim: '盐酸昂丹司琼静滴 + 氟哌啶醇片按医嘱服用',
        antiemeticSteroidAdherencePct: 92,
        analgesicSpasmolyticVerbatim: '间苯三酚解痉 + 氨酚羟考酮临时解救',
        rescueMedDailyCount: 3,
        prokineticCautionVerbatim: '严格未自行使用开塞露或泻药灌肠',
        toleranceNoteVerbatim: '口干明显，用温水棉签湿润'
      }
    ],
    oralNutritionTpnLogs: [
      {
        loggedOn: '2026-02-15',
        oralDietStepGrade: 3,
        oralToleranceVerbatim: '支架通畅期耐受烂面条、鱼肉泥、蒸水蛋与冬瓜汤',
        oralFluidIntakeMl: 1250,
        tpnAccessRoute: '无静脉营养',
        tpnInfusionVolumeMl: 0,
        bodyWeightKg: 66.5,
        nutritionOrderVerbatim: '内镜术后医嘱：长期低渣少纤维软食，避免金针菇、竹笋、芹菜、带籽水果防堵架'
      },
      {
        loggedOn: '2026-10-12',
        oralDietStepGrade: 2,
        oralToleranceVerbatim: '大便变细后主动按医嘱降为米汤、无渣肉汤与肠内营养清流质粉剂',
        oralFluidIntakeMl: 850,
        tpnAccessRoute: '无静脉营养',
        tpnInfusionVolumeMl: 0,
        bodyWeightKg: 64.6,
        nutritionOrderVerbatim: '门诊医嘱：全流质无渣饮食观察排便口径'
      },
      {
        loggedOn: '2026-11-25',
        oralDietStepGrade: 1,
        oralToleranceVerbatim: '仅分次小口试饮温水与口服补液盐共 260 mL，进半流质即吐',
        oralFluidIntakeMl: 260,
        tpnAccessRoute: '日间急诊/门诊静脉补液（锁骨下输液港 PORT）',
        tpnInfusionVolumeMl: 1000,
        bodyWeightKg: 62.4,
        nutritionOrderVerbatim: '急诊医嘱：暂停固体及稠流食，经输液港每日补液 1000 mL 并补钾'
      }
    ],
    semsStentPatencyLogs: [
      {
        loggedOn: '2026-02-15',
        placedOn: '2026-01-28',
        anatomicalSiteVerbatim: '乙状结肠距肛缘 18–24 cm 环周狭窄段（内镜报告原文）',
        stentSpecVerbatim: '未覆膜自膨式镍钛合金结肠支架（USEMS 22×90 mm）1 枚',
        semsStoolPassageDays: 6,
        stoolCaliberNoteVerbatim: '黄色成形软便，粗细接近正常，无肉眼便血',
        reobstructionAlertVerbatim: '通畅良好，遵守无粗纤维软食医嘱',
        plannedReviewOn: '2026-05-01',
        org: '华南示范大学附属医院消化内镜中心'
      },
      {
        loggedOn: '2026-10-12',
        placedOn: '2026-01-28',
        anatomicalSiteVerbatim: '乙状结肠 SEMS 支架段（置入后第 257 天）',
        stentSpecVerbatim: 'USEMS 22×90 mm 在位',
        semsStoolPassageDays: 4,
        stoolCaliberNoteVerbatim: '大便变细如手指/铅笔状，排便时间延长，纸擦偶见暗红血丝',
        reobstructionAlertVerbatim: '警惕肿瘤向未覆膜网眼内生长（tumor ingrowth）致再狭窄，预约增强 CT',
        plannedReviewOn: '2026-11-10',
        org: '消化内镜随访门诊'
      },
      {
        loggedOn: '2026-11-25',
        placedOn: '2026-01-28',
        anatomicalSiteVerbatim: '乙状结肠 SEMS 支架段（置入后第 301 天）',
        stentSpecVerbatim: 'USEMS 22×90 mm 在位，腔内再狭窄',
        semsStoolPassageDays: 2,
        stoolCaliberNoteVerbatim: '近 7 天仅前两天排出少量稀水便，后 36 小时无排便',
        reobstructionAlertVerbatim: 'CT 示支架近端结肠扩张至 62 mm（警惕盲肠/近端结肠高压红旗），已加急预约内镜与胃肠外科评估支架内再套支架（stent-in-stent）或造口减压',
        plannedReviewOn: '2026-12-01',
        org: '华南示范大学附属医院消化内镜中心'
      }
    ],
    hydrationLabLogs: [
      { loggedOn: '2026-06-20', urineOutput24hMl: 1550, serumPotassiumMmol: 4.12, serumSodiumMmol: 140.0, serumCreatinineUmol: 74, serumAlbuminGl: 36.5, org: '华南示范大学附属医院门诊检验' },
      { loggedOn: '2026-11-10', urineOutput24hMl: 1020, serumPotassiumMmol: 3.52, serumSodiumMmol: 135.5, serumCreatinineUmol: 88, serumAlbuminGl: 33.0, org: '华南示范大学附属医院急诊检验' },
      { loggedOn: '2026-11-25', urineOutput24hMl: 880, serumPotassiumMmol: 3.40, serumSodiumMmol: 134.0, serumCreatinineUmol: 96, serumAlbuminGl: 31.2, org: '华南示范大学附属医院急诊复查' }
    ],
    inflammationPanels: [
      { date: '2026-02-15', carePhase: 'SEMS置入缓解期', crpLevelMgl: 18.0, wbcCount10e9: 6.90, ancCount10e9: 4.60, pctLevelNgml: 0.06, org: '华南示范大学附属医院门诊检验' },
      { date: '2026-11-10', carePhase: '再狭窄初现期', crpLevelMgl: 39.0, wbcCount10e9: 9.40, ancCount10e9: 7.15, pctLevelNgml: 0.19, org: '华南示范大学附属医院急诊检验' },
      { date: '2026-11-25', carePhase: '再梗阻预警期', crpLevelMgl: 52.0, wbcCount10e9: 10.60, ancCount10e9: 8.30, pctLevelNgml: 0.29, org: '华南示范大学附属医院急诊复查' }
    ],
    imagingCtLogs: [
      {
        examinedOn: '2026-02-15',
        examKind: '全腹部增强 CT（支架术后基线）',
        ctBowelDilationMm: 36,
        transitionZoneVerbatim: '乙状结肠金属支架在位，展开良好，管腔通畅（报告原文）',
        findingVerbatim: '报告结论原文：乙状结肠支架置入术后改变，近端结肠积气较术前显著回缩（最大内径约 36 mm）；肝双叶多发转移灶同前。',
        filmsLocationText: '医院影像云 + 书房蓝色病历夹',
        org: '华南示范大学附属医院影像科'
      },
      {
        examinedOn: '2026-11-10',
        examKind: '全腹部增强 CT',
        ctBowelDilationMm: 54,
        transitionZoneVerbatim: '乙状结肠金属支架在位，支架中段见软组织影向腔内填充狭窄（报告原文）',
        findingVerbatim: '报告结论原文：乙状结肠支架段管腔变窄，近端降结肠及横结肠扩张积液伴气液平面，最大扩张结肠横径约 54 mm；未见腹腔游离气体。',
        filmsLocationText: '手机微信电子云胶片链接',
        org: '华南示范大学附属医院急诊影像科'
      },
      {
        examinedOn: '2026-11-25',
        examKind: '急诊腹部平扫 CT',
        ctBowelDilationMm: 62,
        transitionZoneVerbatim: '乙状结肠支架近端降结肠及盲肠扩张较 11-10 进一步加重（报告原文）',
        findingVerbatim: '报告结论原文：乙状结肠金属支架在位伴腔内狭窄；近端结肠明显扩张伴液平，最大结肠内径约 62 mm，远端直肠少气；暂未见明确游离气体影，请结合临床严密随诊。',
        filmsLocationText: '急诊胶片袋（玄关急诊包内）',
        org: '华南示范大学附属医院急诊影像科'
      }
    ],
    careGoalQuestions: [
      { questionCode: 'Q-101', questionVerbatim: '原乙状结肠金属支架置入已 10 个月出现腔内再狭窄，目前条件还能做内镜下「支架内套支架（stent-in-stent）」吗，与横结肠造口相比各自风险是什么？', topicTag: '支架再狭窄方案平列讨论', askedFlag: false, addedOn: '2026-11-25' },
      { questionCode: 'Q-102', questionVerbatim: 'CT 写近端结肠最大径 62 mm，在等待内镜处理这几天，出现什么表现说明有穿孔危险必须立刻叫救护车？', topicTag: '急诊红旗确认', askedFlag: false, addedOn: '2026-11-25' },
      { questionCode: 'Q-103', questionVerbatim: '等待干预期间能否通过胸部输液港（PORT）临时安排全肠外营养，避免体重继续快速下降？', topicTag: '输液港营养过渡', askedFlag: false, addedOn: '2026-11-24' },
      { questionCode: 'Q-104', questionVerbatim: '之前是否用过贝伐珠单抗对再次放置结肠金属支架的穿孔风险有没有影响？（需请肿瘤内科与内镜医生联合核对病历）', topicTag: '既往抗血管药物核对', askedFlag: true, addedOn: '2026-11-12' }
    ],
    labs: mkLabs({
      BOWEL_TRANSIT_FLATUS_GRADE: [['2026-02-15', 3, '支架通畅期'], ['2026-06-20', 3, '内镜疏通后'], ['2026-10-12', 2, '排便变细期'], ['2026-11-10', 2, '再狭窄初现'], ['2026-11-25', 1, '再梗阻预警']],
      VOMITING_DISTENSION_GRADE: [['2026-02-15', 0, '支架通畅期'], ['2026-06-20', 0, '内镜疏通后'], ['2026-10-12', 1, '排便变细期'], ['2026-11-10', 2, '再狭窄初现'], ['2026-11-25', 2, '再梗阻预警']],
      VOMITING_DAILY_COUNT: [['2026-02-15', 0], ['2026-06-20', 0], ['2026-10-12', 0], ['2026-11-10', 2], ['2026-11-25', 3]],
      ABDOMINAL_GIRTH_CM: [['2026-02-15', 86.0], ['2026-06-20', 86.8], ['2026-10-12', 89.2], ['2026-11-10', 92.0], ['2026-11-25', 94.0]],
      ANTIEMETIC_STEROID_ADHERENCE_PCT: [['2026-10-12', 85], ['2026-11-10', 90], ['2026-11-25', 92]],
      RESCUE_MED_DAILY_COUNT: [['2026-02-15', 0], ['2026-06-20', 0], ['2026-10-12', 1], ['2026-11-10', 2], ['2026-11-25', 3]],
      ORAL_DIET_STEP_GRADE: [['2026-02-15', 3, '低渣软食'], ['2026-06-20', 3, '低渣软食'], ['2026-10-12', 2, '无渣清流质'], ['2026-11-10', 2, '清流质减量'], ['2026-11-25', 1, '少量温水试饮']],
      ORAL_FLUID_INTAKE_ML: [['2026-02-15', 1250], ['2026-06-20', 1200], ['2026-10-12', 850], ['2026-11-10', 480], ['2026-11-25', 260]],
      TPN_INFUSION_VOLUME_ML: [['2026-02-15', 0], ['2026-10-12', 0], ['2026-11-10', 1000], ['2026-11-25', 1000]],
      BODY_WEIGHT_KG: [['2026-02-15', 66.5], ['2026-06-20', 65.8], ['2026-10-12', 64.6], ['2026-11-10', 63.3], ['2026-11-25', 62.4]],
      ABDOMINAL_PAIN_NRS: [['2026-02-15', 1.0], ['2026-06-20', 1.5], ['2026-10-12', 2.5], ['2026-11-10', 4.5], ['2026-11-25', 5.5]],
      NAUSEA_INTENSITY_NRS: [['2026-02-15', 0.0], ['2026-06-20', 0.5], ['2026-10-12', 2.0], ['2026-11-10', 5.5], ['2026-11-25', 6.5]],
      COLIC_EPISODES_DAILY: [['2026-02-15', 0], ['2026-06-20', 0], ['2026-10-12', 2], ['2026-11-10', 4], ['2026-11-25', 5]],
      URINE_OUTPUT_24H_ML: [['2026-02-15', 1600], ['2026-06-20', 1550], ['2026-10-12', 1320], ['2026-11-10', 1020], ['2026-11-25', 880]],
      SERUM_POTASSIUM_MMOL: [['2026-02-15', 4.18], ['2026-06-20', 4.12], ['2026-10-12', 3.80], ['2026-11-10', 3.52], ['2026-11-25', 3.40]],
      SERUM_SODIUM_MMOL: [['2026-02-15', 140.5], ['2026-06-20', 140.0], ['2026-10-12', 138.0], ['2026-11-10', 135.5], ['2026-11-25', 134.0]],
      SERUM_ALBUMIN_GL: [['2026-02-15', 37.2], ['2026-06-20', 36.5], ['2026-10-12', 34.8], ['2026-11-10', 33.0], ['2026-11-25', 31.2]],
      CRP_LEVEL_MGL: [['2026-02-15', 18.0], ['2026-06-20', 15.0], ['2026-10-12', 26.0], ['2026-11-10', 39.0], ['2026-11-25', 52.0]],
      WBC_COUNT_10E9: [['2026-02-15', 6.90], ['2026-06-20', 6.60], ['2026-10-12', 7.85], ['2026-11-10', 9.40], ['2026-11-25', 10.60]],
      PCT_LEVEL_NGML: [['2026-02-15', 0.06], ['2026-06-20', 0.05], ['2026-10-12', 0.10], ['2026-11-10', 0.19], ['2026-11-25', 0.29]],
      SEMS_STOOL_PASSAGE_DAYS: [['2026-02-15', 6], ['2026-06-20', 6], ['2026-10-12', 4], ['2026-11-10', 3], ['2026-11-25', 2]],
      CT_BOWEL_DILATION_MM: [['2026-02-15', 36], ['2026-06-20', 34], ['2026-10-12', 45], ['2026-11-10', 54], ['2026-11-25', 62]],
      EPISODE_FREE_DAYS_MONTH: [['2026-03-31', 30], ['2026-06-30', 26], ['2026-10-31', 28], ['2026-11-25', 14]]
    }, '华南示范大学附属医院 / 本人+老伴记录'),
    meds: [
      { name: '盐酸昂丹司琼注射液', schedule: '8 mg 日间输液室静脉滴注 qd（处方原文）', since: '2026-11-10', note: '急性再狭窄过渡期止吐' },
      { name: '氟哌啶醇片', schedule: '1 mg 每日 2 次小水送服（处方原文）', since: '2026-11-10', note: '恶心呕吐控制' },
      { name: '盐酸羟考酮缓释片', schedule: '10 mg 每 12 小时 1 次整片吞服（处方原文）', since: '2026-09-01', note: '癌痛背景镇痛，不可掰碎咀嚼' }
    ],
    visitPrep: [
      { kind: 'question', content: 'CT 显示乙状结肠支架腔内软组织影致再狭窄（近端结肠扩张 62 mm），下周内镜能否套入第二枚金属支架，还是需要转胃肠外科评估造口减压？', sourceRef: 'SEMS通畅与CT记录', addedOn: '2026-11-25', answeredOn: null, selectedForExport: true },
      { kind: 'question', content: '目前血钾 3.40 mmol/L 偏低、24h 尿量 880 mL，日间输液港补液与补钾方案是否需要调整？', sourceRef: '脱水与电解质化验', addedOn: '2026-11-25', answeredOn: null, selectedForExport: true }
    ],
    feelings: [
      {
        kind: 'feel',
        notedOn: '2026-11-24',
        topic: '对可能要改做腹壁造口的顾虑（私密记录）',
        body: '放支架这十个月生活质量本来挺好，这两天肚子又鼓起来，心里有点抗拒挂造口袋，想跟老伴先商量清楚底线再去听外科和内镜医生怎么说。',
        author: '陈志远本人',
        private: true
      }
    ],
    reports: [
      { reportKey: 'R-B01', title: '2026-01-28 乙状结肠内镜金属支架（USEMS 22×90mm）置入记录', kind: '内镜介入报告', reportedOn: '2026-01-28', sourceState: '原件已登记', keyFinding: '距肛缘 18–24 cm 环周狭窄置入 22×90 mm 未覆膜自膨金属支架，透视展开良好，大量气体粪水排出。' },
      { reportKey: 'R-B02', title: '2026-11-10 全腹部增强 CT 报告', kind: '腹部增强 CT', reportedOn: '2026-11-10', sourceState: '原件已登记', keyFinding: '乙状结肠支架在位伴中段腔内软组织增厚狭窄，近端结肠扩张积液（最大横径 54 mm）。' },
      { reportKey: 'R-B03', title: '2026-11-25 急诊腹部平扫 CT 报告', kind: '腹部平扫 CT', reportedOn: '2026-11-25', sourceState: '原件已登记', keyFinding: '近端降结肠及盲肠扩张较前加重（最大内径约 62 mm），未见游离气体影。' }
    ],
    docs: [
      { name: '2026-01-28_结肠镜SEMS支架置入手术记录单.pdf', docType: '内镜手术原件', docDate: '2026-01-28', state: '已核对' },
      { name: '2026-11-25_急诊腹部CT报告单与电解质CRP单.pdf', docType: '急诊检查原件', docDate: '2026-11-25', state: '已登记' }
    ],
    hospitals: [
      { name: '华南示范大学附属医院', dept: '消化内镜中心 / 胃肠外科 / 结直肠肿瘤内科', contact: '急诊外科 24h · 内镜介入专病门诊周二/周四' }
    ],
    emergencyHospitals: [
      {
        id: 'hosp-b-1',
        rank: 1,
        modalityGroup: 'sems',
        name: '华南示范大学附属医院（消化内镜中心）',
        dept: '消化内镜微创介入中心 / 结直肠专科',
        doctor: '陈主任（结肠 SEMS 支架原置入团队）',
        phone: '020-8000-1120',
        address: '医技楼 4 楼内镜中心（距家 25 分钟）',
        greenChannel: '24h 急诊内镜支架再通/二期支架绿色通道',
        capabilities: ['结肠 SEMS 置入', '内镜支架再通评估'],
        capabilityVerified: true,
        note: '2026-01-28 原支架（22×90mm USEMS）置入医院，保留完整内镜影像'
      },
      {
        id: 'hosp-b-2',
        rank: 2,
        modalityGroup: 'surgery',
        name: '华南示范大学附属医院（急诊胃肠外科）',
        dept: '胃肠外科急诊 / 急腹症抢救区',
        doctor: '周教授团队（结直肠梗阻造口与捷径吻合）',
        phone: '020-8000-2120',
        address: '急诊楼 1 楼抢救区（同院区一体化衔接）',
        greenChannel: '24h 急诊转流造口/穿孔抢救手术通道',
        capabilities: ['急诊乙状结肠/横结肠造口', '支架穿孔急诊手术'],
        capabilityVerified: true,
        note: '若近端结肠扩张 >60mm 合并腹膜炎或支架不可再通时转外科造口'
      },
      {
        id: 'hosp-b-3',
        rank: 3,
        modalityGroup: 'peg_tpn',
        name: '广州市示范肿瘤中心（营养与减压支持组）',
        dept: '综合姑息与临床营养支持科',
        doctor: '吴医师（经鼻肠梗阻导管与营养补液组）',
        phone: '020-8000-3120',
        address: '住院部 3 楼综合支持病区（距家 30 分钟）',
        greenChannel: '急诊减压管置入与水电解质纠正通道',
        capabilities: ['NG/肠梗阻导管减压', '静脉营养纠偏'],
        capabilityVerified: true,
        note: '备选减压与电解质纠正支持院区'
      }
    ],
    savedTrials: [
      {
        nctId: 'NCT03468504',
        recordId: 'CTGOV:NCT03468504',
        tierLabel: '字段都对得上',
        matchedCount: 4,
        checkedCount: 4,
        unknownCount: 1,
        statusNote: 'RECRUITING（登记状态，未核实）'
      }
    ]
  }

  global.DEMO_DATA = {
    TODAY: TODAY,
    HOSPITAL_MODALITY_GROUPS: HOSPITAL_MODALITY_GROUPS,
    PATHWAY_MODALITIES: PATHWAY_MODALITIES,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: [PROFILE_A, PROFILE_B]
  }
})(typeof window !== 'undefined' ? window : globalThis)
