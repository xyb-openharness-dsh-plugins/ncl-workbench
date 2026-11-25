# 神经元蜡样脂褐质沉积症（NCL）临床数据与试验快照说明（CLINICAL-DATA v0.1）

> **数据与审核声明**：本文档记录小脂宝（`NclPal`）M4 临床试验快照实测口径与专科医学参考指标来源。当前项目处于 **`0 患者访谈 / 0 临床审核`** 阶段；临床试验数据通过 `scripts/fetch-ncl-trials-2026.mjs` 从 ClinicalTrials.gov API v2 实测拉取生成，**所有试验登记状态均未人工核实，仅作登记字段对照与复诊沟通参考，绝不代表入组资格或疗效承诺**。

## 一、ClinicalTrials.gov API v2 实测快照口径（2026-11-25）

- **拉取脚本**：`scripts/fetch-ncl-trials-2026.mjs`
- **数据源接口**：`https://clinicaltrials.gov/api/v2/studies`
- **快照日期（`snapshotDate`）**：`2026-11-25`
- **拉取时间（`retrievedAt`）**：`2026-11-25T12:50:47.663Z`
- **去重后总记录数**：**实测 60 条**（按 `NCT` 编号唯一去重，三方一致性校验 `records=60/60 sourceStatuses=5` 通过）

### 1. 五组检索词与通道终态（`source_statuses`）

| `source_id` | 检索参数 | 检索词（`query`） | API `totalCount` | 实际拉取条数 | 通道状态 |
|---|---|---|---:|---:|---|
| `ctgov-ncl` | `query.cond` | `Neuronal Ceroid Lipofuscinosis` | 55 | 55 | `ok` |
| `ctgov-batten` | `query.cond` | `Batten Disease` | 52 | 52 | `ok` |
| `ctgov-cerliponase` | `query.intr` | `Cerliponase alfa` | 7 | 7 | `ok` |
| `ctgov-cln2` | `query.cond` | `CLN2` | 19 | 19 | `ok` |
| `ctgov-cln3` | `query.cond` | `CLN3` | 46 | 46 | `ok` |

> **其他注册通道说明**：本次快照单通道直连 ClinicalTrials.gov API v2（5 条专科检索式全部 `state: "ok"`，0 失败）；未接入国内药物临床试验登记与信息公示平台（CDE）或 EU CTR 在线抓取通道——该范围边界在设置页「临床数据库」及本文档如实声明，不将未接入通道伪装为“已检索 0 条”。

### 2. 60 条真实试验结构分布

- **按研究类型（`studyType`）**：
  - `INTERVENTIONAL`（干预性临床试验）：**30 条**（占比 50.0%，涵盖脑室内酶替代塞利培酶 α、玻璃体内酶替代防失明、AAV9 基因治疗如 CLN3/CLN5/CLN6/CLN7 鞘内基因递送、小分子药物及脐血移植等）
  - `OBSERVATIONAL`（观察性自然史与生物标志物登记研究）：**29 条**（占比 48.3%，含 DEM-CHILD 国际自然史队列、CLN2/CLN3 纵向神经心理与视网膜影像评估等）
  - `EXPANDED_ACCESS`（同情用药/扩展可及项目）：**1 条**（占比 1.7%）
- **按招募状态（`overallStatus`）**：
  - `COMPLETED`：24 条
  - `RECRUITING`（正在招募）：13 条
  - `ACTIVE_NOT_RECRUITING`（进行中不再招募）：8 条
  - `WITHDRAWN`：4 条 ｜ `TERMINATED`：3 条 ｜ `NOT_YET_RECRUITING`：3 条
  - `ENROLLING_BY_INVITATION`：2 条 ｜ `UNKNOWN`：2 条 ｜ `APPROVED_FOR_MARKETING`：1 条
- **按临床分期（`phases`）**：`PHASE1` 17 条、`PHASE2` 15 条、`PHASE3` 3 条、`PHASE4` 1 条（部分合并分期 Phase 1/2 计入对应分期统计）、无分期适用（观察性等）30 条。
- **地域与受试者过滤特征**：
  - 登记地点明确包含中国大陆中心（`China`）：**0 条**（绝大多数干预及自然史中心位于美国、德国汉堡/欧洲罕见病网点及英国伦敦，国内患者主要通过国内获批上市商业/保障渠道使用塞利培酶 α 或关注跨国多中心扩展计划）。
  - 标记 `healthyVolunteers: true`（接受健康志愿者参与对照采血/影像基线）：**9 条**。根据 35 号规范与红线要求，匹配模块对仅招收健康人群或预防性疫苗类研究执行硬性排除保护（健康受试者对照项显式标注并在不符条件下置 `pct: 0`）。

### 3. 代表性关键真实试验样本（供核验追溯）

