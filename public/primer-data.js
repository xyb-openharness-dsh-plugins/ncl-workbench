/* 36 号 · 疾病概要（神经元蜡样脂褐质沉积症 NCL / Batten Disease · 小脂宝 NclPal · 罕见病 #55）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '神经元蜡样脂褐质沉积症（Neuronal Ceroid Lipofuscinoses, NCL / Batten Disease · ICD-11: 5C56.1 · 罕见病 #55）',
  brand: '小脂宝 NclPal',
  updated: '2026-11-25',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义与临床特征',
      intro: '神经元蜡样脂褐质沉积症（NCL，俗称 Batten 病）是一组由溶酶体相关基因突变导致的常染色体隐性遗传神经退行性病变，特征为自体荧光脂褐质（Lipofuscin）在神经元及网状内皮组织溶酶体内进行性异常蓄积，引发神经元凋亡、大脑与小脑皮质萎缩及视网膜感光细胞变性。',
      points: [
        '主要临床亚型与基因分型：最常见且具靶向酶替代治疗的是晚期婴儿型（CLN2 型，由 TPP1 基因突变导致三肽基肽酶 1 缺陷），多在 2–4 岁起病，表现为语言迟缓、难治性肌阵挛癫痫、共济失调与运动衰退；青少年型（CLN3 型，常见 1.02kb 缺失纯合）多在 4–10 岁起病，以进行性视网膜变性致盲伴认知行为倒退为特征。',
        'Ommaya 脑室囊无菌监护与脑室炎预警：CLN2 患儿接受经 Ommaya 囊脑室内输注塞利培酶 α 期间，每次穿刺需严格无菌操作并检测脑脊液外观、白细胞数与蛋白；若出现持续高热（>38.5°C）、剧烈头痛烦躁、喷射性呕吐或囊周皮肤红肿波动，需高度警惕脑室炎与导管感染，立即急诊送检。',
        '抗肌阵挛用药警示与神经轴突损伤标志物：NCL 患儿肌阵挛癫痫显著，卡马西平、苯妥英钠、奥卡西平及拉莫三嗪等钠通道阻滞剂可能加重肌阵挛抽搐，应慎用或禁用；血浆神经丝轻链蛋白（NfL）是反映中枢神经元轴突损伤活跃度的关键血液生物标志物。'
      ],
      sources: [
        {
          org: 'NCL International Consortium',
          doc: 'Diagnostic and Clinical Guidelines for Neuronal Ceroid Lipofuscinoses',
          version: '国际 NCL 指南口径',
          original: false,
          secondaryUrl: 'https://www.nature.com/articles/ejhg201568',
          note: '国际 NCL 协作组织临床分类与诊断共识'
        },
        {
          org: 'World Health Organization (WHO)',
          doc: 'International Classification of Diseases 11th Revision (ICD-11: 5C56.1)',
          version: '2024–2026',
          original: false,
          secondaryUrl: 'https://icd.who.int/browse/2024-01/mms/en#5C56.1',
          note: 'WHO 疾病分类中神经元蜡样脂褐质沉积症条目'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有酶活性判定、CLN2 评分计算与用药方案均归罕见病/小儿神经科专科主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['中华医学会儿科学分会神经学组', '儿童神经元蜡样脂褐质沉积症诊治专家共识', '专家共识口径已核', { nolink: true, text: '公开文献口径已核', note: '对齐 TPP1 酶学检测、基因突变鉴定、ICV 酶替代治疗与对症监护规范' }, '明确 CLN2/CLN3 专科字段、脑脊液常规与用药禁忌记录，仅照录医生原话'],
          ['European Batten Disease Consortium', 'Clinical Management Guidelines for CLN2 and CLN3 Batten Disease', '2023–2026', { url: 'https://www.nature.com/articles/ejhg201568', kind: 'hub', text: '国际指南入口 ↗', note: '国际指南官方目录入口，本台未随包分发原件' }, '对齐 Hamburg CLN2 运动与语言评分表体系、视网膜 OCT 随访与抗肌阵挛阶梯'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, 'ICV 酶替代治疗相关发热、抽搐、脑室感染与不良反应对照'],
          ['ClinicalTrials.gov', 'API v2 离线快照（60 条）', '2026-11-25', { url: 'https://clinicaltrials.gov/search?cond=Neuronal+Ceroid+Lipofuscinosis', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'European Batten Disease Consortium',
          doc: 'Clinical Management Guidelines for CLN2 and CLN3',
          version: '公开入口',
          entry: true,
          url: 'https://www.nature.com/articles/ejhg201568',
          note: 'Batten 病临床管理指南'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.nature.com/articles/ejhg201568',
        rationale: '严格按照国际罕见病共识分类，依次呈现脑室内酶替代治疗（塞利培酶 α Cerliponase alfa）、抗肌阵挛/广谱抗癫痫用药管理、眼科黄斑 OCT 视功能随访、吞咽胃造瘘与缓和医疗照护，不作个体排序推荐。'
      },
      intro: 'NCL 的综合管理强调早诊早治与跨学科综合支持：以延缓运动语言退化、控制肌阵挛抽搐、保障 Ommaya 脑室囊无菌安全与维护患儿生活质量为核心目标。',
      points: [
        '脑室内酶替代治疗（ICV ERT）：重组人三肽基肽酶 1（塞利培酶 α，Cerliponase alfa，商品名 Brineura）经外科植入的 Ommaya 脑室储液囊每两周脑室内输注 300mg，可显著延缓 CLN2 患儿运动与语言评分衰退；输注全流程需严格执行无菌防护并留样化验脑脊液白细胞。',
        '抗肌阵挛对症治疗与药物禁忌：优先选用丙戊酸钠、左乙拉西坦、氯巴占、吡仑帕奈或托吡酯等广谱药物，注意避免卡马西平/奥卡西平/苯妥英钠/拉莫三嗪加重肌阵挛发作；辅酶 Q10 与维生素抗氧化剂作为辅助支持。',
        '4 组 8 项核心监测：酶学与临床评分（TPP1_ENZYME_ACTIVITY 酶活性、CLN2_ML_SCORE Hamburg评分）、发作与轴突损伤（MYOCLONIC_SEIZURE_WEEK 每周肌阵挛频次、PLASMA_NFL_PG 血浆神经丝轻链）、黄斑与脑脊液监护（OCT_FOVEAL_THICKNESS_UM 黄斑中心凹厚度、CSF_WBC_COUNT 脑脊液白细胞计数）及自主神经与功能（RESTING_HR_TEMP_IDX 心率体温指数、MYOCLONUS_ATAXIA_GRADE 共济失调等级离散节点）。',
        '以上仅为公开指南中的常见诊疗路径与监测框架，不代表任何一项适合你；具体方案与急救预案需要问你的医生。'
      ],
      sources: [
        {
          org: 'European Batten Disease Consortium',
          doc: 'Consensus Clinical Management Guidelines for CLN2 Disease',
          version: '2023–2026',
          original: false,
          url: 'https://www.nature.com/articles/ejhg201568',
          secondaryUrl: 'https://www.nature.com/articles/ejhg201568',
          note: 'CLN2 脑室输注、评分量表与急救管理规范'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期专科照护',
      intro: '近年 NCL 领域临床研究聚焦于 AAV 基因替代治疗（脑内或鞘内给药）、小分子自噬调节剂、造血干细胞移植及针对视网膜光感受器的玻璃体腔内酶学/基因输注，探索神经退行性病变的多靶点保护。',
      points: [
        'AAV 基因治疗临床试验：针对 CLN2、CLN3、CLN6 及 CLN7 等亚型的重组腺相关病毒（AAV）基因药物多项全球早期试验正在进行，评估脑实质/脑室直接转导外源基因的长期耐受性与神经功能保留。',
        '居家护理与长期多学科照护：进食呛咳频繁患儿及早评估经皮内镜下胃造瘘（PEG），防范吸入性肺炎；视力下降患儿给予居家无障碍改造与低视力辅具支持；长期记录肌阵挛发作日记与 Ommaya 囊局部皮肤状态。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Neuronal Ceroid Lipofuscinosis Clinical Studies Snapshot (60 Studies)',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Neuronal+Ceroid+Lipofuscinosis',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
