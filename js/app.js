/* ==========================================================================
   app.js — Orquestração da interface
   i18n PT/EN · tilt 3D · Live BI Sandbox · terminal · GitHub API · drawer
   ========================================================================== */

import { I18N, PROFILE, SANDBOX, FALLBACK_REPOS, CONSTELLATION_GRAPH } from './data.js';

/* ------------------------------ utilitários ------------------------------ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const get = (obj, path) => path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const slug = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const LS_LANG = 'pd-lang';
const SS_REPOS = 'pd-gh-repos-v1';

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  external:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  repo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.3 1 .1-.7.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5z"/></svg>'
};

/* --------------------------------- estado -------------------------------- */
function detectLang() {
  const param = new URLSearchParams(location.search).get('lang');
  if (param === 'pt' || param === 'en') return param;
  try {
    const saved = localStorage.getItem(LS_LANG);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch (_) {
    /* armazenamento indisponível */
  }
  return (navigator.language || 'pt').toLowerCase().startsWith('en') ? 'en' : 'pt';
}

const state = {
  lang: detectLang(),
  quarter: 'Q4',
  dept: 'com',
  filter: 'all',
  caseId: null,
  nodeId: 'python',
  repos: null,
  repoSource: 'loading',
  neon: false,
  kpiDone: false,
  lastFocus: null
};
let scenes = null;
const charts = { a: null, b: null };

const dict = () => I18N[state.lang];
const locale = () => (state.lang === 'pt' ? 'pt-BR' : 'en-US');
const nf = (n, digits = 0) =>
  new Intl.NumberFormat(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/* =========================================================================
   i18n — textos estáticos (data-i18n / data-i18n-html / data-i18n-attr)
   ========================================================================= */
function setMeta(selector, value) {
  const el = $(selector);
  if (el) el.setAttribute('content', value);
}

function applyStaticI18n() {
  const d = dict();
  document.documentElement.lang = d.lang;
  document.title = d.meta.title;
  setMeta('meta[name="description"]', d.meta.description);
  setMeta('meta[property="og:title"]', d.meta.title);
  setMeta('meta[property="og:description"]', d.meta.description);
  setMeta('meta[property="og:locale"]', state.lang === 'pt' ? 'pt_BR' : 'en_US');
  setMeta('meta[name="twitter:title"]', d.meta.title);
  setMeta('meta[name="twitter:description"]', d.meta.description);

  $$('[data-i18n]').forEach((el) => {
    const value = get(d, el.dataset.i18n);
    if (typeof value === 'string') el.textContent = value;
  });
  $$('[data-i18n-html]').forEach((el) => {
    const value = get(d, el.dataset.i18nHtml);
    if (typeof value === 'string') el.innerHTML = value; // conteúdo próprio de data.js (confiável)
  });
  $$('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      const value = get(d, key);
      if (attr && typeof value === 'string') el.setAttribute(attr, value);
    });
  });
  $$('.lang-btn').forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.lang)));
}

function setLang(lang) {
  if (lang === state.lang || !I18N[lang]) return;
  state.lang = lang;
  try {
    localStorage.setItem(LS_LANG, lang);
  } catch (_) {
    /* ignora */
  }
  applyStaticI18n();
  renderAll();
  if (scenes) scenes.setNodeLabels(dict().stack.nodes);
}

/* =========================================================================
   Métricas & Trajetória
   ========================================================================= */
function renderKPIs() {
  const grid = $('#kpi-grid');
  grid.innerHTML = dict()
    .metrics.kpis.map(
      (k) => `
      <div class="glass-card tilt-card kpi-card">
        <div class="tilt-depth">
          <div class="kpi-value" data-to="${k.to}" data-suffix="${esc(k.suffix)}">${state.kpiDone ? k.to + esc(k.suffix) : '0' + esc(k.suffix)}</div>
          <div class="kpi-label">${esc(k.label)}</div>
          <div class="kpi-hint">${esc(k.hint)}</div>
        </div>
      </div>`
    )
    .join('');
}

function animateCount(el, to, suffix) {
  if (reduced || to === 0) {
    el.textContent = to + suffix;
    return;
  }
  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * eased) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function runKpiCounters() {
  if (state.kpiDone) return;
  state.kpiDone = true;
  $$('.kpi-value').forEach((el) => animateCount(el, Number(el.dataset.to), el.dataset.suffix || ''));
}

function finishKpiCounters() {
  state.kpiDone = true;
  $$('.kpi-value').forEach((el) => {
    el.textContent = Number(el.dataset.to) + (el.dataset.suffix || '');
  });
}

function renderTimeline() {
  const items = dict().metrics.timeline;
  $('#timeline').innerHTML = items
    .map(
      (it, i) => `
      <article class="tl-item ${i === items.length - 1 ? 'is-current' : 'is-origin'}">
        <span class="tl-dot" aria-hidden="true"></span>
        <div class="glass-card tilt-card tl-card">
          <div class="tilt-depth">
            <div class="tl-top">
              <span class="tl-period">${esc(it.period)}</span>
              <span class="tl-badge">${esc(it.badge)}</span>
            </div>
            <h3 class="tl-role">${esc(it.role)}</h3>
            <p class="tl-org">${esc(it.org)}</p>
            <ul class="tl-list">${it.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
          </div>
        </div>
      </article>`
    )
    .join('');
}

