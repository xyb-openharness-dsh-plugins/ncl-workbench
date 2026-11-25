# 小脂宝（NclPal）开发里程碑计划（DEV-PLAN v0.1.0）

- **项目**：神经元蜡样脂褐质沉积症患者工作台（`@xyb-community/ncl-workbench` · 小脂宝 `NclPal` · 罕见病 #55）
- **当前版本**：`0.1.0`
- **研究基线**：**`0 患者访谈 / 0 临床审核`**

---

## 一、病种选题与立项依据

1. **目录定位与未满足需求**：神经元蜡样脂褐质沉积症（NCL / Batten 病）位列中国《第一批罕见病目录》第 **55** 号，是儿童期最常见的遗传性神经退行性溶酶体贮积症群。
2. **天然高度结构化的长期随访刚需**：
   - CLN2 患儿一旦启动脑室内塞利培酶 α（Cerliponase alfa 300 mg ICV）酶替代治疗，即进入**每 14 天一次终身规律住院输注与脑脊液无菌监测**周期，天然产生高频时序数据（`CSF_WBC_COUNT`、`CLN2_ML_SCORE`、`PLASMA_NFL_PG`、`MYOCLONIC_SEIZURE_WEEK`）。
   - CLN3 患儿横跨眼科（`OCT_FOVEAL_THICKNESS_UM`）与小儿神经科长程随访，且全球已有 **60 项**注册临床研究（含 AAV9 基因治疗与玻璃体内酶替代探索），极需合规的 35 号登记字段对照工具。
   - 基层急诊存在明确的**钠通道抗癫痫药（卡马西平/苯妥英钠/拉莫三嗪）误用加重肌阵挛**及 **Ommaya 囊感染漏诊**风险，工作台首屏安全核对卡具有极高实用价值。
3. **查重门禁核验**：开工前经 `check-claim-guard.mjs` 与仓库清点核实 `ncl` 尚未开发或被重复认领。

---

## 二、里程碑拆解与交付状态（M0–M5）

| 里程碑 | 阶段目标 | 核心交付物 | 验收门槛 | 状态 |
|---|---|---|---|---|
| **M0 立项与桌面研究** | 明确服务人群、安全红线与差异化定位 | `docs/USER-RESEARCH.md`、`docs/PATIENT-FLOW.md`、`docs/DIFF-MATRIX.md` | 显式标注 `0 患者访谈 / 0 临床审核`；清零他病种残留词 | 已完成 |
| **M1 场景、交互与规格锁定** | 锁定 9×26 页面树、8 项指标、12 场景路径与强约束 | `docs/SCENARIOS.md`、`docs/INTERACTION-DESIGN.md`、`docs/SPEC.md`、`docs/DEV-REQUIREMENTS.md`、`docs/DEV-REQUIREMENTS-2026-11-25.md` | IP1–IP10 齐备，孤儿页 = 0，`check-conformance` 强约束文档就位 | 已完成 |
| **M2 原型与全栈业务实现** | 琥珀棕主题、A/B 双档案 + 新建档案、8 张 3D 翻转卡、一图秀、治疗 `<dialog>` 落库、疾病概要 | `prototypes/v0.2/`、`public/`、`src/client.js`、`lib/`、`dsh/`、`README.md` | `check-frontend-syntax` 0 错、`check-css-classes` 未定义类 ≤ 2、L170 契约合规 | 进行中（Builder 实施） |
| **M4 真实临床试验快照与 35 号匹配** | 拉取 ClinicalTrials.gov 真实 NCL 试验并构建三态匹配底座 | `scripts/fetch-ncl-trials-2026.mjs`、`research/ncl/{manifest.json,trials.jsonl,trials.sqlite,SUMMARY.md}`、`research/trials-snapshot.json`、`docs/CLINICAL-DATA.md` | 实测去重 **60 条**（2026-11-25），`node scripts/check-trial-snapshot.mjs .` PASS | 已完成 |
| **M5 全门禁探针、实渲截图与打包验收** | 跑通单测、3 套无头浏览器探针、10 张实渲截图目视审阅与 `npm pack` | `test/*.test.mjs`、`scripts/probe-ncl-m2.mjs`、`docs/shots/v0.1/*.png`、`xyb-community-ncl-workbench-0.1.0.tgz` | `npm run check` 全绿、`npm run audit` 44/45+ 通过、Auditor 独立视觉核验 `[audit-pass]` | 待 Builder 交付后执行 |

---

## 三、后续迭代规划（v0.2+ 展望，不计入当版已实现）

1. 邀请小儿神经内科（癫痫与遗传脑病方向）、小儿神经外科（Ommaya 囊 ICV 团队）及眼科遗传病专家开展首轮临床文书审校，解除 `0 临床审核` 初始状态。
2. 开展 5–8 组 CLN2/CLN3 家庭半结构化可用性访谈，验证急诊交接卡与发作周记的移动端/床旁使用顺手度。
3. 补充中国药物临床试验登记与信息公示平台（CDE）本土罕见病登记通道对照。
