# 小脂宝（NclPal）神经元蜡样脂褐质沉积症工作台项目规格（SPEC v0.1.0）

- **项目名称**：神经元蜡样脂褐质沉积症患者工作台（小脂宝 `NclPal` · `@xyb-community/ncl-workbench`）
- **目录与罕见病编号**：中国《第一批罕见病目录》第 **55** 号罕见病（Neuronal Ceroid Lipofuscinosis, NCL / Batten Disease）
- **当前版本**：`0.1.0`（状态：M0–M4 规格与数据底座齐备，进入业务交付与验收）
- **研究诚实性声明**：当前版本基于公开同行评议指南、药品审评资料与 ClinicalTrials.gov 实测快照设计，显式声明 **`0 患者访谈 / 0 临床审核`**。

---

## 一、设计依据、服务对象与最小闭环

### 1. 服务对象与专科痛点
本工作台面向**神经元蜡样脂褐质沉积症（NCL）患儿父母/照护者**及参与随访的小儿神经内科、小儿神经外科、眼科及遗传代谢科团队。聚焦两大典型代表人群：
1. **CLN2 晚期婴儿型（*TPP1* 双等位基因突变）家庭**：需长期管理颅内 Ommaya 脑室储液囊，每 2 周一次赴定点中心接受塞利培酶 α（Cerliponase alfa，300 mg ICV）无菌恒速输注，连续监测脑脊液白细胞（`CSF_WBC_COUNT`）、CLN2 运动+语言评分（`CLN2_ML_SCORE`，0–6 分）及血浆神经丝轻链（`PLASMA_NFL_PG`）。
2. **CLN3 青少年型 Batten 病（*CLN3* 经典 1.02 kb 缺失）及其他亚型家庭**：以学龄期进行性黄斑“牛眼样”变性与视力骤降起病，需跨年度汇总光学相干断层扫描黄斑中央凹厚度（`OCT_FOVEAL_THICKNESS_UM`）、肌阵挛发作周频（`MYOCLONIC_SEIZURE_WEEK`）、自主神经静息心率-体温稳态指数（`RESTING_HR_TEMP_IDX`），并检索全球基因治疗与小分子临床试验。

### 2. 核心最小闭环
`切换/新建患儿档案（含 A 诺诺 CLN2 / B 小航 CLN3）` → `核对首屏 Ommaya 脑室囊无菌预警与钠通道抗癫痫药禁忌` → `录入/解析 8 项核心指标与每 2 周 ICV 输注/对症治疗事件` → `在 3D 翻转卡与一图秀对照治疗泳道与功能趋势` → `基于已确认档案字段执行 35 号临床试验符合度对照（实测 60 条快照）`。

---

## 二、架构选型与 ADR（架构决策记录）

| 候选方案 | 运行条件与效率 | 维护与合规成本 | 决策结果 |
|---|---|---|---|
| **方案 A（采用）**：DSH Desktop `customFrame: true` 原生右侧 AI 分栏 + 本地 Node `node:sqlite` + 原生 ESM 单页业务视图 | 零外部数据库依赖，离线可用，宿主原生会话与 65% 业务区无刷新联动 | 符合社区 L170 契约，单包 `tgz` 自包含可装机 | **采用** |
| **方案 B（放弃）**：重型前端打包器 + 云端托管数据库 | 首屏构建链复杂，患儿基因与病历上传云端存在隐私合规高风险 | 违背罕见病家庭本地数据主权原则 | 放弃 |
| **方案 C（放弃）**：纯静态无后端页面 | 无法持久化新建档案、新增 ICV 输注记录与 SQLite 事务回读 | 无法通过持久化探针与装机验收 | 放弃 |

- **视觉主题决策**：选用**温润琥珀棕 `#7c4d25` / 深邃檀木褐 `#593518` / 暖米宣纸底 `#faf6f2`**，呼应脂褐质色素沉积的病理特征，并以柔和低眩光暖底减轻照护者夜间床旁记录及低视力阅读疲劳。

---

## 三、功能范围（9 大一级菜单 × 26 条叶子路由）

工作台左侧固定 `250px` 专科导航栏，组织为 **9 大一级菜单 × 26 条叶子路由**（与 `docs/INTERACTION-DESIGN.md` 双向对齐，孤儿路由 = 0）：

1. **总览看板**（今日总览、急救与用药警示卡、近期随访待办）
2. **患者档案与基因分型**（基础人口与亚型档案、基因突变与酶学报告、家系遗传咨询与产前备忘）
3. **指标趋势与一图秀**（8 项核心指标 3D 翻转卡、一图秀多轴病程图、手工录入与复核流水）
4. **ICV 酶替代与治疗历程**（治疗时间轴与泳道、Ommaya 脑室囊每 2 周输注记录、抗肌阵挛与对症用药台账）
5. **发作日记与居家照护**（肌阵挛与癫痫发作日记、吞咽营养与 PEG 胃造瘘管理、低视力康复与睡眠交感风暴护理）
6. **病历资料导入与解析**（MinerU 报告解析工作台、基因·OCT·脑电核磁原件柜、结构化候选逐项核对）
7. **指南桥接与专科知识**（CLN2·CLN3 国际指南桥接、抗癫痫慎用药物核对表、就诊问题清单生成）
8. **临床试验与新药进展**（35 号登记字段符合度匹配、全球 60 项 NCL 试验检索、已收藏试验跟踪）
9. **设置与数据主权**（本地资料目录与备份导出、MinerU 凭据与临床快照状态）

