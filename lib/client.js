/* 由 scripts/build-client.mjs 从 src/client.js 生成，勿手改。 */
/* 面板参数来自 lib/layout.js，版本来自 lib/version.js（VERSION 派生）。 */
window.__ModuleLoader__.load({
  id: "@xyb-community/ncl-workbench",
  factory(require) {
    const React = require('react')
    /* 注入点：与 lib/layout.js 同源，客户端不许另写一份 0.65 */
    const __PANEL_LAYOUT__ = {"customFrame":true,"businessSide":"left","businessWidth":0.65,"businessWidthMin":0.55,"businessWidthMax":0.7}
    /* 会话面板参数（默认/最小/最大/步进）同源于 lib/layout.js */
    const __AGENT_PANE__ = {"default":0.35,"min":0.25,"max":0.45,"step":0.02,"hideable":true,"resizable":true}
    const __VERSION__ = "0.1.0"

    /**
     * DSH Desktop 客户端外壳（小脂宝 NclPal · 神经元蜡样脂褐质沉积症工作台 · 罕见病 #55）。
     * 业务界面由 public/ 同源提供并载入 iframe；右侧承接 DSH 原生 AI 会话面板（customFrame: true），
     * 草稿只填入不自动发送，私密记录在业务侧三出口过滤。
     */
    const UI_ENTRY = '/ncl/'
    const HEALTH_URL = '/api/ncl/api/health'
    const DATA_ROOT_URL = '/api/ncl/api/root'

    const HOME_EXACT = /^(\/Users\/[^/]+|\/home\/[^/]+|\/root|[A-Za-z]:\\Users\\[^\\]+)$/i
    const FORBIDDEN_DIR = /((Desktop|桌面)$|(Downloads?|下载(夹)?)$|^(\/tmp|\/private\/tmp|\/var\/folders\/|\/private\/var\/folders\/))/i
    const isForbiddenDir = (dir) => HOME_EXACT.test(dir) || FORBIDDEN_DIR.test(dir)

    const META = {
      title: '小脂宝 NclPal · 神经元蜡样脂褐质沉积症工作台',
      panelTitle: '小脂宝 NclPal · 神经元蜡样脂褐质沉积症工作台',
      icon: '脂',
      repository: 'https://github.com/xyb-openharness-dsh-plugins/ncl-workbench',
      description: '面向神经元蜡样脂褐质沉积症（NCL / Batten Disease · 小脂宝 NclPal · 罕见病 #55）患者与照护者的本机优先工作台：溶酶体脂褐质沉积神经退行性疾病评估、晚期婴儿型 CLN2（TPP1 缺乏）Ommaya 脑室囊 ICV 塞利培酶 α Cerliponase alfa 300mg 随访、青少年型 CLN3（Batten 病）视网膜黄斑 OCT 随访、抗肌阵挛用药管理与慎用钠通道阻滞剂警示、4 组 8 项指标与一图秀、急救禁忌预案。',
      audience: '神经元蜡样脂褐质沉积症患儿家长、神经内科/儿科/眼科罕见病医生与授权照护者，覆盖酶替代治疗与长期专科照护随访',
      requirements: '本机数据整理；仅回顾不解读，不做诊断、不推算分期、不推荐用药。',
      author: '小脂宝社区贡献者',
    }

    const CLIENT_NAME = 'ncl-workbench'
    const INJECT = ['desktopWorkbenches', 'sessions']

    const LOAD_GRACE_MS = 8000
    const NO_SESSION_CAPABILITY_NOTE = '当前 Desktop 版本不支持从面板调起会话；请从左侧会话列表新建会话'

    const AGENT = __AGENT_PANE__
    const AGENT_DEFAULT = Number(AGENT.default)
    const AGENT_MIN = Number(AGENT.min)
    const AGENT_MAX = Number(AGENT.max)
    const AGENT_STEP = Number(AGENT.step || 0.02)
    const NARROW_BELOW = 760
    const DRAWER_MAX = 520
    const WIDTH_KEY = 'ncl.agent-pane.v1'
    const DRAFT_KEY = 'ncl.agent-drafts.v1'

    const clampWidth = (value) => {
      const n = Number(value)
      if (!Number.isFinite(n)) return AGENT_DEFAULT
      return Math.min(AGENT_MAX, Math.max(AGENT_MIN, n))
    }
    const snapWidth = (value) => clampWidth(Math.round(value / AGENT_STEP) * AGENT_STEP)
    const round4 = (n) => Math.round(n * 10000) / 10000

    function loadWidth() {
      try {
        const saved = JSON.parse(localStorage.getItem(WIDTH_KEY) || 'null')
        return clampWidth(saved?.width)
      } catch { return AGENT_DEFAULT }
    }
    function saveWidth(width) {
      try { localStorage.setItem(WIDTH_KEY, JSON.stringify({ width: round4(width) })) } catch {}
    }

    /* 温润琥珀棕 / 深邃檀木褐主题 */
    const SPLITTER_BRAND = '#7c4d25'
    const rootStyle = {
      display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, minWidth: 0,
      position: 'relative', width: '100%', maxWidth: '100%', boxSizing: 'border-box',
      background: '#faf6f2', font: '12.5px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif',
      color: '#593518',
    }
    const headerStyle = {
      display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
      paddingInlineStart: 'calc(14px + var(--dsh-frame-leading-clearance, 0px))',
      borderBottom: '1px solid #e8ded5', background: '#fff', flex: '0 0 auto', flexWrap: 'wrap',
    }
    const hintStyle = {
      flex: '1 1 auto', minWidth: 120, marginInlineStart: 8, color: '#8c6d58', fontSize: 11.5,
      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    }
    const bodyStyle = { position: 'relative', display: 'flex', flex: 1, minHeight: 0, minWidth: 0, overflow: 'hidden' }
    const businessStyle = { flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }
    const frameStyle = { flex: '1 1 auto', width: '100%', minHeight: 0, border: 0, display: 'block', background: '#faf6f2' }
    const paneStyle = {
      display: 'flex', flexDirection: 'column', flex: '0 0 auto', minWidth: 0, minHeight: 0,
      borderLeft: '1px solid #e8ded5', background: '#fff', overflow: 'hidden',
    }
    const drawerStyle = {
      position: 'absolute', top: 0, right: 0, bottom: 0, zIndex: 3,
      boxShadow: '-8px 0 24px rgba(89, 53, 24, 0.18)',
    }
    const splitterStyle = {
      position: 'absolute', top: 0, bottom: 0, width: 1, marginRight: -0.5,
      zIndex: 2, background: '#e8ded5', cursor: 'col-resize', touchAction: 'none',
      transition: 'background .15s ease, box-shadow .15s ease',
    }
    const splitterHoverStyle = { ...splitterStyle, background: SPLITTER_BRAND, boxShadow: '0 0 6px rgba(124, 77, 37, 0.5)' }
    const splitterDragStyle = { ...splitterHoverStyle, boxShadow: '0 0 10px rgba(124, 77, 37, 0.8)' }
    const splitterHitStyle = { position: 'absolute', top: 0, bottom: 0, left: -5, width: 11, background: 'transparent', cursor: 'col-resize' }
    const splitterGripStyle = {
      position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
      width: 14, height: 22, borderRadius: 4, background: SPLITTER_BRAND, color: '#fff',
      fontSize: 11, lineHeight: '22px', textAlign: 'center', opacity: 0.95, pointerEvents: 'none', userSelect: 'none',
    }
    const dragShieldStyle = { position: 'absolute', inset: 0, zIndex: 4, cursor: 'col-resize', background: 'transparent', touchAction: 'none' }
    const buttonStyle = {
      minHeight: 30, border: 0, borderRadius: 999, padding: '5px 12px', whiteSpace: 'nowrap',
      background: '#7c4d25', color: '#fff', font: 'inherit', fontWeight: 600, cursor: 'pointer',
    }
    const ghostStyle = { ...buttonStyle, background: 'transparent', color: '#7c4d25', border: '1px solid #d4c5b9' }
    const padStyle = { display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', padding: 20, color: '#8c6d58', fontSize: 12.5, lineHeight: 1.75 }
    const loadingStyle = { position: 'absolute', inset: '38px 0 0', display: 'grid', placeItems: 'center', color: '#8c6d58', font: '13px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif' }

    function buildPanel(React, layout, host) {
      const h = React.createElement
      const { useState, useEffect, useRef } = React
      const service = host?.desktopWorkbenches?.service || host?.desktopWorkbenches

      function currentSession() {
        if (typeof service?.currentSession === 'function') return service.currentSession() || null
        const snapshot = host?.sessions?.list?.getSnapshot?.()
        return snapshot?.current || Object.keys(snapshot?.byId || {}).find((id) =>
          (snapshot.byId[id]?.retainedBy?.mainView ?? 0) > 0) || null
      }
      function workbenchOwnsSession(sessionId) {
        if (!sessionId) return false
        return typeof service?.ownsSession === 'function' ? Boolean(service.ownsSession(sessionId)) : false
      }
      function ownedSession() {
        const id = currentSession()
        return workbenchOwnsSession(id) ? id : null
      }

      function appendDraft(sessionId, prompt) {
        if (!sessionId || ownedSession() !== sessionId) throw new Error('会话已切换，请回到本工作台再操作')
        const scoped = host.sessions.scope?.(sessionId)
        const conv = scoped?.get?.('conversation')
        if (!conv) throw new Error('对话输入不可用')
        const input = conv.input.for(scoped)
        const snapshot = input.state.getSnapshot()
        if (snapshot.occurrences?.length || (snapshot.phase && snapshot.phase !== 'plain')) {
          throw new Error('当前草稿含引用或正在提交，请先在原生会话里处理')
        }
        const current = snapshot.draft || ''
        input.setDraft(current.trim() ? `${current}\n\n${prompt}` : prompt)
      }

      let pendingDraft = null
      try {
        const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
        if (saved && typeof saved === 'object' && saved.prompt) pendingDraft = saved
      } catch {}

      function rememberDraft(entry) {
        pendingDraft = entry
        try {
          if (entry) localStorage.setItem(DRAFT_KEY, JSON.stringify(entry))
          else localStorage.removeItem(DRAFT_KEY)
        } catch {}
      }
      function flushDraft() {
        if (!pendingDraft) return false
        try {
          appendDraft(pendingDraft.sessionId, pendingDraft.prompt)
          rememberDraft(null)
          return true
        } catch { return false }
      }

      function onboardingPrompt() {
        return [
          '你正在协助我使用「小脂宝 NclPal · 神经元蜡样脂褐质沉积症工作台」。它只整理本机公开记录，不做诊断、不分期推算、不推荐用药。',
          '里面是我自己记录的溶酶体脂褐质沉积神经退行性疾病评估与 TPP1 酶活性、Hamburg CLN2 运动语言评分、每周肌阵挛次数、血浆 NfL、OCT 黄斑厚度、脑脊液 WBC、静息心率体温指数与共济失调等级自评 4 组 8 项核心指标、Ommaya 脑室囊 ICV 塞利培酶 α 输注与抗肌阵挛用药历程及急救禁忌预案。',
          '请帮我把公开记录整理成专科复诊沟通用语；没有记录的内容请写“没有”，严禁推测或复述私密记录。',
        ].join('\n')
      }

      return function Panel({ conversation }) {
        const [phase, setPhase] = useState('loading')
        const [version, setVersion] = useState('')
        const [detail, setDetail] = useState('')
        const [attempt, setAttempt] = useState(0)
        const [width, setWidth] = useState(loadWidth)
        const [paneOpen, setPaneOpen] = useState(true)
        const [connecting, setConnecting] = useState(false)
        const [narrow, setNarrow] = useState(false)
        const [dragging, setDragging] = useState(false)
        const [hovering, setHovering] = useState(false)
        const [note, setNote] = useState('')
        const [dataDir, setDataDir] = useState('')
        const [dirNote, setDirNote] = useState('')

        const timer = useRef(null)
        const shellRef = useRef(null)
        const dragHostRef = useRef(null)
        const frameRef = useRef(null)
        const creatingRef = useRef(false)

        const [sessionTick, setSessionTick] = useState(0)
        const activeSession = (() => { try { const id = service?.currentSession?.(); return id && service?.ownsSession?.(id) ? id : null } catch { return null } })()
        void sessionTick
        const hasConversation = Boolean(activeSession)
        const canOpenSession = typeof service?.newSession === 'function'

        useEffect(() => {
          const unsub = service?.subscribe?.(() => setSessionTick((t) => t + 1))
          return () => { if (typeof unsub === 'function') unsub() }
        }, [])

        useEffect(() => {
          setPhase('loading'); setDetail('')
          let cancelled = false
          fetch(HEALTH_URL).then((r) => (r.ok ? r.json() : null)).then((b) => {
            if (!cancelled && b?.version) setVersion(b.version)
          }).catch(() => {})

          fetch(DATA_ROOT_URL).then((r) => (r.ok ? r.json() : null)).then((b) => {
            if (!cancelled && b?.dir) setDataDir(b.dir)
          }).catch(() => {})

          timer.current = setTimeout(() => {
            if (!cancelled && phase === 'loading') {
              setPhase('broken')
              setDetail('界面加载超时，可能是服务未就绪或静态资源未构建。请先点击重新加载。')
            }
          }, LOAD_GRACE_MS)
          return () => { cancelled = true; clearTimeout(timer.current) }
        }, [attempt])

        useEffect(() => {
          const onMessage = (ev) => {
            const data = ev?.data
            if (!data || typeof data !== 'object') return
            if (data.type === 'ncl:agent-draft' && data.prompt) {
              const sid = ownedSession()
              if (sid) {
                try {
                  appendDraft(sid, data.prompt)
                  setPaneOpen(true)
                  setNote('草稿已填入右侧会话输入框（未发送，请核对后自行确认发送）')
                } catch (err) {
                  setNote('草稿填入失败：' + ((err && err.message) || err))
                }
              } else {
                rememberDraft({ sessionId: null, prompt: data.prompt })
                onAgentClick()
              }
            }
          }
          window.addEventListener('message', onMessage)
          return () => window.removeEventListener('message', onMessage)
        }, [])

        const onAgentClick = async () => {
          if (creatingRef.current) return
          const existing = ownedSession()
          if (existing) {
            setPaneOpen(!paneOpen)
            return
          }
          if (!canOpenSession) {
            setNote(NO_SESSION_CAPABILITY_NOTE)
            return
          }
          creatingRef.current = true
          setConnecting(true)
          setNote('')
          try {
            const ws = service.defaultWorkspace?.()?.workspaceId
            const newId = await service.newSession(ws)
            if (!newId) {
              setNote('已取消资料目录选择，没有创建会话。可以再次点击重试。')
              return
            }
            setPaneOpen(true)
            if (pendingDraft?.prompt) {
              try { appendDraft(newId, pendingDraft.prompt); rememberDraft(null) } catch {}
            } else {
              try { appendDraft(newId, onboardingPrompt()) } catch {}
            }
          } catch (err) {
            setNote(`没能调起会话：${(err && err.message) || err}。可以再次点击重试。`)
          } finally {
            creatingRef.current = false
            setConnecting(false)
          }
        }

        useEffect(() => {
          const el = shellRef.current
          if (!el || typeof ResizeObserver !== 'function') return
          const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
              const w = entry.contentRect.width
              setNarrow(w < NARROW_BELOW)
            }
          })
          ro.observe(el)
          return () => ro.disconnect()
        }, [])

        const onSplitterPointerDown = (ev) => {
          if (narrow) return
          ev.preventDefault()
          const shell = shellRef.current
          if (!shell) return
          const rect = shell.getBoundingClientRect()
          dragHostRef.current = { startX: ev.clientX, startWidth: width, rect }
          setDragging(true)

          const onMove = (moveEv) => {
            const d = dragHostRef.current
            if (!d) return
            const delta = d.startX - moveEv.clientX
            const deltaPercent = delta / d.rect.width
            const target = snapWidth(d.startWidth + deltaPercent)
            setWidth(target)
          }
          const onUp = () => {
            setDragging(false)
            dragHostRef.current = null
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', onUp)
            setWidth((w) => { saveWidth(w); return w })
          }
          window.addEventListener('pointermove', onMove)
          window.addEventListener('pointerup', onUp)
        }

        const onSplitterKeyDown = (ev) => {
          if (ev.key === 'ArrowLeft') { setWidth((w) => snapWidth(w + AGENT_STEP)); saveWidth(width) }
          else if (ev.key === 'ArrowRight') { setWidth((w) => snapWidth(w - AGENT_STEP)); saveWidth(width) }
        }

        const pickDataDir = async () => {
          if (typeof host?.dialog?.pickDirectory !== 'function') {
            setDirNote('当前桌面环境不支持目录选择器')
            return
          }
          try {
            const dir = await host.dialog.pickDirectory()
            if (!dir) return
            if (isForbiddenDir(dir)) {
              setDirNote('不能选择主目录、桌面、下载或系统临时目录，请新建专用资料文件夹')
              return
            }
            const rsp = await fetch(DATA_ROOT_URL, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ dir }),
            })
            const body = await rsp.json().catch(() => ({}))
            if (!rsp.ok) { setDirNote(body.error || '目录切换失败'); return }
            setDataDir(body.dir || dir)
            setDirNote('资料目录已切换到：' + (body.dir || dir))
          } catch (error) {
            setDirNote('目录切换失败：' + ((error && error.message) || error))
          }
        }

        const agentLabel = !canOpenSession
          ? 'AI 对话暂不可用'
          : connecting ? '正在连接…'
            : !hasConversation ? 'AI 对话'
              : paneOpen ? '收起 AI 对话' : '打开 AI 对话'
        const shownNote = note || dirNote || (canOpenSession ? '' : NO_SESSION_CAPABILITY_NOTE)

        if (phase === 'broken') {
          return h('main', {
            style: { flex: 1, display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center', alignItems: 'center', padding: 28, textAlign: 'center', color: '#593518' },
          },
            h('strong', { style: { fontSize: 17 } }, `小脂宝工作台没能打开${version ? `（v${version}）` : ''}`),
            h('p', { role: 'status', style: { margin: 0, maxWidth: 520, color: '#8c6d58' } }, detail || '页面没有加载成功。'),
            h('button', { type: 'button', onClick: () => { setAttempt((n) => n + 1) }, style: buttonStyle }, '重新加载'))
        }

        const percent = Math.round(width * 100)
        const paneVisible = paneOpen && (hasConversation || connecting)

        return h('main', { style: rootStyle },
          h('header', { style: headerStyle },
            h('span', null, `${META.icon} ${META.panelTitle}`),
            h('span', { 'aria-hidden': true }, '·'),
            h('span', { 'aria-live': 'polite' }, version ? `v${version}` : '连接中'),
            h('span', { style: hintStyle, title: shownNote || '界面由 public/ 提供，与原型同源' }, shownNote || '本机数据 · 私密三出口隔离'),
            h('button', {
              type: 'button', style: ghostStyle, onClick: pickDataDir,
              'aria-label': dataDir ? `配置目录：当前 ${dataDir}` : '配置资料目录',
            }, dataDir ? '配置目录 · 已设' : '配置目录'),
            h('button', {
              type: 'button', style: buttonStyle, onClick: onAgentClick,
              disabled: connecting || (!hasConversation && !canOpenSession),
              'aria-label': `AI 对话：${agentLabel}`,
            }, agentLabel),
            hasConversation && paneOpen && h('button', {
              type: 'button', style: ghostStyle, onClick: () => setPaneOpen(false),
              'aria-label': '收起 AI 对话面板',
            }, '×')),
          h('div', { ref: shellRef, style: bodyStyle },
            h('div', { style: businessStyle },
              h('iframe', {
                key: attempt, ref: frameRef, src: UI_ENTRY, title: META.title,
                sandbox: 'allow-scripts allow-same-origin allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox',
                style: frameStyle,
                onLoad: () => { clearTimeout(timer.current); setPhase('ready') },
              })),
            !narrow && paneVisible && h('div', {
              role: 'separator', 'aria-orientation': 'vertical', 'aria-label': '调整 AI 对话面板宽度',
              'aria-valuemin': Math.round(AGENT_MIN * 100), 'aria-valuemax': Math.round(AGENT_MAX * 100), 'aria-valuenow': percent,
              tabIndex: 0,
              style: { ...(dragging ? splitterDragStyle : hovering ? splitterHoverStyle : splitterStyle), right: `${percent}%` },
              onPointerDown: onSplitterPointerDown,
              onPointerEnter: () => setHovering(true),
              onPointerLeave: () => setHovering(false),
              onKeyDown: onSplitterKeyDown,
            },
              h('span', { style: splitterHitStyle, 'aria-hidden': 'true' }),
              (hovering || dragging) ? h('span', { style: splitterGripStyle, 'aria-hidden': 'true' }, '⠿') : null),
            h('aside', {
              style: { ...paneStyle, ...(narrow ? drawerStyle : null), width: narrow ? `min(92%, ${DRAWER_MAX}px)` : `${percent}%`, display: paneVisible ? 'flex' : 'none' },
              'aria-label': 'AI 对话',
              'aria-hidden': paneVisible ? undefined : 'true',
            }, conversation ?? h('div', { style: padStyle },
              h('b', null, 'AI 对话还没开始'),
              h('span', null, '点顶栏「AI 对话」调起 DSH 原生会话后，它会固定出现在这一侧。'))),
            dragging && !narrow && h('div', { 'aria-hidden': 'true', style: dragShieldStyle })),
          phase === 'loading' ? h('div', { style: loadingStyle }, '正在打开小脂宝工作台…') : null)
      }
    }

    function apply(ctx) {
      const layout = __PANEL_LAYOUT__
      const Panel = buildPanel(React, layout, ctx)
      ctx.effect(() => ctx.desktopWorkbenches.register({
        title: META.title,
        panelTitle: META.panelTitle,
        icon: META.icon,
        repository: META.repository,
        description: META.description,
        audience: META.audience,
        requirements: META.requirements,
        initialization: 'empty',
        embedded: true,
        version: __VERSION__,
        author: META.author,
        layout: { businessSide: layout.businessSide, businessWidth: layout.businessWidth },
        customFrame: layout.customFrame,
      }, Panel))
    }


    return { apply, inject: INJECT }
  }
})
