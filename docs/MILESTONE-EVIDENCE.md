# 里程碑证据

## M0 · 2026-11-27

| 项 | 结果 | 证据 |
| --- | --- | --- |
| 查重 | 通过 | 组织仓库 / issue（肠梗阻、梗阻、MBO、obstruction、CX-005）/ 近名仓 small-bowel、short-bowel、GI-bleeding 逐一核对 |
| 认领 issue | 通过 | .github#175，labels claim,claimed,triage，assignee samqin123（机器人 15s 回执，非自查补签） |
| 私有仓 | 通过 | xyb-openharness-dsh-plugins/malignant-bowel-obstruction-workbench（private） |
| 起盘 | 通过 | init.mjs exit 0，285 文件；starter 1.10.0-rc.64 @ cc620a5，dirty=true |
| 文档九件 | 草案 | docs/ 下 SPEC、DEV-REQUIREMENTS、DIFF-MATRIX、PATIENT-FLOW、SCENARIOS、USER-RESEARCH、INTERACTION-DESIGN、CLINICAL-DATA、DEV-PLAN，本病种原创，未跨仓复制 |
| 基线 check | **失败（预期）** | check-css-classes：prototypes/v0.1 不存在 |
| staticPass | 通过 | check-workbench-package.mjs：staticPass=true，errors 0，warnings 2（宿主上下文与 tgz/UI 需另行核验）；derivative-leftovers 38 文件 0 残留 |
| npm test | 通过 | 4/4 |
