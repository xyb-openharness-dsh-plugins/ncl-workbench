# 神经元蜡样脂褐质沉积症患者工作台

神经元蜡样脂褐质沉积症（NCL / Batten Disease · 罕见病 #55）专科全流程工作台

这是接入骨架，尚未实现真实业务。初始化后先将 [项目设计提示词](docs/DESIGN-PROMPT.md) 交给当前Agent；它应展示实际路径并以已有用户/场景/流程素材对齐设计者、研究与取舍原则。癌种项目另有 [完整专用提示词](prompts/NEW-CANCER-WORKBENCH.md)。需求见 [BRIEF](docs/BRIEF.md)，规格见 [SPEC](docs/SPEC.md)，任务见 [TASKS](docs/TASKS.md)；先读 [AGENTS](AGENTS.md)。CLI输出交接与首问，实际对话由Agent接续。

## 疾病概要

### 1. 定义与临床特征
神经元蜡样脂褐质沉积症（Neuronal Ceroid Lipofuscinoses, NCL / Batten Disease · ICD-11: 5C56.1 · 罕见病 #55）是一组由溶酶体相关基因突变导致的常染色体隐性遗传神经退行性病变，特征为自体荧光脂褐质在神经元及网状内皮组织溶酶体内进行性异常蓄积，引发神经元凋亡、大脑与小脑皮质萎缩及视网膜感光细胞变性。最常见且具靶向酶替代治疗的是晚期婴儿型（CLN2 型，TPP1 基因突变），表现为难治性肌阵挛癫痫、共济失调与语言运动倒退；青少年型（CLN3 型，常见 1.02kb 缺失）以进行性视网膜变性致盲伴认知退化为特征。

### 2. 医学资料规范和指南情况
对齐国际抗癫痫联盟（ILAE）、国际 NCL 协作组织（NCL International Consortium）临床指南、中华医学会儿科学分会神经学组《儿童神经元蜡样脂褐质沉积症诊治专家共识》、WHO ICD-11（5C56.1）及 NCI CTCAE v5.0 不良反应对照表。所有数值解读、酶学活性、CLN2 临床评分与处方调整均归神经罕见病专科主诊医生。

### 3. 目前治疗全景概要
覆盖脑室内酶替代治疗（塞利培酶 α Cerliponase alfa 每两周经外科植入的 Ommaya 脑室囊输注 300mg ICV）、抗肌阵挛对症用药管理（广谱选用丙戊酸钠、左乙拉西坦、氯巴占；严禁或慎用卡马西平/奥卡西平/苯妥英钠/拉莫三嗪等加重肌阵挛的钠通道阻滞剂）、眼科黄斑中心凹 OCT 视网膜随访与吞咽/胃造瘘支持。已通过 ClinicalTrials.gov API v2 实采去重 60 条 NCL 活动登记研究（research/ncl/，快照日期 2026-11-25），粗筛严格排除健康人群与预防性疫苗试验（判「硬性条件不满足」pct: 0）。

### 4. 发展趋势
面向 4 组 8 项核心指标（TPP1_ENZYME_ACTIVITY、CLN2_ML_SCORE、MYOCLONIC_SEIZURE_WEEK、PLASMA_NFL_PG、OCT_FOVEAL_THICKNESS_UM、CSF_WBC_COUNT、RESTING_HR_TEMP_IDX、MYOCLONUS_ATAXIA_GRADE［离散节点］）的全周期管理，追踪 AAV 脑内/鞘内基因治疗与玻璃体腔内酶替代临床进展，结合私密记录三出口隔离（看板摘要 / 就诊导出 / AI 对话草稿）保护患儿家庭隐私。

---

## 界面实渲截图墙（v0.1.0 · 1280×860 @2x）

