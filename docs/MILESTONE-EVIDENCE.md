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

## B · §4 面板验证（新仓，2026-11-27 06:37）

结论：**验证通过，无需修改**（静态层；V3 装机走查未验证）。

- grep（lib/client.js）：newSession=3、subscribe=2、ensureSession(…)=0、Boolean(conversation)=0；ownsSession=2、input.submit(=0、send:true=0
- 仓内 check-agent-pane-contract.mjs：pass，14 条 ✓，exit 0
- `--self-test`：8 条反例 + 5 个专项反例全部抓住，正例零误报，exit 0
- starter 模板版 checker：pass，exit 0
- 仓内无 check-ai-pane / check-profile 脚本，这两项未跑（记「跳过：脚本不存在」）