function renderEducation() {
  const e = dict().education;
  $('#edu-grid').innerHTML = `
    <div class="glass-card edu-card edu-profile">
      <h3 class="edu-title">${esc(e.profileTitle)}</h3>
      <p class="edu-text">${esc(e.profile)}</p>
      <div class="chip-wrap">${e.traits.map((x) => `<span class="chip chip-static">${esc(x)}</span>`).join('')}</div>
    </div>
    <div class="glass-card edu-card">
      <h3 class="edu-title">${esc(e.degreesTitle)}</h3>
      <ul class="edu-list">${e.degrees.map((x) => `<li class="edu-item">${esc(x.t)}<small>${esc(x.p)}</small></li>`).join('')}</ul>
    </div>
    <div class="glass-card edu-card">
      <h3 class="edu-title">${esc(e.coursesTitle)}</h3>
      <ul class="edu-list">${e.courses.map((x) => `<li class="edu-item">${esc(x)}</li>`).join('')}</ul>
    </div>
    <div class="glass-card edu-card">
      <h3 class="edu-title">${esc(e.skillsTitle)}</h3>
      <div class="chip-wrap">${e.skills.map((x) => `<span class="chip chip-static">${esc(x)}</span>`).join('')}</div>
    </div>`;
}

/* =========================================================================
   Projetos em destaque + Drawer de Case Study
   ========================================================================= */
function renderProjects() {
  const d = dict();
  const p = d.projects;
  $('#project-filters').innerHTML = ['all', 'automation', 'bi', 'dev']
    .map((k) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${state.filter === k}">${esc(p.filters[k])}</button>`)
    .join('');

  $('#project-grid').innerHTML = d.cases
    .map(
      (c, i) => `
      <article class="project-card glass-card tilt-card" data-case="${esc(c.id)}" data-category="${esc(c.category)}" tabindex="0" role="button"
               aria-label="${esc(p.open)}: ${esc(c.title)}">
        <div class="tilt-depth">
          <div class="pc-top">
            <span class="pc-cat">${esc(p.filters[c.category])}</span>
            <span class="pc-index">${String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3 class="pc-title">${esc(c.title)}</h3>
          <p class="pc-summary">${esc(c.summary)}</p>
          <div class="pc-tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="pc-metrics" aria-label="${esc(p.metricsLabel)}">
            ${c.metrics.map((m) => `<div class="pc-metric"><b>${esc(m.v)}</b><span>${esc(m.k)}</span></div>`).join('')}
          </div>
          <div class="pc-actions">
            <span>${esc(p.open)} <span class="arrow" aria-hidden="true">→</span></span>
            ${c.repoUrl ? `<span class="pc-repo">GitHub ↗</span>` : ''}
          </div>
        </div>
      </article>`
    )
    .join('');
  applyProjectFilter();
}

function applyProjectFilter() {
  $$('#project-grid .project-card').forEach((card) => {
    card.classList.toggle('is-hidden', state.filter !== 'all' && card.dataset.category !== state.filter);
  });
  $$('#project-filters .chip').forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === state.filter)));
}

function labelled(text) {
  const idx = text.indexOf(': ');
  if (idx > 0 && idx < 30) return `<b style="color:var(--text-primary)">${esc(text.slice(0, idx))}</b>: ${esc(text.slice(idx + 2))}`;
  return esc(text);
}

