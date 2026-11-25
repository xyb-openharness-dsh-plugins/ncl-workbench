# 小脂宝（NclPal）强约束与可验证验收清单（DEV-REQUIREMENTS-2026-11-25）

> **文件用途**：供 `scripts/check-conformance.mjs`（`docs/强约束` 门禁）与独立 Auditor 逐条核验。每条硬约束均附带可复算的命令行或截图证据标准。
> **项目标识**：`@xyb-community/ncl-workbench` `v0.1.0` · 小脂宝 `NclPal` · 神经元蜡样脂褐质沉积症（罕见病 #55）。
> **研究诚实性声明**：当前版本 **`0 患者访谈 / 0 临床审核`**。

---

## 一、强约束核验矩阵（命令级可复算）

| 编号 | 强约束内容 | 验证命令 / 断言入口 | 合格判据 |
|---|---|---|---|
| **R01** | 前端 JS 语法零错误 + 未定义 CSS 类 ≤ 2（双门禁前置） | `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .` | 退出码 `0`，语法 0 错，未定义类 `<= 2` |
| **R02** | 构建流水线三步完整同步版本与静态资源 | `npm run build`（`build-version` → `build-client` → `migrate-public`） | `VERSION`、`package.json`、`lib/version.js`、`public/` 完全一致（`0.1.0`），全局挂载 `window.NCL_APP` 与 `[nclpal]` |
| **R03** | 零底本与兄弟病种残留词 | `node scripts/check-derivative-leftovers.mjs .` + 全仓正则扫描他病种词表 | 0 命中残留词，0 未替换占位符（`check-placeholder-free.mjs` 通过） |
| **R04** | 患者可见文案安全红线（不诊断/不预测生存期/不荐药/无匹配度误导词） | `node scripts/check-wording.mjs --root .` | 退出码 `0`，8 类禁词规则 0 命中 |
| **R05** | M4 临床试验快照三方哈希与计数一致（实测 60 条，快照 `2026-11-25`） | `node scripts/check-trial-snapshot.mjs .` | `CHECK .../research/ncl: records=60/60 sourceStatuses=5` 且 `PASS snapshot consistency` |
| **R06** | 35 号临床试验四段链路与三态匹配契约（含健康志愿者 `pct: 0` 硬排除） | `node scripts/check-trial-chain.mjs . && node scripts/check-trial-matching.mjs .` | 四段齐备，含 `pct`、`< 2` 守卫、`.denom` 分母行、「不是入组资格」与「未核实 + 快照」 |
| **R07** | L170 原生 React 会话与宿主双路由契约 | `node scripts/check-agent-pane-contract.mjs . && node scripts/check-host-contract.mjs . && node scripts/check-route-prefix.mjs .` | `conversation` 直接渲染、双路由 `/api/ncl` + `/ncl`、导出 `uiReady()`、`businessWidth: 0.65` |
| **R08** | 疾病概要四段齐全、每段含真实 `sources`、趋势段零展望禁词 | `node scripts/check-primer-links.mjs .` + `node scripts/probe-disease-primer.mjs` | README 与 `primer-data.js` 四段对齐，顶栏 `#btn-primer[data-primer-open]` 抽屉交互全绿 |
| **R09** | 9×26 专科路由、A/B 双档案 + 新建档案、8 张 3D 翻转卡、一图秀、`<dialog>` 治疗落库 | `node scripts/probe-ncl-m2.mjs && node scripts/probe-page-view.mjs` | 全部无头浏览器探针断言 PASS，SQLite 读写持久化验证通过 |
| **R10** | 实渲截图墙与视觉肉眼审阅防崩 | `docs/shots/v0.1/` 下 10 张 PNG + `read_file` 逐张目视核验 | `.stat-box > strong` 不竖排拆字，翻转卡背面 `.fc-ref` 不裁切，桌面端无 `.mobile-only` 泄露 |
| **R11** | 唯一部署目标守护（仅认 DSH Desktop） | `node scripts/check-conformance.mjs .` | `deploy/装机脚本` 与 `deploy/AGENTS` 通过，明确指向 `dshdesktop.com` 并排除 `~/.dsh` |

---

## 二、专科业务强约束明细（供 Builder 与 Auditor 对照）

1. **专科档案基线**：
   - **档案 A**：诺诺（4 岁半，CLN2 晚期婴儿型，*TPP1* 突变，Ommaya 脑室储液囊每 2 周脑室内输注塞利培酶 α Cerliponase alfa 300 mg ICV 随访）。
   - **档案 B**：小航（11 岁，CLN3 青少年型 Batten 病，*CLN3* 1.02 kb 缺失，视网膜黄斑变性 OCT 随访与抗肌阵挛用药管理）。
2. **8 项指标精确枚举**：
   `TPP1_ENZYME_ACTIVITY`、`CLN2_ML_SCORE`、`MYOCLONIC_SEIZURE_WEEK`、`PLASMA_NFL_PG`、`OCT_FOVEAL_THICKNESS_UM`、`CSF_WBC_COUNT`、`RESTING_HR_TEMP_IDX`、`MYOCLONUS_ATAXIA_GRADE`（离散节点）。
3. **双急救禁忌警示常驻**：
   - Ommaya 脑室囊无菌护理与脑室炎红旗征（发热、呕吐、嗜睡、囊周渗液）急诊排查提示；
   - 卡马西平、奥卡西平、苯妥英钠、拉莫三嗪、氨己烯酸诱发或加重 NCL 肌阵挛发作警示。
4. **M4 临床试验实测锚点**：
   - 2026-11-25 实测 ClinicalTrials.gov API v2 共 **60 条**去重试验（`Neuronal Ceroid Lipofuscinosis` 55 条、`Batten Disease` 52 条、`Cerliponase alfa` 7 条、`CLN2` 19 条、`CLN3` 46 条合并去重；其中干预性 30 条、观察性 29 条、扩展可及 1 条；9 条接受健康受试者研究）。
