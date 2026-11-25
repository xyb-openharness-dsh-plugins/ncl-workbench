/* 神经元蜡样脂褐质沉积症（NCL / Batten Disease · 小脂宝 NclPal · 罕见病 #55）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分级推算类、预后类或入选资格类列名；
 *   B. CLN2 运动语言评分与视频脑电/OCT 黄斑厚度结论仅在对应原文照录字段保存，工作台绝不推算；
 *   C. TPP1酶活性、Hamburg CLN2评分、肌阵挛频次、血浆NfL、OCT黄斑厚度、脑脊液WBC、心率体温指数与共济失调等级仅存客观数值与自带参考区间，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     REAL,
  meta          TEXT,            -- 侧栏第二行说明
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊或关键治疗调整锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 锚点说明
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不推算
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- enzyme_clinical / seizure_neuro / retina_csf / autonomic_grade
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 0,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（频次/指数百分比） / abs（评分/剂量绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE / 专科术语
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 随访观察期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 检验单自带参考下限
  ref_high      REAL,            -- 检验单自带参考上限
  method        TEXT,            -- 评估方法/仪器/自评
  org           TEXT,            -- 评估机构或「家长自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、NCL 专属临床实体（7） ---------- */

/* 1. 神经元蜡样脂褐质沉积症亚型与综合评估原话照录 */
CREATE TABLE IF NOT EXISTS ncl_evaluations (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on               TEXT,
  onset_age_months          INTEGER,
  subtype_text              TEXT NOT NULL,   -- 亚型原话（如 CLN2 晚期婴儿型 / CLN3 青少年型 Batten 病）
  genetic_mutation_text     TEXT,            -- 基因检测原话照录（如 TPP1 复合杂合 / CLN3 1.02kb 缺失）
  enzyme_tpp1_activity_text TEXT,            -- TPP1 酶学检测报告原话
  mri_brain_text            TEXT,            -- 头颅高分辨 MRI 脑萎缩原话照录
  clinical_features_text    TEXT,            -- 语言退化/肌阵挛抽搐/视力减退原话
  evaluation_org            TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. Ommaya 脑室囊穿刺输注与脑脊液无菌监护原话记录 */
CREATE TABLE IF NOT EXISTS ommaya_icv_records (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  infusion_date             TEXT NOT NULL,
  timepoint_label           TEXT NOT NULL,
  drug_name                 TEXT NOT NULL,   -- 塞利培酶 α (Cerliponase alfa)
  dose_mg                   REAL,            -- 300mg
  route_text                TEXT,            -- 经 Ommaya 脑室储液囊脑室内 (ICV) 输注
  csf_wbc_val               REAL,            -- 脑脊液白细胞数 (×10⁶/L)
  csf_protein_val           REAL,            -- 脑脊液蛋白 (g/L)
  csf_appearance_text       TEXT,            -- 脑脊液外观原话（清亮无色/微浑浊）
  reservoir_site_text       TEXT,            -- Ommaya 囊皮肤局部状态原话（无红肿压痛）
  vital_signs_text          TEXT,            -- 输注过程体温与生命体征监测
  hospital_org              TEXT,
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 3. 酶替代、抗癫痫与对症支持治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- icv_ert / valproate / levetiracetam / clobazam / perampanel / peg_nutrition / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 方案原话照录
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  dose_text        TEXT,              -- 维持剂量与用法
  titrate_speed_text TEXT,            -- 调整说明
  tolerance_notes  TEXT,              -- 耐受性与嗜睡/体温备注
  status_text      TEXT,              -- 进行中 / 已稳定 / 计划调整 / 已停用
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 肌阵挛发作日记与共济失调功能自评日志 */
CREATE TABLE IF NOT EXISTS myoclonus_logs (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                 TEXT NOT NULL,
  myoclonic_count           INTEGER DEFAULT 0, -- 肌阵挛发作频次（次/周）
  generalized_seizure_count INTEGER DEFAULT 0, -- 全面性发作/强直阵挛发作次数
  seizure_types_observed    TEXT,              -- 当日观察到的发作类型
  longest_duration_sec      INTEGER,           -- 最长单次持续秒数
  ataxia_level              INTEGER,           -- 肌阵挛与共济失调等级自评（1-4 级，离散节点）
  sodium_channel_blocker_flag INTEGER DEFAULT 0, -- 是否误用钠通道阻滞剂（0 否 / 1 是）
  rescue_med_administered   INTEGER DEFAULT 0, -- 是否使用急救药物（0 否 / 1 是）
  rescue_med_detail         TEXT,              -- 急救药名称与剂量
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER
);

/* 5. 急救禁忌预案与 Ommaya 感染紧急处置 */
CREATE TABLE IF NOT EXISTS rescue_plans (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  plan_name            TEXT NOT NULL,
  cluster_rule_text    TEXT NOT NULL,   -- 聚集性肌阵挛发作处置指征原话
  duration_rule_text   TEXT NOT NULL,   -- 持续发作指征原话（如 单次发作 >3 分钟）
  ommaya_infection_rule TEXT NOT NULL,  -- Ommaya 囊红肿发热紧急送医排查脑室炎指征原话
  contraindicated_drugs_text TEXT NOT NULL, -- 慎用禁忌原话（卡马西平/苯妥英钠/奥卡西平加重肌阵挛）
  primary_rescue_drug  TEXT NOT NULL,   -- 推荐急救药原话（如 咪达唑仑鼻喷剂 / 地西泮直肠栓）
  dose_and_route       TEXT NOT NULL,   -- 给药剂量与途径原话
  second_dose_rule     TEXT,            -- 第二次追加指征原话
  call_emergency_rule  TEXT NOT NULL,   -- 呼叫 120 / 送医指征原话
  emergency_phone      TEXT,            -- 紧急联络电话
  preferred_hospital   TEXT,            -- 首选急诊医院
  neurologist_contact  TEXT,            -- 专科随访医生联络
  update_date          TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. 视网膜 OCT 黄斑中心凹与视功能随访日志 */
CREATE TABLE IF NOT EXISTS oct_retina_logs (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on               TEXT NOT NULL,
  foveal_thickness_um     REAL,            -- 黄斑中心凹厚度 (μm)
  macular_findings_text   TEXT,            -- 黄斑区色素沉着与感光细胞萎缩原话照录
  erg_wave_text           TEXT,            -- 视网膜电图 (ERG) 振幅变化原话
  visual_acuity_text      TEXT,            -- 视力评估原话（如 光感/眼前指数/定光反应）
  fundus_photo_ref        TEXT,            -- 眼底彩照报告编号
  org                     TEXT,
  note                    TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER
);

/* 7. Hamburg CLN2 评分与神经元损伤生物标志物日志 */
CREATE TABLE IF NOT EXISTS dev_functional_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on              TEXT NOT NULL,
  cln2_ml_total_score      INTEGER,         -- Hamburg CLN2 运动与语言总分 (0-6 分)
  cln2_motor_score         INTEGER,         -- 运动子评分 (0-3 分)
  cln2_language_score      INTEGER,         -- 语言子评分 (0-3 分)
  plasma_nfl_val           REAL,            -- 血浆神经丝轻链蛋白 (NfL, pg/mL)
  resting_hr_temp_idx      REAL,            -- 静息心率体温自主神经指数
  swallowing_status_text   TEXT,            -- 吞咽与进食呛咳状态原话
  mobility_status_text     TEXT,            -- 独立站立与步态平稳性原话
  assessed_org             TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / infusion_anxiety / regression_stress / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 照护心理与日常记录主题
  body          TEXT NOT NULL,
  author        TEXT,            -- 家长 / 照护者
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源提示
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS hospitals (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  hospital_name       TEXT NOT NULL,
  department          TEXT,
  primary_physician   TEXT,
  address_text        TEXT,
  emergency_dept_phone TEXT,
  last_visit_date     TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_date   TEXT,
  report_type   TEXT NOT NULL,   -- enzyme_assay / mri_brain / oct_retina / ommaya_csf / gene_panel / lab_blood
  org           TEXT,
  summary_text  TEXT,
  full_text     TEXT,
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS external_docs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  doc_title        TEXT NOT NULL,
  doc_type         TEXT,
  file_path        TEXT,
  file_size_bytes  INTEGER,
  sha256_hex       TEXT,
  parsed_content   TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  created_on       TEXT
);

CREATE TABLE IF NOT EXISTS mineru_candidates (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  candidate_kind   TEXT NOT NULL,   -- enzyme_metric / cln2_score / ommaya_csf / oct_retina / seizure_count
  candidate_date   TEXT,
  raw_text         TEXT NOT NULL,
  extracted_key    TEXT,
  extracted_value  REAL,
  extracted_unit   TEXT,
  confidence_score REAL,
  status_val       TEXT NOT NULL DEFAULT 'pending', -- pending / accepted / dismissed
  review_comment   TEXT,
  created_on       TEXT
);

CREATE TABLE IF NOT EXISTS clinical_trials (
  nct_id               TEXT PRIMARY KEY,
  brief_title          TEXT NOT NULL,
  condition_text       TEXT NOT NULL,
  phase_text           TEXT,
  overall_status       TEXT,
  eligibility_criteria TEXT,
  interventions_text   TEXT,
  lead_sponsor         TEXT,
  matched_count        INTEGER DEFAULT 0,
  checked_count        INTEGER DEFAULT 0,
  unknown_count        INTEGER DEFAULT 0,
  raw_json             TEXT
);

CREATE TABLE IF NOT EXISTS saved_trials (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id      TEXT NOT NULL REFERENCES clinical_trials(nct_id),
  saved_on    TEXT NOT NULL,
  note        TEXT,
  UNIQUE (profile_key, nct_id)
);
