# 开发强约束清单（DEV-REQUIREMENTS-2026-11-30）

1. **患者安全边界（ESGE / MASCC / ESMO）**：首屏醒目提示绞窄性肠梗阻/腹膜炎/粪臭呕吐急诊红旗与「立即求助」空白急诊交接卡；只做客观症状、NG/PEG 引流量、三联打卡、NPO/TPN、SEMS 排便天数与影像原文记录；严禁推荐用药剂量或指导居家自行高压冲管/拔管/灌肠（由 `node scripts/check-wording.mjs .` 验证）。
2. **双门禁前置**：`package.json` 的 `check` 首两项固定为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 `<= 2`）。
3. **25 张表零判读列**：SQLite schema 保持 25 张标准表，0 主观判断列（由 `node scripts/check-schema-words.mjs .` 验证）；五步急症闭环扩展事实通过 `profile_facts` 持久化。
4. **9 组 27 项指标与 3 项离散点**：包含 `BOWEL_TRANSIT_FLATUS_GRADE`、`VOMITING_DISTENSION_GRADE`、`ORAL_DIET_STEP_GRADE` 3 项 `chartMode: 'dots'` 离散分级指标，一图秀右侧内边距 `padR >= 168`。
5. **前任病种零残留**：全仓扫描无底本残留（由 `node scripts/check-derivative-leftovers.mjs .` 验证）。