function renderDrawer() {
  const d = dict();
  const c = d.cases.find((x) => x.id === state.caseId);
  if (!c) return;
  $('#drawer-cat').textContent = d.projects.filters[c.category];
  $('#drawer-title').textContent = c.title;
  $('#drawer-body').innerHTML = `
    <div class="d-metrics">${c.metrics.map((m) => `<div class="d-metric"><b>${esc(m.v)}</b><span>${esc(m.k)}</span></div>`).join('')}</div>
    <p class="d-text">${esc(c.summary)}</p>
    <section class="d-section"><h3>${esc(d.drawer.context)}</h3><p class="d-text">${esc(c.context)}</p></section>
    <section class="d-section"><h3>${esc(d.drawer.architecture)}</h3>
      <ol class="arch-list">${c.architecture.map((a) => `<li>${labelled(a)}</li>`).join('')}</ol></section>
    <section class="d-section"><h3>${esc(d.drawer.decisions)}</h3>
      ${c.decisions.map((x) => `<div class="decision"><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div>`).join('')}</section>
    <section class="d-section"><h3>${esc(d.drawer.results)}</h3>
      <ul class="result-list">${c.results.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>
    <section class="d-section"><h3>${esc(d.drawer.stack)}</h3>
      <div class="d-tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></section>
    ${
      c.repoUrl
        ? `<div class="d-section"><a class="btn btn-primary btn-lg" href="${esc(c.repoUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.github}<span>${esc(d.drawer.repo)}</span></a></div>`
        : ''
    }`;
  $('#drawer-body').scrollTop = 0;
}

function syncScrollLock() {
  document.body.classList.toggle('no-scroll', isDrawerOpen() || term.open);
}

function isDrawerOpen() {
  return $('#drawer').classList.contains('open');
}

function openCase(id, opener) {
  if (!dict().cases.some((c) => c.id === id)) return;
  state.caseId = id;
  state.lastFocus = opener || document.activeElement;
  renderDrawer();
  $('#drawer').classList.add('open');
  $('#drawer').setAttribute('aria-hidden', 'false');
  $('#drawer-backdrop').classList.add('open');
  syncScrollLock();
  setTimeout(() => $('#drawer-close').focus({ preventScroll: true }), 60);
}

function closeDrawer() {
  if (!isDrawerOpen()) return;
  $('#drawer').classList.remove('open');
  $('#drawer').setAttribute('aria-hidden', 'true');
  $('#drawer-backdrop').classList.remove('open');
  state.caseId = null;
  syncScrollLock();
  const back = state.lastFocus;
  state.lastFocus = null;
  if (back && typeof back.focus === 'function' && document.contains(back)) back.focus({ preventScroll: true });
}

/* =========================================================================
   Tilt 3D real + reflexo especular (--mouse-x / --mouse-y)
   ========================================================================= */
function initTilt() {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHover || reduced) return;
  const MAX_DEG = 8;
  let active = null;
  let lastEvent = null;
  let frame = 0;

  const reset = (card) => {
    card.classList.remove('is-tilting');
    card.style.transform = '';
    card.style.removeProperty('--mouse-x');
    card.style.removeProperty('--mouse-y');
  };

  const apply = () => {
    frame = 0;
    if (!active || !lastEvent) return;
    const rect = active.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (lastEvent.clientX - rect.left) / rect.width;
    const py = (lastEvent.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 2 * MAX_DEG;
    const rotateX = (0.5 - py) * 2 * MAX_DEG;
    active.style.setProperty('--mouse-x', `${lastEvent.clientX - rect.left}px`);
    active.style.setProperty('--mouse-y', `${lastEvent.clientY - rect.top}px`);
    active.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      const card = e.target instanceof Element ? e.target.closest('.tilt-card') : null;
      if (card !== active) {
        if (active) reset(active);
        active = card;
        if (active) active.classList.add('is-tilting');
      }
      if (!active) return;
      lastEvent = e;
      if (!frame) frame = requestAnimationFrame(apply);
    },
    { passive: true }
  );
  document.documentElement.addEventListener('mouseleave', () => {
    if (active) reset(active);
    active = null;
  });
  window.addEventListener('blur', () => {
    if (active) reset(active);
    active = null;
  });
}

/* =========================================================================
   Live BI Sandbox
   ========================================================================= */
const DEPT_COLORS = { com: '#06B6D4', sup: '#10B981', cex: '#38BDF8' };

function sandboxRecord() {
  return SANDBOX.data[state.dept][state.quarter];
}

function sandboxPrevious() {
  const qi = SANDBOX.quarters.indexOf(state.quarter);
  if (qi > 0) {
    const p = SANDBOX.data[state.dept][SANDBOX.quarters[qi - 1]];
    return { rev: sum(p.rev), orders: sum(p.orders), sla: p.sla, lead: p.lead, isBase: false };
  }
  return { ...SANDBOX.baseline[state.dept], isBase: true };
}

function renderSandboxControls() {
  const s = dict().sandbox;
  $('#sb-quarters').innerHTML = SANDBOX.quarters
    .map((q) => `<button type="button" class="mono" data-q="${q}" aria-pressed="${state.quarter === q}">${q}</button>`)
    .join('');
  $('#sb-depts').innerHTML = SANDBOX.depts
    .map((k) => `<button type="button" data-d="${k}" aria-pressed="${state.dept === k}">${esc(s.depts[k])}</button>`)
    .join('');
}

function deltaBadge(current, previous, kind, lowerIsBetter = false) {
  let diff;
  let text;
  if (kind === 'pct') {
    diff = previous ? ((current - previous) / previous) * 100 : 0;
    text = `${diff > 0 ? '+' : ''}${nf(diff, 1)}%`;
  } else if (kind === 'pp') {
    diff = current - previous;
    text = `${diff > 0 ? '+' : ''}${nf(diff, 1)} pp`;
  } else {
    diff = current - previous;
    text = `${diff > 0 ? '+' : ''}${nf(diff, 1)} ${dict().sandbox.days.slice(0, 1)}`;
  }
  const rounded = Math.round(diff * 10) / 10;
  let cls = 'flat';
  let arrow = '■';
  if (rounded !== 0) {
    const good = lowerIsBetter ? rounded < 0 : rounded > 0;
    cls = good ? 'good' : 'bad';
    arrow = rounded > 0 ? '▲' : '▼';
  }
  return `<span class="delta ${cls}">${arrow} ${text}</span>`;
}

function renderSandboxKpis() {
  const s = dict().sandbox;
  const rec = sandboxRecord();
  const prev = sandboxPrevious();
  const note = `<span class="delta-note">${esc(prev.isBase ? `vs. ${s.baseline}` : s.vsPrev)}</span>`;
  const rev = sum(rec.rev);
  const orders = sum(rec.orders);
  $('#sb-kpis').innerHTML = `
    <div class="sb-kpi"><div class="sb-kpi-label">${esc(s.kpis.rev)}</div>
      <div class="sb-kpi-value">${nf(rev)}</div>${deltaBadge(rev, prev.rev, 'pct')}${note}</div>
    <div class="sb-kpi"><div class="sb-kpi-label">${esc(s.kpis.orders)}</div>
      <div class="sb-kpi-value">${nf(orders)}</div>${deltaBadge(orders, prev.orders, 'pct')}${note}</div>
    <div class="sb-kpi"><div class="sb-kpi-label">${esc(s.kpis.sla)}</div>
      <div class="sb-kpi-value">${nf(rec.sla, 1)}<small>%</small></div>${deltaBadge(rec.sla, prev.sla, 'pp')}${note}</div>
    <div class="sb-kpi"><div class="sb-kpi-label">${esc(s.kpis.lead)}</div>
      <div class="sb-kpi-value">${nf(rec.lead, 1)}<small>${esc(s.days)}</small></div>${deltaBadge(rec.lead, prev.lead, 'days', true)}${note}</div>`;
}

function setupChartDefaults() {
  const C = window.Chart;
  C.defaults.color = '#A3ADC2';
  C.defaults.font.family = "'Inter', system-ui, sans-serif";
  C.defaults.font.size = 12;
  C.defaults.borderColor = 'rgba(255,255,255,0.06)';
  C.defaults.plugins.legend.labels.usePointStyle = true;
  C.defaults.plugins.legend.labels.boxWidth = 8;
  C.defaults.plugins.tooltip.backgroundColor = 'rgba(9,13,22,0.96)';
  C.defaults.plugins.tooltip.borderColor = 'rgba(255,255,255,0.14)';
  C.defaults.plugins.tooltip.borderWidth = 1;
  C.defaults.plugins.tooltip.padding = 10;
  C.defaults.plugins.tooltip.titleFont = { family: "'JetBrains Mono', monospace", size: 12 };
  if (reduced) C.defaults.animation = false;
}

function ensureCharts() {
  if (charts.a || !window.Chart) return;
  setupChartDefaults();

  charts.a = new window.Chart($('#chart-a'), {
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        {
          type: 'bar',
          label: '',
          data: [],
          backgroundColor: 'rgba(6,182,212,0.7)',
          hoverBackgroundColor: '#06B6D4',
          borderColor: '#06B6D4',
          borderWidth: 1,
          borderRadius: 8,
          maxBarThickness: 64,
          order: 2
        },
        {
          type: 'line',
          label: '',
          data: [],
          borderColor: '#10B981',
          backgroundColor: '#10B981',
          borderDash: [6, 5],
          borderWidth: 2,
          tension: 0.35,
          pointRadius: 4,
          pointHoverRadius: 6,
          order: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, ticks: { callback: (v) => nf(v) } }
      },
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${nf(ctx.parsed.y)}`,
            footer: (items) => {
              const rec = sandboxRecord();
              const i = items[0].dataIndex;
              const pct = (rec.rev[i] / rec.target[i]) * 100;
              return `${dict().sandbox.csv.headers[6]}: ${nf(pct, 1)}%`;
            }
          }
        }
      }
    }
  });

  charts.b = new window.Chart($('#chart-b'), {
    type: 'doughnut',
    data: {
      labels: [],
      datasets: [{ data: [], backgroundColor: [], borderColor: '#090D16', borderWidth: 3, offset: [], hoverOffset: 8 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '64%',
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = sum(ctx.dataset.data);
              return `${ctx.label}: ${nf(ctx.parsed)} (${nf((ctx.parsed / total) * 100, 1)}%)`;
            }
          }
        }
      }
    }
  });
}