| 1. 档案 A 看板（诺诺 4 岁半 · CLN2 塞利培酶 α 随访） | 2. 4 组 8 项 194px 定高 3D 翻转指标卡 |
| :---: | :---: |
| ![档案 A 看板](docs/shots/v0.1/01-dashboard-overview.png) | ![3D 翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |
| **3. 一图秀（多指标平滑曲线+离散节点+顶部治疗泳道）** | **4. Ommaya 脑室囊每两周输注塞利培酶 α 随访** |
| ![多指标一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![脑室内酶替代治疗](docs/shots/v0.1/04-treatment-icv-ommaya.png) |
| **5. 抗肌阵挛发作记录与钠通道阻滞剂用药禁忌警示** | **6. 视网膜黄斑中心凹 OCT 与低视力照护** |
| ![肌阵挛与用药禁忌](docs/shots/v0.1/05-care-myoclonus-contra.png) | ![视网膜与生活照护](docs/shots/v0.1/06-care-swallow-safety.png) |
| **7. 35 号临床研究三要素粗筛匹配（分母行与硬性排除）** | **8. 问医生就诊准备清单与病程速览** |
| ![临床研究粗筛匹配](docs/shots/v0.1/07-trials-match.png) | ![问医生复诊准备](docs/shots/v0.1/08-visits-prep.png) |
| **9. 照护心路私密记录三出口代码级隔离** | **10. 档案 B 切换（小航 11 岁 · CLN3 Batten 青少年型）** |
| ![照护心路私密隔离](docs/shots/v0.1/09-visits-feelings.png) | ![档案 B 小航看板](docs/shots/v0.1/10-profile-b-overview.png) |

---

## 开发顺序

先共创SPEC和候选数据关系，再交付HTML交互工作台；由用户确认对应版本/模块后，复核SCHEMA/API并实现生产功能。确认记录见docs/PROTOTYPE-REVIEW.md；模型不依赖前端Tab/流程。模板骨架不是业务已确认。

## 当前能力

- 一个 DSH 工作台注册、认证的健康接口、版本展示与标准/大字切换。
- 已明确选择布局：business-first。business-first 使用 customFrame；模板不创建会话或复制聊天。需要 AI 协助时按官方合同接入原生 conversation 和会话管理。
- 无业务数据库、无演示患者、无真实密钥；所有业务页按确认 spec 逐项实现。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。宿主 peers 的范围仅是模板基线，请与目标 Desktop 实际依赖核对。

```bash
npm install
npm run check
npm run pack:check
npm pack
```

`npm run check` 只保证"能装"（语法 + 装包合同），第一天就该是绿的。`npm run audit` 管"还是不是家族里的一员"：版本三处一致、`lib/layout.js` 面板参数单一来源、检查链完整、文档与密钥卫生，**只看代码与文件，不看文档自述**。新项目刚生成时 audit 必然有 fail，那是待办清单；交付/发布前必须清零，存在 fail 不得发布（`npm run release:check` 一次跑完两者）。

跑的时间点：**每次改完**跑 `check`；**G2 原型确认后、写业务代码前**先跑一次 `audit`（这时缺的多是 `lib/layout.js`、`VERSION` 这类结构，越早补越便宜）；**交付/装机前**必须跑 `release:check`；**发布或投稿前**把 `npm run audit --json` 的 `xx/xx 通过 · N 失败 · M 待人工` 抄进 `docs/RELEASE.md` 的「家族一致性」一行。`✗` 是结构缺口（补齐，或在 `docs/DEV-REQUIREMENTS-<日期>.md` 写明偏离理由并由用户确认），`!` 是需人工判断的项（逐条给「已人工确认 / 确实没有」）。

`npm install` 可能按 npm 策略解析 peer；勿为消警告重复打包宿主 runtime。客户端本身是单文件；引入 TS/组件库后需添加构建步骤并保留单文件导出。

本地安装入口以当前 Desktop/CLI 帮助为准。安装后按 [docs/06-VALIDATION-AND-RELEASE.md](docs/06-VALIDATION-AND-RELEASE.md) 与官方自测完成真实 UI 验收，并填写 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。静态检查不代表已加载。

Logo 来源与使用限制见 assets/README.md。许可证、作者、仓库/发布策略由本项目维护者确认后填写；模板默认为 private/UNLICENSED。

感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。

初始化来源记录见 `.dsh-wb-starter.json`。更新社区脚手架不会覆盖本项目；需要升级时先用相同确认配置在临时目录生成，再审阅差异。CLI 用法见 [docs/CLI-GIT.md](docs/CLI-GIT.md)。

## HTML先行与数据演进

业务开发前先交付HTML交互工作台原型、实际预览并由用户确认版本/hash和范围。数据设计先区分领域事实、流程状态和页面读模型，走查前端/流程变化、兼容与迁移；原型对象不直接作为表。见[规范](docs/14-HTML-AND-DATA-CONTRACT.md)。
