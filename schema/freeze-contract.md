# Schema 冻结契约（小通宝 MboPal · 恶性肠梗阻 · CX-005）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`c4c6464d35cd7d21d86ff7f9f7f7453a2695e8bc527ff967e14103cf05b5f336`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、分型推算类或入选资格类列名；原发肿瘤、梗阻部位、CT 肠管扩张径与气液平面、NG/PEG 引流、奥曲肽/止吐/激素三联及结肠支架 SEMS 仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
