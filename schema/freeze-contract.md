# Schema 冻结契约（小脂宝 NclPal · 神经元蜡样脂褐质沉积症工作台）

- 冻结日期：2026-11-25
- 初始迁移文件：`schema/0001_initial.sql`
- `0001_initial.sql` SHA-256：`005ee464841a1713f88caf40cf8a1999d33e3565c5959a4ab5dd7d6a5acafaa6`

## 冻结红线
1. 严禁修改已落库的 `0001_initial.sql`；后续变更一律新增 `0002_*.sql` 迁移文件。
2. 全库 0 判读类列、0 分级推算列、0 预后/入选资格列；Hamburg CLN2 运动与语言评分、脑电及 OCT 黄斑厚度仅存病历原话照录字段。
3. 私密字段 `is_private` 在看板摘要、复诊导出、AI 对话上下文三出口通过 `filterPublicRecords()` 强制过滤。