---

## 四、数据模型、API 契约与外部信息边界

### 1. 核心数据表与 4 组 8 项指标字典
- 存储引擎：Node.js 内置 `node:sqlite`（本地数据目录，支持迁移只增不改）。
- 核心实体：`patients`（患儿档案，预置档案 A 诺诺 CLN2、档案 B 小航 CLN3，支持 `POST` 新建档案）、`metrics`（8 项专科指标时序表）、`treatments`（ICV 酶替代与抗癫痫/康复方案表，支持 `data-action="add-treatment"` 落库）、`saved_trials`（本地试验收藏表）、`settings`（本地配置）。
- **8 项标准指标编码**：
  - 组 1（酶学与功能主轴）：`TPP1_ENZYME_ACTIVITY`、`CLN2_ML_SCORE`
  - 组 2（发作与轴突标志物）：`MYOCLONIC_SEIZURE_WEEK`、`PLASMA_NFL_PG`
  - 组 3（视网膜与脑室囊监护）：`OCT_FOVEAL_THICKNESS_UM`、`CSF_WBC_COUNT`
  - 组 4（自主神经与离散分期）：`RESTING_HR_TEMP_IDX`、`MYOCLONUS_ATAXIA_GRADE`（离散节点）

### 2. 双前缀服务端路由契约
- `dsh/index.js` 同时注册托管 API 路由 `API_BASE_HOSTED`（`/api/ncl`）与静态 UI 前缀 `'/' + API_PREFIX`（`/ncl`），并导出 `uiReady()` 供宿主与探针就绪探测。
- 客户端全局命名空间：`window.NCL_APP`，控制台诊断前缀：`[nclpal]`。

### 3. 外部信息合同（ClinicalTrials.gov 快照与疾病概要）
- 临床试验底座来自 `research/ncl/`（`manifest.json`、`trials.jsonl`、`trials.sqlite`、`SUMMARY.md`）与 `research/trials-snapshot.json`，2026-11-25 实测去重 **60 条**。
- 所有试验展示强制标注快照日期（`2026-11-25`）与「**登记状态未核实 · 不是入组资格 · 请以官方登记页及主治医生评估为准**」；获取成功绝不等同于临床已核实。
- 顶栏 `#btn-primer`（带 `data-primer-open`，无重复 `?` 字符）驱动四段式疾病概要（定义、医学资料规范和指南情况、目前治疗全景概要、发展趋势），每段均附真实权威 `sources` 链接，趋势段严禁出现主观预测或夸大疗效词。

---

## 五、DSH 原生 AI 对话入口与面板契约（L170）

- 布局参数唯一来源 `lib/layout.js`：开启 `customFrame: true`，业务主区宽度 `businessWidth: 0.65`（严守宿主 `<= 0.7` 硬上限），右侧原生会话区 `AGENT_PANE` 默认 `35%`、可拖拽范围 `25%–45%`。
- 顶栏预留 `--dsh-frame-leading-clearance` 避让 macOS 窗口红绿灯按钮，并提供显式「AI 对话」开关按钮。
- 会话挂载红线：`src/client.js` 直接渲染宿主传入的 `conversation` React 节点（严禁 `h(conversation)` 二次包装），`service` 解析兼容 `host?.desktopWorkbenches?.service || host?.desktopWorkbenches`，面板显隐受 `paneOpen && (hasConversation || connecting)` 约束并通过 `display` 切换保持输入框草稿不丢失。

---

## 六、明确不做（医疗安全边界清单）

1. **不做诊断与基因变异致病性分级**：不输出“确诊为某亚型”结论，所有基因与酶学记录照抄检验报告。
2. **不做病情严重度自动判级或生存期/失明时间预测**：不落库 `riskLevel` / `severity` / `diagnosis` 等判定列。
3. **不做抗癫痫或酶替代给药处方建议**：对卡马西平、奥卡西平、苯妥英钠、拉莫三嗪、氨己烯酸仅客观提示国际指南已记录的“可能诱发或加重 NCL 肌阵挛”文献警示，任何调药均提示联系小儿神经专科医生；Ommaya 囊发热呕吐仅提示急诊排查导管相关脑室炎，不自行诊断或排除感染。
4. **不做临床试验“入选概率/匹配度”渲染**：严格执行 35 号三态规则，只展示「登记字段符合度 `pct%`」与「`n / m 项对得上`」分母行，可对照项 `< 2` 时 `pct = null`，健康志愿者试验硬性置 `pct: 0`。

---

## 七、交付目标与验证门槛

- **唯一部署目标**：本机 **DSH Desktop**（下载地址 `https://www.dshdesktop.com`），通过 `scripts/check-install.mjs` 显式排除 `~/.dsh` 与 DeepSeek Harness。
- **门禁与验收链**：
  1. `npm run check` 首两项前置执行 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2），串联单元测试、版本一致性、文案红线、试验快照与 35 号匹配断言、底本残留词零命中检查。
  2. `npm run audit` 家族一致性检查通过。
  3. 三套真实无头浏览器探针（`probe-ncl-m2.mjs`、`probe-disease-primer.mjs`、`probe-page-view.mjs`）全绿，并生成 `docs/shots/v0.1/` 10 张实渲截图与 `xyb-community-ncl-workbench-0.1.0.tgz` 发行包。