function updateCharts() {
  const wrapA = $('#chart-a').parentElement;
  if (!window.Chart) {
    wrapA.textContent = 'Chart.js indisponível / unavailable';
    $('#chart-b').parentElement.textContent = '';
    return;
  }
  ensureCharts();
  const s = dict().sandbox;
  const rec = sandboxRecord();

  const a = charts.a;
  a.data.labels = SANDBOX.monthIndex[state.quarter].map((i) => s.months[i]);
  a.data.datasets[0].label = s.realized;
  a.data.datasets[0].data = rec.rev;
  a.data.datasets[1].label = s.target;
  a.data.datasets[1].data = rec.target;
  a.update();

  const b = charts.b;
  b.data.labels = SANDBOX.depts.map((k) => s.depts[k]);
  const ds = b.data.datasets[0];
  ds.data = SANDBOX.depts.map((k) => sum(SANDBOX.data[k][state.quarter].rev));
  ds.backgroundColor = SANDBOX.depts.map((k) => (k === state.dept ? DEPT_COLORS[k] : DEPT_COLORS[k] + '66'));
  ds.offset = SANDBOX.depts.map((k) => (k === state.dept ? 14 : 0));
  b.update();
}

function updateSandbox() {
  $$('#sb-quarters button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.q === state.quarter)));
  $$('#sb-depts button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d === state.dept)));
  renderSandboxKpis();
  updateCharts();
}

/* CSV com BOM UTF-8 contendo exatamente os dados filtrados na tela */
function csvCell(value) {
  const str = String(value ?? '');
  return /[";,\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function buildCsv() {
  const s = dict().sandbox;
  const sep = state.lang === 'pt' ? ';' : ',';
  const dec = (n, digits = 1) => (state.lang === 'pt' ? n.toFixed(digits).replace('.', ',') : n.toFixed(digits));
  const rec = sandboxRecord();
  const deptLabel = s.depts[state.dept];
  const rows = [s.csv.headers];
  SANDBOX.monthIndex[state.quarter].forEach((monthIdx, i) => {
    rows.push([
      state.quarter,
      deptLabel,
      s.months[monthIdx],
      rec.rev[i],
      rec.target[i],
      rec.orders[i],
      dec((rec.rev[i] / rec.target[i]) * 100)
    ]);
  });
  rows.push([]);
  rows.push(s.csv.kpiHeaders);
  rows.push([s.csv.kpiNames[0], sum(rec.rev)]);
  rows.push([s.csv.kpiNames[1], sum(rec.orders)]);
  rows.push([s.csv.kpiNames[2], dec(rec.sla)]);
  rows.push([s.csv.kpiNames[3], dec(rec.lead)]);
  const body = rows.map((r) => r.map(csvCell).join(sep)).join('\r\n');
  return '﻿' + body + '\r\n';
}

function exportCsv() {
  const s = dict().sandbox;
  const blob = new Blob([buildCsv()], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `${s.csv.file}_${state.quarter}_${slug(s.depts[state.dept])}_${date}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast(`${s.exported}: ${a.download}`);
}

/* =========================================================================
   Constelação 3D — painel lateral
   ========================================================================= */
function renderNodeChips() {
  $('#node-chips').innerHTML = dict()
    .stack.nodes.map(
      (n) => `<button type="button" class="chip" data-node="${n.id}" aria-pressed="${state.nodeId === n.id}">${esc(n.name)}</button>`
    )
    .join('');
}

function renderStackPanel() {
  const s = dict().stack;
  const node = s.nodes.find((n) => n.id === state.nodeId) || s.nodes[0];
  const nameOf = (id) => (s.nodes.find((n) => n.id === id) || { name: id }).name;
  const neighbors = CONSTELLATION_GRAPH.links.filter((l) => l.includes(node.id)).map((l) => (l[0] === node.id ? l[1] : l[0]));
  const panel = $('#stack-panel');
  panel.style.setProperty('--node-color', CONSTELLATION_GRAPH.colors[node.id]);
  panel.innerHTML = `
    <div class="panel-kicker">${esc(s.selected)}</div>
    <h3 class="panel-name">${esc(node.name)}</h3>
    <p class="panel-desc">${esc(node.desc)}</p>
    <div class="panel-block"><h4>${esc(s.tools)}</h4><div class="d-tags">${node.tools.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>
    <div class="panel-block"><h4>${esc(s.uses)}</h4><ul>${node.uses.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></div>
    <div class="panel-block"><h4>${esc(s.connections)}</h4>
      <div class="chip-wrap">${neighbors.map((id) => `<button type="button" class="chip" data-node="${id}">${esc(nameOf(id))}</button>`).join('')}</div></div>`;
}

function selectStackNode(id, focusScene = true) {
  if (!dict().stack.nodes.some((n) => n.id === id)) return;
  state.nodeId = id;
  renderStackPanel();
  $$('#node-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.node === id)));
  if (focusScene && scenes) scenes.focusNode(id);
}

/* =========================================================================
   GitHub API (cache em sessionStorage + fallback estático)
   ========================================================================= */
const LANG_COLORS = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C++': '#f34b7d',
  C: '#7a7a7a',
  Shell: '#89e051',
  'Jupyter Notebook': '#DA5B0B'
};

function ssGet(key) {
  try {
    return sessionStorage.getItem(key);
  } catch (_) {
    return null;
  }
}
function ssSet(key, value) {
  try {
    sessionStorage.setItem(key, value);
  } catch (_) {
    /* ignora */
  }
}

async function loadRepos() {
  renderRepos();
  try {
    const cached = ssGet(SS_REPOS);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && Array.isArray(parsed.data) && Date.now() - parsed.t < 30 * 60 * 1000) {
        state.repos = parsed.data;
        state.repoSource = 'cached';
        renderRepos();
        return;
      }
    }
  } catch (_) {
    /* cache inválido: segue para a rede */
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(PROFILE.reposApi, { headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error('payload vazio');
    const slim = data.map((r) => ({
      name: r.name,
      html_url: r.html_url,
      description: r.description,
      language: r.language,
      stargazers_count: r.stargazers_count,
      updated_at: r.updated_at
    }));
    ssSet(SS_REPOS, JSON.stringify({ t: Date.now(), data: slim }));
    state.repos = slim;
    state.repoSource = 'live';
  } catch (err) {
    console.warn('[github] usando fallback estático:', err.message || err);
    state.repos = FALLBACK_REPOS;
    state.repoSource = 'offline';
  } finally {
    clearTimeout(timer);
  }
  renderRepos();
}

function renderRepos() {
  const r = dict().repos;
  const status = $('#repo-status');
  const grid = $('#repo-grid');
  const source = state.repoSource;
  status.dataset.state = source;
  status.querySelector('span').textContent = source === 'loading' ? r.loading : r[source === 'live' ? 'live' : source === 'cached' ? 'cached' : 'offline'];

  if (!state.repos) {
    grid.innerHTML = '<div class="glass-card repo-card skeleton"></div>'.repeat(3);
    return;
  }
  const fmtDate = new Intl.DateTimeFormat(locale(), { day: '2-digit', month: 'short', year: 'numeric' });
  const cards = state.repos
    .map((repo) => {
      const url = String(repo.html_url || '');
      const safeUrl = url.startsWith('https://github.com/') ? url : PROFILE.github;
      const desc = repo.description && typeof repo.description === 'object' ? repo.description[state.lang] : repo.description;
      const updated = repo.updated_at ? fmtDate.format(new Date(repo.updated_at)) : '';
      return `
      <a class="repo-card glass-card tilt-card" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">
        <div class="tilt-depth">
          <span class="repo-name">${ICONS.repo}<span>${esc(repo.name)}</span></span>
          <p class="repo-desc">${esc(desc || r.noDesc)}</p>
          <div class="repo-meta">
            ${repo.language ? `<span><i class="lang-dot" style="background:${LANG_COLORS[repo.language] || 'var(--accent-cyan)'}"></i>${esc(repo.language)}</span>` : ''}
            <span title="${esc(r.stars)}">${ICONS.star} ${Number(repo.stargazers_count) || 0}</span>
            ${updated ? `<span>${esc(r.updated)} ${esc(updated)}</span>` : ''}
          </div>
        </div>
      </a>`;
    })
    .join('');
  grid.innerHTML =
    cards +
    `<a class="repo-card glass-card tilt-card" href="${esc(PROFILE.github)}" target="_blank" rel="noopener noreferrer">
       <div class="tilt-depth"><span class="repo-name">${ICONS.github}<span>github.com/${esc(PROFILE.handle)}</span></span>
       <p class="repo-desc">${esc(r.profile)}</p><div class="repo-meta"><span>${ICONS.external}</span></div></div></a>`;
}

/* =========================================================================
   Bloco de currículo (visível somente na impressão / PDF)
   ========================================================================= */
function renderPrint() {
  const d = dict();
  $('#print-resume').innerHTML = `
    <h1 class="print-name">${esc(PROFILE.name)}</h1>
    <p class="print-role">${esc(d.hero.role)} · ${esc(d.hero.location)}</p>
    <ul class="print-contact">
      <li>${esc(PROFILE.email)}</li>
      <li>github.com/${esc(PROFILE.handle)}</li>
      <li>${esc(PROFILE.site.replace('https://', ''))}</li>
    </ul>
    <h2 class="print-h">${esc(d.print.summary)}</h2>
    <p class="print-text">${esc(d.summary)}</p>
    <h2 class="print-h">Stack</h2>
    <div class="print-stack">${d.stackGroups.map((g) => `<div><b>${esc(g.name)}</b>${esc(g.items.join(' · '))}</div>`).join('')}</div>`;
}

/* =========================================================================
   Terminal / Command Palette
   ========================================================================= */
const term = { open: false, history: [], hIdx: 0, draft: '', busy: false, token: 0, welcomed: false, lastFocus: null };

function termOut() {
  return $('#term-out');
}

function termPrint(text = '', cls = '') {
  const line = document.createElement('div');
  line.className = `t-line${cls ? ' ' + cls : ''}`;
  line.textContent = text;
  termOut().appendChild(line);
  termOut().scrollTop = termOut().scrollHeight;
  return line;
}

function termPrintHtml(html, cls = '') {
  const line = document.createElement('div');
  line.className = `t-line${cls ? ' ' + cls : ''}`;
  line.innerHTML = html;
  termOut().appendChild(line);
  termOut().scrollTop = termOut().scrollHeight;
  return line;
}

function termSuggestions() {
  const cases = dict().cases.map((c) => `open ${c.id}`);
  return ['help', 'whoami', 'stack', 'projects', 'open 1', ...cases, 'run etl', '3d-mode', 'clear'];
}

function updateHints() {
  const input = $('#term-input');
  const v = input.value.trim().toLowerCase();
  const list = v ? termSuggestions().filter((c) => c.startsWith(v) && c !== v).slice(0, 6) : ['help', 'whoami', 'projects', 'run etl', '3d-mode'];
  $('#term-hints').innerHTML = list.map((c) => `<button type="button" class="term-hint" data-cmd="${esc(c)}">${esc(c)}</button>`).join('');
}

function tabComplete() {
  const input = $('#term-input');
  const v = input.value.toLowerCase().trimStart();
  if (!v) return;
  const matches = termSuggestions().filter((c) => c.startsWith(v));
  if (matches.length === 1) {
    input.value = matches[0];
  } else if (matches.length > 1) {
    let prefix = matches[0];
    for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
    if (prefix.length > v.length) input.value = prefix;
  }
  updateHints();
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

function termExecute(raw) {
  const tt = dict().terminal;
  const input = raw.trim();
  if (!input) return;
  termPrintHtml(`<span class="t-cmd">❯</span> ${esc(input)}`);
  if (term.history[term.history.length - 1] !== input) term.history.push(input);
  term.hIdx = term.history.length;
  term.draft = '';

  const [first, ...args] = input.split(/\s+/);
  const cmd = first.toLowerCase();

  switch (cmd) {
    case 'help':
      termPrint('');
      tt.help.forEach(([k, v]) => termPrintHtml(`<span class="t-key">${esc(k)}</span><span class="t-dim">${esc(v)}</span>`));
      termPrint('');
      break;

    case 'whoami':
      termPrint('');
      tt.whoami.forEach((l, i) => termPrint(l, i === 0 ? 't-head' : ''));
      termPrint('');
      break;

    case 'stack':
      termPrint('');
      dict().stackGroups.forEach((g) => {
        termPrint(g.name, 't-head');
        g.items.forEach((item) => termPrintHtml(`  <span class="t-ok">▸</span> ${esc(item)}`));
        termPrint('');
      });
      break;

    case 'projects':
    case 'ls': {
      termPrint(tt.projectsHead, 't-dim');
      dict().cases.forEach((c, i) => {
        const line = termPrintHtml(`  <span class="t-dim">[${i + 1}]</span> `);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 't-link';
        btn.textContent = c.title;
        btn.addEventListener('click', () => openCaseFromTerminal(c.id));
        line.appendChild(btn);
        line.appendChild(document.createTextNode(`  — ${dict().projects.filters[c.category]}`));
      });
      termPrint('');
      break;
    }

    case 'open': {
      const arg = (args[0] || '').toLowerCase();
      const cases = dict().cases;
      const byIndex = /^\d+$/.test(arg) ? cases[Number(arg) - 1] : null;
      const target = byIndex || cases.find((c) => c.id === arg) || (arg ? cases.find((c) => c.id.includes(arg) || slug(c.title).includes(arg)) : null);
      if (target) {
        termPrint(`${tt.openOk}${target.title}`, 't-ok');
        openCaseFromTerminal(target.id);
      } else {
        termPrint(tt.openFail, 't-err');
      }
      break;
    }

    case 'run':
      if ((args[0] || '').toLowerCase() === 'etl') runEtl();
      else termPrint('usage: run etl', 't-warn');
      break;

    case '3d-mode':
    case '3d':
      if (scenes && scenes.available) {
        state.neon = scenes.toggleWireframeNeonMode();
        document.body.classList.toggle('neon-mode', state.neon);
        termPrint(state.neon ? tt.neonOn : tt.neonOff, 't-ok');
      } else {
        termPrint(tt.neonFail, 't-err');
      }
      break;

    case 'clear':
    case 'cls':
      term.token += 1;
      term.busy = false;
      termOut().innerHTML = '';
      break;

    default: {
      let best = null;
      let bestScore = 3;
      ['help', 'whoami', 'stack', 'projects', 'open', 'run', '3d-mode', 'clear'].forEach((c) => {
        const score = c.startsWith(cmd) ? 0 : levenshtein(cmd, c);
        if (score < bestScore) {
          best = c;
          bestScore = score;
        }
      });
      termPrint(`${tt.unknown}${first}`, 't-err');
      if (best) termPrint(`${tt.suggest}${best}?`, 't-dim');
    }
  }
}

function openCaseFromTerminal(id) {
  const opener = term.lastFocus;
  closeTerminal(false);
  setTimeout(() => openCase(id, opener), 220);
}

async function runEtl() {
  const tt = dict().terminal;
  if (term.busy) {
    termPrint(tt.etlBusy, 't-warn');
    return;
  }
  term.busy = true;
  const token = term.token;
  const steps = tt.etl.steps;
  termPrint(tt.etl.start, 't-cmd');
  const bar = termPrintHtml('<span class="t-dim">progress</span><span class="t-bar"><i style="width:0%"></i></span> <span class="t-dim">0%</span>');
  for (let i = 0; i < steps.length; i++) {
    await sleep(reduced ? 40 : 380 + Math.random() * 360);
    if (token !== term.token) return; // cancelado por "clear"
    termPrintHtml(`<span class="t-ok">✔</span> <span class="t-dim">[${i + 1}/${steps.length}]</span> ${esc(steps[i][0])}`);
    const pct = Math.round(((i + 1) / steps.length) * 100);
    bar.innerHTML = `<span class="t-dim">progress</span><span class="t-bar"><i style="width:${pct}%"></i></span> <span class="t-dim">${pct}%</span>`;
    termOut().scrollTop = termOut().scrollHeight;
  }
  termPrint(tt.etl.done, 't-ok');
  termPrint(tt.etl.simulated, 't-dim');
  termPrint('');
  term.busy = false;
}

function openTerminal() {
  if (term.open) return;
  if (isDrawerOpen()) closeDrawer();
  term.lastFocus = document.activeElement;
  term.open = true;
  const overlay = $('#terminal');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  syncScrollLock();
  if (!term.welcomed) {
    term.welcomed = true;
    dict().terminal.welcome.forEach((l, i) => termPrint(l, i === 0 ? 't-head' : 't-dim'));
    termPrint('');
  }
  updateHints();
  setTimeout(() => $('#term-input').focus({ preventScroll: true }), 60);
}

function closeTerminal(restoreFocus = true) {
  if (!term.open) return;
  term.open = false;
  const overlay = $('#terminal');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  syncScrollLock();
  if (restoreFocus && term.lastFocus && typeof term.lastFocus.focus === 'function' && document.contains(term.lastFocus)) {
    term.lastFocus.focus({ preventScroll: true });
  }
}

function initTerminal() {
  const input = $('#term-input');
  $('#term-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    termExecute(value);
    updateHints();
  });
  input.addEventListener('input', () => {
    term.hIdx = term.history.length;
    updateHints();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      tabComplete();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!term.history.length) return;
      if (term.hIdx === term.history.length) term.draft = input.value;
      term.hIdx = Math.max(0, term.hIdx - 1);
      input.value = term.history[term.hIdx];
      updateHints();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (term.hIdx >= term.history.length) return;
      term.hIdx += 1;
      input.value = term.hIdx === term.history.length ? term.draft : term.history[term.hIdx];
      updateHints();
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      termExecute('clear');
    }
  });
  $('#term-hints').addEventListener('click', (e) => {
    const btn = e.target.closest('.term-hint');
    if (!btn) return;
    input.value = btn.dataset.cmd;
    input.focus();
    updateHints();
  });
  $('#terminal').addEventListener('mousedown', (e) => {
    if (e.target === $('#terminal')) closeTerminal();
  });
  $('#term-out').addEventListener('click', (e) => {
    if (!window.getSelection().toString() && !e.target.closest('button')) input.focus({ preventScroll: true });
  });
  $('#term-close').addEventListener('click', () => closeTerminal());
}

/* =========================================================================
   Toast, header, scroll spy, reveal
   ========================================================================= */
let toastTimer = 0;
function showToast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function initHeader() {
  const header = $('#site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = $('#btn-menu');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1120) setMenu(false);
  });
}

function initScrollSpy() {
  const links = $$('.nav-link[href^="#"]');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), []]));
  links.forEach((a) => map.get(a.getAttribute('href').slice(1)).push(a));
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  map.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) io.observe(section);
  });
}

function initReveal() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduced) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  els.forEach((el) => io.observe(el));

  const grid = $('#kpi-grid');
  if (grid && 'IntersectionObserver' in window) {
    const kio = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runKpiCounters();
          kio.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    kio.observe(grid);
  }
}

/* =========================================================================
   Focus trap (drawer e terminal) + atalhos globais
   ========================================================================= */
function trapFocus(container, event) {
  const focusables = $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', container).filter(
    (el) => el.offsetParent !== null
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  } else if (!container.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  }
}

function initGlobalKeys() {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (term.open) closeTerminal();
      else openTerminal();
      return;
    }
    if (e.key === 'Escape') {
      if (term.open) closeTerminal();
      else if (isDrawerOpen()) closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      if (term.open) trapFocus($('#term-window'), e);
      else if (isDrawerOpen()) trapFocus($('#drawer'), e);
    }
  });
}

/* =========================================================================
   Eventos, renderização geral e inicialização
   ========================================================================= */
function bindEvents() {
  // idioma
  $$('.lang-btn').forEach((btn) => btn.addEventListener('click', () => setLang(btn.dataset.lang)));

  // header
  $('#btn-cmdk').addEventListener('click', openTerminal);
  $('#btn-print').addEventListener('click', () => {
    closeDrawer();
    closeTerminal(false);
    finishKpiCounters();
    window.print();
  });
  window.addEventListener('beforeprint', finishKpiCounters);

  // hero: aceleração + pulso ao passar o mouse nos CTAs
  $$('.js-hero-cta').forEach((el) => {
    el.addEventListener('mouseenter', () => scenes && scenes.setHeroEnergy(true));
    el.addEventListener('mouseleave', () => scenes && scenes.setHeroEnergy(false));
    el.addEventListener('focus', () => scenes && scenes.setHeroEnergy(true));
    el.addEventListener('blur', () => scenes && scenes.setHeroEnergy(false));
  });
  $('#cta-terminal').addEventListener('click', openTerminal);

  // projetos
  $('#project-filters').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (!chip) return;
    state.filter = chip.dataset.filter;
    applyProjectFilter();
  });
  const grid = $('#project-grid');
  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.project-card');
    if (card) openCase(card.dataset.case, card);
  });
  grid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.project-card');
    if (!card || e.target !== card) return;
    e.preventDefault();
    openCase(card.dataset.case, card);
  });

  // drawer
  $('#drawer-close').addEventListener('click', closeDrawer);
  $('#drawer-backdrop').addEventListener('click', closeDrawer);

  // sandbox
  $('#sb-quarters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    state.quarter = b.dataset.q;
    updateSandbox();
  });
  $('#sb-depts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    state.dept = b.dataset.d;
    updateSandbox();
  });
  $('#sb-export').addEventListener('click', exportCsv);

  // constelação
  const onNodeClick = (e) => {
    const b = e.target.closest('[data-node]');
    if (b) selectStackNode(b.dataset.node, true);
  };
  $('#node-chips').addEventListener('click', onNodeClick);
  $('#stack-panel').addEventListener('click', onNodeClick);
  $('#stack-reset').addEventListener('click', () => scenes && scenes.resetCamera());
}

function renderAll() {
  renderKPIs();
  renderTimeline();
  renderEducation();
  renderProjects();
  renderSandboxControls();
  updateSandbox();
  renderNodeChips();
  renderStackPanel();
  renderRepos();
  renderPrint();
  if (state.caseId) renderDrawer();
  if (term.open) updateHints();
}

async function init3D() {
  try {
    const mod = await import('./scene3d.js');
    scenes = new mod.Scene3DManager({
      heroContainer: $('#hero-3d'),
      stackContainer: $('#stack-3d'),
      graph: CONSTELLATION_GRAPH,
      nodes: dict().stack.nodes,
      onNodeSelect: (id) => selectStackNode(id, false)
    });
    window.addEventListener('pagehide', (e) => {
      if (!e.persisted && scenes) scenes.dispose();
    });
  } catch (err) {
    console.warn('[3d] cenas 3D indisponíveis:', err);
    document.documentElement.classList.add('no-webgl');
  }
}

function init() {
  bindEvents();
  initTerminal();
  initGlobalKeys();
  initHeader();
  applyStaticI18n();
  renderAll();
  initReveal();
  initScrollSpy();
  initTilt();
  loadRepos();
  init3D();
}

init();
