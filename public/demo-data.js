/* 神经元蜡样脂褐质沉积症（NCL / Batten Disease · 小脂宝 NclPal · 罕见病 #55）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（诺诺）：4岁半，CLN2 晚期婴儿型，*TPP1* 复合杂合，Ommaya 脑室囊每 2 周输注塞利培酶 α 300mg ICV 随访；
 * 档案 B（小航）：11岁，CLN3 青少年型 Batten 病，*CLN3* 1.02kb 缺失，视网膜黄斑 OCT 随访与抗肌阵挛用药管理。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
    { key: 'enzyme_clinical', title: '酶学活性与临床评分' },
    { key: 'seizure_neuro', title: '发作频次与神经轴突损伤' },
    { key: 'retina_csf', title: '视网膜黄斑与脑脊液监护' },
    { key: 'autonomic_grade', title: '自主神经与功能评级' }
  ]

  var METRIC_DEFS = [
    {
      key: 'TPP1_ENZYME_ACTIVITY',
      title: 'TPP1 酶活性（三肽基肽酶 1）',
      shortTitle: 'TPP1 酶活性',
      category: 'enzyme_clinical',
      catTitle: '酶学活性与临床评分',
      unit: 'nmol/h/mg',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#7c4d25',
      ctcaeTerm: null,
      refNote: '三肽基肽酶 1 催化活性；正常儿童参考区间 5.0–25.0 nmol/h/mg，CLN2 患儿基线显著缺乏（<0.5）'
    },
    {
      key: 'CLN2_ML_SCORE',
      title: 'Hamburg CLN2 运动与语言评分（0–6 分）',
      shortTitle: 'CLN2 运动语言评分',
      category: 'enzyme_clinical',
      catTitle: '酶学活性与临床评分',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#a65d2a',
      ctcaeTerm: null,
      refNote: 'Hamburg CLN2 临床功能评分；满分 6 分（运动 0–3 分 + 语言 0–3 分），评分维持或延缓下降是酶替代核心终点'
    },
    {
      key: 'MYOCLONIC_SEIZURE_WEEK',
      title: '每周肌阵挛发作频次（抽动次数统计）',
      shortTitle: '肌阵挛发作频次',
      category: 'seizure_neuro',
      catTitle: '发作频次与神经轴突损伤',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#c97a3e',
      ctcaeTerm: null,
      refNote: '日间与夜间肌阵挛抽搐发作每周累计次数；避免使用卡马西平等钠通道阻滞剂以防发作加重'
    },
    {
      key: 'PLASMA_NFL_PG',
      title: '血浆神经丝轻链蛋白（NfL）',
      shortTitle: '血浆 NfL',
      category: 'seizure_neuro',
      catTitle: '发作频次与神经轴突损伤',
      unit: 'pg/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b34728',
      ctcaeTerm: null,
      refNote: '中枢神经元轴突变性敏感血液标志物；健康儿童 < 15.0 pg/mL，活动性神经变性期显著升高'
    },
    {
      key: 'OCT_FOVEAL_THICKNESS_UM',
      title: '视网膜黄斑中心凹厚度（OCT 测量）',
      shortTitle: 'OCT 黄斑中心凹厚度',
      category: 'retina_csf',
      catTitle: '视网膜黄斑与脑脊液监护',
      unit: 'μm',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#4d7c6e',
      ctcaeTerm: null,
      refNote: '频域 OCT 监测视网膜外核层与黄斑区感光细胞厚度；正常参考 220–260 μm，CLN3 退行期逐渐萎缩变薄'
    },
    {
      key: 'CSF_WBC_COUNT',
      title: '脑脊液白细胞计数（Ommaya 输注前化验）',
      shortTitle: '脑脊液白细胞',
      category: 'retina_csf',
      catTitle: '视网膜黄斑与脑脊液监护',
      unit: '×10⁶/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2d6a78',
      ctcaeTerm: null,
      refNote: '经 Ommaya 脑室囊穿刺输注塞利培酶 α 前常规留样；正常无菌参考 0.0–5.0 ×10⁶/L，用于排查脑室炎'
    },
    {
      key: 'RESTING_HR_TEMP_IDX',
      title: '静息心率体温指数（自主神经中枢受累监测）',
      shortTitle: '静息心率体温指数',
      category: 'autonomic_grade',
      catTitle: '自主神经与功能评级',
      unit: 'bpm·°C',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#6a517c',
      ctcaeTerm: null,
      refNote: '静息心率乘体温综合指数；平稳区间 2800–3500，下丘脑与脑干自主神经衰竭期伴阵发心动过速与体温异常波动'
    },
    {
      key: 'MYOCLONUS_ATAXIA_GRADE',
      title: '肌阵挛与共济失调严重度分级（1–4 级离散自评）',
      shortTitle: '共济失调分级',
      category: 'autonomic_grade',
      catTitle: '自主神经与功能评级',
      unit: '级',
      decimals: 0,
      chartMode: 'discrete_node',
      changeMode: 'abs',
      color: '#8b4566',
      ctcaeTerm: null,
      refNote: '客观运动与步态受累分级：1=轻微抽动步态稳；2=抽搐频繁步态蹒跚需扶持；3=严重共济失调无法独立站立轮椅；4=卧床无法自主翻身。离散节点不连线'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-25',
    total: 60,
    source: 'ClinicalTrials.gov API v2',
    diseaseFilter: 'Neuronal Ceroid Lipofuscinosis / Batten Disease / CLN2 / CLN3',
    chinaSitesCount: 0,
    healthyVolunteersCount: 9,
    disclaimer: '登记状态一律未核实，以官方登记页与主治医生核实为准；健康人群与预防性疫苗试验一律硬性排除（pct: 0）。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT05791864',
      nctId: 'NCT05791864',
      title: 'TTX-381 治疗 CLN2 神经元蜡样脂褐质沉积症患儿视力丧失的注册临床研究',
      fullTitle: 'A Registrational Study of TTX-381 to Treat Vision Loss in CLN2 Disease',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Neuronal Ceroid Lipofuscinosis Type 2', 'Batten Disease'],
      interventions: ['TTX-381 Intravitreal', 'Placebo'],
      countries: ['United States', 'United Kingdom', 'Germany'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isNclSpecific: true,
      purposeSummary: '评估玻璃体腔内注射 TTX-381 延缓 CLN2 患儿视网膜光感受器变性与中心凹黄斑萎缩的有效性。',
      routeSummary: '玻璃体腔内单次或重复微量注射（双眼评估）',
      regimenSummary: '在脑室内塞利培酶 α 酶替代治疗背景下联合眼部局部给药，定期随访眼底 OCT 与视力。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05791864',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT06128226',
      nctId: 'NCT06128226',
      title: '儿童 CLN2 神经元蜡样脂褐质沉积症多中心选择性筛查与早期诊断队列研究',
      fullTitle: 'A Multicenter Selective Screening Study to Investigate the Frequency of Neuronal Ceroid Lipofuxinosis Type 2 (CLN2)',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: ['NA'],
      conditions: ['Neuronal Ceroid Lipofuscinosis Type 2', 'CLN2 Disease'],
      interventions: ['Dry Blood Spot TPP1 Assay', 'Genetic Testing'],
      countries: ['Turkey', 'Germany', 'Italy'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isNclSpecific: true,
      purposeSummary: '对不明原因运动倒退、语言发育迟缓伴肌阵挛发作儿童开展干血斑 TPP1 酶学快速筛查。',
      routeSummary: '干血斑滤纸片采集与外周血靶向基因测序',
      regimenSummary: '疑似患儿快速酶学复核，为及早启动 Ommaya 脑室囊酶替代治疗争取治疗窗口。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06128226',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT04613089',
      nctId: 'NCT04613089',
      title: '全球 DEM-CHILD 国际多中心数据库：NCL / Batten 病自然病程与长期纵向临床评估',
      fullTitle: 'Natural History and Longitudinal Clinical Assessments in NCL / Batten Disease, the International DEM-CHILD Database',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: ['NA'],
      conditions: ['Neuronal Ceroid Lipofuscinoses', 'Batten Disease', 'CLN2', 'CLN3'],
      interventions: ['Longitudinal Clinical Registry', 'Hamburg CLN2 Score Track'],
      countries: ['Germany', 'United Kingdom', 'United States', 'Italy'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isNclSpecific: true,
      purposeSummary: '前瞻性收集各亚型 NCL 患儿自然病程、Hamburg 评分、发作频次及治疗转归。',
      routeSummary: '多中心电子病例注册与定期复诊量表随访',
      regimenSummary: '建立标准化表型数据库，对照真实世界中酶替代治疗与对症药物长期结局。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04613089',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03307304',
      nctId: 'NCT03307304',
      title: '青少年型神经元蜡样脂褐质沉积症（CLN3 Batten 病）神经退行性病变纵向追踪研究',
      fullTitle: 'Investigations of Juvenile Neuronal Ceroid Lipofuscinosis',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: ['NA'],
      conditions: ['Juvenile Neuronal Ceroid Lipofuscinosis', 'CLN3 Disease'],
      interventions: ['OCT Retinal Imaging', 'Cognitive Testing', 'Motor Assessment'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isNclSpecific: true,
      purposeSummary: '追踪 CLN3 患儿视网膜感光细胞变性萎缩、认知心理与运动共济失调病程演进规律。',
      routeSummary: '非侵入性眼科 OCT 扫描、视频脑电图与步态评估',
      regimenSummary: '评估视网膜黄斑中心凹厚度与神经丝轻链蛋白作为生物标志物的灵敏度。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03307304',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT01907087',
      nctId: 'NCT01907087',
      title: '重组人 TPP1 酶（塞利培酶 α Cerliponase Alfa）脑室内输注治疗晚期婴儿型 CLN2 的 I/II 期剂量递增临床试验',
      fullTitle: 'A Phase 1/2 Study of BMN 190 (Cerliponase Alfa) in Late Infantile Neuronal Ceroid Lipofuscinosis',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'COMPLETED',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Neuronal Ceroid Lipofuscinosis Type 2', 'Late Infantile NCL'],
      interventions: ['Cerliponase alfa (BMN 190)', 'Intraventricular Infusion via Ommaya Reservoir'],
      countries: ['United States', 'United Kingdom', 'Germany', 'Italy'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isNclSpecific: true,
      purposeSummary: '塞利培酶 α 首个人体临床试验，确立 300mg 每 2 周经 Ommaya 脑室囊脑室内输注给药方案。',
      routeSummary: '经 Ommaya 脑室储液囊每 2 周（Q2W）输注 300mg（输注时长约 4 小时）',
      regimenSummary: '证实显著延缓 Hamburg 运动与语言评分衰退，奠定全球首个获批 NCL 靶向酶替代疗法基石。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT01907087',
      statusNote: 'COMPLETED（登记状态，已完成）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT07178288',
      nctId: 'NCT07178288',
      title: '网球肘患者与健康志愿者压力痛阈与条件痛觉调制效应研究（对照试验）',
      fullTitle: 'Assessment of Pressure Pain Threshold (PPT) and Conditioned Pain Modulation (CPM) After Effect in Patients With and Without Tennis Elbow (TE)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1'],
      conditions: ['Healthy Volunteers', 'Musculoskeletal Pain'],
      interventions: ['Pressure Algometry', 'Cold Pressor Test'],
      countries: ['Spain'],
      hasChinaSite: false,
      healthyVolunteers: true,
      isNclSpecific: false,
      purposeSummary: '非 NCL 疾病试验：招募健康志愿者进行痛阈测试对照，本台匹配规则硬性排除。',
      routeSummary: '物理压力测试（无药物给药）',
      regimenSummary: '受试人群包含健康志愿者，不适用确诊 NCL 患儿。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT07178288',
      statusNote: 'RECRUITING（硬性排除：健康人群/无关试验）',
      snapshotDate: '2026-11-25'
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      isDemo: true,
      name: '诺诺',
      ageYears: 4.5,
      tag: '4岁半 · CLN2晚期婴儿型 · TPP1复合杂合 · Ommaya囊ICV塞利培酶α每2周输注',
      headline: '4 岁半女童，CLN2 晚期婴儿型（TPP1 突变），Ommaya 脑室囊每 2 周输注塞利培酶 α 300mg，维持运动语言评分与无菌监护',
      anchorDate: '2025-06-15',
      anchorLabel: '植入 Ommaya 脑室囊并启动塞利培酶 α ICV 酶替代治疗',
      actionPlan: '维持 Q2W 脑室囊 ICV 塞利培酶 α 300mg 输注；严密监测穿刺部位与脑脊液白细胞；避免使用卡马西平等钠通道阻滞剂；每 3 个月复核 Hamburg 评分。',
      nclEvaluation: {
        assessedOn: '2025-05-20',
        onsetAgeMonths: 32,
        subtypeText: '晚期婴儿型神经元蜡样脂褐质沉积症（CLN2）',
        geneticMutationText: 'TPP1 基因复合杂合突变：c.622C>T (p.Arg208*) 无义突变及 c.509-1G>C 剪接突变，致病性明确',
        enzymeTpp1ActivityText: '外周血白细胞 TPP1 酶活性 0.12 nmol/h/mg（正常参考 5.0–25.0），重度缺乏',
        mriBrainText: '头颅高分辨 MRI 显示弥漫性大脑与小脑皮质萎缩，脑室系统对称性扩大，脑白质轻度脱髓鞘改变',
        clinicalFeaturesText: '起病初期表现为语言倒退与步态蹒跚，随后出现频繁肌阵挛抽搐及共济失调',
        evaluationOrg: '国家儿童医学中心罕见病诊治中心',
        reportRef: 'REP-CLN2-2025-0520'
      },
      ommayaRecords: [
        {
          infusionDate: '2026-11-18',
          timepointLabel: '第 37 次 ICV 输注',
          drugName: '塞利培酶 α (Cerliponase alfa)',
          doseMg: 300,
          routeText: '经右额 Ommaya 脑室囊穿刺脑室内输注（输液泵恒速维持 4 小时）',
          csfWbcVal: 1.2,
          csfProteinVal: 0.28,
          csfAppearanceText: '清亮无色透明，镜检无红细胞及异常结晶',
          reservoirSiteText: '右额囊体皮肤平整，无红肿波动、无压痛及渗液',
          vitalSignsText: '输注全程体温 36.6–37.1°C，心率 102–115 bpm，呼吸平稳，无药物热',
          hospitalOrg: '国家儿童医学中心儿科神经重症与输注中心',
          note: '输注耐受良好，冲管正常，脑室压力适中'
        },
        {
          infusionDate: '2026-11-04',
          timepointLabel: '第 36 次 ICV 输注',
          drugName: '塞利培酶 α (Cerliponase alfa)',
          doseMg: 300,
          routeText: '经右额 Ommaya 脑室囊穿刺脑室内输注',
          csfWbcVal: 1.5,
          csfProteinVal: 0.31,
          csfAppearanceText: '清亮无色透明',
          reservoirSiteText: '局部皮肤正常，穿刺孔愈合好',
          vitalSignsText: '体温正常，未见寒战及过敏反应',
          hospitalOrg: '国家儿童医学中心',
          note: '规律 Q2W 输注随访'
        },
        {
          infusionDate: '2026-10-21',
          timepointLabel: '第 35 次 ICV 输注',
          drugName: '塞利培酶 α (Cerliponase alfa)',
          doseMg: 300,
          routeText: '经右额 Ommaya 脑室囊穿刺脑室内输注',
          csfWbcVal: 2.0,
          csfProteinVal: 0.34,
          csfAppearanceText: '清亮透明',
          reservoirSiteText: '囊周皮肤无发红',
          vitalSignsText: '心率 108 bpm，体温 36.8°C',
          hospitalOrg: '国家儿童医学中心',
          note: '输注顺利'
        }
      ],
      treatments: [
        {
          courseKind: 'icv_ert',
          title: '塞利培酶 α ICV 酶替代治疗',
          regimenText: '塞利培酶 α 300mg 每 2 周（Q2W）经 Ommaya 囊脑室内恒速输注 4 小时',
          startDate: '2025-06-15',
          endDate: null,
          doseText: '300mg / Q2W',
          titrateSpeedText: '长期维持治疗',
          toleranceNotes: '耐受良好，输注前常规抗组胺药物预防过敏，未见脑室炎',
          statusText: '进行中',
          org: '国家儿童医学中心',
          note: 'CLN2 唯一特异性靶向药物'
        },
        {
          courseKind: 'valproate',
          title: '丙戊酸钠口服溶液抗癫痫',
          regimenText: '丙戊酸钠口服溶液 20 mg/kg/d 分早晚两次随餐口服',
          startDate: '2025-04-10',
          endDate: null,
          doseText: '150mg bid (300mg/d)',
          titrateSpeedText: '监测血药浓度与肝功血象',
          toleranceNotes: '血药浓度维持在 68 μg/mL，食欲平稳',
          statusText: '进行中',
          org: '罕见病神经专科门诊',
          note: '广谱抗肌阵挛一线药物'
        },
        {
          courseKind: 'levetiracetam',
          title: '左乙拉西坦口服溶液添加治疗',
          regimenText: '左乙拉西坦口服溶液 30 mg/kg/d 分两次口服',
          startDate: '2025-08-01',
          endDate: null,
          doseText: '250mg bid (500mg/d)',
          titrateSpeedText: '控制突发局部抽搐',
          toleranceNotes: '偶有轻微嗜睡，已适应',
          statusText: '进行中',
          org: '罕见病神经专科门诊',
          note: '联合协同抗肌阵挛'
        }
      ],
      labs: [
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2025-05-20', carePhase: '确诊基线', value: 0.12, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '荧光底物荧光分光光度法', org: '检验医学中心', reportId: 'LAB-TPP1-001' },
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2025-09-15', carePhase: '酶替代输注期', value: 0.18, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '外周血化验', org: '检验医学中心', reportId: 'LAB-TPP1-002' },
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2026-03-20', carePhase: '酶替代稳定期', value: 0.15, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '外周血化验', org: '检验医学中心', reportId: 'LAB-TPP1-003' },
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2026-11-18', carePhase: '长期随访', value: 0.16, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '外周血化验', org: '检验医学中心', reportId: 'LAB-TPP1-004' },

        { metricKey: 'CLN2_ML_SCORE', date: '2025-05-20', carePhase: '确诊基线', value: 4.0, unit: '分', refLow: 0, refHigh: 6, method: 'Hamburg量表评估', org: '神经专科', reportId: 'EVAL-ML-01' },
        { metricKey: 'CLN2_ML_SCORE', date: '2025-09-15', carePhase: '酶替代治疗初期', value: 4.0, unit: '分', refLow: 0, refHigh: 6, method: 'Hamburg量表评估', org: '神经专科', reportId: 'EVAL-ML-02' },
        { metricKey: 'CLN2_ML_SCORE', date: '2026-03-20', carePhase: '治疗半年', value: 3.0, unit: '分', refLow: 0, refHigh: 6, method: 'Hamburg量表评估', org: '神经专科', reportId: 'EVAL-ML-03' },
        { metricKey: 'CLN2_ML_SCORE', date: '2026-09-10', carePhase: '治疗一年余', value: 3.0, unit: '分', refLow: 0, refHigh: 6, method: 'Hamburg量表评估', org: '神经专科', reportId: 'EVAL-ML-04' },
        { metricKey: 'CLN2_ML_SCORE', date: '2026-11-18', carePhase: '近期评估', value: 3.0, unit: '分', refLow: 0, refHigh: 6, method: 'Hamburg量表评估', org: '神经专科', reportId: 'EVAL-ML-05' },

        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2025-05-20', carePhase: '基线期', value: 24.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-LOG-01' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2025-09-15', carePhase: '联合抗癫痫后', value: 14.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-LOG-02' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2026-03-20', carePhase: '调整稳定期', value: 8.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-LOG-03' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2026-09-10', carePhase: '近期控制', value: 6.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-LOG-04' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2026-11-18', carePhase: '最新周统计', value: 5.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-LOG-05' },

        { metricKey: 'PLASMA_NFL_PG', date: '2025-05-20', carePhase: '治疗前基线', value: 142.0, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 超敏单分子免疫检测', org: '中心实验室', reportId: 'NFL-01' },
        { metricKey: 'PLASMA_NFL_PG', date: '2025-09-15', carePhase: '治疗3个月', value: 88.5, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 检测', org: '中心实验室', reportId: 'NFL-02' },
        { metricKey: 'PLASMA_NFL_PG', date: '2026-03-20', carePhase: '治疗9个月', value: 52.0, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 检测', org: '中心实验室', reportId: 'NFL-03' },
        { metricKey: 'PLASMA_NFL_PG', date: '2026-11-18', carePhase: '治疗17个月', value: 43.6, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 检测', org: '中心实验室', reportId: 'NFL-04' },

        { metricKey: 'OCT_FOVEAL_THICKNESS_UM', date: '2025-05-20', carePhase: '眼底基线', value: 242.0, unit: 'μm', refLow: 220, refHigh: 260, method: '频域 OCT 扫描', org: '眼科中心', reportId: 'OCT-01' },
        { metricKey: 'OCT_FOVEAL_THICKNESS_UM', date: '2026-03-20', carePhase: '眼底复查', value: 228.0, unit: 'μm', refLow: 220, refHigh: 260, method: '频域 OCT 扫描', org: '眼科中心', reportId: 'OCT-02' },
        { metricKey: 'OCT_FOVEAL_THICKNESS_UM', date: '2026-11-18', carePhase: '眼底随访', value: 215.0, unit: 'μm', refLow: 220, refHigh: 260, method: '频域 OCT 扫描', org: '眼科中心', reportId: 'OCT-03' },

        { metricKey: 'CSF_WBC_COUNT', date: '2025-06-15', carePhase: '首次输注前', value: 0.8, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规细胞学', org: '检验科', reportId: 'CSF-01' },
        { metricKey: 'CSF_WBC_COUNT', date: '2026-03-20', carePhase: '第20次输注前', value: 1.4, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-02' },
        { metricKey: 'CSF_WBC_COUNT', date: '2026-10-21', carePhase: '第35次输注前', value: 2.0, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-03' },
        { metricKey: 'CSF_WBC_COUNT', date: '2026-11-04', carePhase: '第36次输注前', value: 1.5, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-04' },
        { metricKey: 'CSF_WBC_COUNT', date: '2026-11-18', carePhase: '第37次输注前', value: 1.2, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-05' },

        { metricKey: 'RESTING_HR_TEMP_IDX', date: '2025-05-20', carePhase: '基线期', value: 3120.0, unit: 'bpm·°C', refLow: 2800, refHigh: 3500, method: '静息体征监测', org: '儿科病房', reportId: 'VIT-01' },
        { metricKey: 'RESTING_HR_TEMP_IDX', date: '2026-03-20', carePhase: '随访期', value: 3240.0, unit: 'bpm·°C', refLow: 2800, refHigh: 3500, method: '静息体征监测', org: '儿科门诊', reportId: 'VIT-02' },
        { metricKey: 'RESTING_HR_TEMP_IDX', date: '2026-11-18', carePhase: '随访期', value: 3310.0, unit: 'bpm·°C', refLow: 2800, refHigh: 3500, method: '静息体征监测', org: '输注中心', reportId: 'VIT-03' },

        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2025-05-20', carePhase: '基线期', value: 2.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '家长与医生共评', reportId: 'ATX-01' },
        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2026-03-20', carePhase: '稳定期', value: 2.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '家长与医生共评', reportId: 'ATX-02' },
        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2026-09-10', carePhase: '近期自评', value: 2.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '家长自录', reportId: 'ATX-03' },
        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2026-11-18', carePhase: '最新自评', value: 2.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '家长自录', reportId: 'ATX-04' }
      ],
      myoclonusLogs: [
        {
          loggedOn: '2026-11-24',
          myoclonicCount: 1,
          generalizedSeizureCount: 0,
          seizureTypesObserved: '晨起轻微上肢肌阵挛抽动 1 次，持续约 2 秒',
          longestDurationSec: 2,
          ataxiaLevel: 2,
          sodiumChannelBlockerFlag: false,
          rescueMedAdministered: false,
          rescueMedDetail: '',
          note: '进食与穿衣需照护者扶持，未摔倒'
        },
        {
          loggedOn: '2026-11-20',
          myoclonicCount: 1,
          generalizedSeizureCount: 0,
          seizureTypesObserved: '下肢短暂抽搐，步态蹒跚',
          longestDurationSec: 3,
          ataxiaLevel: 2,
          sodiumChannelBlockerFlag: false,
          rescueMedAdministered: false,
          rescueMedDetail: '',
          note: '佩戴护膝防磕碰'
        }
      ],
      rescuePlans: [
        {
          planName: '诺诺 NCL/CLN2 急救与 Ommaya 感染应急预案',
          clusterRuleText: '1 小时内发生 ≥3 次肌阵挛发作或出现全面性强直阵挛发作',
          durationRuleText: '抽搐发作单次持续时间超过 3 分钟未自行停止',
          ommayaInfectionRule: 'Ommaya 囊周围皮肤发红、肿胀、局部触痛或波动感，伴体温 >38.5°C 或嗜睡呕吐，高度怀疑脑室炎，立即急诊送医！',
          contraindicatedDrugsText: '严禁使用卡马西平、苯妥英钠、奥卡西平及拉莫三嗪等钠通道阻滞剂，可诱发严重肌阵挛持续状态！',
          primaryRescueDrug: '咪达唑仑鼻喷剂（Midazolam Nasal Spray）',
          doseAndRoute: '单侧鼻孔喷雾 2.5mg (1 喷)，头偏向一侧保持气道通畅',
          secondDoseRule: '如 10 分钟后发作仍未停止且 120 急救人员未到达，可对侧鼻孔追加 2.5mg 一次',
          callEmergencyRule: '首次给药同时立即拨打 120 呼叫急救车，说明患儿患有罕见病 CLN2 脑室囊置入状态',
          emergencyPhone: '120 / 010-59718899',
          preferredHospital: '国家儿童医学中心急诊重症监护室',
          neurologistContact: '李主任门诊助理：13800109988',
          updateDate: '2026-11-20'
        }
      ],
      octRetinaLogs: [
        {
          loggedOn: '2026-11-18',
          fovealThicknessUm: 215.0,
          macularFindingsText: '双眼黄斑区轻度色素脱失，中心凹反射稍减弱，外核层厚度轻微变薄',
          ergWaveText: '明适应与暗适应 ERG b 波振幅轻度降低',
          visualAcuityText: '注视反应良好，能追物，可辨别彩色大图卡片',
          fundusPhotoRef: 'FP-2026-1118',
          org: '国家儿童医学中心眼科',
          note: 'CLN2 视功能尚处早中期，建议每半年复查一次 OCT'
        }
      ],
      devFunctionalLogs: [
        {
          assessedOn: '2026-11-18',
          cln2MlTotalScore: 3,
          cln2MotorScore: 2,
          cln2LanguageScore: 1,
          plasmaNflVal: 43.6,
          restingHrTempIdx: 3310.0,
          swallowingStatusText: '进食半流质正常，偶有饮水过急微咳，无需胃造瘘',
          mobilityStatusText: '可在平地上由成人单手牵扶步行 20 米以上，步态蹒跚微晃',
          assessedOrg: '儿童神经罕见病多学科门诊',
          note: '较 6 个月前 Hamburg 评分保持平稳，未见断崖式退步'
        }
      ],
      visitPrep: [
        {
          itemKind: 'question',
          content: '诺诺下周输注塞利培酶 α，脑脊液化验白细胞 1.2 是否完全属于安全范围？需要预防性抗生素吗？',
          sourceRef: '脑室囊随访',
          selectedForExport: true,
          addedOn: '2026-11-22',
          answered: false
        },
        {
          itemKind: 'question',
          content: '近期夜间睡眠中偶有上肢轻微抽搐 1 次，需要追加氯巴占剂量还是维持左乙拉西坦？',
          sourceRef: '发作日记',
          selectedForExport: true,
          addedOn: '2026-11-23',
          answered: false
        }
      ],
      feelings: [
        {
          kind: 'infusion_anxiety',
          notedOn: '2026-11-18',
          topic: '每次穿刺前的手心出汗',
          body: '诺诺扎针哭得心碎，做妈妈的整颗心都揪在一起，每次输注那 4 个小时眼睛都不敢闭一下，就怕发热和脑室感染。但看到她还能叫妈妈，再难也得坚持下去。',
          author: '诺诺妈妈',
          private: true
        },
        {
          kind: 'feel',
          notedOn: '2026-11-04',
          topic: '今天诺诺把积木搭起来了',
          body: '今天在康复垫上，诺诺居然自己把 3 块大积木叠起来了，还冲我笑。医生说塞利培酶起效稳住了运动功能，这就是我们全家最大的指望。',
          author: '诺诺爸爸',
          private: true
        }
      ],
      reports: [
        {
          reportDate: '2026-11-18',
          reportType: 'ommaya_csf',
          org: '国家儿童医学中心检验科',
          summaryText: '脑脊液白细胞 1.2 ×10⁶/L，蛋白 0.28 g/L，糖 3.6 mmol/L，无菌涂片阴性',
          fullText: '脑脊液常规及生化报告单：外观无色透明，潘氏试验阴性，白细胞计数 1.2×10⁶/L（单核为主 100%），未检出细菌真菌。',
          filePath: '/data/reports/csf-20261118.pdf',
          private: false
        }
      ],
      docs: [
        {
          title: '诺诺全外显子基因测序报告单（TPP1 突变）',
          docType: 'gene_report',
          filePath: '/data/docs/gene_wes_tpp1.pdf',
          fileSizeBytes: 2451200,
          private: false
        }
      ],
      hospitals: [
        {
          hospitalName: '国家儿童医学中心（北京儿童医院）',
          department: '罕见病中心 / 小儿神经内科',
          primaryPhysician: '方主任',
          addressText: '北京市西城区南礼士路 56 号',
          emergencyDeptPhone: '010-59718899',
          lastVisitDate: '2026-11-18'
        }
      ],
      savedTrials: ['NCT05791864', 'NCT01907087']
    },
    {
      id: 'profile-b',
      isDemo: true,
      name: '小航',
      ageYears: 11,
      tag: '11岁 · CLN3青少年型Batten病 · 1.02kb缺失 · 视网膜黄斑OCT随访与抗肌阵挛',
      headline: '11 岁男童，CLN3 青少年型 Batten 病，双眼进行性视网膜变性中心凹萎缩，左乙拉西坦+氯巴占联合抗肌阵挛，严格避免卡马西平',
      anchorDate: '2024-04-10',
      anchorLabel: '基因确诊 CLN3 纯合 1.02kb 缺失',
      actionPlan: '定期眼科 OCT 随访黄斑萎缩进程；抗肌阵挛用药维持，警惕步态共济失调摔伤；提供低视力辅具与防呛咳吞咽支持。',
      nclEvaluation: {
        assessedOn: '2024-04-10',
        onsetAgeMonths: 78,
        subtypeText: '青少年型神经元蜡样脂褐质沉积症（CLN3 / 典型 Batten 病）',
        geneticMutationText: 'CLN3 基因 1.02kb 缺失纯合突变（Exon 7-8 deletion），为国际公认 CLN3 最常见致病变异',
        enzymeTpp1ActivityText: 'TPP1 酶活性 14.8 nmol/h/mg（正常区间，排查排除 CLN2）',
        mriBrainText: '头颅 MRI 见小脑半球及蚓部脑沟增宽，双侧顶枕叶皮质轻度萎缩，海马结构尚可',
        clinicalFeaturesText: '6 岁起进行性视力下降，8 岁失明伴视网膜色素变性，9 岁起出现肌阵挛抽动与言语断续',
        evaluationOrg: '首都医科大学附属北京同仁医院眼科罕见病联合门诊',
        reportRef: 'REP-CLN3-2024-0410'
      },
      ommayaRecords: [],
      treatments: [
        {
          courseKind: 'levetiracetam',
          title: '左乙拉西坦联合抗肌阵挛',
          regimenText: '左乙拉西坦片 500mg 早晚各一次随餐口服',
          startDate: '2024-06-01',
          endDate: null,
          doseText: '500mg bid (1000mg/d)',
          titrateSpeedText: '控制肌阵挛抽动',
          toleranceNotes: '耐受良好',
          statusText: '进行中',
          org: '神经内科专科门诊',
          note: '一线抗惊厥抗肌抽动'
        },
        {
          courseKind: 'clobazam',
          title: '氯巴占片睡前添加治疗',
          regimenText: '氯巴占片 10mg 每晚睡前口服',
          startDate: '2025-02-15',
          endDate: null,
          doseText: '10mg qn',
          titrateSpeedText: '改善夜间肌抽动与睡眠片段化',
          toleranceNotes: '夜间睡眠质量提升，日间无明显过度镇静',
          statusText: '进行中',
          org: '小儿神经罕见病中心',
          note: '增强 GABA 能抑制'
        },
        {
          courseKind: 'coq10',
          title: '辅酶 Q10 与抗氧化支持',
          regimenText: '水溶性辅酶 Q10 100mg bid 口服联合维生素 E',
          startDate: '2024-05-01',
          endDate: null,
          doseText: '200mg/d',
          titrateSpeedText: '长期神经保护支持',
          toleranceNotes: '胃肠耐受良好',
          statusText: '进行中',
          org: '代谢病专科',
          note: '支持线粒体与减轻氧化应激'
        }
      ],
      labs: [
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2024-04-10', carePhase: '确诊鉴别', value: 14.8, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '荧光分光光度法', org: '中心检验科', reportId: 'LAB-TPP1-B1' },
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2025-05-15', carePhase: '年度随访', value: 15.2, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '化验复查', org: '中心检验科', reportId: 'LAB-TPP1-B2' },
        { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2026-11-15', carePhase: '近期随访', value: 14.6, unit: 'nmol/h/mg', refLow: 5.0, refHigh: 25.0, method: '化验复查', org: '中心检验科', reportId: 'LAB-TPP1-B3' },

        { metricKey: 'CLN2_ML_SCORE', date: '2024-04-10', carePhase: '初始基线', value: 5.0, unit: '分', refLow: 0, refHigh: 6, method: '临床评分表', org: '神经内科', reportId: 'ML-B1' },
        { metricKey: 'CLN2_ML_SCORE', date: '2025-05-15', carePhase: '随访一年', value: 4.0, unit: '分', refLow: 0, refHigh: 6, method: '临床评分表', org: '神经内科', reportId: 'ML-B2' },
        { metricKey: 'CLN2_ML_SCORE', date: '2026-11-15', carePhase: '近期随访', value: 3.0, unit: '分', refLow: 0, refHigh: 6, method: '临床评分表', org: '神经内科', reportId: 'ML-B3' },

        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2024-04-10', carePhase: '确诊初期', value: 18.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-B1' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2025-02-15', carePhase: '加氯巴占前', value: 28.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-B2' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2025-05-15', carePhase: '调整药物后', value: 12.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-B3' },
        { metricKey: 'MYOCLONIC_SEIZURE_WEEK', date: '2026-11-15', carePhase: '近期稳定', value: 9.0, unit: '次/周', refLow: 0, refHigh: 5, method: '家长发作日记', org: '家长自录', reportId: 'SZ-B4' },

        { metricKey: 'PLASMA_NFL_PG', date: '2024-04-10', carePhase: '基线期', value: 68.0, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 超敏检测', org: '中心实验室', reportId: 'NFL-B1' },
        { metricKey: 'PLASMA_NFL_PG', date: '2025-05-15', carePhase: '随访一年', value: 76.5, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 检测', org: '中心实验室', reportId: 'NFL-B2' },
        { metricKey: 'PLASMA_NFL_PG', date: '2026-11-15', carePhase: '近期检测', value: 82.0, unit: 'pg/mL', refLow: 0, refHigh: 15.0, method: 'Simoa 检测', org: '中心实验室', reportId: 'NFL-B3' },

        { metricKey: 'OCT_FOVEAL_THICKNESS_UM', date: '2024-04-10', carePhase: '确诊时眼底', value: 172.0, unit: 'μm', refLow: 220, refHigh: 260, method: 'OCT 断层扫描', org: '眼科中心', reportId: 'OCT-B1' },
        { metricKey: 'OCT_FOVEAL_THICKNESS_UM', date: '2025-05-15', carePhase: '随访复查', value: 148.0, unit: 'μm', refLow: 220, refHigh: 260, method: 'OCT 断层扫描', org: '眼科中心', reportId: 'OCT-B2' },
        { metricKey: 'OCT_FOVEAL_THICKNESS_UM', date: '2026-11-15', carePhase: '近期眼底', value: 134.0, unit: 'μm', refLow: 220, refHigh: 260, method: 'OCT 断层扫描', org: '眼科中心', reportId: 'OCT-B3' },

        { metricKey: 'CSF_WBC_COUNT', date: '2024-04-10', carePhase: '确诊腰穿', value: 1.0, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-B1' },
        { metricKey: 'CSF_WBC_COUNT', date: '2025-05-15', carePhase: '随访化验', value: 0.9, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-B2' },
        { metricKey: 'CSF_WBC_COUNT', date: '2026-11-15', carePhase: '近期化验', value: 1.1, unit: '×10⁶/L', refLow: 0, refHigh: 5.0, method: '脑脊液常规', org: '检验科', reportId: 'CSF-B3' },

        { metricKey: 'RESTING_HR_TEMP_IDX', date: '2024-04-10', carePhase: '基线期', value: 2980.0, unit: 'bpm·°C', refLow: 2800, refHigh: 3500, method: '体征记录', org: '神经门诊', reportId: 'VIT-B1' },
        { metricKey: 'RESTING_HR_TEMP_IDX', date: '2025-05-15', carePhase: '随访期', value: 3150.0, unit: 'bpm·°C', refLow: 2800, refHigh: 3500, method: '体征记录', org: '神经门诊', reportId: 'VIT-B2' },
        { metricKey: 'RESTING_HR_TEMP_IDX', date: '2026-11-15', carePhase: '近期记录', value: 3260.0, unit: 'bpm·°C', refLow: 2800, refHigh: 3500, method: '体征记录', org: '神经门诊', reportId: 'VIT-B3' },

        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2024-04-10', carePhase: '基线期', value: 2.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '门诊评级', reportId: 'ATX-B1' },
        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2025-05-15', carePhase: '随访期', value: 3.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '门诊评级', reportId: 'ATX-B2' },
        { metricKey: 'MYOCLONUS_ATAXIA_GRADE', date: '2026-11-15', carePhase: '最新自评', value: 3.0, unit: '级', refLow: 1, refHigh: 4, method: '客观功能自评', org: '家长自录', reportId: 'ATX-B3' }
      ],
      myoclonusLogs: [
        {
          loggedOn: '2026-11-23',
          myoclonicCount: 2,
          generalizedSeizureCount: 0,
          seizureTypesObserved: '午休醒后突发双上肢肌抽搐，水杯滑落',
          longestDurationSec: 4,
          ataxiaLevel: 3,
          sodiumChannelBlockerFlag: false,
          rescueMedAdministered: false,
          rescueMedDetail: '',
          note: '双眼视力全盲，行走需全程牵引扶持，防跌倒碰撞'
        }
      ],
      rescuePlans: [
        {
          planName: '小航 CLN3 急救预案与用药禁忌卡',
          clusterRuleText: '连续多次肌阵挛抽动导致无法站立或突发全身性抽搐',
          durationRuleText: '全身痉挛发作超过 3 分钟未止',
          ommayaInfectionRule: '未植入脑室囊，本项不适用',
          contraindicatedDrugsText: '严禁用卡马西平、奥卡西平、苯妥英钠或拉莫三嗪等可能加重肌阵挛的钠通道阻滞剂！',
          primaryRescueDrug: '地西泮直肠给药凝胶（Diazepam Rectal Gel）',
          doseAndRoute: '经直肠给药 5mg 缓慢推注',
          secondDoseRule: '15 分钟内无缓解追加呼叫救护车',
          callEmergencyRule: '抽搐持续或出现呼吸表浅发绀立即拨打 120',
          emergencyPhone: '120 / 010-67129999',
          preferredHospital: '首都医科大学附属北京同仁医院急诊科',
          neurologistContact: '王主任：13900118822',
          updateDate: '2026-11-15'
        }
      ],
      octRetinaLogs: [
        {
          loggedOn: '2026-11-15',
          fovealThicknessUm: 134.0,
          macularFindingsText: '双眼黄斑中心凹重度萎缩平坦化，外核层几乎完全消失，伴广泛椒盐样色素沉积',
          ergWaveText: '全视野 ERG 呈平坦熄灭型（Extinguished），感光细胞功能丧失',
          visualAcuityText: '双眼视力光感（Light Perception），瞳孔对光反射迟钝',
          fundusPhotoRef: 'FP-2026-1115-B',
          org: '同仁眼科研究所',
          note: 'CLN3 典型终末期视网膜表现，需居家防摔伤'
        }
      ],
      devFunctionalLogs: [
        {
          assessedOn: '2026-11-15',
          cln2MlTotalScore: 3,
          cln2MotorScore: 2,
          cln2LanguageScore: 1,
          plasmaNflVal: 82.0,
          restingHrTempIdx: 3260.0,
          swallowingStatusText: '咀嚼缓慢，可进食软食与糊状营养餐，防呛咳',
          mobilityStatusText: '因失明及小脑性共济失调需双人搀扶或轮椅代步',
          assessedOrg: '神经内科罕见病专病组',
          note: '注意居家防摔与心理情绪安抚'
        }
      ],
      visitPrep: [
        {
          itemKind: 'question',
          content: '小航目前视力仅存光感，国际上针对 CLN3 的 AAV 基因治疗试验目前开组情况如何？有适合的观察性队列吗？',
          sourceRef: '试验咨询',
          selectedForExport: true,
          addedOn: '2026-11-20',
          answered: false
        }
      ],
      feelings: [
        {
          kind: 'regression_stress',
          notedOn: '2026-11-15',
          topic: '摸索着拉住我的手',
          body: '害怕孩子慢慢不会叫妈妈，每当小航在黑暗里摸索着找我的手时，我都偷偷在走廊擦眼泪不敢让他察觉。再苦再累，爸爸妈妈也会做你一辈子的眼睛。',
          author: '小航妈妈',
          private: true
        }
      ],
      reports: [
        {
          reportDate: '2026-11-15',
          reportType: 'oct_retina',
          org: '同仁医院眼科',
          summaryText: '双眼黄斑中心凹厚度 134 μm，外核层广泛萎缩，视网膜电图呈熄灭型',
          fullText: '频域 OCT 及眼底照相报告：双眼视网膜神经上皮层变薄，黄斑中心凹解剖结构消失。',
          filePath: '/data/reports/oct-20261115.pdf',
          private: false
        }
      ],
      docs: [
        {
          title: '小航 CLN3 1.02kb 缺失突变基因检测报告',
          docType: 'gene_report',
          filePath: '/data/docs/cln3_deletion_report.pdf',
          fileSizeBytes: 1894000,
          private: false
        }
      ],
      hospitals: [
        {
          hospitalName: '首都医科大学附属北京同仁医院',
          department: '眼科中心 / 神经眼科',
          primaryPhysician: '王教授',
          addressText: '北京市东城区东交民巷 1 号',
          emergencyDeptPhone: '010-58269911',
          lastVisitDate: '2026-11-15'
        }
      ],
      savedTrials: ['NCT03307304', 'NCT04613089']
    }
  ]

  var DEMO_DATA = {
    TODAY: '2026-11-25',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }

  global.DEMO_DATA = DEMO_DATA
})(typeof window !== 'undefined' ? window : globalThis)
