# HTML 原型审查记录 · v0.1 演示

- 版本：0.1.0-demo（页面显示与 PROTOTYPE-REVIEW 同源字符串 VERSION）
- 位置：prototypes/v0.1/index.html（双击即可打开，file:// 无构建依赖）
- 文件 hash（sha256）：
- 7ddd6f8cef643d96f626c0a4243ec9cda2fa33ab0809e6ce708abffa874088fc  prototypes/v0.1/index.html
- 0f3c6ffe1580fdb107941791864ef8f31eefa9e5b77d4ba805b0ae666f6bed84  prototypes/v0.1/style.css
- c597273688f09a66e9c5ab0904cac0373c42fed1d832d7ca8f819cb79d567a96  prototypes/v0.1/app.js
- 走查日期：2026-11-27 19:27（Playwright 1.61 / Chromium headless，1440×920 与 390×844）

## 已实测

| 项 | 结果 |
| --- | --- |
| 19 条路由逐页渲染 | 全部有页面标题，无 console error / pageerror |
| 顶栏「立即求助」 | 跳到 #/help/signs |
| 疾病概要整页（?） | 打开可见；Esc 关闭；← 返回关闭；两次都只退一层 |
| AI 面板 | 打开可见、状态显示「开」；AI 示例只把提示词放进输入框（非空），发送按钮 disabled |
| 新增观察 | 表格行 8 → 9 |
| 导出摘要 | 真实下载「就诊交接摘要-合成示例.md」，1341 字节 |
| 拖动面板 | 340 → 459 px，松手后保存 |
| 窄屏 390×844 | 面板自动收起，无横向滚动 |

## 尚未实现（明确列出，避免被当成已完成）

- 数据不落 SQLite：刷新回到初始合成示例（M3/M5）
- 配置目录未接宿主选择器（M5）
- MinerU 报告导入：按钮 disabled 并说明（按需接入）
- 原生 AI 会话：演示壳，不发送（M5 接宿主）
- 医学来源：全部【待核】（G1 返工项）
- V2 装机 / V3 真机：未验证

## 确认状态

**未确认**。等你点开看过并给出版本与范围的确认；未确认前不进入 M2 正式交付，也不作为业务完成。
