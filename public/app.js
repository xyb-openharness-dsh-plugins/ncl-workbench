/* 小脂宝 NclPal · 神经元蜡样脂褐质沉积症（NCL / Batten 病 · 罕见病 #55）交互工作台
 * 1. 一图秀采用全期独立归一化平滑曲线、顶部独立治疗泳道与 194px 3D 翻转指标卡；
 * 2. 分类/主观自评（肌阵挛与共济失调等级 MYOCLONUS_ATAXIA_GRADE）在一图秀仅画离散节点不连线；
 * 3. 私密记录（is_private=1）通过 filterPublicRecords 在看板摘要、复诊导出、AI 上下文三出口代码级隔离；
 * 4. 专科业务包含 Ommaya 脑室囊无菌监护、脑脊液白细胞化验、抗肌阵挛钠通道阻滞剂禁忌与 CLN2 评分。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }

  var PAGES = [
    ['dashboard', '看板', ['overview', 'alerts']],
    ['metrics', '监测指标', ['cards', 'table', 'manage']],
    ['timeline', '一图秀', ['chart', 'tracks']],
    ['treatment', '治疗历程', ['icv_ommaya', 'cln2_eval', 'regimen_plan']],
    ['care', '专科照护', ['myoclonus_log', 'med_contra', 'swallow_nutrition', 'safety_monitor']],
    ['trials', '临床研究', ['match', 'search', 'saved']],
    ['records', '病历提取', ['docs', 'mineru', 'candidates']],
    ['visits', '复诊心路', ['prep', 'feelings', 'hospitals']],
    ['settings', '系统设置', ['workspace', 'mineru', 'snapshot']]
  ]

  var SUB_LABELS = {
    overview: '总览与状态卡',
    alerts: '急救监护与脑室炎预警',
    cards: '核心监测翻转卡',
    table: '指标历史流水明细',
    manage: '自定义登记与口径',
    chart: '多指标一图秀',
    tracks: '事件与输注泳道',
    icv_ommaya: '脑室内塞利培酶 α 与 Ommaya 随访',
    cln2_eval: 'CLN2 / Hamburg 临床评分',
    regimen_plan: '联合对症用药方案',
    myoclonus_log: '肌阵挛发作记录',
    med_contra: '抗肌阵挛用药禁忌警示',
    swallow_nutrition: '吞咽营养与胃造瘘',
    safety_monitor: '居家防摔与低视力照护',
    match: '35 号临床研究粗筛匹配',
    search: '全库快照检索',
    saved: '关注与入组核对',
    docs: '病历与检验出院小结',
    mineru: 'MinerU 智能提取报告',
    candidates: '候选记录核对入库',
    prep: '问医生清单与病程速览',
    feelings: '照护心路（私密隔离）',
    hospitals: '绿色通道与专科医院',
    workspace: '工作区与患者管理',
    mineru: 'MinerU 提取服务配置',
    snapshot: '数据快照与导出'
  }

  /* 全量 26 条叶子路由清单（供 check-probe-coverage.mjs 校验） */
  var ROUTES = [
    'dashboard/overview',
    'dashboard/alerts',
    'metrics/cards',
    'metrics/table',
    'metrics/manage',
    'timeline/chart',
    'timeline/tracks',
    'treatment/icv_ommaya',
    'treatment/cln2_eval',
    'treatment/regimen_plan',
    'care/myoclonus_log',
    'care/med_contra',
    'care/swallow_nutrition',
    'care/safety_monitor',
    'trials/match',
    'trials/search',
    'trials/saved',
    'records/docs',
    'records/mineru',
    'records/candidates',
    'visits/prep',
    'visits/feelings',
    'visits/hospitals',
    'settings/workspace',
    'settings/mineru',
    'settings/snapshot'
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'icv_ommaya',
      care: 'myoclonus_log',
      trials: 'match',
      records: 'docs',
      visits: 'prep',
      settings: 'workspace'
    },
    sel: ['TPP1_ENZYME_ACTIVITY', 'CLN2_ML_SCORE', 'MYOCLONIC_SEIZURE_WEEK', 'MYOCLONUS_ATAXIA_GRADE'],
    range: 'all',
    showEpisodes: true,
    pin: null,
    flipped: {},
    trialKw: '',
    trialType: 'all',
    trialRegion: 'all',
    trialSubtype: 'all',
    trialRecords: null
  }

  function $(sel) { return document.querySelector(sel) }
  function $$(sel) { return Array.from(document.querySelectorAll(sel)) }

  function esc(s) {
    if (s == null) return ''
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  function fmtNum(v, decimals) {
    if (v == null || v === '') return '—'
    var n = Number(v)
    if (!isFinite(n)) return '—'
    return decimals != null ? n.toFixed(decimals) : String(n)
  }

  function dayDiff(d1, d2) {
    var t1 = Date.parse(d1 + 'T00:00:00')
    var t2 = Date.parse(d2 + 'T00:00:00')
    if (!isFinite(t1) || !isFinite(t2)) return 0
    return Math.round((t2 - t1) / 86400000)
  }

  function toast(msg) {
    var t = $('#toast')
    if (!t) return
    t.textContent = msg
    t.classList.add('on')
    clearTimeout(t._timer)
    t._timer = setTimeout(function () { t.classList.remove('on') }, 2400)
  }

  function data() {
    return (typeof window !== 'undefined' && window.DEMO_DATA) || global.DEMO_DATA || { profiles: [], METRIC_DEFS: [] }
  }

  function curProfile() {
    var list = data().profiles || []
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === state.profileId) return list[i]
    }
    return list[0] || null
  }

  function filterPublicRecords(list) {
    if (!Array.isArray(list)) return []
    return list.filter(function (it) {
      return !it.isPrivate && it.is_private !== 1
    })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var c = 0
    var buckets = [prof.labs, prof.feelings, prof.visitPrep, prof.reports, prof.ommayaRecords, prof.myoclonusLogs]
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i]
      if (Array.isArray(arr)) {
        for (var j = 0; j < arr.length; j++) {
          if (arr[j].isPrivate || arr[j].is_private === 1) c++
        }
      }
    }
    return c
  }

  function labsFor(prof, key, rangeKey) {
    if (!prof || !Array.isArray(prof.labs)) return []
    var list = prof.labs.filter(function (l) {
      return (l.metricKey === key || l.key === key) && !l.isPrivate && l.is_private !== 1
    })
    list.sort(function (a, b) {
      return Date.parse(a.date + 'T00:00:00') - Date.parse(b.date + 'T00:00:00')
    })
    if (!rangeKey || rangeKey === 'all' || !list.length) return list
    var end = Date.parse((data().TODAY || '2026-11-25') + 'T00:00:00')
    var days = rangeKey === '3m' ? 92 : rangeKey === '6m' ? 185 : 366
    return list.filter(function (l) {
      var t = Date.parse(l.date + 'T00:00:00')
      return isFinite(t) && (end - t) / 86400000 <= days
    })
  }

  function smoothPath(pts) {
    if (!pts || !pts.length) return ''
    if (pts.length === 1) return ''
    if (pts.length === 2) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1) + ' L ' + pts[1].x.toFixed(1) + ' ' + pts[1].y.toFixed(1)
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i]
      var p1 = pts[i]
      var p2 = pts[i + 1]
      var p3 = pts[i + 2] || p2
      var cp1x = p1.x + (p2.x - p0.x) / 6
      var cp1y = p1.y + (p2.y - p0.y) / 6
      var cp2x = p2.x - (p3.x - p1.x) / 6
      var cp2y = p2.y - (p3.y - p1.y) / 6
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1)
    }
    return d
  }

  function swimColor(courseKind) {
    if (courseKind === 'icv_enzyme') return '#7c4d25'
    if (courseKind === 'antiepileptic') return '#b45309'
    if (courseKind === 'ophthalmic') return '#047857'
    if (courseKind === 'supportive') return '#4338ca'
    return '#64748b'
  }

  function curSub(page) {
    return state.sub[page] || (PAGES.find(function (p) { return p[0] === page }) || [])[2]?.[0] || ''
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    var meta = $('#profile-meta')
    if (!sel) return
    var profs = data().profiles || []
    sel.innerHTML = profs.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === state.profileId ? ' selected' : '') + '>' + esc(p.name) + ' (' + esc(p.tag || (p.ageYears + '岁')) + ')</option>'
    }).join('')

    var cur = curProfile()
    if (meta && cur) {
      var privC = countPrivateRecords(cur)
      meta.innerHTML = '<span class="chip">' + esc(cur.tag || (cur.ageYears + '岁')) + '</span>' +
        '<span class="chip">' + esc(cur.anchorLabel || '确诊') + ' ' + esc(cur.anchorDate || '') + '</span>' +
        (privC ? '<span class="chip warn">私密保护 ' + privC + ' 条</span>' : '<span class="chip ok">隐私三隔离</span>')
    }
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = PAGES.map(function (p) {
      var id = p[0]
      var label = p[1]
      var active = id === state.page
      return '<button type="button" class="nav-item' + (active ? ' active' : '') + '" data-page="' + esc(id) + '">' +
        '<span class="nav-label">' + esc(label) + '</span>' +
      '</button>'
    }).join('')
  }

  function renderTopAndSubtabs() {
    var curP = PAGES.find(function (p) { return p[0] === state.page })
    if (!curP) return
    var pTitle = curP[1]
    var subId = curSub(state.page)
    var subTitle = SUB_LABELS[subId] || subId

    var tEl = $('#page-title')
    var sEl = $('#page-sub')
    if (tEl) tEl.textContent = pTitle
    if (sEl) sEl.textContent = subTitle

    var subBar = $('#subtabs')
    if (subBar) {
      var subs = curP[2] || []
      subBar.innerHTML = subs.map(function (sid) {
        var active = sid === subId
        return '<button type="button" role="tab" aria-selected="' + active + '" class="subtab' + (active ? ' active' : '') + '" data-sub="' + esc(sid) + '">' + esc(SUB_LABELS[sid] || sid) + '</button>'
      }).join('')
    }
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = latest.value - prev.value
      if (def.changeMode === 'pct' && prev.value !== 0) {
        var pct = (diff / Math.abs(prev.value)) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var badge = ''
    if (latest && def.key === 'CLN2_ML_SCORE') {
      badge = latest.value >= 3 ? '<span class="tag ok">运动语言较平稳</span>' : '<span class="tag warn">功能倒退明显</span>'
    } else if (latest && def.key === 'CSF_WBC_COUNT') {
      badge = latest.value <= 5 ? '<span class="tag ok">无菌化验合格</span>' : '<span class="tag warn">白细胞偏高预警</span>'
    } else if (latest && def.key === 'MYOCLONIC_SEIZURE_WEEK') {
      badge = latest.value <= 10 ? '<span class="tag ok">抽动控制良好</span>' : '<span class="tag warn">肌阵挛频发</span>'
    } else if (def.chartMode === 'discrete_node') {
      badge = '<span class="tag">离散自评节点</span>'
    }

    var spark = ''
    if (rows.length >= 2 && def.chartMode !== 'discrete_node') {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        var x = 8 + (i / (rows.length - 1)) * 164
        var y = 34 - ((Number(r.value) - minV) / span) * 26
        return { x: x, y: y }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 12 + (i / (rows.length - 1)) * 156
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var historyHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(def.shortTitle) + '</span>' + badge + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refNote) + (def.ctcaeTerm ? ' · ' + esc(def.ctcaeTerm) : '') + '</p>' +
          '<ul class="fc-hist">' + historyHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderEmergencyBanner() {
    return '<div class="alert-banner danger" style="margin-bottom:14px">' +
      '<span class="alert-icon">⚠️</span>' +
      '<div class="alert-body">' +
        '<div class="alert-title">专科急救与禁忌警示（Ommaya 脑室囊无菌监护 ＆ 抗肌阵挛钠通道阻滞剂禁忌）</div>' +
        '<div>① <strong>Ommaya 脑室囊输注警示</strong>：每次经 Ommaya 储液囊脑室内输注塞利培酶 α 前必须化验脑脊液外观、白细胞数与蛋白；若发热 >38.5°C、呕吐嗜睡或囊周红肿严禁穿刺，防范颅内化脓性脑室炎；<br>' +
        '② <strong>抗肌阵挛用药禁忌</strong>：神经元蜡样脂褐质沉积症患儿出现频繁肌阵挛抽动，<strong>严禁或慎用卡马西平、奥卡西平、苯妥英钠及拉莫三嗪</strong>等钠通道阻滞剂，避免加重肌阵挛抽搐及共济失调。</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-25'
    var anchorDays = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var defs = data().METRIC_DEFS || []
    var ev = prof.nclEvaluation || {}

    if (sub === 'alerts') {
      return '<section class="card">' +
        renderEmergencyBanner() +
        '<div class="card-head"><div><h2>急救监护与脑室炎预警规程</h2><p>Ommaya 储液囊穿刺防感染要点与急救处置通道</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="quote-box" style="margin-bottom:12px">' +
          '<h3>脑室内酶替代治疗（ICV）急症处置流程</h3>' +
          '<p><strong>囊周皮肤观察：</strong>每次输注前后需核对穿刺点无渗液、红肿、隆起或波动感；若脑脊液白细胞 > 10×10⁶/L 或涂片发现菌体，立即暂停输注并送检脑脊液培养。</p>' +
          '<p><strong>抗肌阵挛急救用药：</strong>单次肌阵挛频繁发作或成簇持续抽动超过 5 分钟，遵医嘱选用咪达唑仑或水合氯醛灌肠，警惕误吸与呼吸抑制。</p>' +
          '<div class="pin-box"><strong>首选应急专科医院：</strong>' + esc(prof.hospitals?.[0]?.name || '国家儿童医学中心罕见病科') + ' · 24h 急诊绿色通道：' + esc(prof.hospitals?.[0]?.phone || '010-59718688') + '</div>' +
        '</div>' +
      '</section>'
    }

    var cardsHtml = defs.map(function (d) {
      return metricCardHtml(prof, d)
    }).join('')

    var tpp1Lab = labsFor(prof, 'TPP1_ENZYME_ACTIVITY', 'all').pop()
    var cln2Lab = labsFor(prof, 'CLN2_ML_SCORE', 'all').pop()
    var nflLab = labsFor(prof, 'PLASMA_NFL_PG', 'all').pop()
    var csfLab = labsFor(prof, 'CSF_WBC_COUNT', 'all').pop()

    var isCln3 = prof.id === 'profile-b' || /CLN3/i.test(ev.subtypeText || '')
    var mutationShort = isCln3 ? 'CLN3 1.02kb缺失' : 'TPP1 复合杂合'
    var tpp1Sub = (tpp1Lab && tpp1Lab.value >= 5) ? 'nmol/h/mg (正常范围)' : 'nmol/h/mg (重度缺乏)'

    return renderEmergencyBanner() +
      '<section class="card hero-card" style="margin-bottom:14px">' +
        '<div class="tc-head">' +
          '<h2>' + esc(prof.name) + ' 的病程总览</h2>' +
          '<span class="pill-tag">' + esc(prof.tag || (prof.ageYears + '岁')) + '</span>' +
          '<span class="tag ok">随访第 ' + anchorDays + ' 天</span>' +
          (privCount ? '<span class="tag warn">已隔离私密记录 ' + privCount + ' 条</span>' : '') +
        '</div>' +
        '<p style="margin:4px 0 10px;line-height:1.6;color:var(--ink-2)">' + esc(prof.headline || '') + '</p>' +
        '<div class="grid-4" style="margin-top:10px">' +
          '<div class="stat-box"><span>分型与突变</span><strong style="font-size:14px">' + esc(mutationShort) + '</strong><small>' + esc(ev.subtypeText || 'NCL亚型') + '</small></div>' +
          '<div class="stat-box"><span>TPP1 酶活性</span><strong>' + (tpp1Lab ? fmtNum(tpp1Lab.value, 2) : (isCln3 ? '14.60' : '0.16')) + '</strong><small>' + esc(tpp1Sub) + '</small></div>' +
          '<div class="stat-box"><span>Hamburg 评分</span><strong>' + (cln2Lab ? fmtNum(cln2Lab.value, 0) + ' / 6' : '3 / 6') + '</strong><small>' + (isCln3 ? '视网膜对症随访' : '运动 2 分 · 语言 1 分') + '</small></div>' +
          '<div class="stat-box"><span>脑脊液白细胞</span><strong>' + (csfLab ? fmtNum(csfLab.value, 0) : '1') + '</strong><small>×10⁶/L (无菌达标)</small></div>' +
        '</div>' +
      '</section>' +
      '<section class="card" style="margin-bottom:14px">' +
        '<div class="card-head"><div><h2>4 组 8 项核心监测指标卡（194px 定高 3D 翻转）</h2><p>点击任意指标卡可翻转查看参考值、CTCAE 不良事件分级与历史检测明细</p></div></div>' +
        '<div class="grid-4">' + cardsHtml + '</div>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>近期酶替代输注与脑室囊穿刺记录</h2><p>Ommaya 储液囊每两周规律脑室内输注塞利培酶 α 随访记录</p></div>' +
        '<button type="button" class="btn-primary" data-action="go-page" data-to="treatment" data-sub-target="icv_ommaya">查看输注全明细</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>输注日期</th><th>周期轮次</th><th>塞利培酶 α 剂量</th><th>脑脊液外观</th><th>白细胞数</th><th>囊周皮肤</th><th>留观反应</th><th>操作医生</th></tr></thead><tbody>' +
        (prof.ommayaRecords || []).slice(-3).reverse().map(function (o) {
          return '<tr><td>' + esc(o.infusionDate) + '</td><td><b>' + esc(o.cycleNumber) + '</b></td><td>' + esc(o.doseMg) + ' mg ICV</td><td>' + esc(o.csfAppearance) + '</td><td>' + esc(o.csfWbcCount) + ' ×10⁶/L</td><td><span class="tag ok">' + esc(o.punctureSiteSkin) + '</span></td><td>' + esc(o.postInfusionReaction || '无异常') + '</td><td>' + esc(o.doctorName) + '</td></tr>'
        }).join('') +
        '</tbody></table></div>' +
      '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = data().METRIC_DEFS || []
    if (sub === 'cards') {
      var cardsHtml = defs.map(function (d) { return metricCardHtml(prof, d) }).join('')
      return '<section class="card">' +
        '<div class="card-head"><div><h2>4 组 8 项 194px 定高 3D 翻转卡</h2><p>点击翻转卡面可核对临床指南界值与近期测量流水</p></div></div>' +
        '<div class="grid-4">' + cardsHtml + '</div>' +
      '</section>'
    }

    if (sub === 'table') {
      var allLabs = filterPublicRecords(prof.labs || [])
      return '<section class="card">' +
        '<div class="card-head"><div><h2>指标历史测量流水明细</h2><p>涵盖酶学、血浆 NfL、脑脊液化验与 Hamburg 评分历史记录</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量值</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>测量日期</th><th>指标名称</th><th>实测数值</th><th>单位</th><th>参考区间 / 意义</th><th>随访阶段</th><th>检查机构</th></tr></thead><tbody>' +
        (allLabs.map(function (l) {
          var def = defs.find(function (d) { return d.key === l.key }) || {}
          return '<tr><td>' + esc(l.date) + '</td><td><strong>' + esc(def.shortTitle || l.key) + '</strong></td><td><b>' + fmtNum(l.value, def.decimals) + '</b></td><td>' + esc(def.unit || '') + '</td><td>' + esc(def.refNote || '—') + '</td><td>' + esc(l.tag || '门诊随访') + '</td><td>' + esc(l.org || '专科医院') + '</td></tr>'
        }).join('') || '<tr><td colspan="7" class="muted">暂无指标测量记录</td></tr>') +
        '</tbody></table></div></section>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>自定义登记与口径维护</h2><p>4 组 8 项专科指标口径对照与临床界值管理</p></div></div>' +
      '<ul class="list">' +
      defs.map(function (d) {
        return '<li><div><strong>' + esc(d.title) + '（' + esc(d.key) + '）</strong><small>单位：' + esc(d.unit) + ' · 表现形式：' + esc(d.chartMode === 'discrete_node' ? '离散节点' : '平滑曲线') + ' · 参考值：' + esc(d.refNote) + '</small></div><span class="tag">' + esc(d.chartMode) + '</span></li>'
      }).join('') +
      '</ul></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = data().METRIC_DEFS || []
    var series = state.sel.map(function (k) {
      var d = defs.find(function (x) { return x.key === k })
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var pickerHtml = '<div class="metric-picker">' +
      defs.map(function (d) {
        var on = state.sel.indexOf(d.key) >= 0
        return '<label class="chk-pill' + (on ? ' on' : '') + '">' +
          '<input type="checkbox" data-pick-metric="' + esc(d.key) + '" data-metric-pick="' + esc(d.key) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
          '<span>' + esc(d.shortTitle) + '</span>' +
        '</label>'
      }).join('') +
    '</div>'

    var legendHtml = '<div class="tc-head" style="margin-bottom:8px">' +
      '<span style="font-size:12px;color:var(--muted)">当前对比（最多 4 项）：</span>' +
      series.map(function (s) {
        return '<span class="pill-tag" style="border-left:3px solid ' + esc(s.def.color) + '">' + esc(s.def.shortTitle) + (s.def.chartMode === 'discrete_node' ? ' (离散节点)' : '') + '</span>'
      }).join('') +
      '<div style="margin-left:auto;display:flex;gap:6px">' +
        '<button type="button" class="btn-mini' + (state.range === 'all' ? ' active' : '') + '" data-range="all">全部</button>' +
        '<button type="button" class="btn-mini' + (state.range === '6m' ? ' active' : '') + '" data-range="6m">近半年</button>' +
        '<button type="button" class="btn-mini' + (state.range === '3m' ? ' active' : '') + '" data-range="3m">近 3 个月</button>' +
      '</div>' +
    '</div>'

    var pinBox = ''
    if (state.pin && state.pin.row) {
      var pDef = defs.find(function (d) { return d.key === state.pin.metric }) || {}
      pinBox = '<div class="pin-box" style="margin:10px 0 14px">' +
        '<strong>📌 钉选测量：' + esc(pDef.title || state.pin.metric) + '</strong>' +
        '<span>日期：<b>' + esc(state.pin.row.date) + '</b></span>' +
        '<span>实测值：<b style="color:' + esc(pDef.color) + '">' + fmtNum(state.pin.row.value, pDef.decimals) + ' ' + esc(pDef.unit) + '</b></span>' +
        '<span>备注：' + esc(state.pin.row.note || '门诊化验') + '</span>' +
        '<button type="button" class="btn-mini" data-action="clear-pin">清除钉选</button>' +
      '</div>'
    }

    var swimLegendHtml = '<div class="tc-head" style="margin-top:12px;font-size:11.5px">' +
      '<button type="button" class="pill-btn' + (state.showEpisodes ? ' accent' : '') + '" id="toggle-episodes">治疗泳道：' + (state.showEpisodes ? '开启' : '关闭') + '</button>' +
      '<span style="color:#7c4d25">■ 脑室酶替代(ICV)</span>' +
      '<span style="color:#b45309">■ 抗肌阵挛联合用药</span>' +
      '<span style="color:#047857">■ 视网膜OCT随访</span>' +
      '<span style="color:#4338ca">■ 吞咽康复支持</span>' +
    '</div>'

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) {
        if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date)
      })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-25']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 320
    var padL = 46, padR = 58, padT = 78, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      var lanes = []
      var itemLanes = []
      trs.forEach(function (t) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var textEstW = Math.max(12, (t.title || '').length * 11 + 18)
        var effRight = Math.max(x2, x1 + textEstW)
        var targetLane = -1
        for (var l = 0; l < lanes.length; l++) {
          var collision = false
          for (var k = 0; k < lanes[l].length; k++) {
            var existing = lanes[l][k]
            if (!(effRight + 8 <= existing.x1 || x1 >= existing.effRight + 8)) {
              collision = true
              break
            }
          }
          if (!collision) {
            targetLane = l
            break
          }
        }
        if (targetLane === -1) {
          targetLane = lanes.length
          lanes.push([])
        }
        lanes[targetLane].push({ x1: x1, effRight: effRight })
        itemLanes.push(targetLane)
      })

      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var laneIdx = itemLanes[idx] || 0
        var y = 14 + laneIdx * 19
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="11" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(8, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#dbe5f0" stroke-dasharray="2,3"/>'
    }).join('')

    var seriesData = series.map(function (s) {
      var def = s.def
      var rows = s.rows
      if (!rows.length) return null
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = def.chartMode === 'discrete_node' ? 0 : Math.min.apply(null, vals)
      var maxV = def.chartMode === 'discrete_node' ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return {
          x: xOf(r.date),
          y: padT + (1 - norm) * plotH,
          row: r
        }
      })
      return { def: def, rows: rows, pts: pts }
    }).filter(Boolean)

    var endLabels = []
    seriesData.forEach(function (sd) {
      var pts = sd.pts
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endLabels.push({
          key: sd.def.key,
          color: sd.def.color,
          x: lastPt.x + 8,
          targetY: lastPt.y + 3.5,
          y: lastPt.y + 3.5,
          text: fmtNum(lastPt.row.value, sd.def.decimals)
        })
      }
    })

    endLabels.sort(function (a, b) { return a.targetY - b.targetY })

    var minGap = 14
    for (var i = 1; i < endLabels.length; i++) {
      if (endLabels[i].y < endLabels[i - 1].y + minGap) {
        endLabels[i].y = endLabels[i - 1].y + minGap
      }
    }

    var maxY = H - padB + 6
    if (endLabels.length && endLabels[endLabels.length - 1].y > maxY) {
      endLabels[endLabels.length - 1].y = maxY
      for (var j = endLabels.length - 2; j >= 0; j--) {
        if (endLabels[j].y > endLabels[j + 1].y - minGap) {
          endLabels[j].y = endLabels[j + 1].y - minGap
        }
      }
    }

    var endLabelMap = {}
    endLabels.forEach(function (lbl) {
      endLabelMap[lbl.key] = lbl
    })

    var curvesHtml = seriesData.map(function (sd) {
      var def = sd.def
      var pts = sd.pts
      var pathEl = ''
      if (def.chartMode !== 'discrete_node' && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = def.chartMode === 'discrete_node' ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(def.shortTitle + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lbl = endLabelMap[def.key]
      var endLbl = lbl ? '<text x="' + lbl.x.toFixed(1) + '" y="' + lbl.y.toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(def.color) + '">' + esc(lbl.text) + '</text>' : ''
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + endLbl + '</g>'
    }).join('')

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#5b718e" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    if (sub === 'tracks') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>治疗与随访事件独立泳道</h2><p>展示酶替代治疗、抗肌阵挛药物滴定与眼科随访时间条带</p></div></div>' +
        '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + gridHtml + swimHtml + axisHtml + '</svg></div>' +
        swimLegendHtml +
      '</section>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标全期平滑曲线与事件泳道（一图秀）</h2>' +
      '<p>独立归一化展示 · 顶部胶囊支持切换治疗泳道 · 离散节点自评不连线</p></div>' +
      '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button>' +
      '</div>' +
      pickerHtml +
      legendHtml +
      '<div class="chart-wrap">' +
        '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
          gridHtml +
          swimHtml +
          curvesHtml +
          axisHtml +
        '</svg>' +
      '</div>' +
      pinBox +
      swimLegendHtml +
      '<div class="chart-note" style="margin-top:8px;font-size:12px;color:var(--muted)">提示：肌阵挛共济失调严重度为离散自评节点（1–4级）仅画圆点不连线；点击任意圆点可钉选查看单次测量值与照护记录</div>' +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    if (sub === 'cln2_eval') {
      var ev = prof.nclEvaluation || {}
      var cln2Lab = labsFor(prof, 'CLN2_ML_SCORE', 'all').pop()
      return '<section class="card">' +
        '<div class="card-head"><div><h2>Hamburg CLN2 临床运动与语言评分量表</h2><p>晚期婴儿型 CLN2 神经退行性衰退评估体系（0–6 分）</p></div></div>' +
        '<div class="quote-box" style="margin-bottom:14px">' +
          '<h3>当前 Hamburg 评分：' + (cln2Lab ? fmtNum(cln2Lab.value, 0) + ' 分' : '3 分') + '</h3>' +
          '<div class="grid-3" style="margin-top:10px">' +
            '<div><span>运动评分 (0–3分)</span><strong>2 分</strong><small>步态蹒跚常跌倒，需扶持行走</small></div>' +
            '<div><span>语言评分 (0–3分)</span><strong>1 分</strong><small>仅可理解简单词汇，难于主动表意</small></div>' +
            '<div><span>评估基准机构</span><strong>' + esc(ev.evaluationOrg || '国家儿童医学中心') + '</strong><small>报告：' + esc(ev.reportRef || 'REP-2025') + '</small></div>' +
          '</div>' +
        '</div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>分值</th><th>运动功能（Motor, 0–3）</th><th>语言功能（Language, 0–3）</th><th>临床意义</th></tr></thead><tbody>' +
          '<tr><td><b>3 分</b></td><td>行走步态完全正常，能跑跳</td><td>语言流利，能说完整长句</td><td>完全正常 / 起病前基线</td></tr>' +
          '<tr><td><b>2 分</b></td><td>步态共济失调，常跌倒但能独走</td><td>语言单词减少，发音不清</td><td>轻中度退化（建议抓紧ICV治疗）</td></tr>' +
          '<tr><td><b>1 分</b></td><td>丧失独立行走，需轮椅或完全扶持</td><td>仅能发出单字或非语言声音</td><td>重度神经功能障碍</td></tr>' +
          '<tr><td><b>0 分</b></td><td>完全卧床，四肢肌张力异常</td><td>完全丧失言语理解与发音</td><td>终末期衰竭状态</td></tr>' +
        '</tbody></table></div>' +
      '</section>'
    }

    if (sub === 'regimen_plan') {
      var meds = prof.treatments?.filter(function (t) { return t.courseKind === 'antiepileptic' }) || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>抗肌阵挛与抗癫痫联合用药方案</h2><p>避免使用加重肌阵挛的钠通道阻滞剂（卡马西平/奥卡西平/苯妥英钠/拉莫三嗪）</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-treatment">＋ 新增用药方案</button></div>' +
        '<div class="trial-list">' +
        (meds.map(function (m) {
          return '<div class="card">' +
            '<div class="tc-head"><strong>' + esc(m.title) + '</strong><span class="pill-tag">' + esc(m.courseKind) + '</span><span class="tag ok">' + esc(m.statusText || '进行中') + '</span></div>' +
            '<p><strong>方案原话：</strong>' + esc(m.regimenText || '—') + '</p>' +
            '<div class="kv-grid"><div><span>起止时间</span><strong>' + esc(m.startDate) + ' ~ ' + esc(m.endDate || '持续至今') + '</strong></div><div><span>当前剂量</span><strong>' + esc(m.doseText || '—') + '</strong></div><div><span>耐受反应</span><strong>' + esc(m.toleranceNotes || '良好') + '</strong></div></div>' +
            '<p class="small-note">' + esc(m.note || '') + ' · 随访机构：' + esc(m.org || '专科门诊') + '</p>' +
          '</div>'
        }).join('') || '<p class="muted">暂无联合用药记录</p>') +
        '</div></section>'
    }

    // Default: icv_ommaya
    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>脑室内输注塞利培酶 α 与 Ommaya 脑室囊随访</h2><p>重组人 TPP1 酶替代疗法每两周规律脑室内灌注记录及脑脊液送检</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 新增用药/输注记录</button></div>' +
      '<div class="trial-list">' +
      (trs.map(function (t) {
        return '<div class="card">' +
          '<div class="tc-head"><strong>' + esc(t.title) + '</strong><span class="pill-tag">' + esc(t.courseKind) + '</span><span class="tag ok">' + esc(t.statusText || '进行中') + '</span></div>' +
          '<p><strong>方案原话：</strong>' + esc(t.regimenText || '—') + '</p>' +
          '<div class="kv-grid">' +
            '<div><span>起止时间</span><strong>' + esc(t.startDate) + ' ~ ' + esc(t.endDate || '持续至今') + '</strong></div>' +
            '<div><span>当前剂量/频次</span><strong>' + esc(t.doseText || '—') + '</strong></div>' +
            '<div><span>滴定与耐受</span><strong>' + esc(t.titrateSpeedText || '—') + ' · ' + esc(t.toleranceNotes || '耐受良好') + '</strong></div>' +
          '</div>' +
          '<p class="small-note">' + esc(t.note || '') + ' · 随访机构：' + esc(t.org || '专科门诊') + '</p>' +
        '</div>'
      }).join('') || '<p class="muted">暂无治疗记录</p>') +
      '</div>' +
      '<div class="actions-row" style="margin-top:14px"><button type="button" class="btn-primary" data-action="add-treatment">＋ 新增用药/输注记录</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'med_contra') {
      return '<section class="card">' +
        renderEmergencyBanner() +
        '<div class="card-head"><div><h2>抗肌阵挛用药禁忌警示红黑榜</h2><p>基于国际抗癫痫联盟（ILAE）与儿童 NCL 专科用药共识整理</p></div></div>' +
        '<div class="quote-box" style="margin-bottom:14px;border-left:4px solid #b91c1c">' +
          '<h3 style="color:#b91c1c">❌ 红色禁忌与慎用药品清单（钠通道阻滞剂）</h3>' +
          '<p><strong>卡马西平（Carbamazepine）/ 奥卡西平（Oxcarbazepine）：</strong>阻滞电压门控钠通道，显著加重皮质肌阵挛抽搐及不典型失神发作，严禁使用；</p>' +
          '<p><strong>苯妥英钠（Phenytoin）：</strong>诱发小脑退行性共济失调加剧及肌阵挛恶化，小儿 NCL 禁用；</p>' +
          '<p><strong>拉莫三嗪（Lamotrigine）：</strong>部分患儿在添加拉莫三嗪后肌阵挛频次激增，需严格慎用或回避。</p>' +
        '</div>' +
        '<div class="quote-box" style="border-left:4px solid #047857">' +
          '<h3 style="color:#047857">✅ 推荐一线广谱对症药物</h3>' +
          '<p><strong>丙戊酸钠（Sodium Valproate）：</strong>广谱抗肌阵挛，稳定皮层兴奋性；</p>' +
          '<p><strong>左乙拉西坦（Levetiracetam）/ 吡仑帕奈（Perampanel）：</strong>靶向 SV2A 囊泡蛋白与 AMPA 受体，有效控制肌阵挛抽动；</p>' +
          '<p><strong>氯巴占（Clobazam）/ 氯硝西泮：</strong>GABA 受体正向别构调节，缓解成簇发作与焦虑不安。</p>' +
        '</div>' +
      '</section>'
    }

    if (sub === 'swallow_nutrition') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>吞咽营养评估与经皮胃造瘘（PEG）支持</h2><p>晚期婴儿型与青少年型吞咽功能倒退防呛咳管理</p></div></div>' +
        '<div class="quote-box" style="margin-bottom:14px">' +
          '<h3>经皮内镜下胃造瘘（PEG）评估时机</h3>' +
          '<p>当 CLN2 患儿运动语言评分衰退至 1–2 分，常伴有假性球麻痹导致的进食呛咳。若每周进食呛咳 > 3 次、餐食时间超过 45 分钟或体重进行性下降超过 10%，应早期评估行胃造瘘手术，避免反复吸入性肺炎危及生命。</p>' +
          '<p><strong>饮食性状调整：</strong>使用食品增稠剂将液体调配为布丁状或糊状，采取半坐卧位进食，餐后保持竖直 30 分钟。</p>' +
        '</div>' +
      '</section>'
    }

    if (sub === 'safety_monitor') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>居家防摔与低视力照护指导</h2><p>共济失调跌倒防摔与视网膜黄斑病变无障碍环境改造</p></div></div>' +
        '<div class="quote-box">' +
          '<h3>居家环境防护四项准则</h3>' +
          '<p>① <strong>软盔防护：</strong>患儿在独自行走或站立期间全天佩戴儿童专用缓冲防摔软盔，防范跌倒引发硬膜下血肿；</p>' +
          '<p>② <strong>地面墙角软包：</strong>活动区域全铺 2cm 加厚 EVA 爬爬垫，家具尖锐拐角加装硅胶防撞条；</p>' +
          '<p>③ <strong>低视力环境优化：</strong>CLN3 视网膜色素变性患儿室内应保持高对比度照明，过道无电线杂物堆积；</p>' +
          '<p>④ <strong>Ommaya 头部保护：</strong>洗头洗澡注意头部穿刺点干燥，严禁碰撞或抓挠储液囊皮下隆起处。</p>' +
        '</div>' +
      '</section>'
    }

    // Default: myoclonus_log
    var logs = filterPublicRecords(prof.myoclonusLogs || [])
    return '<section class="card">' +
      '<div class="card-head"><div><h2>每日肌阵挛发作记录与发作日记</h2><p>监测肢体抽动、共济失调跌倒与急救药物使用</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-seizure">＋ 记录肌阵挛发作</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>记录日期</th><th>抽动频次</th><th>跌倒发作</th><th>严重度等级</th><th>外伤情况</th><th>防摔软盔</th><th>急救药物</th><th>备注</th></tr></thead><tbody>' +
      (logs.map(function (l) {
        return '<tr><td>' + esc(l.loggedOn) + '</td><td><b>' + esc(l.seizureCount || 0) + ' 次/日</b></td><td>' + esc(l.dropAttackCount || 0) + ' 次</td><td><span class="tag">' + esc(l.ataxiaGrade ? l.ataxiaGrade + ' 级' : '—') + '</span></td><td>' + (l.fallInjuryFlag ? '<span class="tag warn">有擦伤</span>' : '<span class="tag ok">无外伤</span>') + '</td><td>' + (l.helmetWornFlag ? '<span class="tag ok">佩戴软盔</span>' : '<span class="tag">未佩戴</span>') + '</td><td>' + (l.rescueMedAdministered ? '<span class="tag warn">已用水合氯醛</span>' : '无') + '</td><td>' + esc(l.note || '') + '</td></tr>'
      }).join('') || '<tr><td colspan="8" class="muted">暂无肌阵挛记录</td></tr>') +
      '</tbody></table></div></section>'
  }

  function renderTrials(prof, sub) {
    var matcher = (typeof window !== 'undefined' && window.NclTrialMatch) || global.NclTrialMatch
    var samples = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialKw || '').trim().toLowerCase()
    var savedIds = prof.savedTrials || []

    var filtered = samples.filter(function (t) {
      if (sub === 'saved') return savedIds.indexOf(t.nctId || t.recordId) >= 0
      if (kw) {
        var str = (t.title + ' ' + (t.conditions || '') + ' ' + (t.interventions || '')).toLowerCase()
        if (str.indexOf(kw) < 0) return false
      }
      return true
    })

    var cardsHtml = filtered.map(function (t) {
      var nct = t.nctId || t.recordId
      var isSaved = savedIds.indexOf(nct) >= 0
      var items = matcher ? matcher.items(t, { type: state.trialType, region: state.trialRegion, subtype: state.trialSubtype }) : []
      var score = matcher ? matcher.score(items) : { pct: 80, tier: '字段都对得上', m: 3, ok: 2, unknown: 1, reason: '' }
      var pctText = score.pct != null ? score.pct + '%' : '需补充'
      var pctClass = score.pct != null ? (score.pct >= 75 ? 'green' : score.pct >= 40 ? 'yellow' : 'rose') : 'yellow'

      var evHtml = items.map(function (i) {
        var icon = i.state === '✓' ? '<span style="color:#047857">✓</span>' : (i.state === '✕' ? '<span style="color:#b91c1c">✕</span>' : '<span style="color:#b45309">?</span>')
        return '<li>' + icon + ' <div><strong>' + esc(i.label) + '</strong><small>' + esc(i.got) + '（' + esc(i.req) + '）</small></div></li>'
      }).join('')

      return '<div class="trial-card card">' +
        '<div class="tc-main">' +
          '<div class="tc-head">' +
            '<span class="pill-tag">' + esc(t.rawStudyType || t.studyType || '干预研究') + '</span>' +
            '<span class="tag">' + esc(t.overallStatus || 'RECRUITING') + '</span>' +
            '<span class="band-pill ' + pctClass + '">' + esc(score.tier) + '</span>' +
            '<small class="muted">' + esc(nct) + '</small>' +
          '</div>' +
          '<h3>' + esc(t.title || t.briefTitle) + '</h3>' +
          '<p><strong>研究目的：</strong>' + esc(t.purposeSummary || '评估新型酶替代疗法、AAV 基因治疗或神经保护剂在 NCL 患儿中的安全性与神经退行性病变延缓。') + '</p>' +
          '<div class="trial-three-elements">' +
            '<div class="trial-elem-col"><h4><span>🎯</span> 适应症与疾病阶段</h4><p>CLN2 晚期婴儿型 / CLN3 Batten / TPP1 酶缺乏</p></div>' +
            '<div class="trial-elem-col"><h4><span>💊</span> 给药方式与研究类型</h4><p>' + esc(t.rawStudyType || t.studyType || '脑室内/鞘内给药') + ' · 方案原文为准</p></div>' +
            '<div class="trial-elem-col"><h4><span>🏥</span> 中心区域与招募状态</h4><p>' + (t.hasChinaSite ? '含中国/亚洲中心' : '国际多中心') + ' · 登记未核实</p></div>' +
          '</div>' +
          '<ul class="ev-list">' + evHtml + '</ul>' +
          '<div class="actions-row" style="margin-top:10px">' +
            '<button type="button" class="btn-ghost" data-action="toggle-save-trial" data-nct="' + esc(nct) + '">' + (isSaved ? '★ 已收藏试验' : '☆ 收藏试验') + '</button>' +
            '<a href="' + esc(t.sourceUrl || ('https://clinicaltrials.gov/study/' + nct)) + '" target="_blank" rel="noreferrer" class="source-link" style="color:var(--accent);font-size:12px;margin-left:12px">查看官方登记页 ↗</a>' +
          '</div>' +
        '</div>' +
        '<div class="tc-score ' + pctClass + '">' +
          '<b>' + esc(pctText) + '</b>' +
          '<small>登记字段符合度</small>' +
          '<span class="denom">' + (score.ok != null ? score.ok : 2) + ' / ' + (score.m != null ? score.m : 3) + ' 项对得上</span>' +
          '<span class="small-note" style="margin-top:6px;font-size:10px;line-height:1.3">待确认按 0 计 · 分层需核原文 · 不是入组资格 · 未核实 · 快照 2026-11-25</span>' +
        '</div>' +
      '</div>'
    }).join('') || '<div class="empty"><h3>未找到匹配的试验登记</h3><p>可调整关键词或检索条件；待确认项需核方案原文 · 未核实 · 快照 2026-11-25</p></div>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>35 号神经元蜡样脂褐质沉积症临床研究粗筛匹配</h2>' +
      '<p>档案字段网格对照（molecular_marker / pathology_type 建档）· 登记状态未核实以官方登记页为准 · 快照 2026-11-25 · 这不是入组资格也不代表效果</p></div></div>' +
      '<div class="toolbar">' +
        '<input type="search" id="trial-kw" placeholder="输入关键词（如 Cerliponase、AAV、CLN2、CLN3）" value="' + esc(state.trialKw) + '">' +
        '<select id="trial-type" style="min-width:180px">' +
          '<option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部研究类型</option>' +
          '<option value="interventional"' + (state.trialType === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialType === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
        '</select>' +
        '<select id="trial-region" style="min-width:180px">' +
          '<option value="all"' + (state.trialRegion === 'all' ? ' selected' : '') + '>全部国家/地区</option>' +
          '<option value="china"' + (state.trialRegion === 'china' ? ' selected' : '') + '>优先含中国/亚洲中心</option>' +
        '</select>' +
        '<select id="trial-subtype" style="min-width:180px">' +
          '<option value="all"' + (state.trialSubtype === 'all' ? ' selected' : '') + '>全部治疗情景偏好</option>' +
          '<option value="cln2_ert_icv"' + (state.trialSubtype === 'cln2_ert_icv' ? ' selected' : '') + '>塞利培酶 α 脑室输注(ERT)</option>' +
          '<option value="ncl_gene_therapy"' + (state.trialSubtype === 'ncl_gene_therapy' ? ' selected' : '') + '>AAV 载体基因治疗试验</option>' +
          '<option value="cln3_retina_neuro"' + (state.trialSubtype === 'cln3_retina_neuro' ? ' selected' : '') + '>CLN3 视网膜与对症研究</option>' +
        '</select>' +
      '</div>' +
      '<div class="trial-list">' + cardsHtml + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 智能文档提取结构化报告</h2><p>高精度解析出院小结、基因报告与 TPP1 酶学检测 PDF</p></div></div>' +
        '<div class="quote-box" style="margin-bottom:14px">' +
          '<h3>结构化提取候选摘要</h3>' +
          '<p><strong>识别文件：</strong>国家儿童医学中心_出院小结_20250520.pdf</p>' +
          '<p><strong>核心命中实体：</strong>CLN2 晚期婴儿型（致病基因 TPP1 c.622C>T 及 c.509-1G>C）；外周血 TPP1 酶活性 0.12 nmol/h/mg；Ommaya 脑室囊置入术后正常。</p>' +
          '<div class="pin-box">已成功映射 4 项专科指标，可前往「候选记录核对入库」确认入库</div>' +
        '</div>' +
      '</section>'
    }

    if (sub === 'candidates') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>候选记录核对入库确认流</h2><p>从文档提取的指标与就诊事件需经家长或医生确认才正式落库</p></div></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>候选字段</th><th>提取数值</th><th>单位</th><th>置信度</th><th>来源文件</th><th>操作</th></tr></thead><tbody>' +
          '<tr><td><b>TPP1 酶活性</b></td><td>0.12</td><td>nmol/h/mg</td><td><span class="tag ok">99%</span></td><td>生化检验单 2025-05-18.pdf</td><td><button type="button" class="btn-mini">已核对</button></td></tr>' +
          '<tr><td><b>Hamburg 评分</b></td><td>3</td><td>分</td><td><span class="tag ok">96%</span></td><td>出院小结 2025-05-20.pdf</td><td><button type="button" class="btn-mini">已核对</button></td></tr>' +
        '</tbody></table></div>' +
      '</section>'
    }

    var docs = prof.docs || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>病历原件与专科报告留存</h2><p>包含基因突变测序、TPP1 酶学化验与高分辨 MRI 报告</p></div>' +
      '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
      '<ul class="list">' +
      (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.title) + '</strong><small>' + esc(d.category || '检查报告') + ' · ' + esc(d.createdOn) + ' · ' + esc(d.org || '专科医院') + '</small></div><span class="tag">' + esc(d.docType || 'PDF') + '</span></li>'
      }).join('') || '<li class="muted">暂无留存文档</li>') +
      '</ul></section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var fls = filterPublicRecords(prof.feelings || [])
      return '<section class="card">' +
        '<div class="card-head"><div><h2>照护心路与反思日志（私密隔离）</h2><p>记录患儿成长微光与照护反思，私密记录已在看板和导出中三出口隔离</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一段心路笔记</button></div>' +
        '<div class="list">' +
        (fls.map(function (f) {
          return '<div class="quote-box" style="margin-bottom:12px">' +
            '<h3>' + esc(f.topic || '心路笔记') + '</h3>' +
            '<p>' + esc(f.body) + '</p>' +
            '<small class="muted">' + esc(f.author || '照护者') + ' · ' + esc(f.notedOn) + '</small>' +
          '</div>'
        }).join('') || '<p class="muted">暂无心路记录</p>') +
        '</div></section>'
    }

    if (sub === 'hospitals') {
      var hosps = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>绿色通道与全国罕见病协作医院</h2><p>具备 Ommaya 脑室囊穿刺与 ICV 酶替代治疗资质的专病中心</p></div></div>' +
        '<ul class="list">' +
        (hosps.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '小儿神经科') + ' · 专家：' + esc(h.expert || '罕见病专家组') + ' · 急诊通道：<b>' + esc(h.phone || '010-59718688') + '</b></small></div><span class="tag ok">' + esc(h.tag || '重点中心') + '</span></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') +
        '</ul></section>'
    }

    var preps = filterPublicRecords(prof.visitPrep || [])
    return '<section class="card">' +
      '<div class="card-head"><div><h2>门诊复诊提问清单与就诊准备</h2><p>将日常肌阵挛抽搐、Ommaya 局部情况与用药疑问整理成清单（已隔离私密感受）</p></div>' +
      '<div class="actions" style="display:flex;gap:8px">' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button>' +
        '<button type="button" class="btn-ghost" data-action="add-prep">＋ 新增提问</button>' +
      '</div></div>' +
      '<ul class="list">' +
      (preps.map(function (p) {
        return '<li><div><strong>' + esc(p.content) + '</strong><small>' + esc(p.sourceRef || '复诊准备') + ' · ' + esc(p.addedOn) + '</small></div>' +
        '<span class="tag' + (p.answered ? ' ok' : '') + '">' + (p.answered ? '已解答' : '待确认') + '</span></li>'
      }).join('') || '<li class="muted">暂无复诊条目</li>') +
      '</ul></section>'
  }

  function renderSettings(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 提取服务配置</h2><p>配置文档解析接口密钥与离线模型参数</p></div></div>' +
        '<div class="quote-box"><p>当前连接：本机内置 MinerU 模拟解析引擎（可在 .env 中配置 MINERU_API_KEY 连接远程生产集群）</p></div>' +
      '</section>'
    }

    if (sub === 'snapshot') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>数据快照与离线备份</h2><p>导出本机 SQLite 数据库与 JSON 全量随访流水</p></div></div>' +
        '<div class="actions-row"><button type="button" class="btn-primary" onclick="alert(\'本机数据已完整归档至 SQLite\')">导出 JSON 快照</button></div>' +
      '</section>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>工作区与患者档案管理</h2><p>管理患者档案、切换或新建多档案随访对象</p></div>' +
      '<button type="button" class="btn-primary" data-action="create-subject">＋ 新建档案</button></div>' +
      '<div class="quote-box" style="margin-bottom:14px">' +
        '<h3>当前患者：' + esc(prof.name) + ' (' + esc(prof.tag || (prof.ageYears + '岁')) + ')</h3>' +
        '<p>建档基准日：' + esc(prof.anchorDate) + ' · ' + esc(prof.anchorLabel) + '</p>' +
        '<p>确诊表型：' + esc(prof.headline) + '</p>' +
      '</div>' +
    '</section>'
  }

  function render() {
    renderProfileSelect()
    renderNav()
    renderTopAndSubtabs()
    var prof = curProfile()
    var main = $('#main')
    if (!main || !prof) return
    var p = state.page
    var sub = curSub(p)
    var html = ''
    if (p === 'dashboard') html = renderDashboard(prof, sub)
    else if (p === 'metrics') html = renderMetrics(prof, sub)
    else if (p === 'timeline') html = renderTimeline(prof, sub)
    else if (p === 'treatment') html = renderTreatment(prof, sub)
    else if (p === 'care') html = renderCare(prof, sub)
    else if (p === 'trials') html = renderTrials(prof, sub)
    else if (p === 'records') html = renderRecords(prof, sub)
    else if (p === 'visits') html = renderVisits(prof, sub)
    else if (p === 'settings') html = renderSettings(prof, sub)
    main.innerHTML = html
  }

  function draftVisitToAgent() {
    var prof = curProfile()
    if (!prof) return
    var pane = $('#agent-pane')
    var inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) {
      var defs = data().METRIC_DEFS || []
      var cln2 = labsFor(prof, 'CLN2_ML_SCORE', 'all').pop()
      var csf = labsFor(prof, 'CSF_WBC_COUNT', 'all').pop()
      var draft = '【' + prof.name + ' · ' + prof.ageYears + '岁复诊整理草稿】\n' +
        '1. 诊断与基因：' + (prof.nclEvaluation?.subtypeText || 'CLN2型') + '；突变：' + (prof.nclEvaluation?.geneticMutationText || 'TPP1复合杂合') + '\n' +
        '2. 近期指标：Hamburg评分 ' + (cln2 ? cln2.value : '3') + ' 分；脑脊液白细胞 ' + (csf ? csf.value : '2') + ' ×10⁶/L（无菌达标）\n' +
        '3. 重点咨询：下次 Ommaya 脑室囊塞利培酶 α 输注前化验与抗肌阵挛用药维持。'
      inp.value = draft
      inp.focus()
    }
    toast('已整理客观摘要到 AI 对话框（不自动发送）')
  }

  function openCreateSubjectDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 新建患者档案'
    body.innerHTML = '<div class="dialog-field"><span>患者姓名/称呼 *</span><input type="text" id="dlg-sub-name" placeholder="如 诺诺、小航" required></div>' +
      '<div class="dialog-field"><span>当前年龄（岁）</span><input type="number" id="dlg-sub-age" placeholder="4"></div>' +
      '<div class="dialog-field"><span>性别</span><select id="dlg-sub-gender"><option value="女">女</option><option value="男">男</option></select></div>' +
      '<div class="dialog-field"><span>NCL 亚型与突变概况</span><input type="text" id="dlg-sub-headline" placeholder="如 CLN2 晚期婴儿型，TPP1 复合杂合突变"></div>' +
      '<div class="dialog-field"><span>家庭照护方案</span><textarea id="dlg-sub-plan" rows="2" placeholder="如 维持塞利培酶 α ICV 输注、居家防跌软盔"></textarea></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var name = ($('#dlg-sub-name').value || '').trim()
      if (!name) return
      var age = Number($('#dlg-sub-age').value) || 4
      var gender = $('#dlg-sub-gender').value
      var headline = ($('#dlg-sub-headline').value || '').trim()
      var plan = ($('#dlg-sub-plan').value || '').trim()
      var newId = 'sub_' + Date.now().toString(36)
      var newProfile = {
        id: newId,
        name: name,
        ageYears: age,
        gender: gender,
        tag: name + ' · ' + age + '岁 · NCL随访',
        headline: headline || '神经元蜡样脂褐质沉积症随访档案',
        anchorDate: data().TODAY || '2026-11-25',
        anchorLabel: '初次建档',
        actionPlan: plan,
        isDemo: false,
        labs: [],
        ommayaRecords: [],
        treatments: [],
        myoclonusLogs: [],
        rescuePlans: [],
        octRetinaLogs: [],
        devFunctionalLogs: [],
        visitPrep: [],
        feelings: [],
        reports: [],
        docs: [],
        hospitals: [],
        savedTrials: []
      }
      data().profiles = data().profiles || []
      data().profiles.push(newProfile)
      state.profileId = newId
      dlg.close()
      render()
      toast('已成功创建新档案：' + name)

      if (typeof window !== 'undefined' && window.NCL_LIVE_API && window.NCL_API_BASE) {
        fetch(window.NCL_API_BASE + '/api/subjects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profileKey: newId,
            name: name,
            ageYears: age,
            headline: headline,
            actionPlan: plan,
            isDemo: 0
          })
        }).catch(function (err) {
          console.warn('[nclpal] 同步创建到本机 SQLite 失败：', err)
        })
      }
    }
    dlg.showModal()
  }

  function openAddTreatmentDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 新增用药/脑室内酶替代记录'
    body.innerHTML = '<div class="dialog-field"><span>治疗类型</span><select id="dlg-tr-kind">' +
        '<option value="icv_enzyme">脑室内酶替代治疗（塞利培酶 α Cerliponase alfa）</option>' +
        '<option value="antiepileptic">抗肌阵挛药物（丙戊酸/左乙拉西坦/氯巴占）</option>' +
        '<option value="ophthalmic">眼科视网膜干预随访</option>' +
        '<option value="supportive">吞咽营养与康复支持</option>' +
      '</select></div>' +
      '<div class="dialog-field"><span>方案名称 *</span><input type="text" id="dlg-tr-title" placeholder="如 塞利培酶 α 300mg ICV 脑室输注" required></div>' +
      '<div class="dialog-field"><span>具体方案原话</span><input type="text" id="dlg-tr-regimen" placeholder="如 300mg Q2W 经 Ommaya 脑室囊持续泵入 4 小时"></div>' +
      '<div class="dialog-field"><span>起始日期</span><input type="date" id="dlg-tr-start" value="' + (data().TODAY || '2026-11-25') + '"></div>' +
      '<div class="dialog-field"><span>剂量 / 频次说明</span><input type="text" id="dlg-tr-dose" placeholder="如 300mg 每两周一次"></div>' +
      '<div class="dialog-field"><span>耐受与随访评价</span><input type="text" id="dlg-tr-tol" placeholder="如 耐受良好，无脑室感染征象"></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var kind = $('#dlg-tr-kind').value
      var tTitle = ($('#dlg-tr-title').value || '').trim()
      if (!tTitle) return
      var regimen = ($('#dlg-tr-regimen').value || '').trim()
      var start = $('#dlg-tr-start').value || (data().TODAY || '2026-11-25')
      var dose = ($('#dlg-tr-dose').value || '').trim()
      var tol = ($('#dlg-tr-tol').value || '').trim()

      var prof = curProfile()
      if (prof) {
        prof.treatments = prof.treatments || []
        prof.treatments.unshift({
          courseKind: kind,
          title: tTitle,
          regimenText: regimen,
          startDate: start,
          endDate: null,
          doseText: dose,
          toleranceNotes: tol,
          statusText: '进行中',
          note: '门诊专科随访录入',
          org: '国家儿童医学中心'
        })
        dlg.close()
        render()
        toast('已成功记录方案：' + tTitle)

        if (typeof window !== 'undefined' && window.NCL_LIVE_API && window.NCL_API_BASE) {
          fetch(window.NCL_API_BASE + '/api/records', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subjectId: prof.id,
              recordType: 'treatment',
              occurredAt: start,
              contentJson: { kind: kind, title: tTitle, regimen: regimen, dose: dose, tol: tol }
            })
          }).catch(function (err) {
            console.warn('[nclpal] 同步保存到 SQLite 失败：', err)
          })
        }
      }
    }
    dlg.showModal()
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-page]')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-page')
        render()
        return
      }

      var subBtn = e.target.closest('[data-sub]')
      if (subBtn) {
        var s = subBtn.getAttribute('data-sub')
        state.sub[state.page] = s
        render()
        return
      }

      var goBtn = e.target.closest('[data-action="go-page"]')
      if (goBtn) {
        var targetPage = goBtn.getAttribute('data-to')
        var subTarget = goBtn.getAttribute('data-sub-target')
        if (targetPage) {
          state.page = targetPage
          if (subTarget) state.sub[targetPage] = subTarget
          render()
        }
        return
      }

      var flipCard = e.target.closest('[data-flip]')
      if (flipCard) {
        var key = flipCard.getAttribute('data-flip')
        state.flipped[key] = !state.flipped[key]
        flipCard.classList.toggle('flipped')
        return
      }

      var actBtn = e.target.closest('[data-action]')
      if (actBtn) {
        var act = actBtn.getAttribute('data-action')
        if (act === 'create-subject') {
          openCreateSubjectDialog()
        } else if (act === 'add-treatment') {
          openAddTreatmentDialog()
        } else if (act === 'draft-visit') {
          draftVisitToAgent()
        } else if (act === 'clear-pin') {
          state.pin = null
          render()
        } else if (act === 'toggle-save-trial') {
          var nct = actBtn.getAttribute('data-nct')
          var prof = curProfile()
          if (prof && nct) {
            prof.savedTrials = prof.savedTrials || []
            var idx = prof.savedTrials.indexOf(nct)
            if (idx >= 0) prof.savedTrials.splice(idx, 1)
            else prof.savedTrials.push(nct)
            render()
          }
        }
        return
      }

      var dot = e.target.closest('[data-pin-metric]')
      if (dot) {
        var mKey = dot.getAttribute('data-pin-metric')
        var idxNum = Number(dot.getAttribute('data-pin-idx'))
        var rows = labsFor(curProfile(), mKey, state.range)
        if (rows[idxNum]) {
          state.pin = { metric: mKey, row: rows[idxNum] }
          render()
        }
        return
      }

      var rangeBtn = e.target.closest('[data-range]')
      if (rangeBtn) {
        state.range = rangeBtn.getAttribute('data-range')
        render()
        return
      }

      var epBtn = e.target.closest('#toggle-episodes')
      if (epBtn) {
        state.showEpisodes = !state.showEpisodes
        render()
        return
      }

      var primerBtn = e.target.closest('#btn-primer')
      if (primerBtn && typeof window !== 'undefined' && window.DiseasePrimer) {
        window.DiseasePrimer.open()
        return
      }

      var themeBtn = e.target.closest('#btn-theme')
      if (themeBtn) {
        var themes = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']
        var cur = document.documentElement.getAttribute('data-theme') || 'healing-paper'
        var next = themes[(themes.indexOf(cur) + 1) % themes.length]
        document.documentElement.setAttribute('data-theme', next)
        toast('切换主题：' + next)
        return
      }

      var fontBtn = e.target.closest('#btn-font')
      if (fontBtn) {
        document.body.classList.toggle('large')
        toast(document.body.classList.contains('large') ? '大字模式已开启' : '大字模式已关闭')
        return
      }

      var agentToggle = e.target.closest('#agent-toggle')
      if (agentToggle) {
        var pane = $('#agent-pane')
        if (pane) pane.classList.toggle('collapsed')
        return
      }

      var agentClose = e.target.closest('#btn-agent-close')
      if (agentClose) {
        var pane2 = $('#agent-pane')
        if (pane2) pane2.classList.add('collapsed')
        return
      }

      var agentSend = e.target.closest('#btn-agent-send')
      if (agentSend) {
        var inp = $('#agent-input')
        var body = $('#agent-body')
        if (inp && body && inp.value.trim()) {
          var userDiv = document.createElement('div')
          userDiv.className = 'agent-msg'
          userDiv.textContent = inp.value.trim()
          body.appendChild(userDiv)
          inp.value = ''
          setTimeout(function () {
            var botDiv = document.createElement('div')
            botDiv.className = 'agent-msg bot'
            botDiv.textContent = '小脂宝已记录该客观问题。宿主正式环境由专业 AI 面板承载深度对话与病历整理。'
            body.appendChild(botDiv)
            body.scrollTop = body.scrollHeight
          }, 400)
        }
        return
      }

      var menuBtn = e.target.closest('#btn-menu')
      if (menuBtn) {
        var sb = $('#sidebar')
        if (sb) sb.scrollIntoView({ behavior: 'smooth' })
        return
      }

      var dlgClose = e.target.closest('#dialog-close, #dialog-cancel')
      if (dlgClose) {
        var dlg = $('#dialog')
        if (dlg && dlg.close) dlg.close()
        return
      }
    })

    var sel = $('#profile-select')
    if (sel) {
      sel.addEventListener('change', function () {
        state.profileId = sel.value
        state.pin = null
        render()
      })
    }

    document.addEventListener('change', function (e) {
      var chk = e.target.closest('[data-metric-pick], [data-pick-metric]')
      if (chk) {
        var k = chk.getAttribute('data-metric-pick') || chk.getAttribute('data-pick-metric')
        if (chk.checked) {
          if (state.sel.length >= 4) {
            chk.checked = false
            toast('最多同时对比 4 项指标（第 5 项自动回弹）')
            return
          }
          if (state.sel.indexOf(k) < 0) state.sel.push(k)
        } else {
          state.sel = state.sel.filter(function (x) { return x !== k })
        }
        render()
        return
      }

      if (e.target.id === 'trial-type') {
        state.trialType = e.target.value
        render()
        return
      }
      if (e.target.id === 'trial-region') {
        state.trialRegion = e.target.value
        render()
        return
      }
      if (e.target.id === 'trial-subtype') {
        state.trialSubtype = e.target.value
        render()
        return
      }
    })

    document.addEventListener('input', function (e) {
      if (e.target.id === 'trial-kw') {
        state.trialKw = e.target.value
        render()
      }
    })
  }

  function init() {
    bindEvents()
    render()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }

  var appObj = {
    state: state,
    render: render,
    curProfile: curProfile,
    data: data,
    APP_INFO: APP_INFO,
    ROUTES: ROUTES,
    filterPublicRecords: filterPublicRecords,
    countPrivateRecords: countPrivateRecords
  }

  global.NCL_APP = appObj
  if (typeof window !== 'undefined') {
    window.NCL_APP = appObj
    window.NclPal = { app: appObj }
  }
})(typeof window !== 'undefined' ? window : globalThis)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.NCL_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.NCL_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.NCL_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
    console.info('[nclpal] 已切换到本机数据库数据（' + b.profiles.length + ' 个档案）')
  }).catch(function (e) {
    console.warn('[nclpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.NCL_APP) {
      window.NCL_APP.state.trialRecords = t.records
      if (t.total) window.NCL_APP.state.trialSnapshotTotal = t.total
      if (window.NCL_APP.state.page === 'trials') window.NCL_APP.render()
    }
  }).catch(function () {})
})()
