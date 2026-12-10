/* ============================================================
 * app.js — 应用逻辑（Phase 1 UI 原型）
 * 数据模式（2026-12-08 调整）：
 *   默认 REAL — 优先展示最近一次成功保存的网页只读采集数据
 *   ?data=demo — 显式 DEMO 演示模式，带明显 DEMO 标识
 *   无可用 REAL — 显示“暂无真实数据”，绝不自动用 DEMO 替代
 * 仅调整数据模式与展示文案；不重新设计页面布局、颜色、卡片或交互。
 * ============================================================ */
(function () {
  'use strict';
  /* ---------- 数据源适配（最小侵入，不改任何渲染函数结构） ----------
   * REAL 与 DEMO 在数据层严格隔离：非 DEMO 模式不使用 DEMO 数值参与统计。
   * 每条 REAL 记录保留 data_grade（REAL / N/A）；AI 输出强制 AI 且未启用。 */
  const DEMO = window.DEMO_DATA;
  const LIVE = window.LIVE_DATA || {};
  const status = LIVE.meta && LIVE.meta.update_status;
  const run = (status && status.this_run) || {};
  const params = new URLSearchParams(location.search);
  const fmtTime = iso => iso ? new Date(iso).toLocaleString('zh-CN', { hour12: false }) : '—';
  const lastSuccess = status ? status.last_successful_collection : null;
  const updateFailed = !!(run.status && run.status !== 'ok');
  const hasRealData = !!(Array.isArray(LIVE.videos) && LIVE.videos.length && lastSuccess);
  const MODE = params.get('data') === 'demo' ? 'demo' : (hasRealData ? 'real' : 'unavailable');
  const USE_LIVE = MODE === 'real';
  const D = Object.assign({}, DEMO);
  const failNote = updateFailed ? ' · 本次更新' + run.status + '，继续展示上次成功数据' : '';

  function liveStatusRows() {
    if (!status) return [];
    return [
      { name: '竞品视频', source: 'Reacher + EchoTik 网页只读', last: fmtTime(lastSuccess), status: 'ready',
        note: '本次读取 ' + ((run.read_count && run.read_count.reacher) || 0) + ' / ' + ((run.read_count && run.read_count.echotik) || 0) + ' 行 · 状态 ' + run.status + failNote },
      { name: '趋势雷达', source: 'EchoTik Hot Music/Topics + Reacher Top Patterns', last: fmtTime(lastSuccess), status: 'ready',
        note: 'BGM ' + (LIVE.bgms || []).length + ' 条 · 话题 ' + (LIVE.hashtags || []).length + ' 条 · 音乐关联视频 N/A' },
      { name: '达人 BD', source: '已采集达人表现 + 内置话术库', last: fmtTime(lastSuccess), status: 'ready',
        note: '达人 ' + (LIVE.creators || []).length + ' 位（从视频数据提取归并）· 报价/联系方式 N/A' },
      { name: 'AI Copilot', source: '独立 AI 配置（enabled=false）', last: '—', status: 'pending', note: 'S3 保持关闭，回复为演示' }
    ];
  }

  function unavailableStatusRows() {
    return [
      { name: '竞品视频', source: '—', last: '—', status: 'pending', note: '暂无真实数据；不展示 DEMO 数值' },
      { name: '趋势雷达', source: '—', last: '—', status: 'pending', note: '暂无真实数据；不展示 DEMO 数值' },
      { name: '达人 BD', source: '—', last: '—', status: 'pending', note: '暂无真实数据；不展示 DEMO 数值' },
      { name: 'AI Copilot', source: '独立 AI 配置（enabled=false）', last: '—', status: 'pending', note: 'S3 保持关闭，回复为演示' }
    ];
  }

  if (USE_LIVE) {
    D.videos = LIVE.videos || [];
    D.hashtags = LIVE.hashtags || [];
    D.bgms = LIVE.bgms || [];
    D.brands = (LIVE.brands || []).map(b => ({ name: b.focus_brand || b.name, count: 0 }));
    D.moduleStatus = liveStatusRows();
    D.meta = Object.assign({}, DEMO.META, { demo: false, real: true });
  } else if (MODE === 'unavailable') {
    // 无可用 REAL：清空所有数据型字段，不把 DEMO 混入统计
    D.videos = []; D.hashtags = []; D.bgms = []; D.brands = [];
    D.opportunities = []; D.alerts = [];
    D.moduleStatus = unavailableStatusRows();
    D.meta = Object.assign({}, DEMO.META, { demo: false, real: false, unavailable: true });
  }

  // 横幅与达人入口仅替换文案/可见性，不改 DOM 结构
  // 兼容：app.js 由数据引导脚本动态注入时，DOMContentLoaded 可能已触发
  function applyChromeCopy() {
    const b = document.querySelector('.demo-banner div');
    if (MODE === 'real' && b) {
      b.innerHTML = '<b>真实网页只读数据（REAL）</b> — 当前展示 Reacher / EchoTik 已登录网页采集数据' +
        ' · 最后成功更新：' + fmtTime(lastSuccess) + failNote +
        '。平台未展示字段标 <b>N/A</b>，AI 分析未启用（S3 enabled=false）。各平台口径分别保留，未跨源相加。显式演示请打开 <b>?data=demo</b>。';
    } else if (MODE === 'unavailable' && b) {
      b.innerHTML = '<b>暂无真实数据（REAL 不可用）</b> — 当前没有最近一次成功保存的 REAL 数据，工作台不会自动用 DEMO 替代。' +
        '可执行手动单次网页只读采集后刷新；如需查看界面演示，请显式打开 <b>?data=demo</b>。';
    }
    const ct = document.querySelector('#bdCreatorsTab');
    if (ct) {
      ct.style.display = MODE === 'demo' ? 'none' : '';
      ct.querySelector('.cnt').textContent = MODE === 'demo' ? '0' : String((LIVE.creators || []).length);
    }
    // 静态文案中的“演示”标识同步切换，避免 REAL 模式下仍出现 DEMO 口径
    if (MODE !== 'demo') {
      const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
      set('homeDesc', MODE === 'real'
        ? '聚焦有价值的新趋势 · 数据更新时间 ' + fmtTime(lastSuccess) + '（REAL 网页只读采集）' + failNote
        : '聚焦有价值的新趋势 · 暂无真实数据（不展示 DEMO）');
      set('homeVideoTag', MODE === 'real' ? 'REAL 网页采集' : '暂无真实数据');
      set('homeOppTag', 'AI 分析 · 未启用');
      set('trendChartTag', '7 日 · 暂无真实数据');
      set('trendNote', '本阶段关键词趋势无真实数据源，REAL 模式不展示 DEMO 数值（显式演示请打开 ?data=demo）。');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyChromeCopy, { once: true });
  else applyChromeCopy();

  const isLiveData = () => MODE === 'real';
  const isDemoData = () => MODE === 'demo';
  const gradeBadge = v => v && v.data_grade === 'REAL'
    ? '<span class="status-pill ready">REAL</span>'
    : (v && v.data_grade === 'N/A' ? '<span class="status-pill demo">N/A</span>' : '<span class="status-pill demo">DEMO</span>');
  const dataTag = () => MODE === 'real' ? '<b style="color:var(--up)">REAL 网页采集</b>'
    : (MODE === 'demo' ? '<b style="color:var(--demo)">DEMO 演示数据</b>' : '<b style="color:var(--demo)">暂无真实数据</b>');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const state = {
    page: 'home',
    brands: new Set(),          // 空 = 全部
    type: 'all',
    sort: 'views',
    search: '',
    favOnly: false,
    tableView: false,
    favorites: new Set(),
    period: '7d',
    trendView: 'heat',
    scene: '全部场景',
    risingOnly: false,
    radarTab: 'hashtag',   // REAL 默认展示有真实数据源的 Hashtag tab（关键词趋势暂无真实源）
    bdTab: 'stages',
    chatStyle: '美国本土自然口语',
    customKeywords: []
  };

  const PAGE_NAMES = {
    home: '首页情报总览', videos: '竞品热门视频', radar: '趋势雷达',
    bd: '达人 BD 助手', lab: 'AI 脚本实验室', copilot: 'BD Copilot'
  };

  /* ---------- helpers ---------- */
  const na = n => (n === null || n === undefined || n === 'N/A');
  const fmt = n => na(n) ? 'N/A' : (n >= 1e8 ? (n / 1e8).toFixed(1) + '亿' : n >= 1e4 ? (n / 1e4).toFixed(1) + '万' : String(n));
  const num = n => na(n) ? 'N/A' : n.toLocaleString('en-US');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const engagement = v => (na(v.views) || na(v.likes) || na(v.comments) || na(v.shares) || !v.views)
    ? 'N/A' : ((v.likes + v.comments + v.shares) / v.views * 100).toFixed(1);
  const demoTag = '<span class="status-pill demo">DEMO</span>';
  /* 热度变化格式：0% / +x% / -x% / N/A。
   * 只有确已完成两次有效真实数据比较的数字才格式化；null/undefined/空串/非数字一律 N/A。 */
  const CHANGE_TIPS = {
    compared: '已比较两次有效真实数据',
    no_history: '无历史快照，无法计算变化率',
    missing_field: '平台未提供该字段或字段缺失',
    read_failed: '字段读取失败或数据不足'
  };
  const changeCell = (v, s) => {
    const valid = v !== null && v !== undefined && String(v).trim() !== '' && Number.isFinite(Number(v));
    if (!valid) return `<span class="chg-pill demo" title="${esc(CHANGE_TIPS[s] || 'N/A')}">N/A</span>`;
    const n = Number(v);
    const cls = n > 0 ? 'up' : (n < 0 ? 'down' : '');
    const txt = n === 0 ? '0%' : ((n > 0 ? '+' : '') + n + '%');
    return `<span class="chg-pill ${cls}" title="${esc(CHANGE_TIPS[s] || '已比较两次有效真实数据')}">${txt}</span>`;
  };

  function sparkline(series, up, w, h) {
    if (!Array.isArray(series) || !series.length) return '<span class="mini-note">N/A</span>';
    w = w || 78; h = h || 26;
    const min = Math.min(...series), max = Math.max(...series);
    const range = max - min || 1;
    const pts = series.map((v, i) => `${(i / (series.length - 1) * w).toFixed(1)},${(h - 4 - ((v - min) / range) * (h - 8)).toFixed(1)}`).join(' ');
    const color = up ? 'var(--up)' : 'var(--down)';
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${w}" cy="${pts.split(' ').pop().split(',')[1]}" r="2.6" fill="${color}"/>
    </svg>`;
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast('已复制到剪贴板')).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制到剪贴板'); } catch (e) { toast('复制失败，请手动选择'); }
    document.body.removeChild(ta);
  }

  /* ---------- Navigation ---------- */
  function go(page, skipHash) {
    if (!PAGE_NAMES[page]) page = 'home';
    state.page = page;
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
    $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
    $('#crumb').innerHTML = '工作台 / <b>' + PAGE_NAMES[page] + '</b>';
    if (!skipHash && location.hash !== '#' + page) {
      try { history.replaceState(null, '', '#' + page); } catch (e) { location.hash = page; }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (page === 'radar') renderRadar();
  }
  window.addEventListener('hashchange', () => {
    const p = (location.hash || '').replace('#', '');
    if (PAGE_NAMES[p] && p !== state.page) go(p, true);
  });
  window.App = { go };

  /* ---------- HOME ---------- */
  function renderHome() {
    const kpis = isLiveData() ? [
      { label: '竞品/带货视频', val: String(D.videos.length), foot: 'REAL 采集 · ' + (LIVE.meta && LIVE.meta.update_status ? '最近 ' + new Date(LIVE.meta.update_status.last_successful_collection).toLocaleString('zh-CN', { hour12: false }) : 'N/A'), cls: 'up' },
      { label: '热门音乐 BGM', val: String(D.bgms.length), foot: 'EchoTik 榜单 · 关联视频 N/A', cls: 'cyan' },
      { label: '热门话题/标签', val: String(D.hashtags.length), foot: 'Reacher + EchoTik · 口径分别保留', cls: '' },
      { label: '竞品品牌', val: String((LIVE.brands || []).length), foot: 'HALARA / YEOREO / YEOREO Shop 独立统计', cls: 'warn' }
    ] : [
      { label: '今日新增竞品爆款', val: '3', foot: '<span class="chg-up">↑ 2 条</span> 较昨日 · ' + demoTag, cls: 'up' },
      { label: '今日上升 BGM', val: '4', foot: '最高增速 <span class="chg-up">+214%</span> · ' + demoTag, cls: 'cyan' },
      { label: '今日新兴 Hashtag', val: '2', foot: '#pilatesoutfit 领涨 · ' + demoTag, cls: '' },
      { label: '待处理趋势预警', val: '3', foot: '1 条高优先级 · ' + demoTag, cls: 'warn' }
    ];
    $('#kpiGrid').innerHTML = kpis.map(k => `<div class="kpi ${k.cls}">
      <div class="kpi-label">${k.label}</div><div class="kpi-val">${k.val}</div><div class="kpi-foot">${k.foot}</div></div>`).join('');

    $('#homeVideos').innerHTML = D.videos.length
      ? D.videos.slice(0, 3).map(v => videoCard(v)).join('')
      : '<div class="mini-note" style="padding:30px;text-align:center;">暂无真实数据</div>';

    // 内容机会/预警为 DEMO 内容：REAL 与无数据模式不展示，避免混入统计
    $('#homeOpps').innerHTML = isDemoData()
      ? D.opportunities.map(o => `<div class="opp">
          <div class="opp-tag">${o.tag}</div>
          <div class="opp-body"><div class="opp-title">${o.title}</div><div class="opp-desc">${o.desc}</div>
          <button class="btn sm" data-opp="${o.id}">${o.action} →</button></div></div>`).join('')
      : '<div class="mini-note" style="padding:18px;">暂无真实内容机会（本阶段无真实机会源，AI 分析未启用）</div>';
    $$('[data-opp]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.opp;
      if (id === 'o1') go('lab'); else if (id === 'o2') { go('radar'); $('#radarTabs .tab[data-tab="bgm"]').click(); } else go('videos');
    }));

    $('#homeAlerts').innerHTML = isDemoData()
      ? D.alerts.map(a => `<div class="alert-row"><span class="alert-dot ${a.level}"></span><div>${a.text}</div></div>`).join('')
      : '<div class="mini-note" style="padding:18px;">暂无真实趋势预警（本阶段无真实预警源）</div>';

    $('#statusTable').innerHTML = `<thead><tr><th>模块</th><th>数据来源</th><th>最近成功采集</th><th>状态</th><th>说明</th></tr></thead><tbody>` +
      D.moduleStatus.map(m => `<tr><td><b>${m.name}</b></td><td>${m.source}</td><td>${m.last}</td>
      <td><span class="status-pill ${m.status}">${m.status === 'demo' ? '演示' : m.status === 'ready' ? '就绪' : '待接入'}</span></td>
      <td class="mini-note">${m.note}</td></tr>`).join('') + '</tbody>';
  }

  /* ---------- VIDEO CARD ---------- */
  function videoCard(v) {
    const fav = state.favorites.has(v.id);
    const coverImg = v.cover_url
      ? `<img class="cover-img" src="${esc(v.cover_url)}" alt="" loading="lazy" onerror="this.style.display='none'">`
      : '';
    return `<div class="video-card" data-video="${v.id}">
      <div class="cover" style="background:${v.cover_gradient}">
        ${coverImg}
        <span class="demo-stamp">${v.data_grade === 'REAL' ? 'REAL 采集' : (v.data_grade === 'N/A' ? 'N/A 部分缺失' : 'DEMO 演示')}</span>
        <span class="brand-stamp">${v.brand}</span>
        <span class="cover-txt">${v.cover_label}</span>
        <span class="play">▶</span>
      </div>
      <div class="video-meta">
        <div class="video-creator">${esc(v.creator)} <span class="fans">· ${fmt(v.followers)} 粉丝</span></div>
        <div class="video-title">${esc(v.brand_product)} · ${v.content_type}</div>
        <div class="video-stats">
          <span>▶ ${fmt(v.views)}</span><span>♥ ${fmt(v.likes)}</span><span>💬 ${fmt(v.comments)}</span><span>↗ ${fmt(v.shares)}</span>
        </div>
        <div class="video-tags">${v.hashtags.slice(0, 3).map(h => `<span class="tag">${h}</span>`).join('')}
          <button class="fav-btn ${fav ? 'on' : ''}" data-fav="${v.id}" style="margin-left:auto;background:none;border:0;cursor:pointer;color:${fav ? 'var(--up)' : 'var(--muted-2)'};font-size:14px;">${fav ? '★' : '☆'}</button>
        </div>
      </div></div>`;
  }

  function filteredVideos() {
    let list = D.videos.slice();
    // 品牌筛选：竞品品牌榜与热门视频榜是不同数据源，视频无平台归属字段。
    // 按 bridge 生成的 brand_tags（文案/@提及真实匹配）过滤，brand 字段仅作辅助。
    if (state.brands.size) list = list.filter(v => {
      const tags = v.brand_tags || [];
      return Array.from(state.brands).some(b => tags.indexOf(b) >= 0 || v.brand === b);
    });
    if (state.type !== 'all') list = list.filter(v => v.content_type === state.type);
    if (state.search) {
      const q = state.search.toLowerCase();
      list = list.filter(v => (v.creator + v.brand + v.brand_product + v.hashtags.join(' ') + v.content_type).toLowerCase().includes(q));
    }
    if (state.favOnly) list = list.filter(v => state.favorites.has(v.id));
    const growthRank = { fast_up: 4, up: 3, slow_up: 2, peak: 1, down: 0 };
    list.sort((a, b) => {
      if (state.sort === 'views') return b.views - a.views;
      if (state.sort === 'engagement') return engagement(b) - engagement(a);
      if (state.sort === 'date') return new Date(b.posted_at) - new Date(a.posted_at);
      if (state.sort === 'growth') return growthRank[b.growth_trend] - growthRank[a.growth_trend];
      return 0;
    });
    return list;
  }

  function renderVideos() {
    const list = filteredVideos();
    $('#videoResults').innerHTML = `共 ${list.length} 条视频 · 数据源 ${dataTag()} · 互动率 = (赞+评+转)/播放${isLiveData() ? ' · 最后成功更新 ' + fmtTime(lastSuccess) + failNote + ' · 平台口径分别保留，未跨源相加' : ''}`;
    const brandNoMatch = state.brands.size && !list.length && MODE === 'real';
    $('#videoGrid').innerHTML = list.length ? list.map(videoCard).join('')
      : `<div class="mini-note" style="padding:30px;text-align:center;">${MODE === 'unavailable' ? '暂无真实数据' : (brandNoMatch ? '该品牌在热门视频文案中暂无提及 · 竞品品牌榜与热门视频榜为不同数据源，视频无平台品牌归属字段' : '无匹配视频')}</div>`;
    bindVideoCards();

    $('#videoTable').innerHTML = `<thead><tr><th>封面/品牌</th><th>达人</th><th>发布时间</th><th>播放量</th><th>点赞</th><th>评论</th><th>分享</th><th>互动率</th><th>BGM</th><th>类型</th></tr></thead><tbody>` +
      (list.length ? list.map(v => `<tr data-video="${v.id}" style="cursor:pointer;">
        <td><span class="tag">${v.brand}</span> ${v.cover_label}</td>
        <td>${esc(v.creator)}<div class="mini-note">${fmt(v.followers)} 粉丝</div></td>
        <td>${v.posted_at ? v.posted_at.slice(0, 10) : 'N/A'}</td><td>${num(v.views)}</td><td>${num(v.likes)}</td>
        <td>${num(v.comments)}</td><td>${num(v.shares)}</td>
        <td><b>${engagement(v)}%</b></td><td class="mini-note">${esc(v.bgm)}</td><td>${v.content_type}</td></tr>`).join('')
        : `<tr><td colspan="10" style="text-align:center;">${MODE === 'unavailable' ? '暂无真实数据' : '无匹配视频'}</td></tr>`) + '</tbody>';
  }

  function bindVideoCards() {
    $$('[data-video]').forEach(el => el.addEventListener('click', e => {
      if (e.target.closest('[data-fav]')) return;
      openDrawer(el.dataset.video);
    }));
    $$('[data-fav]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const id = b.dataset.fav;
      if (state.favorites.has(id)) state.favorites.delete(id); else state.favorites.add(id);
      toast(state.favorites.has(id) ? '已加入收藏' : '已取消收藏');
      renderVideos();
    }));
  }

  function openDrawer(id) {
    const v = D.videos.find(x => x.id === id); if (!v) return;
    $('#drawerTitle').textContent = v.brand_product;
    const b = v.ai_breakdown || {};
    const sections = [
      ['01 前 3 秒 Hook', b.hook], ['02 内容结构', b.structure], ['03 产品卖点呈现', b.selling],
      ['04 拍摄及剪辑', b.shooting], ['05 达人表达', b.delivery], ['06 用户评论反馈', b.comments],
      ['07 爆款原因', b.reason], ['08 可借鉴创意方向', b.borrow]
    ];
    const gradeText = v.data_grade === 'REAL' ? 'REAL 采集' : (v.data_grade === 'N/A' ? 'N/A 部分缺失' : 'DEMO 演示');
    const drawerImg = v.cover_url
      ? `<img class="cover-img" src="${esc(v.cover_url)}" alt="" onerror="this.style.display='none'">`
      : '';
    const isDirect = v.video_url_type === 'direct';
    const linkLabel = isDirect ? '查看原视频 ↗' : '在 TikTok 搜索 ↗';
    const linkBtn = v.video_url
      ? `<a href="${esc(v.video_url)}" target="_blank" rel="noopener" class="btn sm primary" style="text-decoration:none;">${linkLabel}</a>`
      : '<span class="mini-note">链接 N/A</span>';
    const creatorHtml = v.video_url
      ? `<a href="${esc(v.video_url)}" target="_blank" rel="noopener" style="color:var(--brand)">${esc(v.creator)} ↗</a>`
      : esc(v.creator);
    const brandTags = (v.brand_tags && v.brand_tags.length)
      ? v.brand_tags.map(t => `<span class="tag">${esc(t)}</span>`).join(' ')
      : '';
    // AI 拆解：DEMO 展示演示内容；REAL 下 S3 未启用，显示「暂未开放」，不显示一排 N/A
    const aiBlock = isDemoData()
      ? sections.map(([t, x]) => `<div class="ai-sec"><h6>${t}</h6><p>${esc(x || '暂无数据')}</p></div>`).join('')
      : `<div class="ai-closed">AI 爆款拆解暂未开放<span class="mini-note" style="display:block;margin-top:6px;">独立 AI 配置保持关闭（S3 enabled=false），不产生外部请求或费用。原始采集指标见上方。</span></div>`;
    $('#drawerBody').innerHTML = `
      <div class="drawer-cover" style="background:${v.cover_gradient}">${drawerImg}${v.cover_label}<span class="demo-stamp">${gradeText}</span></div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap;">
        <span class="tag">${v.brand}</span>${brandTags}<span class="tag cyan">${v.content_type}</span>${gradeBadge(v)}
        <span class="status-pill demo">collection_status: ${isDemoData() ? 'demo' : 'readonly-web'}</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        ${linkBtn}
        ${v.video_url_type === 'search' ? '<span class="mini-note">平台未提供原视频直链，此链接为按达人+文案生成的站内搜索</span>' : ''}
      </div>
      <div class="d-field"><span class="k">达人</span><span class="v">${creatorHtml} · ${fmt(v.followers)} 粉丝</span></div>
      <div class="d-field"><span class="k">发布时间</span><span class="v">${v.posted_at ? v.posted_at + ' (UTC)' : 'N/A'}</span></div>
      <div class="d-field"><span class="k">互动数据</span><span class="v">播放 ${num(v.views)} · 赞 ${num(v.likes)} · 评 ${num(v.comments)} · 转 ${num(v.shares)} · 互动率 ${engagement(v)}%</span></div>
      <div class="d-field"><span class="k">BGM</span><span class="v">${esc(v.bgm)}</span></div>
      <div class="d-field"><span class="k">Hashtag</span><span class="v">${v.hashtags.map(h => `<span class="tag">${h}</span>`).join(' ')}</span></div>
      <div class="d-field"><span class="k">来源/时间</span><span class="v mini-note">metrics_source: ${v.metrics_source} · collected_at: ${v.collected_at}</span></div>
      <div class="section-label">AI 爆款拆解 <span class="ai-tag">${isDemoData() ? 'AI 分析 · 演示' : '暂未开放'}</span></div>
      ${aiBlock}
      <div style="display:flex;gap:8px;margin-top:16px;">
        <button class="btn primary" id="drawerGen">✦ 生成类似创意脚本</button>
        <button class="btn" id="drawerFav">${state.favorites.has(v.id) ? '★ 已收藏' : '☆ 加入收藏'}</button>
      </div>
      <div class="demo-note" style="margin-top:14px;">${isDemoData() ? 'AI 拆解学习创意逻辑，不复制竞品原创脚本。所有数值为演示数据。' : '平台未展示字段为 N/A；AI 拆解未启用（S3 enabled=false），不复制竞品原创脚本。'}</div>`;
    $('#drawerGen').onclick = () => { closeDrawer(); go('lab'); toast('已将竞品参考带入脚本实验室（演示）'); };
    $('#drawerFav').onclick = () => { state.favorites.has(v.id) ? state.favorites.delete(v.id) : state.favorites.add(v.id); toast('收藏状态已更新'); openDrawer(id); renderVideos(); };
    $('#drawerMask').classList.add('show'); $('#drawer').classList.add('show');
  }
  function closeDrawer() { $('#drawerMask').classList.remove('show'); $('#drawer').classList.remove('show'); }

  /* ---------- RADAR ---------- */
  function renderRadar() {
    // keyword chips
    $('#periodChips').innerHTML = [['24h', '最近24小时'], ['7d', '最近7天'], ['30d', '最近30天']]
      .map(([v, t]) => `<span class="chip ${state.period === v ? 'active cyan' : ''}" data-period="${v}">${t}</span>`).join('');
    $$('[data-period]').forEach(c => c.onclick = () => { state.period = c.dataset.period; renderRadar(); });

    $('#trendChips').innerHTML = [['heat', '热度排行'], ['rising', '上升趋势']]
      .map(([v, t]) => `<span class="chip ${state.trendView === v ? 'active' : ''}" data-trend="${v}">${t}</span>`).join('');
    $$('[data-trend]').forEach(c => c.onclick = () => { state.trendView = c.dataset.trend; renderRadar(); });

    $('#sceneFilter').innerHTML = D.scenes.map(s => `<option ${state.scene === s ? 'selected' : ''}>${s}</option>`).join('');

    const panel = $('#radarPanel');
    if (state.radarTab === 'keyword') panel.innerHTML = renderKeywords();
    else if (state.radarTab === 'hashtag') panel.innerHTML = renderHashtags();
    else panel.innerHTML = renderBgms();

    bindRadar();
    $('#trendChart').innerHTML = trendChart();
  }

  function renderKeywords() {
    if (MODE !== 'demo') {
      // 关键词趋势无真实源：REAL 模式不展示 DEMO 数值，避免混入统计
      return `<div class="mini-note" style="margin-bottom:10px;">关键词趋势暂无真实数据源 · ${dataTag()} · 不展示 DEMO 数值（显式演示请打开 <b>?data=demo</b>）</div>
        <table class="data"><thead><tr><th>#</th><th>关键词</th><th>热度</th><th>热度变化</th><th>趋势（7日）</th><th>数据来源</th><th>操作</th></tr></thead><tbody>
        <tr><td colspan="7" style="text-align:center;padding:24px;">暂无真实数据</td></tr></tbody></table>`;
    }
    let list = D.keywords.concat(state.customKeywords);
    if (state.trendView === 'rising') list = list.slice().sort((a, b) => b.change_pct - a.change_pct);
    else list = list.slice().sort((a, b) => b.heat - a.heat);
    if (state.risingOnly) list = list.filter(x => x.change_pct > 20);
    return `<div style="display:flex;justify-content:space-between;margin-bottom:10px;">
      <span class="mini-note">共 ${list.length} 个关键词 · 可动态新增/编辑/删除 · <b style="color:var(--demo)">DEMO 数据</b>${isLiveData() ? '（本阶段关键词趋势无真实源，保留演示）' : ''}</span>
      <button class="btn sm" id="inlineAddKw">+ 新增</button></div>
      <table class="data"><thead><tr><th>#</th><th>关键词</th><th>热度</th><th>热度变化</th><th>趋势（7日）</th><th>数据来源</th><th>操作</th></tr></thead><tbody>
      ${list.map((k, i) => `<tr><td class="rank ${i < 3 ? 'top' : ''}">${i + 1}</td>
        <td><b>${esc(k.term)}</b></td>
        <td>${k.heat}</td>
        <td>${changeCell(k.change_pct, k.change_status)}</td>
        <td>${sparkline(k.trend_series, k.change_pct >= 0)}</td>
        <td class="mini-note">${k.source} · DEMO</td>
        <td><button class="btn sm ghost del-kw" data-kw="${k.id}" title="删除">×</button><button class="btn sm ghost edit-kw" data-kw="${k.id}" title="编辑">编辑</button></td></tr>`).join('')}
      </tbody></table>`;
  }

  function renderHashtags() {
    let list = D.hashtags.slice();
    if (state.trendView === 'rising') list.sort((a, b) => b.change_pct - a.change_pct);
    else list.sort((a, b) => b.views - a.views);
    if (state.risingOnly) list = list.filter(x => x.change_pct > 50);
    return `<div class="mini-note" style="margin-bottom:10px;">重点识别上升 Hashtag · ${dataTag()} · ${isLiveData() ? '各平台口径分别保留' : '视频数/观看量为演示值'}</div>
      <table class="data"><thead><tr><th>#</th><th>Hashtag</th><th>视频数</th><th>观看量</th><th>热度变化</th><th>趋势</th><th>代表视频</th><th>内容切入方向</th></tr></thead><tbody>
      ${list.length ? list.map((h, i) => `<tr><td class="rank ${i < 3 ? 'top' : ''}">${i + 1}</td>
        <td><b style="color:var(--brand)">${h.tag}</b></td><td>${fmt(h.video_count)}</td><td>${fmt(h.views)}</td>
        <td>${changeCell(h.change_pct, h.change_status)}</td>
        <td>${sparkline(h.trend_series, h.change_pct >= 0)}</td>
        <td><button class="btn sm ht-video" data-vid="${h.top_video_id}">查看 ↗</button></td>
        <td class="mini-note">${h.切入方向}</td></tr>`).join('')
        : '<tr><td colspan="8" style="text-align:center;padding:24px;">暂无真实数据</td></tr>'}
      </tbody></table>`;
  }

  function renderBgms() {
    let list = D.bgms.slice();
    if (state.risingOnly || state.trendView === 'rising') list = list.filter(x => x.rising);
    list.sort((a, b) => (b.rising - a.rising) || (b.change_pct - a.change_pct));
    // 动态列：只展示有真实数据的维度，网页没展示的直接隐藏，不留 N/A
    const has = (fn) => list.some(fn);
    const hasTrend = has(m => Array.isArray(m.trend_series) && m.trend_series.length);
    const hasScene = has(m => m.scene && m.scene !== 'N/A');
    const hasRec = has(m => m.recommend_level && m.recommend_level !== 'N/A');
    const hasListen = has(m => !!m.music_url);
    const colCount = 5 + [hasTrend, hasScene, hasRec, hasListen].filter(Boolean).length;
    return `<div class="mini-note" style="margin-bottom:10px;">🎵 <b>Breakout / 飙升优先</b> · 优先展示正在起势的新兴 BGM · ${dataTag()}${isLiveData() ? ' · 网页未展示的维度已隐藏' : ''}</div>
      <table class="data"><thead><tr><th>#</th><th>音乐名称</th><th>作者</th><th>使用视频数</th><th>热度变化</th>
        ${hasTrend ? '<th>趋势</th>' : ''}${hasScene ? '<th>适用场景</th>' : ''}${hasRec ? '<th>推荐</th>' : ''}${hasListen ? '<th>试听</th>' : ''}
      </tr></thead><tbody>
      ${list.length ? list.map((m, i) => `<tr><td class="rank ${i < 3 ? 'top' : ''}">${i + 1}</td>
        <td><b>${esc(m.name)}</b> ${m.rising ? '<span class="tag" style="background:var(--up-soft);color:var(--up);">飙升</span>' : ''}</td>
        <td>${esc(m.author)}</td><td>${fmt(m.video_count)}</td>
        <td>${changeCell(m.change_pct, m.change_status)}</td>
        ${hasTrend ? `<td>${sparkline(m.trend_series || [], m.change_pct >= 0)}</td>` : ''}
        ${hasScene ? `<td>${m.scene && m.scene !== 'N/A' ? esc(m.scene) : '—'}</td>` : ''}
        ${hasRec ? `<td>${m.recommend_level && m.recommend_level !== 'N/A' ? `<span class="tag ${m.recommend_level === 'S' ? '' : 'cyan'}">${esc(m.recommend_level)} 级</span>` : '—'}</td>` : ''}
        ${hasListen ? `<td>${m.music_url ? `<a href="${esc(m.music_url)}" target="_blank" rel="noopener" class="btn sm">▶ 去听</a>` : '—'}</td>` : ''}
      </tr>`).join('')
        : `<tr><td colspan="${colCount}" style="text-align:center;padding:24px;">暂无真实数据</td></tr>`}
      </tbody></table>
      ${hasListen ? '' : '<div class="stage-tips" style="margin-top:12px;">试听链接：当前数据源网页未提供音乐原声/跳转链接，故不显示「去听」按钮（不虚构链接）。</div>'}`;
  }

  function trendChart() {
    if (MODE !== 'demo') return '<div class="mini-note" style="padding:30px;text-align:center;">趋势曲线暂未开放 · 当前榜单热度变化见上方表格「热度变化」列（基于两次有效真实快照比较，无历史则 N/A）</div>';
    const series = [D.keywords[4], D.keywords[7], D.keywords[0]];
    const colors = ['var(--viz-series-8, #e11d48)', 'var(--viz-series-1, #4f46e5)', 'var(--viz-series-2, #0891b2)'];
    const w = 520, h = 170, pad = 30;
    const all = series.flatMap(s => s.trend_series);
    const min = Math.min(...all) * 0.9, max = Math.max(...all) * 1.05, range = max - min || 1;
    const X = i => pad + i / (series[0].trend_series.length - 1) * (w - pad * 2);
    const Y = v => h - pad - (v - min) / range * (h - pad * 2);
    let svg = `<svg width="100%" viewBox="0 0 ${w} ${h}" style="max-width:100%;">`;
    for (let g = 0; g <= 3; g++) { const y = pad + g * (h - 2 * pad) / 3; svg += `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`; }
    series.forEach((s, si) => {
      const pts = s.trend_series.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
      svg += `<polyline points="${pts}" fill="none" stroke="${colors[si]}" stroke-width="2" stroke-linejoin="round"/>`;
      s.trend_series.forEach((v, i) => svg += `<circle cx="${X(i)}" cy="${Y(v)}" r="2.2" fill="${colors[si]}"/>`);
    });
    svg += `<text x="${pad}" y="${h - 6}" font-size="10" fill="var(--muted-2)">D1</text><text x="${w - pad - 14}" y="${h - 6}" font-size="10" fill="var(--muted-2)">D7</text></svg>`;
    return svg + `<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--muted);">
      ${series.map((s, i) => `<span><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${colors[i]};margin-right:5px;"></span>${s.term}</span>`).join('')}</div>`;
  }

  function bindRadar() {
    $$('.tab').forEach(t => t.onclick = () => {
      $$('.tab').forEach(x => x.classList.remove('active')); t.classList.add('active');
      state.radarTab = t.dataset.tab; renderRadar();
    });
    $('#sceneFilter').onchange = e => { state.scene = e.target.value; renderRadar(); };
    $('#risingOnly').onchange = e => { state.risingOnly = e.target.checked; renderRadar(); };
    $$('.ht-video').forEach(b => b.onclick = () => { go('videos'); setTimeout(() => openDrawer(b.dataset.vid), 100); });
    $$('.del-kw').forEach(b => b.onclick = () => {
      const id = b.dataset.kw;
      state.customKeywords = state.customKeywords.filter(k => k.id !== id);
      const idx = D.keywords.findIndex(k => k.id === id); if (idx >= 0) D.keywords.splice(idx, 1);
      toast('关键词已删除（演示）'); renderRadar();
    });
    $$('.edit-kw').forEach(b => b.onclick = () => {
      const id = b.dataset.kw;
      const k = D.keywords.concat(state.customKeywords).find(x => x.id === id);
      const v = prompt('编辑关键词（演示）', k.term);
      if (v && v.trim()) { k.term = v.trim(); toast('已更新（演示）'); renderRadar(); }
    });
    const add = () => {
      const v = prompt('输入新关键词（演示）', '');
      if (v && v.trim()) {
        state.customKeywords.push({ id: 'custom-' + Date.now(), term: v.trim(), heat: 50, change_pct: 10, trend_series: series(40, 3), region: 'US', data_grade: 'DEMO', source: 'DEMO' });
        toast('已新增关键词（演示）'); renderRadar();
      }
    };
    const inlineAdd = $('#inlineAddKw');
    if (inlineAdd) inlineAdd.onclick = add;
  }
  function series(base, pct) { const o = []; let v = base; for (let i = 0; i < 7; i++) { o.push(Math.round(v)); v *= (1 + pct / 100); } return o; }

  /* ---------- BD ---------- */
  function renderBd() {
    $$('.bd-nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.bd === state.bdTab);
      n.onclick = () => { state.bdTab = n.dataset.bd; renderBd(); };
    });
    const p = $('#bdPanel');
    if (state.bdTab === 'stages') {
      p.innerHTML = `<div class="card"><div class="card-head"><div class="card-title">按沟通阶段的话术库</div><span class="mini-note" style="margin-left:auto;">中文解释 + 美国本土英文表达</span></div>
        <div class="card-body">${D.bdStages.map((s, i) => `<div class="stage-item" data-stage="${s.id}">
          <div class="stage-head"><span class="stage-num">${i + 1}</span><span class="stage-name">${s.name}</span><span class="stage-arrow">›</span></div>
          <div class="stage-body"><div class="stage-desc">${s.desc}</div>
            <div class="stage-en"><span class="lbl">ENGLISH · 美国本土表达</span><button class="copy-btn" data-copy="${s.id}">复制</button>${esc(s.en)}</div>
            <div class="stage-tips">💡 ${s.tips}</div></div></div>`).join('')}</div></div>`;
      $$('.stage-head').forEach(h => h.onclick = () => h.parentElement.classList.toggle('open'));
      $$('[data-copy]').forEach(b => b.onclick = e => { e.stopPropagation(); copyText(D.bdStages.find(s => s.id === b.dataset.copy).en); });
    } else if (state.bdTab === 'address') {
      p.innerHTML = `<div class="warn-box"><b>⚠ 称呼避坑：</b>${D.addressingWarning}</div>
        <div class="card"><div class="card-head"><div class="card-title">不同熟悉程度 × 场景的称呼方式</div></div>
        <div class="card-body"><table class="addr-table"><thead><tr><th>熟悉程度</th><th>专业商务</th><th>自然口语</th><th>亲切表达</th><th>说明</th></tr></thead><tbody>
        ${D.addressing.map(a => `<tr><td><b>${a.level}</b></td><td class="en-cell">${a.formal}</td><td class="en-cell">${a.natural}</td><td class="en-cell">${a.warm}</td><td class="mini-note">${a.note}</td></tr>`).join('')}
        </tbody></table><div class="stage-tips" style="margin-top:14px;">默认策略：用 FirstName 称呼最安全。亲昵称呼仅在长期合作且对方明确使用同类称呼后才考虑。</div></div></div>`;
    } else if (state.bdTab === 'types') {
      p.innerHTML = `<div class="mini-note" style="margin-bottom:12px;">9 类达人：每类含特征、切入话题、卖点、推荐视频类型、初次建联话术、推进策略</div>` +
        D.creatorTypes.map(c => `<div class="ct-card"><div class="ct-head"><span class="ct-name">${c.name}</span><span class="ct-tone">语气：${c.tone}</span></div>
          <div class="ct-row"><span class="k">达人特征</span><span class="v">${c.trait}</span></div>
          <div class="ct-row"><span class="k">切入话题</span><span class="v">${c.topics}</span></div>
          <div class="ct-row"><span class="k">合作卖点</span><span class="v">${c.selling}</span></div>
          <div class="ct-row"><span class="k">推荐视频</span><span class="v">${c.video}</span></div>
          <div class="ct-row"><span class="k">初次建联</span><span class="v">${c.first}</span></div>
          <div class="ct-row"><span class="k">推进策略</span><span class="v">${c.advance}</span></div></div>`).join('');
    } else if (state.bdTab === 'nego') {
      p.innerHTML = `<div class="mini-note" style="margin-bottom:12px;">8 类谈判场景：高情商 + 商务专业 + 实际可行</div>` +
        D.negotiations.map(n => `<div class="stage-item open" style="margin-bottom:10px;">
          <div class="stage-head" style="cursor:default;"><span class="stage-name">${n.title}</span></div>
          <div class="stage-body" style="display:block;padding-top:12px;">
            <div class="stage-en"><span class="lbl">ENGLISH 话术</span><button class="copy-btn" data-nego="${n.id}">复制</button>${esc(n.en)}</div>
            <div class="stage-tips">💡 ${n.strategy}</div></div></div>`).join('');
      $$('[data-nego]').forEach(b => b.onclick = () => copyText(D.negotiations.find(n => n.id === b.dataset.nego).en));
    } else if (state.bdTab === 'culture') {
      const mc = D.marketCultures || {};
      p.innerHTML = `<div class="mini-note" style="margin-bottom:12px;">市场文化差异：建联礼仪 / 节日习惯 / 作息偏好 · 内容型知识库（非采集数据）</div>` +
        Object.keys(mc).map(k => {
          const c = mc[k];
          return `<div class="ct-card"><div class="ct-head"><span class="ct-name">${esc(c.label)}</span></div>
            <div class="ct-row"><span class="k">问候礼仪</span><span class="v">${esc(c.greeting)}</span></div>
            <div class="ct-row"><span class="k">节日习惯</span><span class="v">${(c.holidays || []).map(esc).join(' · ')}</span></div>
            <div class="ct-row"><span class="k">作息偏好</span><span class="v">${esc(c.schedule)}</span></div>
            <div class="ct-row"><span class="k">沟通风格</span><span class="v">${esc(c.styleNote)}</span></div></div>`;
        }).join('') +
        `<div class="stage-tips" style="margin-top:12px;">以上为跨文化商务沟通通用惯例，作为沟通参考；具体到个人请以对方偏好为准。</div>`;
    } else if (state.bdTab === 'spanish') {
      const st = D.spanishTemplates || [];
      p.innerHTML = `<div class="mini-note" style="margin-bottom:12px;">西语 BD 话术模板（问候 / 破冰 / 报价 / 催稿 / 长期 / 节日）· 内容型知识库，可一键复制</div>` +
        st.map(t => `<div class="stage-item open" style="margin-bottom:10px;">
          <div class="stage-head" style="cursor:default;"><span class="stage-name">${esc(t.scene)} · ${esc(t.zh)}</span></div>
          <div class="stage-body" style="display:block;padding-top:12px;">
            <div class="stage-en"><span class="lbl">ESPAÑOL 话术</span><button class="copy-btn" data-spanish="${t.id}">复制</button>${esc(t.es)}</div>
            <div class="stage-tips">💡 ${esc(t.tip)}</div></div></div>`).join('');
      $$('[data-spanish]').forEach(b => b.onclick = () => copyText(D.spanishTemplates.find(t => t.id === b.dataset.spanish).es));
    }
    if (state.bdTab === 'creators') {
      const cs = MODE === 'demo' ? [] : ((window.LIVE_DATA && window.LIVE_DATA.creators) || []);
      const src = (LIVE.meta && LIVE.meta.creator_sources) || null;
      const originNote = src
        ? `来源构成：Reacher ${src.by_source && src.by_source.reacher || 0} + EchoTik ${src.by_source && src.by_source.echotik || 0} = 去重唯一 ${src.unique || cs.length} 位；${src.by_origin && src.by_origin['从视频数据提取归并'] || 0} 位为从视频数据提取归并，独立达人榜单 ${src.by_origin && src.by_origin['平台独立达人榜单'] || 0} 位。`
        : '全部达人均为从视频数据提取归并，非平台独立达人榜单。';
      p.innerHTML = `<div class="mini-note" style="margin-bottom:12px;">
        达人公开表现数据（Reacher / EchoTik 网页只读采集）· ${cs.length} 位 · <b>非独立达人榜单</b><br>
        <b style="color:var(--demo)">报价 / 联系方式 / 合作意愿：N/A（未采集，不推断）</b> ·
        <b style="color:var(--up)">切入建议：基于公开表现的模板，非 AI 真实分析</b><br>${esc(originNote)}</div>` +
        (cs.length ? `<table class="data"><thead><tr><th>#</th><th>达人</th><th>粉丝量</th><th>来源</th><th>数据分级</th><th>合作切入建议（模板）</th></tr></thead><tbody>` +
          cs.map((c, i) => {
            const fans = c.followers;
            const tier = fans && fans >= 1e6 ? '头部' : fans && fans >= 1e5 ? '腰部' : fans && fans >= 1e4 ? '成长型' : '新锐';
            const suggestion = `${tier}达人 · 以"${tier}穿搭/测评"为切入点，寄样合作优先；报价与联系方式需人工获取。`;
            return `<tr><td class="rank ${i < 3 ? 'top' : ''}">${i + 1}</td><td><b>${esc(c.name)}</b></td>
              <td>${fans ? fmt(fans) : 'N/A'}</td><td class="mini-note">${esc(c.source)}<div>${esc(c.source_type || '从视频数据提取归并')}</div></td>
              <td>${gradeBadge(c)}</td><td class="mini-note">${esc(suggestion)}</td></tr>`;
          }).join('') + '</tbody></table>'
          : '<div class="mini-note" style="padding:30px;text-align:center;">暂无真实达人数据</div>') +
        `<div class="stage-tips" style="margin-top:12px;">说明：以上达人均从视频表现数据提取归并，<b>不是平台独立达人榜单</b>；切入建议为固定模板（基于粉丝量分层），<b>不是 AI 生成</b>；S3 独立 AI 配置保持 enabled=false。报价、联系方式、合作意愿一律 N/A，不推测。</div>`;
    }
  }

  /* ---------- COPILOT ---------- */
  function renderCopilot() {
    $('#styleChips').innerHTML = D.copilotStyles.map(s => `<span class="chip ${state.chatStyle === s ? 'active' : ''}" data-style="${s}">${s}</span>`).join('');
    $$('[data-style]').forEach(c => c.onclick = () => { state.chatStyle = c.dataset.style; renderCopilot(); });
    if (!$('#chatMsgs').children.length) {
      $('#chatMsgs').innerHTML = `<div class="msg ai"><div class="sec"><div class="sec-lbl">欢迎</div>
        我是 BD Copilot。粘贴达人英文消息，或直接用中文描述场景，我会基于内置 BD 沟通知识库给出意图分析、应对策略和英文回复，并结合真实采集的达人数据。<br><br>
        <span style="color:var(--muted-2);">本地话术引擎按输入动态生成 · 未接入外部付费 AI（S3 关闭，不产生费用）· 话术为沟通建议，非达人真实回复</span></div></div>`;
    }
  }

  /* ---------- 本地 BD 话术引擎（基于内置 BD 知识库 + 真实采集数据动态生成） ----------
   * 不是外部大模型：不调用 API、不建 Key、不产生费用（遵守 S3 enabled=false 约束）。
   * 但回复根据用户输入实时匹配知识库条目并动态组装，中文翻译与多语气版本同样随输入变化，
   * 不再像 Phase 1 那样把翻译/其他版本写死。所有输出明确标注来源与数据等级。 */
  const STYLE_NOTE = {
    '美国本土自然口语': '自然、口语化，像朋友聊天',
    '亲切友好': '温暖亲切，带轻微情感表达',
    '专业商务': '正式、克制、术语准确',
    '高情商谈判': '先共情再提出方案，给对方台阶',
    '简短直接': '短句、直奔主题、不寒暄'
  };
  // 场景知识库：intent/concern/stage/strategy + 英文话术 + 中文翻译，均来自内置 BD 沟通知识库
  const REPLY_SCENES = [
    { keys: /only work paid|paid only|只.*付费|付费合作|只接付费|只做付费|付费|only paid/i,
      intent: '达人只接受付费合作，不愿免费寄样', concern: '担心免费寄样占用时间与精力、缺乏报酬保障', stage: '合作形式谈判',
      strategy: '先肯定对方立场，立即切换到付费路径，用单条试合作降低双方风险',
      en: "Absolutely, I completely understand — let's make it a paid collaboration. Could you share your rate and what's included? We'd love to start with one video and see how it goes.",
      zh: '完全理解，我们可以做成付费合作。方便分享一下你的报价和包含内容吗？我们希望先从一条视频开始，看看效果。' },
    { keys: /涨价|提高报价|higher rate|increase|commission|佣金|加价|rate too low/i,
      intent: '达人要求提高报价或佣金', concern: '希望获得更高报酬，担心现有报价低估自身价值', stage: '报价谈判',
      strategy: '用阶梯佣金或绩效奖金弥合差距，而非直接加固定价',
      en: "I hear you and want to be fair. What if we keep the base rate and add a performance bonus for videos above a certain view threshold? That way your upside grows with results.",
      zh: '我理解，也希望公平。是否可以保留基础费用，并对达到一定播放量的视频加一笔绩效奖金？这样你的收益会随效果增长。' },
    { keys: /催|不回|reply|response|3 days|no response|没回|未回复|follow up/i,
      intent: '达人未回复，需要礼貌跟进', concern: '担心打扰对方，同时希望推进沟通', stage: '跟进催促',
      strategy: '给出「可以拒绝」的出口，降低压力反而提高回复率',
      en: "Hey, just floating this back to the top of your inbox — no pressure at all! If the timing isn't right, totally fine, just let me know and I'll close the loop. 😊",
      zh: '嗨，只是把这条消息顶回你的收件箱顶部——完全没有压力！如果时机不合适也没关系，告诉我一声就好。' },
    { keys: /第一次|初次|建联|intro|first message|写一封|开发信|hello|hi there/i,
      intent: '需要初次建联话术', concern: '希望显得真诚、不群发，避免被当成模板消息', stage: '初次建联',
      strategy: '提到对方具体内容细节，首条不谈佣金',
      en: "Hey! I came across your recent video and genuinely loved it — especially the part where you showed your routine. I'm with a US activewear brand. Would love to send you a free sample to try, no strings attached. Interested?",
      zh: '嗨！我看了你最近的视频，特别喜欢——尤其是你展示日常穿搭的那段。我来自一个美国运动服饰品牌，想寄一件样品给你免费体验，没有任何附加条件。感兴趣吗？' },
    { keys: /寄样|免费|gifting|free sample|sample|样品|试用/i,
      intent: '希望寄样体验合作', concern: '想先了解产品再决定是否合作', stage: '寄样沟通',
      strategy: '明确寄样流程与后续预期，把抽象兴趣转成具体一步',
      en: "Glad it clicked! To move things forward, could you share your preferred size and shipping address? I'll get the package out within 2 business days and send you tracking.",
      zh: '很高兴你也感兴趣！为了推进，方便告诉我你的尺码和收货地址吗？我会在两个工作日内寄出并给你运单号。' },
    { keys: /预付款|upfront|deposit|50%|定金/i,
      intent: '达人要求预付款', concern: '担心交付后收不到款项', stage: '付款条款谈判',
      strategy: '用行业惯例的 50/50 方案配书面协议降低双方风险',
      en: "We can do a 50% upfront / 50% on delivery split — that's pretty standard for us. Happy to put it in a simple agreement so everything's clear.",
      zh: '我们可以做 50% 预付 / 50% 交付后结算——这对我们来说是很常见的做法。也可以写一份简单协议，把条款说清楚。' },
    { keys: /拒绝|婉拒|decline|no thanks|没兴趣|not interested/i,
      intent: '达人暂无合作意向', concern: '不想勉强对方，保留未来入口', stage: '体面退出',
      strategy: '体面退出、保留未来入口，不追问原因',
      en: "No problem at all — timing is everything! I'll leave the door open. If things change, just shoot me a message and we'll pick right back up.",
      zh: '完全没问题——时机很重要！我这边随时欢迎。如果情况有变化，给我发个消息，我们随时继续。' },
    { keys: /长期|monthly|ongoing|月框|固定合作|retainer/i,
      intent: '希望建立长期合作', concern: '期待稳定合作框架与可预期收益', stage: '长期合作维护',
      strategy: '用数据反馈肯定对方，再提出长期框架',
      en: "The video really resonated with our audience! We'd love to make this an ongoing thing. Would you be open to a monthly collab with a dedicated creator rate?",
      zh: '这条视频在我们的受众里反响很好！我们希望把它变成长期合作。你愿意考虑按月合作、给一个专属的达人报价吗？' },
    { keys: /视频.*没发|没发.*视频|video timeline|催促视频|发布.*视频|deadline/i,
      intent: '内容已交付但迟迟未发布', concern: '想提醒进度但避免施压感', stage: '催促发布',
      strategy: '先关心体验，再问进度，主动提供帮助',
      en: "Hope the product has been treating you well! Just checking in on the video timeline — is there anything you need from my side to make it easier?",
      zh: '希望产品用起来还不错！想跟进一下视频的发布时间——有什么我能帮忙的吗？' }
  ];
  const DEFAULT_SCENE = {
    intent: '达人希望了解合作方式或表达合作意向', concern: '对合作形式与报酬的合理关切', stage: '邀请合作 / 报价沟通',
    strategy: '先肯定对方立场，再给出灵活合作选项，降低对方决策压力',
    en: "Totally understand! We can absolutely make this work. To start, could you share your rate and what's included? We're flexible — a paid collab, gifting, or a mix. What would feel right for you?",
    zh: '完全理解，我们一定可以合作。首先，方便分享一下你的报价和包含内容吗？我们可以做付费合作、寄样，或两者结合，你看哪种更合适？'
  };
  // 按五种风格改写英文（真实措辞差异，而非固定一句）
  function stylizeEn(en, style) {
    if (style === '专业商务') return en.replace(/\bHey\b/g, 'Hi').replace(/\bgenuinely\b/gi, '')
      .replace(/\bWould love to\b/gi, 'We would be glad to').replace(/\bno strings attached\b/gi, 'with no obligation')
      .replace(/\bgonna\b/gi, 'going to').replace(/\b😊/g, '');
    if (style === '简短直接') {
      const s = en.split(/(?<=[.!?])\s+/);
      return (s[0] || en) + (s.length > 1 ? ' ' + s[s.length - 1] : '');
    }
    if (style === '亲切友好') return (en.startsWith('Hey') ? en : 'Hey! ' + en).replace(/\bI hear you\b/gi, 'I totally get you');
    if (style === '高情商谈判') return "I really appreciate you being open about this — " + en.charAt(0).toLowerCase() + en.slice(1);
    return en; // 美国本土自然口语
  }
  function stylizeZh(zh, style) {
    if (style === '专业商务') return zh.replace(/嗨[！!]?/g, '您好！').replace(/想寄/g, '希望寄送');
    if (style === '简短直接') return zh.split(/[。！]/).filter(Boolean).slice(0, 2).join('。') + '。';
    if (style === '亲切友好') return '亲，' + zh;
    if (style === '高情商谈判') return '特别感谢你坦诚告诉我——' + zh;
    return zh;
  }
  function findMentionedCreator(text) {
    const cs = LIVE.creators || [];
    if (!text) return null;
    const low = text.toLowerCase();
    return cs.find(c => c.name && low.indexOf(String(c.name).toLowerCase()) >= 0) || null;
  }
  function localBdReply(input) {
    const scene = REPLY_SCENES.find(s => s.keys.test(input)) || DEFAULT_SCENE;
    const style = state.chatStyle;
    const reply = stylizeEn(scene.en, style);
    const zh = stylizeZh(scene.zh, style);
    const others = ['专业商务', '简短直接'].filter(s => s !== style)
      .map(s => `${s}：${stylizeEn(scene.en, s)}`);
    const creator = findMentionedCreator(input);
    return {
      intent: scene.intent, concern: scene.concern, stage: scene.stage, strategy: scene.strategy,
      reply, zh, others,
      styleNote: STYLE_NOTE[style] || '',
      sceneSource: '内置 BD 沟通知识库 · ' + scene.stage,
      creator: creator // 命中真实达人时附带真实数据，否则 null
    };
  }

  function sendChat() {
    const ta = $('#chatInput'); const text = ta.value.trim(); if (!text) return;
    const msgs = $('#chatMsgs');
    msgs.insertAdjacentHTML('beforeend', `<div class="msg user">${esc(text)}</div>`);
    ta.value = '';
    const r = localBdReply(text);
    const el = document.createElement('div'); el.className = 'msg ai';
    const creatorLine = r.creator
      ? `<div class="sec"><div class="sec-lbl">⑧ 命中真实达人数据</div>${esc(r.creator.name)} · ${fmt(r.creator.followers)} 粉丝 · 来源 ${esc(r.creator.source || 'N/A')}（从视频数据提取归并，非独立达人榜单）</div>`
      : '';
    el.innerHTML = `
      <div class="sec"><div class="sec-lbl">① 达人真实意图</div>${r.intent}</div>
      <div class="sec"><div class="sec-lbl">② 达人顾虑</div>${r.concern}</div>
      <div class="sec"><div class="sec-lbl">③ 沟通阶段</div>${r.stage}</div>
      <div class="sec"><div class="sec-lbl">④ 应对策略</div>${r.strategy}</div>
      <div class="sec"><div class="sec-lbl">⑤ 英文回复 · ${state.chatStyle}（${r.styleNote}）</div>
        <div class="en-reply"><button class="copy-btn" data-copyreply>复制</button>${esc(r.reply)}</div></div>
      <div class="sec"><div class="sec-lbl">⑥ 中文翻译</div>"${esc(r.zh)}"</div>
      <div class="sec"><div class="sec-lbl">⑦ 其他语气版本</div>
        <div class="mini-note">${r.others.map(esc).join('<br>')}</div></div>
      ${creatorLine}
      <div class="sec" style="color:var(--muted-2);font-size:11px;">来源：${esc(r.sceneSource)} · 本地话术引擎按输入动态生成 · 未接入外部付费 AI（S3 关闭，不产生费用）</div>`;
    msgs.appendChild(el);
    el.querySelector('[data-copyreply]').onclick = () => copyText(r.reply);
    msgs.scrollTop = msgs.scrollHeight;
  }

  /* ---------- LAB ---------- */
  function renderLab() {
    $('#labCreator').innerHTML = D.creatorTypes.map(c => `<option>${c.name}</option>`).join('');
    $('#genBtn').onclick = () => {
      const product = $('#labProduct').value || '高腰瑜伽裤';
      const creator = $('#labCreator').value;
      const dir = $('#labDirection').value;
      const out = $('#labOutput');
      out.innerHTML = `
        <div class="out-block"><h5>01 · 视频 Hook（前 3 秒）</h5><p>"I finally found leggings that actually survive a squat test — here's the proof."</p></div>
        <div class="out-block"><h5>02 · 完整英文视频脚本（约 ${dir}）</h5>
          <div class="out-en">[0-3s] Camera facing mirror. "I finally found leggings that actually survive a squat test — here's the proof."<br><br>
[3-8s] Squat down slowly, fabric stretches. "Buttery soft, zero see-through, and they stay put."<br><br>
[8-14s] Quick cut to daily outfit. "From gym to coffee run — one pair, all day."<br><br>
[14-18s] Hold close-up of waistband. "Link in bio if you want to try them. Trust me on this one."</div></div>
        <div class="out-block"><h5>03 · 中文翻译</h5><p>"我终于找到能做深蹲测试还不透的瑜伽裤了——给你们看证明。"（面料柔软、不透、不移位；从健身到喝咖啡一条搞定；链接在主页。）</p></div>
        <div class="out-block"><h5>04 · 分镜及拍摄建议</h5><p>① 镜前正面固定机位，自然光；② 深蹲特写突出面料延展与不透；③ 遮挡转场切到日常穿搭；④ 腰带微距收尾。节奏跟随 BGM 卡点，总时长控制在 18 秒。</p></div>
        <div class="out-block"><h5>05 · 推荐 Hashtag</h5><p>#squatproof #leggingsreview #butterysoft #athleisure #fitcheck #pilatesoutfit</p></div>
        <div class="out-block"><h5>06 · 推荐 BGM 类型</h5><p>轻快节拍 / 试穿转场类（参考演示 BGM「transition beat」，飙升 +167%，可商用）。商用前请核对授权。</p></div>
        <div class="out-block"><h5>07 · 视频 CTA</h5><p>"Link in bio" + 评论区置顶尺码建议。避免硬推销语气。</p></div>
        <div style="display:flex;gap:8px;margin-top:4px;">
          <button class="btn sm" id="saveScript">☆ 保存脚本</button>
          <button class="btn sm" id="favScript">★ 收藏</button>
          <button class="btn sm" id="editScript">✎ 二次修改</button>
          <span class="ai-tag" style="margin-left:auto;align-self:center;">AI 生成 · 演示</span>
        </div>
        <div class="demo-note">⚠ 本脚本为演示内容（基于「${esc(product)} / ${esc(creator)} / ${esc(dir)}」参数模板生成），非真实 AI 输出。</div>`;
      $('#saveScript').onclick = () => toast('脚本已保存（演示）');
      $('#favScript').onclick = () => toast('已收藏（演示）');
      $('#editScript').onclick = () => toast('已进入编辑模式（演示）');
    };
  }

  /* ---------- init ---------- */
  function init() {
    // sidebar
    $$('.nav-item').forEach(n => n.onclick = () => go(n.dataset.page));
    $('#globalAiBtn').onclick = () => go('copilot');
    $('#globalSearch').addEventListener('keydown', e => {
      if (e.key === 'Enter') { const q = e.target.value.trim(); if (q) { state.search = q; go('videos'); renderVideos(); toast('已在视频中搜索：' + q); } }
    });

    // videos filters
    $('#brandChips').innerHTML = `<span class="chip active" data-brand="all">全部</span>` +
      D.brands.map(b => `<span class="chip" data-brand="${b.name}">${b.name}</span>`).join('');
    $$('[data-brand]').forEach(c => c.onclick = () => {
      const b = c.dataset.brand;
      if (b === 'all') state.brands.clear();
      else { state.brands.has(b) ? state.brands.delete(b) : state.brands.add(b); }
      $$('[data-brand]').forEach(x => {
        if (x.dataset.brand === 'all') x.classList.toggle('active', state.brands.size === 0);
        else x.classList.toggle('active', state.brands.has(x.dataset.brand));
      });
      renderVideos();
    });
    $('#typeFilter').innerHTML += D.contentTypes.map(t => `<option value="${t}">${t}</option>`).join('');
    $('#typeFilter').onchange = e => { state.type = e.target.value; renderVideos(); };
    $('#sortFilter').onchange = e => { state.sort = e.target.value; renderVideos(); };
    $('#videoSearch').oninput = e => { state.search = e.target.value; renderVideos(); };
    $('#favToggle').onclick = () => { state.favOnly = !state.favOnly; $('#favToggle').textContent = state.favOnly ? '★ 仅看收藏' : '☆ 仅看收藏'; renderVideos(); };
    $('#viewToggle').onclick = () => {
      state.tableView = !state.tableView;
      $('#videoGrid').style.display = state.tableView ? 'none' : 'grid';
      $('#videoTableWrap').style.display = state.tableView ? 'block' : 'none';
      $('#viewToggle').textContent = state.tableView ? '▦ 卡片视图' : '▤ 表格视图';
    };
    $('#drawerMask').onclick = closeDrawer;
    $('#drawerClose').onclick = closeDrawer;

    $('#addKwBtn').onclick = () => {
      const v = prompt('输入新关键词（演示）', '');
      if (v && v.trim()) { state.customKeywords.push({ id: 'custom-' + Date.now(), term: v.trim(), heat: 50, change_pct: 10, trend_series: series(40, 3), region: 'US', data_grade: 'DEMO', source: 'DEMO' }); toast('已新增关键词（演示）'); renderRadar(); }
    };

    $('#sendBtn').onclick = sendChat;
    $('#chatInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } });

    renderHome(); renderVideos(); renderBd(); renderCopilot(); renderLab();
    const initial = (location.hash || '').replace('#', '');
    if (PAGE_NAMES[initial]) go(initial, true);
    console.log('[data-mode] mode=' + MODE + ' · real=' + USE_LIVE + ' · demo=' + isDemoData() + ' · lastSuccess=' + fmtTime(lastSuccess));
  }

  // 兼容：app.js 由数据引导脚本动态注入时，DOMContentLoaded 可能已触发
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