- `NCT01907087` / `NCT02485899`：塞利培酶 α（BMN 190 / Cerliponase alfa）治疗 CLN2 疾病的关键 1/2 期及长期扩展期脑室内给药试验。
- `NCT02678689`：3 岁以下婴幼儿 CLN2 患者（含症状前同胞）早期启动塞利培酶 α 脑室内给药安全性与疗效研究。
- `NCT05152914`：玻璃体内酶替代注射（Intravitreal ERT）预防 CLN2 患儿视网膜变性进展的探索性干预试验（呼应脑室内给药无法穿透血-视网膜屏障的临床痛点）。
- `NCT03770572`：儿童 CLN3 Batten 病鞘内 AAV9 基因治疗（AT-GTX-502）1/2 期临床试验。

### 4. 快照四件套与随包 JSON 校验指纹

- `research/ncl/trials.jsonl`（SHA-256: `c4b2fe7caf6ddbbce0fe9530f6ba8165e74ded1058dbf07b8141c6634a5398f4`）
- `research/ncl/trials.sqlite`（SHA-256: `3436760ab9d0faf6f3cde28099258c92ebc001b445803941061692a461c14fe2`）
- `research/ncl/manifest.json`（记录 `recordCount: 60`、`dbCount: 60`、`sourceStatusRows: 5`）
- `research/ncl/SUMMARY.md`
- `research/trials-snapshot.json`（随包离线快照，60 条完整记录）
- 校验命令：`node scripts/check-trial-snapshot.mjs .` → `PASS snapshot consistency: 1 snapshot(s)`。

---

## 二、4 组 8 项专科核心指标医学定义与参考口径

> 注：不同医学检验中心（干血斑 DBS vs 外周血白细胞法、不同质谱/免疫平台）参考区间存在方法学差异；工作台允许记录报告单自带参考范围，下表为默认展示基准（待临床专家审核）。

| 组别 | 指标代码 | 中文名称 | 标准单位 | 默认参考/评估口径 | 趋势类型 | 专科临床意义摘要 |
|---|---|---|---|---|---|---|
| **酶学与功能主轴** | `TPP1_ENZYME_ACTIVITY` | 外周血白细胞 TPP1 酶活性 | `nmol/h/mg` | 正常参考 `≥ 85 nmol/h/mg`（CLN2 患儿常 `< 10`） | 连续数值 | CLN2 晚期婴儿型金标准生化诊断指标（与 *TPP1* 双等位基因突变互证） |
| **酶学与功能主轴** | `CLN2_ML_SCORE` | CLN2 运动+语言临床评分 | `分` | 满分 `6 分`（运动 0–3 + 语言 0–3；自然史年均下降约 2 分） | 连续/阶梯分值 | 评估疾病进展速度与每 2 周塞利培酶 α ICV 酶替代稳住功能平台期的国际通用终点 |
| **发作与轴突标志物** | `MYOCLONIC_SEIZURE_WEEK` | 每周肌阵挛/惊厥发作次数 | `次/周` | 理想控制目标 `0–2 次/周`（结合基线个体化观察） | 连续数值 | 追踪抗肌阵挛方案控制效果及排查不当钠通道阻滞剂诱发发作恶化 |
| **发作与轴突标志物** | `PLASMA_NFL_PG` | 血浆神经丝轻链蛋白 NfL | `pg/mL` | 儿童生理基线常 `< 15 pg/mL`（活动性退行期显著升高） | 连续数值 | 反映神经元轴突急性损伤速率；塞利培酶 α 治疗启动后常见持续回落 |
| **视网膜与脑室囊监护** | `OCT_FOVEAL_THICKNESS_UM` | OCT 黄斑中央凹视网膜厚度 | `μm` | 儿童正常约 `220–270 μm`（进行性变薄提示光感受器丢失） | 连续数值 | CLN3 牛眼样黄斑变性与 CLN2 晚期视网膜受累的客观定量结构指标 |
| **视网膜与脑室囊监护** | `CSF_WBC_COUNT` | Ommaya 囊脑脊液白细胞计数 | `×10⁶/L` | 无菌参考 `0–5 ×10⁶/L`（升高伴症状需排查脑室炎） | 连续数值 | 每 2 周 ICV 穿刺输注前常规留样监测，早期识别装置相关亚临床感染 |
| **自主神经与功能分期** | `RESTING_HR_TEMP_IDX` | 静息心率-体温稳态指数（静息心率） | `bpm` | 学龄前/学龄儿童静息约 `70–110 bpm`（警惕阵发性心动过速/过缓） | 连续数值 | 追踪中晚期自主神经功能失调、交感风暴（PSH）及 CLN3 传导系统异常风险 |
| **自主神经与功能分期** | `MYOCLONUS_ATAXIA_GRADE` | 肌阵挛与共济失调功能分级 | `离散等级` | `G0`–`G4` 五档功能节点（一图秀以离散点绘制，不连折线） | **离散节点** | 记录步态独立→需搀扶→轮椅依赖→卧床造瘘照护的关键里程碑节点 |
