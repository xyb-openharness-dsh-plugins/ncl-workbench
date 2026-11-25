# 小脂宝（NclPal）开发强约束总纲（DEV-REQUIREMENTS）

> **权威口径**：本文档与按日期锁定的 `docs/DEV-REQUIREMENTS-2026-11-25.md` 保持同源同步，定义神经元蜡样脂褐质沉积症工作台（`@xyb-community/ncl-workbench` v0.1.0 · 小脂宝 `NclPal` · 罕见病 #55）的全部硬性工程、医学边界与视觉验收约束。每条约束均对应可执行的检查脚本或无头浏览器探针断言。
> **研究基线声明**：当前版本为 **`0 患者访谈 / 0 临床审核`**，严禁在界面或文档中虚构患者访谈样本或临床医生背书。

## 一、专科医学与双档案硬约束

1. **零他病种残留词红线**：全仓代码、样式、测试与原创文档严禁出现任何底本或兄弟病种残留词（包括但不限于其他肿瘤或罕见病缩写、品牌名及仓库名），全局对象固定为 `window.NCL_APP`，日志标识固定为 `[nclpal]`，API 与静态前缀固定为 `/api/ncl` 与 `/ncl`。
2. **A / B 预置模拟双档案 + 新建档案**：
   - **模拟档案 A（诺诺，4 岁半）**：CLN2 晚期婴儿型，*TPP1* 基因复合杂合致病突变，外周血白细胞 `TPP1` 酶活性显著降低；已行颅内 Ommaya 脑室储液囊植入术，每 2 周一次脑室内（ICV）输注塞利培酶 α（Cerliponase alfa）300 mg 随访。
   - **模拟档案 B（小航，11 岁）**：CLN3 青少年型 Batten 病，*CLN3* 基因经典 1.02 kb 缺失，双侧视网膜黄斑变性伴 OCT 中央凹变薄随访、低视力康复与安全谱抗肌阵挛用药管理。
   - **「＋ 新建档案」**：前端弹窗提交经后端 SQLite 落库，刷新与跨档案切换数据完整保留。
3. **双专科急救与用药禁忌横幅**：
   - **Ommaya 脑室囊无菌监护与脑室炎排查预警**：明确提示穿刺后或居家突发发热（≥38.0℃）、剧烈呕吐、颈强直、嗜睡或囊周红肿渗液时，须立即赴具备小儿神经外科/ICV 维护资质医院排查脑室炎，禁止非专科盲穿。
   - **抗肌阵挛慎用药物警示**：明确提示卡马西平、奥卡西平、苯妥英钠、拉莫三嗪、氨己烯酸可能诱发或加重 NCL 肌阵挛发作与共济失调（仅作文献警示核对，不做处方建议）。
4. **4 组 8 项专科核心指标对齐**：
   - `TPP1_ENZYME_ACTIVITY`（TPP1 酶活性）
   - `CLN2_ML_SCORE`（CLN2 运动+语言评分 0–6 分）
   - `MYOCLONIC_SEIZURE_WEEK`（每周肌阵挛发作次数）
   - `PLASMA_NFL_PG`（血浆神经丝轻链蛋白 NfL）
   - `OCT_FOVEAL_THICKNESS_UM`（OCT 黄斑中央凹厚度）
   - `CSF_WBC_COUNT`（Ommaya 囊脑脊液白细胞计数）
   - `RESTING_HR_TEMP_IDX`（静息心率-体温稳态指数）
   - `MYOCLONUS_ATAXIA_GRADE`（肌阵挛与共济失调功能分级，**一图秀按离散节点渲染**）

## 二、UI 视觉、布局与原生会话硬约束

1. **主题色与兼容块**：采用温润琥珀棕 `#7c4d25`、深邃檀木褐 `#593518`、暖米宣纸底 `#faf6f2` 主题体系，完整保留 `UI-COMPAT-BEGIN...END` 样式兼容契约。
2. **双门禁前置与外观防崩**：
   - `package.json` 的 `check` 脚本前两项必须为：`node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2）。
   - `package.json` 的 `build` 脚本必须为：`node scripts/build-version.mjs && node scripts/build-client.mjs && node scripts/migrate-public.mjs`。
   - 顶栏 `#btn-primer` 携带 `data-primer-open` 属性（按钮内无重复 `?` 文本叠加），`index.html` 包含 `<link rel="icon" href="data:,">` 消除 favicon 404，桌面端严格隐藏 `.mobile-only`。
   - 看板 `.stat-box > strong` 长数值使用紧凑字号防止单字折行竖排；8 张 194px 定高 3D 翻转卡背面 `.fc-ref` 行高与容器高度充裕不裁切。
3. **导航规模与一图秀规范**：
   - 250px 侧边栏承载 **9 大一级菜单 × 26 条叶子路由**。
   - 一图秀支持连续平滑曲线 + `MYOCLONUS_ATAXIA_GRADE` 离散节点 + 顶部治疗泳道（ICV 酶替代/抗癫痫用药）+ 横向指标胶囊（最多 5 项超出回弹 + Pin 置顶）。
   - 治疗历程页顶部与底部均提供 `data-action="add-treatment"` 按钮，唤起专科原生 `<dialog>` 并真实落库 SQLite。
4. **L170 宿主与会话契约**：
   - `lib/layout.js` 开启 `customFrame: true`，`businessWidth: 0.65`，`AGENT_PANE` 范围 `25%–45%`（默认 `35%`）。
   - `src/client.js` 直接渲染 `conversation`（严禁 `h(conversation)`），`service` 解析写 `host?.desktopWorkbenches?.service || host?.desktopWorkbenches`，`paneVisible` 受 `paneOpen && (hasConversation || connecting)` 约束。

## 三、M4 临床试验底座与 35 号匹配契约

1. **实测快照底座（不裁剪）**：`research/ncl/` 四件套（`manifest.json`、`trials.jsonl`、`trials.sqlite`、`SUMMARY.md`）与 `research/trials-snapshot.json` 实测收录 ClinicalTrials.gov API v2 去重后 **60 条**真实 NCL 试验（快照日期 `2026-11-25`），`node scripts/check-trial-snapshot.mjs .` 零误差通过。
2. **35 号三态匹配与健康志愿者硬排除**：
   - 卡片具备 `.score` / `.tc-score`（「登记字段符合度 `pct%`」）与 `.denom`（「`n / m 项对得上`」）固定分母行。
   - 可对照项 `< 2` 时 `pct = null`；健康受试者研究（快照中 9 条 `healthyVolunteers: true`）或预防性疫苗类研究执行硬性排除置 `pct: 0`。
   - 显式携带档位词（「字段都对得上 / 部分对得上」）、第三态说明（「待确认，需核方案原文」）及「不是入组资格 · 登记状态未核实 · 快照 2026-11-25」。

## 四、可回退默认值（无人值守自决记录）

| 决策项 | 采用默认值 | 回退/调整路径 |
|---|---|---|
| 服务主体 | NCL 患儿父母/照护者为主（兼顾专科随访门诊核对） | 可在档案与视图偏好扩展医护简报导出 |
| 病程覆盖 | 全病程（酶学基因确诊 → 每 2 周 ICV 酶替代/OCT 随访 → 居家护理 → 试验匹配） | 各模块按亚型自适应重点卡片 |
| MinerU 解析 | 接入配置入口并提供无 Token 本地手工摘录无损降级 | 设置页填入 `.secrets` Token 即刻启用云端解析 |
| 品牌与主题 | 小脂宝 `NclPal` · 琥珀棕 `#7c4d25` / 檀木褐 `#593518` | 集中在 CSS 变量与 `project.config.json` |
