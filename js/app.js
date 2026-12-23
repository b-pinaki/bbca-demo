/* BBCA Web + App — demo. Plain JS, hash routing, demo state in localStorage. */
{
const D = window.BBCA_DATA, A = window.BBCA_ART, I = window.BBCA_I18N;
const KEY = 'bbca-demo-v1';
const LOC = { en: 'en-IN', bn: 'bn-IN', hi: 'hi-IN' };
const DEMO_RESIDENT = { name: 'Ananya Sarkar', house: '3/12, Lane 3', phone: '+91 90000 55520', email: 'ananya@example.com', member: 'BBCA-M-0187', type: 'Owner' };
const DEMO_COMMITTEE = { name: 'Arindam Roy', house: '2/4, Lane 2', phone: '+91 90000 55501', email: 'secretary@example.com', member: 'BBCA-M-0021', type: 'Owner', post: 'General Secretary' };
const clone = o => JSON.parse(JSON.stringify(o));
/* Demo-only logins for showing the internal workings. Not real security: anyone can read these in the page source. Remove before going live. */
const DEMO_ACCOUNTS = [{ u: 'admin', p: '123', role: 'committee' }, { u: 'resident', p: '123', role: 'resident' }];

/* ---------- state ---------- */
const fresh = () => ({
  lang: 'en', role: 'visitor', user: null,
  rsvp: {}, vol: {}, bhog: {}, perform: [],
  complaints: clone(D.complaints), threads: clone(D.threads), ann: clone(D.announcements),
  regs: clone(D.registrations), memories: clone(D.memories), paid: clone(D.payments), dues: clone(D.dues),
  extraEvents: [], reported: [], hidden: [], outbox: [
    { id: 'o1', date: '2026-12-20T10:15', title: 'Picnic registration is open', aud: 'All residents', ch: { push: 118, email: 96, whatsapp: 131, sms: 0 } },
    { id: 'o2', date: '2026-12-16T18:40', title: 'Water supply off on 28 December', aud: 'All residents', ch: { push: 117, email: 95, whatsapp: 130, sms: 22 } }
  ],
  notes: [
    { id: 'x1', t: 'Picnic registration is open', b: 'Register by 10 January.', link: 'notice-n1', at: '2026-12-20T10:15', read: false },
    { id: 'x2', t: 'Complaint BBCA-C-0231 is in progress', b: 'Electrician visit scheduled for 24 December.', link: 'complaint-BBCA-C-0231', at: '2026-12-19T12:02', read: false },
    { id: 'x3', t: 'Water supply off on 28 December', b: '9 am to 3 pm, Lane 2 repair.', link: 'notice-n2', at: '2026-12-16T18:40', read: true }
  ],
  readAnn: ['n3', 'n4'],
  prefs: { ch: { push: true, email: true, whatsapp: true, sms: false }, topics: { official: true, event: true, civic: true, complaint: true, forum: false, payment: true }, quiet: true, directory: false },
  cal: null, evFilter: 'all', evView: 'cal', adminTab: 'overview', cTab: 'mine', fCat: 'all', fq: '', pujoDay: 0, resTab: null
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, v = {}) => {
  let s = (I[S.lang] && I[S.lang][k]) || I.en[k] || k;
  for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  return s;
};
const L = o => o == null ? '' : typeof o === 'string' ? o : (o[S.lang] || o.en || '');
const pd = iso => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fd = (iso, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat(LOC[S.lang], o).format(pd(iso));
const fdt = iso => new Intl.DateTimeFormat(LOC[S.lang], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const num = n => new Intl.NumberFormat(LOC[S.lang]).format(n);
const money = n => '₹' + num(n);
const ftime = hm => { const [h, m] = hm.split(':').map(Number); return new Intl.DateTimeFormat(LOC[S.lang], { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, h, m)); };
const nowIso = () => { const d = new Date(); return `${ymd(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const loggedIn = () => S.role !== 'visitor';
const isAdmin = () => S.role === 'committee';
const events = () => [...D.events, ...S.extraEvents].sort((a, b) => a.date.localeCompare(b.date));
const evEnd = e => e.endDate || e.date;
const upcoming = () => events().filter(e => pd(evEnd(e)) >= today());
const past = () => events().filter(e => pd(evEnd(e)) < today()).reverse();
const catName = (list, id) => L(list.find(c => c.id === id) || { en: id });
const initials = n => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const sample = (k = 'sampleNote') => `<p class="sample">${t(k)}</p>`;
const icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name] || ''}"/></svg>`;
const ICONS = {
  bell: 'M12 22a2.5 2.5 0 0 0 2.4-2h-4.8a2.5 2.5 0 0 0 2.4 2zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1z',
  cal: 'M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zm-2 8h14v10H5z',
  home: 'M12 3 2 12h3v8h5v-6h4v6h5v-8h3z',
  chat: 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2z',
  media: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm1 13h14l-4.5-6-3.5 4.5-2.5-3z',
  user: 'M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z',
  menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  close: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z',
  lock: 'M17 9V7a5 5 0 0 0-10 0v2H5v13h14V9zm-8-2a3 3 0 0 1 6 0v2H9z',
  phone: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .6 3.6 1 1 0 0 1-.25 1z',
  plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
  heart: 'M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.6 12 21 12 21z',
  flag: 'M5 3h2v18H5zm3 1h10l-2 4 2 4H8z',
  pin: 'M14 2l8 8-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z',
  download: 'M11 3h2v9l3-3 1.4 1.4L12 15.8 6.6 10.4 8 9l3 3zM4 18h16v2H4z',
  share: 'M18 16a3 3 0 0 0-2.4 1.2l-7-3.5a3 3 0 0 0 0-1.4l7-3.5A3 3 0 1 0 15 7l-7 3.5a3 3 0 1 0 0 3L15 17a3 3 0 1 0 3-1z',
  check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  shield: 'M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5z',
  install: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm4 12-3-3-1.4 1.4L12 17.8l5.4-5.4L16 11l-3 3V6h-2z'
};

/* ---------- toast, modal, notifications ---------- */
const toast = msg => {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
  $('#toasts').append(el); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3700);
};
const modal = html => {
  $('#modal-body').innerHTML = html; const d = $('#modal');
  if (!d.open) d.showModal();
};
const closeModal = () => { const d = $('#modal'); if (d.open) d.close(); };

const notify = (title, body, link, cat = 'official') => {
  if (!loggedIn()) return;
  if (cat in S.prefs.topics && !S.prefs.topics[cat]) return;
  S.notes.unshift({ id: 'x' + Date.now() + Math.random().toString(36).slice(2, 5), t: title, b: body, link, at: nowIso(), read: false });
  save(); chrome();
  if (S.prefs.ch.push && 'Notification' in window && Notification.permission === 'granted') {
    const opts = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { link } };
    navigator.serviceWorker?.getRegistration().then(r => r ? r.showNotification(title, opts) : new Notification(title, opts)).catch(() => {});
  }
};

/* ---------- routing ---------- */
const parse = () => {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (ROUTES[h]) return { name: h, p: null };
  const i = h.indexOf('-');
  if (i > 0 && ROUTES[h.slice(0, i) + '-*']) return { name: h.slice(0, i) + '-*', p: h.slice(i + 1) };
  return { name: 'home', p: null };
};
const RESIDENT_ONLY = new Set(['my', 'forum', 'notices', 'notice-*', 'complaints', 'new-complaint', 'complaint-*', 'discussion', 'thread-*', 'audits', 'minutes', 'membership', 'alerts', 'profile']);
const SECTION = {
  home: 'home', about: 'about', committee: 'about', eminent: 'about', login: 'about', register: 'about', install: 'about',
  history: 'history', events: 'events', 'event-*': 'events', pujo: 'events',
  resources: 'resources', bylaws: 'resources', faqs: 'resources', coc: 'resources', audits: 'resources', minutes: 'resources',
  forum: 'forum', notices: 'forum', 'notice-*': 'forum', complaints: 'forum', 'new-complaint': 'forum', 'complaint-*': 'forum', discussion: 'forum', 'thread-*': 'forum',
  media: 'media', social: 'media', magazine: 'media', 'issue-*': 'media', gallery: 'media', 'album-*': 'media', contacts: 'media',
  my: 'my', membership: 'my', alerts: 'my', profile: 'my', admin: 'admin'
};
const NAV = [['home', 'navHome'], ['about', 'navAbout'], ['history', 'navHistory'], ['events', 'navEvents'], ['resources', 'navResources'], ['forum', 'navForum'], ['media', 'navMedia']];
const SUB = {
  about: [['about', 'subOverview'], ['committee', 'subCommittee'], ['eminent', 'subEminent'], ['register', 'subRegister']],
  events: [['events', 'subCalendar'], ['pujo', 'subPujo']],
  resources: [['resources', 'subOverview'], ['bylaws', 'subBylaws'], ['faqs', 'subFaqs'], ['coc', 'subCoc'], ['audits', 'subAudits'], ['minutes', 'subMinutes']],
  forum: [['forum', 'subOverview'], ['notices', 'subNotices'], ['complaints', 'subComplaints'], ['discussion', 'subDiscussion']],
  media: [['media', 'subOverview'], ['social', 'subSocial'], ['magazine', 'subMagazine'], ['gallery', 'subGallery'], ['contacts', 'subContacts']],
  my: [['my', 'subDashboard'], ['membership', 'subMembership'], ['alerts', 'subAlerts'], ['profile', 'subProfile']]
};
let lastRoute = '';

const render = () => {
  const r = parse(); const sec = SECTION[r.name] || 'home';
  document.documentElement.lang = S.lang;
  let html;
  if (r.name === 'admin' && !isAdmin()) html = lockPage('admin');
  else if (RESIDENT_ONLY.has(r.name) && !loggedIn()) html = lockPage(r.name);
  else html = ROUTES[r.name](r.p);
  const sub = SUB[sec] ? `<nav class="subnav band-x scroll" aria-label="${t('sectionNav')}">${SUB[sec].map(([k, l]) => `<a href="#${k}" class="${r.name === k ? 'on' : ''}">${t(l)}${RESIDENT_ONLY.has(k) && !loggedIn() ? ' ' + icon('lock') : ''}</a>`).join('')}</nav>` : '';
  $('#view').innerHTML = (sec === 'home' ? '' : sub) + html;
  chrome(sec);
  const key = location.hash;
  if (key !== lastRoute) { window.scrollTo(0, 0); lastRoute = key; $('#drawer').classList.remove('open'); }
  document.title = 'BBCA Web + App';
};

/* ---------- chrome: demo bar, header, bottom nav, footer ---------- */
const chrome = (sec = SECTION[parse().name] || 'home') => {
  const unread = S.notes.filter(n => !n.read).length;
  $('#demobar').innerHTML = `<span class="db-label">${t('demoLabel')}</span>
    <span class="seg" role="group" aria-label="${t('viewAs')}">${['visitor', 'resident', 'committee'].map(r => `<button data-act="role" data-r="${r}" class="${S.role === r ? 'on' : ''}" aria-pressed="${S.role === r}">${t('role_' + r)}</button>`).join('')}</span>
    <button class="linkish" data-act="reset">${t('resetDemo')}</button>`;
  const langs = `<span class="seg lang" role="group" aria-label="${t('language')}">${[['en', 'EN'], ['bn', 'বাং'], ['hi', 'हिं']].map(([k, l]) => `<button data-act="lang" data-l="${k}" class="${S.lang === k ? 'on' : ''}" aria-pressed="${S.lang === k}" lang="${k}">${l}</button>`).join('')}</span>`;
  const acct = loggedIn()
    ? `<button class="iconbtn bell" data-act="bell" aria-label="${t('notifications')}">${icon('bell')}${unread ? `<b>${unread}</b>` : ''}</button>
       <a class="avatar" href="#${isAdmin() ? 'admin' : 'my'}" title="${esc(S.user?.name)}">${initials(S.user?.name || 'U')}</a>`
    : `<a class="btn small" href="#login">${t('login')}</a>`;
  $('#header').innerHTML = `<div class="hd band-x">
    <a class="brand" href="#home">${A.logo(40)}<span><b>BBCA</b><small>${t('orgName')}</small></span></a>
    <nav class="mainnav" aria-label="${t('mainNav')}">${NAV.map(([k, l]) => `<a href="#${k}" class="${sec === k ? 'on' : ''}">${t(l)}</a>`).join('')}
      ${loggedIn() ? `<a href="#my" class="${sec === 'my' ? 'on' : ''} mine">${t('navMy')}</a>` : ''}${isAdmin() ? `<a href="#admin" class="${sec === 'admin' ? 'on' : ''} mine">${t('navAdmin')}</a>` : ''}</nav>
    <div class="hd-r">${langs}${acct}<button class="iconbtn burger" data-act="drawer" aria-label="${t('menu')}">${icon('menu')}</button></div>
  </div>`;
  $('#drawer').innerHTML = `<div class="dr-in"><button class="iconbtn" data-act="drawer" aria-label="${t('close')}">${icon('close')}</button>
    ${NAV.map(([k, l]) => `<a href="#${k}">${t(l)}</a>${SUB[k] ? `<div class="dr-sub">${SUB[k].slice(1).map(([s, sl]) => `<a href="#${s}">${t(sl)}</a>`).join('')}</div>` : ''}`).join('')}
    ${loggedIn() ? `<a href="#my">${t('navMy')}</a>` : `<a href="#login">${t('login')}</a><a href="#register">${t('register')}</a>`}
    ${isAdmin() ? `<a href="#admin">${t('navAdmin')}</a>` : ''}
    <a href="#install">${t('installApp')}</a></div>`;
  $('#tabbar').innerHTML = [['home', 'home', 'navHome'], ['events', 'cal', 'navEvents'], ['forum', 'chat', 'tabForum'], ['media', 'media', 'navMedia'], [loggedIn() ? (isAdmin() ? 'admin' : 'my') : 'login', 'user', loggedIn() ? (isAdmin() ? 'navAdmin' : 'navMy') : 'login']]
    .map(([k, ic, l]) => `<a href="#${k}" class="${sec === k || (k === 'login' && sec === 'about' && parse().name === 'login') ? 'on' : ''}">${icon(ic)}<span>${t(l)}</span></a>`).join('');
  $('#footer').innerHTML = `<div class="band ft">
    <div class="ft-brand">${A.badge(88)}<div><b>${t('orgName')}</b><p>${t('footAddr')}</p><p>${t('footCopy')}</p></div></div>
    <div class="ft-cols">${NAV.slice(1).map(([k, l]) => `<div><h4>${t(l)}</h4>${(SUB[k] || [[k, l]]).slice(SUB[k] ? 1 : 0).map(([s, sl]) => `<a href="#${s}">${t(sl)}</a>`).join('')}</div>`).join('')}</div>
    <div class="ft-bot"><a href="#install">${icon('install')} ${t('installApp')}</a><span>${t('footDemo')}</span></div>
  </div>`;
};

/* ---------- shared page pieces ---------- */
const pageHead = (title, lead = '', extra = '') => `<header class="phead band"><div class="wrap"><h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</div></header>`;
const lockPage = name => {
  const admin = name === 'admin';
  const inside = admin ? ['lockA1', 'lockA2', 'lockA3', 'lockA4'] : ['lockR1', 'lockR2', 'lockR3', 'lockR4', 'lockR5'];
  return `<section class="band lock"><div class="wrap narrow">
    <div class="lock-ic">${icon('lock')}</div>
    <h1>${t(admin ? 'lockAdminTitle' : 'lockTitle')}</h1>
    <p class="lead">${t(admin ? 'lockAdminLead' : 'lockLead')}</p>
    <ul class="ticks">${inside.map(k => `<li>${icon('check')}${t(k)}</li>`).join('')}</ul>
    <div class="row">${admin ? `<button class="btn" data-act="role" data-r="committee">${t('demoSwitchCommittee')}</button>` : `<a class="btn" href="#login">${t('login')}</a><a class="btn ghost" href="#register">${t('register')}</a>`}</div>
    <p class="sample">${t('lockDemoTip')}</p>
  </div></section>`;
};
const statusPill = s => `<span class="pill st-${s}">${t('st_' + s)}</span>`;
const evCard = e => {
  const d = pd(e.date);
  return `<a class="evcard ${e.type}" href="#event-${e.id}">
    <span class="evdate"><b>${new Intl.DateTimeFormat(LOC[S.lang], { day: 'numeric' }).format(d)}</b><small>${new Intl.DateTimeFormat(LOC[S.lang], { month: 'short' }).format(d)}</small></span>
    <span class="evbody"><span class="tag ${e.type}">${t('type_' + e.type)}</span><b>${esc(L(e.title))}</b><small>${e.endDate ? fd(e.date, { day: 'numeric', month: 'short' }) + ' – ' + fd(e.endDate, { day: 'numeric', month: 'short' }) : ftime(e.time)} · ${esc(L(e.venue))}</small></span>
    ${S.rsvp[e.id] ? `<span class="pill st-resolved">${t('rsvp_' + S.rsvp[e.id].s)}</span>` : ''}
  </a>`;
};
const annCard = n => `<a class="anncard ${S.readAnn.includes(n.id) ? '' : 'unread'}" href="#notice-${n.id}">
  ${n.pinned ? `<span class="pinned">${icon('pin')} ${t('pinned')}</span>` : ''}
  <span class="tag ${n.cat}">${t('acat_' + n.cat)}</span>
  <b>${esc(L(n.title))}</b><small>${fd(n.date)} · ${esc(n.by)}</small></a>`;

/* ================= PAGES ================= */
const ROUTES = {};

/* ---- Home ---- */
ROUTES.home = () => {
  const up = upcoming(); const next = up[0]; const pujo = events().find(e => e.id === 'durga-2027');
  const days = pujo ? Math.max(0, Math.round((pd(pujo.date) - today()) / 864e5)) : 0;
  return `<section class="hero">
    <div class="hero-pic">${A.hero()}</div>
    <div class="hero-txt band">
      <p class="kicker">${t('heroKicker')}</p>
      <h1>${t('heroTitle')}</h1>
      <p class="lead">${t('heroLead')}</p>
      <div class="row">${loggedIn() ? `<a class="btn" href="#my">${t('openMy')}</a>` : `<a class="btn" href="#register">${t('joinResident')}</a>`}<a class="btn ghost light" href="#events">${t('seeEvents')}</a></div>
    </div>
  </section>
  <section class="band"><div class="wrap grid2">
    <div>
      <h2>${t('nextUp')}</h2>
      ${next ? `<a class="nextcard" href="#event-${next.id}"><span class="nc-art">${A.tile(next.hub ? 'pandal' : next.type === 'official' ? 'meeting' : 'flower', next.type === 'official' ? 2 : 0, 3)}</span>
        <span><span class="tag ${next.type}">${t('type_' + next.type)}</span><b>${esc(L(next.title))}</b><small>${fd(next.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${ftime(next.time)}</small><small>${esc(L(next.venue))}</small></span></a>` : ''}
      <div class="stack-list">${up.slice(1, 4).map(evCard).join('')}</div>
      <a class="more" href="#events">${t('allEvents')} →</a>
    </div>
    <div>
      <h2>${t('latestNotices')}</h2>
      <div class="stack-list">${S.ann.slice(0, 3).map(n => loggedIn() ? annCard(n) : `<div class="anncard"><span class="tag ${n.cat}">${t('acat_' + n.cat)}</span><b>${esc(L(n.title))}</b><small>${fd(n.date)}</small></div>`).join('')}</div>
      ${loggedIn() ? `<a class="more" href="#notices">${t('allNotices')} →</a>` : `<p class="hint">${icon('lock')} ${t('noticesLoginHint')} <a href="#login">${t('login')}</a></p>`}
    </div>
  </div></section>
  <section class="band quick"><div class="wrap">
    <h2>${t('quickTitle')}</h2>
    <div class="qgrid">${[
      ['new-complaint', 'qComplaint', 'qComplaintD', 'shield'], ['pujo', 'qPujo', 'qPujoD', 'cal'], ['discussion', 'qForum', 'qForumD', 'chat'],
      ['gallery', 'qGallery', 'qGalleryD', 'media'], ['contacts', 'qContacts', 'qContactsD', 'phone'], ['membership', 'qPay', 'qPayD', 'check']
    ].map(([k, a, b, ic]) => `<a class="qcard" href="#${k}">${icon(ic)}<b>${t(a)}</b><small>${t(b)}</small></a>`).join('')}</div>
  </div></section>
  <section class="band redband"><div class="wrap pujo-teaser">
    <div><p class="kicker">${t('pujoKicker')}</p><h2>${t('pujoTeaser')}</h2><p>${t('pujoTeaserLead')}</p><a class="btn light" href="#pujo">${t('openPujo')}</a></div>
    <div class="bigcount"><b>${num(days)}</b><span>${t('daysToGo')}</span></div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>${t('fromGallery')}</h2>
    <div class="strip">${D.albums.slice(0, 6).map((a, i) => `<a href="#album-${a.id}" class="strip-i">${A.tile(a.motif, a.hue, i)}<span>${esc(L(a.title))}</span></a>`).join('')}</div>
  </div></section>
  <section class="band installband"><div class="wrap grid2 center">
    <div><h2>${t('installTitle')}</h2><p>${t('installLead')}</p><button class="btn" data-act="install">${icon('install')} ${t('installApp')}</button></div>
    <div class="phone-mock">${A.logo(72)}<b>BBCA</b><small>${t('installMockNote')}</small></div>
  </div></section>`;
};

/* ---- About ---- */
ROUTES.about = () => pageHead(t('aboutTitle'), t('aboutLead')) + `
  <section class="band"><div class="wrap grid2">
    <div><h2>${t('aboutPlaceH')}</h2><p>${t('aboutPlaceP1')}</p><p>${t('aboutPlaceP2')}</p>
      <ul class="facts">${['factPin', 'factRail', 'factMetro', 'factHosp', 'factPeople'].map(k => `<li>${t(k)}</li>`).join('')}</ul>
      <p class="sample">${t('factsSource')}</p></div>
    <div>${A.badge(280, 'side-badge')}<h2>${t('aboutSiteH')}</h2><p>${t('aboutSiteP')}</p>
      <ul class="ticks">${['siteF1', 'siteF2', 'siteF3', 'siteF4', 'siteF5', 'siteF6'].map(k => `<li>${icon('check')}${t(k)}</li>`).join('')}</ul></div>
  </div></section>
  <section class="band tint"><div class="wrap"><h2>${t('aboutAssocH')}</h2><p>${t('aboutAssocP')}</p>
    <div class="row"><a class="btn" href="#committee">${t('seeCommittee')}</a><a class="btn ghost" href="#eminent">${t('seeEminent')}</a><a class="btn ghost" href="#bylaws">${t('subBylaws')}</a></div></div></section>`;

ROUTES.committee = () => {
  const tiers = [1, 2, 3, 4, 5].map(n => D.committee.filter(c => c.tier === n));
  const card = c => `<div class="person"><span class="av">${initials(c.name)}</span><b>${esc(c.name)}</b><small>${esc(L(c.role))}</small><small class="muted">${t('since', { y: num(c.since).replace(/[,،]/g, '') })}</small></div>`;
  return pageHead(t('committeeTitle'), t('committeeLead')) + `<section class="band"><div class="wrap">
    <div class="org">${tiers.map((g, i) => `<div class="org-row t${i + 1}"><h3>${t('tier' + (i + 1))}</h3><div class="org-g">${g.map(card).join('')}</div></div>`).join('')}</div>
    ${sample('sampleNames')}
    <h2>${t('howCommitteeWorks')}</h2>
    <div class="steps">${['cw1', 'cw2', 'cw3', 'cw4'].map((k, i) => `<div class="step"><b>${num(i + 1)}</b><p>${t(k)}</p></div>`).join('')}</div>
  </div></section>`;
};

ROUTES.eminent = () => pageHead(t('eminentTitle'), t('eminentLead')) + `<section class="band"><div class="wrap">
  <div class="pgrid">${D.eminent.map((p, i) => `<button class="pcard" data-act="person" data-id="${p.id}"><span class="pc-art">${A.tile(['lotus', 'flower', 'conch', 'house', 'pandal', 'diya'][i], i, i)}</span><b>${esc(p.name)}</b><small>${esc(L(p.field))}</small><span class="more">${t('readBio')} →</span></button>`).join('')}</div>
  ${sample('sampleEminent')}
  ${loggedIn() ? `<button class="btn ghost" data-act="nominate">${t('nominate')}</button>` : ''}
</div></section>`;

/* ---- Login / register ---- */
ROUTES.login = () => pageHead(t('loginTitle'), t('loginLead')) + `<section class="band"><div class="wrap narrow">${A.badge(120, 'login-badge')}
  ${loggedIn() ? `<div class="card"><p>${t('alreadyIn', { n: esc(S.user.name) })}</p><div class="row"><a class="btn" href="#my">${t('openMy')}</a><button class="btn ghost" data-act="logout">${t('logout')}</button></div></div>` : `
  <form class="card form" data-form="otp" id="f-login">
    <label for="lg-phone">${t('phoneLabel')}</label>
    <input id="lg-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91 90000 55520" required>
    <div id="otp-step" hidden>
      <label for="lg-otp">${t('otpLabel')}</label>
      <input id="lg-otp" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456">
      <p class="sample">${t('otpDemo')}</p>
    </div>
    <button class="btn" id="lg-btn">${t('sendOtp')}</button>
    <p class="muted">${t('loginAlt')}</p>
  </form>
  <form class="card form demo-login" data-form="pwlogin" id="f-pw">
    <h3>${t('demoLoginH')}</h3><p class="muted">${t('demoLoginP')}</p>
    <label for="pw-user">${t('username')}</label><input id="pw-user" name="user" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="admin" required>
    <label for="pw-pass">${t('password')}</label><input id="pw-pass" name="pass" type="password" autocomplete="current-password" placeholder="123" required>
    <button class="btn">${t('login')}</button>
    <div class="scroll"><table class="tbl"><thead><tr><th>${t('username')}</th><th>${t('password')}</th><th>${t('opensAs')}</th></tr></thead><tbody>
      ${DEMO_ACCOUNTS.map(a => `<tr><td><code>${a.u}</code></td><td><code>${a.p}</code></td><td>${t('role_' + a.role)}</td></tr>`).join('')}</tbody></table></div>
  </form>
  <p class="center">${t('noAccount')} <a href="#register">${t('register')}</a></p>`}
</div></section>`;

ROUTES.register = () => pageHead(t('registerTitle'), t('registerLead')) + `<section class="band"><div class="wrap narrow">
  <div class="steps three">${['regS1', 'regS2', 'regS3'].map((k, i) => `<div class="step"><b>${num(i + 1)}</b><p>${t(k)}</p></div>`).join('')}</div>
  <form class="card form" data-form="register" id="f-reg">
    <label for="rg-name">${t('fullName')}</label><input id="rg-name" name="name" required autocomplete="name">
    <div class="two"><div><label for="rg-house">${t('houseNo')}</label><input id="rg-house" name="house" required placeholder="3/12"></div>
    <div><label for="rg-lane">${t('lane')}</label><select id="rg-lane" name="lane">${[1, 2, 3, 4, 5].map(n => `<option>${t('laneN', { n: num(n) })}</option>`).join('')}</select></div></div>
    <fieldset><legend>${t('iAm')}</legend><label class="chk"><input type="radio" name="type" value="Owner" checked id="rg-owner"> ${t('owner')}</label><label class="chk"><input type="radio" name="type" value="Tenant" id="rg-tenant"> ${t('tenant')}</label></fieldset>
    <div class="two"><div><label for="rg-phone">${t('phoneLabel')}</label><input id="rg-phone" name="phone" type="tel" required></div>
    <div><label for="rg-email">${t('emailLabel')}</label><input id="rg-email" name="email" type="email"></div></div>
    <label for="rg-lang">${t('prefLang')}</label><select id="rg-lang" name="lang"><option value="en">English</option><option value="bn">বাংলা</option><option value="hi">हिन्दी</option></select>
    <label class="chk"><input type="checkbox" name="consent" required id="rg-consent"> ${t('consent')}</label>
    <button class="btn">${t('submitReg')}</button>
  </form></div></section>`;

ROUTES.install = () => pageHead(t('installTitle'), t('installLead')) + `<section class="band"><div class="wrap grid2">
  <div class="card"><h3>Android · Chrome</h3><ol>${['inA1', 'inA2', 'inA3'].map(k => `<li>${t(k)}</li>`).join('')}</ol><button class="btn" data-act="install">${icon('install')} ${t('installApp')}</button></div>
  <div class="card"><h3>iPhone · Safari</h3><ol>${['inI1', 'inI2', 'inI3'].map(k => `<li>${t(k)}</li>`).join('')}</ol></div>
  <div class="card span2"><h3>${t('whyPwa')}</h3><ul class="ticks">${['pwa1', 'pwa2', 'pwa3', 'pwa4'].map(k => `<li>${icon('check')}${t(k)}</li>`).join('')}</ul></div>
</div></section>`;

/* ---- History ---- */
ROUTES.history = () => pageHead(t('historyTitle'), t('historyLead')) + `
  <section class="band"><div class="wrap">
    <ol class="timeline">${D.history.map((h, i) => `<li><span class="yr">${esc(h.year)}</span><div><h3>${esc(L(h.title))}</h3><p>${esc(L(h.text))}</p></div></li>`).join('')}</ol>
    ${sample('sampleHistory')}
  </div></section>
  <section class="band tint"><div class="wrap">
    <h2>${t('thenNow')}</h2><p>${t('thenNowLead')}</p>
    <div class="compare" style="--x:50%"><div class="cmp-now">${A.scene('now')}</div><div class="cmp-then">${A.scene('then')}</div>
      <span class="cmp-l">${t('then')}</span><span class="cmp-r">${t('now')}</span></div>
    <label class="visually" for="cmp-range">${t('thenNow')}</label><input id="cmp-range" type="range" min="0" max="100" value="50" data-act="compare" class="range">
  </div></section>
  <section class="band"><div class="wrap">
    <h2>${t('memoriesTitle')}</h2><p>${t('memoriesLead')}</p>
    <div class="mgrid">${S.memories.map(m => `<figure class="memory"><blockquote>${esc(m.text)}</blockquote><figcaption>${esc(m.by)} · ${esc(m.year)}</figcaption></figure>`).join('')}</div>
    ${loggedIn() ? `<form class="card form" data-form="memory" id="f-mem"><h3>${t('addMemory')}</h3>
      <div class="two"><div><label for="mm-year">${t('yearLabel')}</label><input id="mm-year" name="year" inputmode="numeric" maxlength="4" placeholder="1985"></div>
      <div><label for="mm-photo">${t('oldPhoto')}</label><input id="mm-photo" name="photo" type="file" accept="image/*"></div></div>
      <label for="mm-text">${t('yourMemory')}</label><textarea id="mm-text" name="text" rows="3" required></textarea>
      <button class="btn">${t('share')}</button></form>` : `<p class="hint">${icon('lock')} ${t('memLoginHint')} <a href="#login">${t('login')}</a></p>`}
  </div></section>`;

/* ---- Events ---- */
const calendar = () => {
  const base = S.cal || ymd(today()).slice(0, 7);
  const [y, m] = base.split('-').map(Number);
  const first = new Date(y, m - 1, 1), startPad = (first.getDay() + 6) % 7, daysIn = new Date(y, m, 0).getDate();
  const evs = events().filter(e => S.evFilter === 'all' || e.type === S.evFilter);
  const on = d => evs.filter(e => { const s = pd(e.date), en = pd(evEnd(e)); return d >= s && d <= en; });
  const wk = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(LOC[S.lang], { weekday: 'short' }).format(new Date(2024, 0, 1 + i)));
  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push('<div class="cell pad"></div>');
  for (let d = 1; d <= daysIn; d++) {
    const dt = new Date(y, m - 1, d), list = on(dt), isT = ymd(dt) === ymd(today());
    cells.push(`<div class="cell ${isT ? 'today' : ''} ${list.length ? 'has' : ''}"><span class="dn">${num(d)}</span>${list.map(e => `<a href="#event-${e.id}" class="chip ${e.type}" title="${esc(L(e.title))}"><span>${esc(L(e.title))}</span></a>`).join('')}</div>`);
  }
  return `<div class="cal">
    <div class="cal-h"><button class="iconbtn" data-act="cal" data-d="-1" aria-label="${t('prevMonth')}">‹</button>
      <b>${new Intl.DateTimeFormat(LOC[S.lang], { month: 'long', year: 'numeric' }).format(first)}</b>
      <button class="iconbtn" data-act="cal" data-d="1" aria-label="${t('nextMonth')}">›</button></div>
    <div class="cal-g">${wk.map(w => `<div class="wk">${w}</div>`).join('')}${cells.join('')}</div></div>`;
};
ROUTES.events = () => {
  const f = e => S.evFilter === 'all' || e.type === S.evFilter;
  return pageHead(t('eventsTitle'), t('eventsLead')) + `<section class="band"><div class="wrap">
    <div class="toolbar">
      <span class="seg" role="group" aria-label="${t('filter')}">${['all', 'cultural', 'official'].map(k => `<button data-act="evf" data-v="${k}" class="${S.evFilter === k ? 'on' : ''}">${t('type_' + k)}</button>`).join('')}</span>
      <span class="seg" role="group" aria-label="${t('view')}">${['cal', 'list'].map(k => `<button data-act="evv" data-v="${k}" class="${S.evView === k ? 'on' : ''}">${t('view_' + k)}</button>`).join('')}</span>
      ${isAdmin() ? `<button class="btn small" data-act="admintab" data-tab="event">${icon('plus')} ${t('createEvent')}</button>` : ''}
    </div>
    ${S.evView === 'cal' ? calendar() : ''}
    <div class="grid2 evlists">
      <div><h2>${t('upcoming')}</h2><div class="stack-list">${upcoming().filter(f).map(evCard).join('') || `<p class="muted">${t('nothingHere')}</p>`}</div></div>
      <div><h2>${t('pastEvents')}</h2><div class="stack-list">${past().filter(f).map(evCard).join('')}</div></div>
    </div>
    ${sample('sampleDates')}
  </div></section>`;
};

ROUTES['event-*'] = id => {
  const e = events().find(x => x.id === id);
  if (!e) return pageHead(t('notFound'));
  const isPast = pd(evEnd(e)) < today(); const r = S.rsvp[e.id]; const vols = S.vol[e.id] || [];
  const going = 40 + (e.id.length * 7) % 60 + (r && r.s === 'yes' ? 1 + (r.g || 0) : 0);
  return `<section class="evhero ${e.type}"><div class="evh-art">${A.tile(e.hub || e.id.includes('durga') ? 'pandal' : e.type === 'official' ? 'meeting' : e.id.includes('kali') ? 'diya' : e.id.includes('saraswati') ? 'lotus' : 'flower', e.type === 'official' ? 2 : e.id.includes('basanta') ? 3 : 0, 2)}</div>
    <div class="band evh-txt"><a href="#events" class="back">← ${t('navEvents')}</a><span class="tag ${e.type}">${t('type_' + e.type)}</span><h1>${esc(L(e.title))}</h1>
      <p class="evmeta">${icon('cal')} ${e.endDate ? fd(e.date, { weekday: 'short', day: 'numeric', month: 'long' }) + ' – ' + fd(e.endDate, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : fd(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${ftime(e.time)}–${ftime(e.end)}</p>
      <p class="evmeta">${esc(L(e.venue))}</p></div></section>
  <section class="band"><div class="wrap grid2 wide-l">
    <div>
      <p class="lead">${esc(L(e.desc))}</p>
      ${e.hub ? `<a class="btn" href="#pujo">${t('openPujo')}</a>` : ''}
      ${e.agenda ? `<h2>${t('agenda')}</h2><ol class="agenda">${e.agenda.map(a => `<li>${esc(a)}</li>`).join('')}</ol>` : ''}
      ${e.minutes ? `<a class="btn ghost" href="#minutes">${t('readMinutes')}</a>` : ''}
      ${e.album ? `<a class="btn ghost" href="#album-${e.album}">${t('seePhotos')}</a>` : ''}
      ${e.volunteer && !isPast ? `<h2>${t('volunteerH')}</h2><p>${t('volunteerP')}</p><div class="chips">${e.volunteer.map(v => `<button class="chipbtn ${vols.includes(v) ? 'on' : ''}" data-act="vol" data-e="${e.id}" data-v="${esc(v)}" aria-pressed="${vols.includes(v)}">${vols.includes(v) ? icon('check') : icon('plus')} ${esc(v)}</button>`).join('')}</div>` : ''}
    </div>
    <aside class="card side">
      ${isPast ? `<p class="muted">${t('eventOver')}</p>` : `
      <h3>${t('rsvpH')}</h3>
      <div class="seg full" role="group" aria-label="${t('rsvpH')}">${['yes', 'maybe', 'no'].map(k => `<button data-act="rsvp" data-e="${e.id}" data-s="${k}" class="${r && r.s === k ? 'on' : ''}">${t('rsvp_' + k)}</button>`).join('')}</div>
      ${r && r.s === 'yes' ? `<label for="rsvp-g">${t('guests')}</label><input id="rsvp-g" type="number" min="0" max="10" value="${r.g || 0}" data-act="guests" data-e="${e.id}">` : ''}
      <p class="muted">${t('goingCount', { n: num(going) })}</p>`}
      <button class="btn ghost full" data-act="ics" data-e="${e.id}">${icon('download')} ${t('addCal')}</button>
      <button class="btn ghost full" data-act="sharelink" data-h="event-${e.id}">${icon('share')} ${t('shareLink')}</button>
    </aside>
  </div></section>`;
};

ROUTES.pujo = () => {
  const ev = events().find(e => e.id === 'durga-2027');
  const days = Math.max(0, Math.round((pd(ev.date) - today()) / 864e5));
  const day = D.pujoDays[S.pujoDay] || D.pujoDays[0];
  const chanda = S.paid.find(p => p.what.includes('chanda 2027'));
  return `<section class="pujohero"><div class="ph-art">${A.hero()}</div><div class="band ph-txt">
      <p class="kicker">${t('pujoKicker')}</p><h1>${t('pujoTitle')}</h1>
      <p class="lead">${fd(ev.date, { day: 'numeric', month: 'long' })} – ${fd(ev.endDate, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <div class="bigcount light"><b>${num(days)}</b><span>${t('daysToGo')}</span></div></div></section>
  <section class="band"><div class="wrap">
    <h2>${t('schedule')}</h2>
    <div class="seg scroll" role="tablist">${D.pujoDays.map((d, i) => `<button role="tab" aria-selected="${i === S.pujoDay}" data-act="pday" data-i="${i}" class="${i === S.pujoDay ? 'on' : ''}">${esc(L(d.day))}</button>`).join('')}</div>
    <div class="sched"><p class="muted">${fd(day.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      ${day.items.map(([tm, x]) => `<div class="sched-r"><b>${ftime(tm)}</b><span>${esc(L(x))}</span></div>`).join('')}</div>
    ${sample('samplePujo')}
  </div></section>
  <section class="band tint"><div class="wrap grid3">
    <div class="card"><h3>${t('bhogH')}</h3><p>${t('bhogP')}</p>
      ${loggedIn() ? `${D.pujoDays.slice(1, 4).map((d, i) => `<div class="qty"><span>${esc(L(d.day))}</span><button class="iconbtn" data-act="bhog" data-k="${i}" data-d="-1" aria-label="−">−</button><b>${num(S.bhog[i] || 0)}</b><button class="iconbtn" data-act="bhog" data-k="${i}" data-d="1" aria-label="+">+</button></div>`).join('')}
      <button class="btn full" data-act="bhogbook">${t('bookCoupons')}</button>` : `<a class="btn ghost full" href="#login">${t('loginToBook')}</a>`}</div>
    <div class="card"><h3>${t('performH')}</h3><p>${t('performP')}</p>
      ${loggedIn() ? `<form class="form" data-form="perform" id="f-perf"><label for="pf-name">${t('performerName')}</label><input id="pf-name" name="name" required>
        <label for="pf-item">${t('itemLabel')}</label><select id="pf-item" name="item">${['itemSong', 'itemDance', 'itemRecite', 'itemDrama', 'itemInstr'].map(k => `<option>${t(k)}</option>`).join('')}</select>
        <label for="pf-age">${t('ageGroup')}</label><select id="pf-age" name="age"><option>${t('ageKids')}</option><option>${t('ageTeen')}</option><option>${t('ageAdult')}</option><option>${t('ageSenior')}</option></select>
        <button class="btn full">${t('signUp')}</button></form>
        ${S.perform.length ? `<ul class="mini">${S.perform.map(p => `<li>${icon('check')} ${esc(p.name)} · ${esc(p.item)}</li>`).join('')}</ul>` : ''}` : `<a class="btn ghost full" href="#login">${t('loginToJoin')}</a>`}</div>
    <div class="card"><h3>${t('chandaH')}</h3><p>${t('chandaP')}</p>
      <p class="big">${money(2500)}</p>
      ${chanda ? `<p class="ok">${icon('check')} ${t('paidOn', { d: fd(chanda.date) })}</p>` : loggedIn() ? `<button class="btn full" data-act="pay" data-what="Durga Puja chanda 2027" data-amt="2500">${t('payNow')}</button>` : `<a class="btn ghost full" href="#login">${t('loginToPay')}</a>`}
      <a class="more" href="#event-durga-2027">${t('volunteerH')} →</a></div>
  </div></section>
  <section class="band"><div class="wrap grid2">
    <div><h2>${t('themeVote')}</h2><p>${t('themeVoteP')}</p><a class="btn ghost" href="#thread-t1">${t('joinDiscussion')}</a></div>
    <div><h2>${t('sponsors')}</h2><div class="sponsors">${['Sample Sweets', 'Sample Pharmacy', 'Sample Jewellers', 'Sample Electricals'].map(s => `<span>${s}</span>`).join('')}</div>${sample('sampleSponsors')}</div>
  </div></section>`;
};

/* ---- Resources ---- */
ROUTES.resources = () => pageHead(t('resourcesTitle'), t('resourcesLead')) + `<section class="band"><div class="wrap">
  <div class="qgrid">${[['bylaws', 'subBylaws', 'resBylawsD'], ['faqs', 'subFaqs', 'resFaqsD'], ['coc', 'subCoc', 'resCocD'], ['audits', 'subAudits', 'resAuditsD'], ['minutes', 'subMinutes', 'resMinutesD']]
    .map(([k, a, b]) => `<a class="qcard" href="#${k}">${RESIDENT_ONLY.has(k) ? icon('lock') : icon('check')}<b>${t(a)}</b><small>${t(b)}</small>${RESIDENT_ONLY.has(k) ? `<span class="tag official">${t('residentsOnly')}</span>` : ''}</a>`).join('')}</div>
</div></section>`;

ROUTES.bylaws = () => pageHead(t('subBylaws'), t('bylawsLead')) + `<section class="band"><div class="wrap narrow">
  ${D.bylaws.map((b, i) => `<details class="acc" ${i === 0 ? 'open' : ''}><summary>${esc(L(b.h))}</summary><p>${esc(L(b.p))}</p></details>`).join('')}
  ${sample('sampleBylaws')}
  <button class="btn ghost" data-act="pdf">${icon('download')} ${t('downloadPdf')}</button></div></section>`;

ROUTES.faqs = () => pageHead(t('subFaqs'), t('faqsLead')) + `<section class="band"><div class="wrap narrow">
  ${D.faqs.map((f, i) => `<details class="acc" ${i === 0 ? 'open' : ''}><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`).join('')}
  <p>${t('faqMore')} <a href="#discussion">${t('subDiscussion')}</a></p></div></section>`;

ROUTES.coc = () => pageHead(t('subCoc'), t('cocLead')) + `<section class="band"><div class="wrap narrow">
  <ol class="coc">${D.coc.map(c => `<li>${esc(L(c))}</li>`).join('')}</ol>${sample('sampleBylaws')}</div></section>`;

ROUTES.audits = () => {
  const max = Math.max(...D.audits.map(a => a.income));
  return pageHead(t('subAudits'), t('auditsLead')) + `<section class="band"><div class="wrap">
    <div class="bars">${D.audits.map(a => `<div class="bar-g"><b>${esc(a.fy)}</b>
      <div class="bar-r"><span>${t('income')}</span><i style="width:${a.income / max * 100}%" class="b-in"></i><em>${money(a.income)}</em></div>
      <div class="bar-r"><span>${t('spend')}</span><i style="width:${a.spend / max * 100}%" class="b-out"></i><em>${money(a.spend)}</em></div>
      <div class="bar-r"><span>${t('ofWhichPuja')}</span><i style="width:${a.puja / max * 100}%" class="b-puja"></i><em>${money(a.puja)}</em></div></div>`).join('')}</div>
    <div class="scroll"><table class="tbl"><thead><tr><th>${t('fy')}</th><th>${t('surplus')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${D.audits.map(a => `<tr><td>${esc(a.fy)}</td><td>${money(a.income - a.spend)}</td><td>${esc(a.status)}</td><td><button class="btn small ghost" data-act="pdf">${icon('download')} PDF</button></td></tr>`).join('')}</tbody></table></div>
    ${sample('sampleAudit')}
  </div></section>`;
};

ROUTES.minutes = () => pageHead(t('subMinutes'), t('minutesLead')) + `<section class="band"><div class="wrap narrow">
  ${D.minutes.map((m, i) => `<details class="acc" ${i === 0 ? 'open' : ''}><summary>${fd(m.date)} · ${esc(m.title)}</summary><p class="muted">${t('present', { n: num(m.present) })}</p><ul>${m.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><button class="btn small ghost" data-act="pdf">${icon('download')} PDF</button></details>`).join('')}
  ${sample()}</div></section>`;

/* ---- Residents forum ---- */
ROUTES.forum = () => {
  const open = S.complaints.filter(c => c.mine && c.status !== 'resolved' && c.status !== 'closed').length;
  const unread = S.ann.filter(n => !S.readAnn.includes(n.id)).length;
  return pageHead(t('forumTitle'), t('forumLead')) + `<section class="band"><div class="wrap grid3">
    <a class="bigtile" href="#notices">${icon('bell')}<b>${t('subNotices')}</b><span>${t('forumNoticesD')}</span><em>${t('nUnread', { n: num(unread) })}</em></a>
    <a class="bigtile" href="#complaints">${icon('shield')}<b>${t('subComplaints')}</b><span>${t('forumComplaintsD')}</span><em>${t('nOpenMine', { n: num(open) })}</em></a>
    <a class="bigtile" href="#discussion">${icon('chat')}<b>${t('subDiscussion')}</b><span>${t('forumDiscD')}</span><em>${t('nThreads', { n: num(S.threads.length) })}</em></a>
  </div></section>`;
};

ROUTES.notices = () => pageHead(t('subNotices'), t('noticesLead'), isAdmin() ? `<button class="btn light small" data-act="admintab" data-tab="compose">${icon('plus')} ${t('newAnnouncement')}</button>` : '') + `<section class="band"><div class="wrap narrow">
  <div class="stack-list">${S.ann.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date)).map(annCard).join('')}</div></div></section>`;

ROUTES['notice-*'] = id => {
  const n = S.ann.find(x => x.id === id); if (!n) return pageHead(t('notFound'));
  if (!S.readAnn.includes(id)) { S.readAnn.push(id); save(); }
  return pageHead(esc(L(n.title)), `${fd(n.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${esc(n.by)}`) + `<section class="band"><div class="wrap narrow">
    <span class="tag ${n.cat}">${t('acat_' + n.cat)}</span><p class="lead">${esc(L(n.body))}</p>
    <div class="row"><button class="btn ghost" data-act="sharelink" data-h="notice-${n.id}">${icon('share')} ${t('shareLink')}</button><a class="btn ghost" href="#notices">← ${t('subNotices')}</a></div></div></section>`;
};

ROUTES.complaints = () => {
  const list = S.cTab === 'mine' ? S.complaints.filter(c => c.mine) : S.complaints.filter(c => c.public);
  return pageHead(t('subComplaints'), t('complaintsLead'), `<a class="btn light small" href="#new-complaint">${icon('plus')} ${t('reportProblem')}</a>`) + `<section class="band"><div class="wrap">
    <div class="toolbar"><span class="seg" role="tablist">${['mine', 'all'].map(k => `<button role="tab" data-act="ctab" data-v="${k}" class="${S.cTab === k ? 'on' : ''}" aria-selected="${S.cTab === k}">${t('ctab_' + k)}</button>`).join('')}</span></div>
    <div class="clist">${list.map(c => `<a class="ccard" href="#complaint-${c.id}"><span class="cc-top"><code>${c.id}</code>${statusPill(c.status)}</span><b>${esc(c.title)}</b><small>${esc(catName(D.complaintCats, c.cat))} · ${esc(c.where)} · ${fd(c.date)}</small>${c.public ? `<small class="muted">${t('meTooN', { n: num(c.votes) })}</small>` : `<small class="muted">${icon('lock')} ${t('privateC')}</small>`}</a>`).join('') || `<p class="muted">${t('noComplaints')}</p>`}</div>
    <div class="card how"><h3>${t('howComplaints')}</h3><div class="steps">${['submitted', 'ack', 'progress', 'resolved'].map((s, i) => `<div class="step"><b>${num(i + 1)}</b><p><strong>${t('st_' + s)}</strong><br>${t('stD_' + s)}</p></div>`).join('')}</div></div>
  </div></section>`;
};

ROUTES['new-complaint'] = () => pageHead(t('reportProblem'), t('newComplaintLead')) + `<section class="band"><div class="wrap narrow">
  <form class="card form" data-form="complaint" id="f-comp">
    <fieldset><legend>${t('category')}</legend><div class="chips">${D.complaintCats.map((c, i) => `<label class="chipbtn radio"><input type="radio" name="cat" value="${c.id}" ${i === 0 ? 'checked' : ''} id="cc-${c.id}"> ${esc(L(c))}</label>`).join('')}</div></fieldset>
    <label for="cp-title">${t('cTitle')}</label><input id="cp-title" name="title" required maxlength="90" placeholder="${t('cTitlePh')}">
    <label for="cp-desc">${t('cDesc')}</label><textarea id="cp-desc" name="desc" rows="4" required></textarea>
    <label for="cp-where">${t('cWhere')}</label><input id="cp-where" name="where" required placeholder="${t('cWherePh')}">
    <label for="cp-photo">${t('cPhoto')}</label><input id="cp-photo" name="photo" type="file" accept="image/*" data-act="photo"><div id="photo-prev"></div>
    <fieldset><legend>${t('whoSees')}</legend>
      <label class="chk"><input type="radio" name="vis" value="public" checked id="cp-pub"> ${t('visPublic')}</label>
      <label class="chk"><input type="radio" name="vis" value="private" id="cp-priv"> ${t('visPrivate')}</label></fieldset>
    <button class="btn">${t('submitComplaint')}</button>
    <p class="muted">${t('urgentNote')} <a href="#contacts">${t('subContacts')}</a></p>
  </form></div></section>`;

ROUTES['complaint-*'] = id => {
  const c = S.complaints.find(x => x.id === id); if (!c) return pageHead(t('notFound'));
  const order = ['submitted', 'ack', 'progress', 'resolved']; const at = Math.max(0, order.indexOf(c.status === 'closed' ? 'resolved' : c.status));
  return pageHead(esc(c.title), `<code>${c.id}</code> · ${esc(catName(D.complaintCats, c.cat))} · ${esc(c.where)}`) + `<section class="band"><div class="wrap grid2 wide-l">
    <div>
      <ol class="stepper">${order.map((s, i) => `<li class="${i <= at ? 'done' : ''} ${i === at ? 'cur' : ''}"><span>${i < at || (i === at && s === 'resolved') ? icon('check') : num(i + 1)}</span>${t('st_' + s)}</li>`).join('')}</ol>
      <p class="lead">${esc(c.desc)}</p>
      ${c.photo ? `<img src="${c.photo}" alt="${t('cPhoto')}" class="cphoto">` : ''}
      <h2>${t('updates')}</h2>
      <ol class="log">${c.log.map(([d, s, note]) => `<li><b>${t('st_' + s)}</b> · <small>${fd(d)}</small>${note ? `<p>${esc(note)}</p>` : ''}</li>`).join('')}</ol>
      ${c.status === 'resolved' && c.mine ? `<div class="card"><h3>${t('rateH')}</h3><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-act="rate" data-id="${c.id}" data-n="${n}" class="${(c.rating || 0) >= n ? 'on' : ''}" aria-label="${n}">★</button>`).join('')}</div><button class="btn small ghost" data-act="reopen" data-id="${c.id}">${t('reopen')}</button></div>` : ''}
      <form class="form" data-form="ccomment" data-id="${c.id}" id="f-cc"><label for="cc-text">${t('addUpdate')}</label><textarea id="cc-text" name="text" rows="2" required></textarea><button class="btn small">${t('post')}</button></form>
    </div>
    <aside class="card side">
      <p>${statusPill(c.status)}</p>
      <p class="muted">${t('raisedOn', { d: fd(c.date) })}</p>
      <p class="muted">${c.public ? t('visPublicShort') : t('visPrivateShort')}</p>
      ${c.public ? `<button class="btn ghost full ${c.voted ? 'on' : ''}" data-act="metoo" data-id="${c.id}" aria-pressed="${!!c.voted}">${icon('plus')} ${t('meToo')} · ${num(c.votes)}</button>` : ''}
      <p class="muted">${t('assignedTo')}</p>
    </aside></div></section>`;
};

ROUTES.discussion = () => {
  const q = S.fq.toLowerCase();
  const list = S.threads.filter(th => !S.hidden.includes(th.id) && (S.fCat === 'all' || th.cat === S.fCat) && (!q || (th.title + th.body).toLowerCase().includes(q)))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date));
  return pageHead(t('subDiscussion'), t('discLead'), `<button class="btn light small" data-act="newthread">${icon('plus')} ${t('newThread')}</button>`) + `<section class="band"><div class="wrap">
    <div class="toolbar"><div class="chips">${[{ id: 'all', en: 'All', bn: 'সব', hi: 'सभी' }, ...D.forumCats].map(c => `<button class="chipbtn ${S.fCat === c.id ? 'on' : ''}" data-act="fcat" data-v="${c.id}">${esc(L(c))}</button>`).join('')}</div>
      <input type="search" id="f-search" placeholder="${t('searchPh')}" value="${esc(S.fq)}" aria-label="${t('searchPh')}"></div>
    <div class="tlist">${list.map(th => `<a class="tcard" href="#thread-${th.id}"><span class="av">${initials(th.by)}</span><span><b>${th.pinned ? icon('pin') + ' ' : ''}${esc(th.title)}</b><small>${esc(th.by)} · ${esc(catName(D.forumCats, th.cat))} · ${fd(th.date)}</small></span><span class="tc-n">${icon('chat')} ${num(th.replies.length)}<br>${icon('heart')} ${num(th.likes)}</span></a>`).join('') || `<p class="muted">${t('nothingHere')}</p>`}</div>
    <p class="muted">${t('discRules')} <a href="#coc">${t('subCoc')}</a></p>
  </div></section>`;
};

ROUTES['thread-*'] = id => {
  const th = S.threads.find(x => x.id === id); if (!th) return pageHead(t('notFound'));
  return pageHead(esc(th.title), `${esc(th.by)} · ${esc(catName(D.forumCats, th.cat))} · ${fd(th.date)}`) + `<section class="band"><div class="wrap narrow">
    <article class="post"><p>${esc(th.body)}</p><div class="row"><button class="chipbtn ${th.liked ? 'on' : ''}" data-act="like" data-id="${th.id}">${icon('heart')} ${num(th.likes)}</button><button class="chipbtn" data-act="report" data-id="${th.id}">${icon('flag')} ${t('report')}</button></div></article>
    <h2>${t('repliesN', { n: num(th.replies.length) })}</h2>
    ${th.replies.map((r, i) => `<article class="post reply"><span class="av">${initials(r.by)}</span><div><b>${esc(r.by)}</b> <small class="muted">${fd(r.date)}</small><p>${esc(r.text)}</p><button class="chipbtn ${r.liked ? 'on' : ''}" data-act="like" data-id="${th.id}" data-r="${i}">${icon('heart')} ${num(r.likes)}</button></div></article>`).join('')}
    <form class="form card" data-form="reply" data-id="${th.id}" id="f-reply"><label for="rp-text">${t('yourReply')}</label><textarea id="rp-text" name="text" rows="3" required></textarea><button class="btn">${t('post')}</button></form>
    <a href="#discussion">← ${t('subDiscussion')}</a></div></section>`;
};

/* ---- Media ---- */
ROUTES.media = () => pageHead(t('mediaTitle'), t('mediaLead')) + `<section class="band"><div class="wrap grid2">
  <a class="bigtile" href="#gallery">${icon('media')}<b>${t('subGallery')}</b><span>${t('mediaGalleryD')}</span></a>
  <a class="bigtile" href="#magazine">${icon('chat')}<b>${t('subMagazine')}</b><span>${t('mediaMagD')}</span></a>
  <a class="bigtile" href="#social">${icon('share')}<b>${t('subSocial')}</b><span>${t('mediaSocialD')}</span></a>
  <a class="bigtile" href="#contacts">${icon('phone')}<b>${t('subContacts')}</b><span>${t('mediaContactsD')}</span></a>
</div></section>`;

ROUTES.social = () => pageHead(t('subSocial'), t('socialLead')) + `<section class="band"><div class="wrap">
  <div class="grid2">${D.social.map(s => `<div class="card social ${s.net.toLowerCase()}"><div class="so-h"><span class="so-ic">${s.net[0]}</span><span><b>${s.net}</b><small>${esc(s.handle)}</small></span><span class="muted">${s.when}</span></div><p>${esc(s.text)}</p><button class="btn small ghost" data-act="follow" data-n="${s.net}">${t('follow')}</button></div>`).join('')}</div>
  ${sample('sampleSocial')}</div></section>`;

ROUTES.magazine = () => pageHead(t('subMagazine'), t('magLead')) + `<section class="band"><div class="wrap">
  <div class="maggrid">${D.magazine.map((m, i) => `<a class="mag" href="#issue-${m.id}">${A.cover(esc(m.issue), m.year, i === 1 ? 3 : i)}<b>${esc(L(m.title))}</b><small>${t('pagesN', { n: num(m.pages) })}</small></a>`).join('')}</div>
  ${loggedIn() ? `<form class="card form" data-form="article" id="f-art"><h3>${t('submitArticle')}</h3><p class="muted">${t('submitArticleP')}</p>
    <label for="ar-title">${t('cTitle')}</label><input id="ar-title" name="title" required>
    <label for="ar-kind">${t('kind')}</label><select id="ar-kind" name="kind"><option>${t('kStory')}</option><option>${t('kPoem')}</option><option>${t('kDrawing')}</option><option>${t('kRecipe')}</option><option>${t('kMemoir')}</option></select>
    <label for="ar-file">${t('attachFile')}</label><input id="ar-file" name="file" type="file">
    <button class="btn">${t('send')}</button></form>` : ''}
</div></section>`;

ROUTES['issue-*'] = id => {
  const m = D.magazine.find(x => x.id === id); if (!m) return pageHead(t('notFound'));
  const i = D.magazine.indexOf(m);
  return pageHead(esc(L(m.title)), t('pagesN', { n: num(m.pages) })) + `<section class="band"><div class="wrap">
    <div class="reader" id="reader" tabindex="0" aria-label="${t('reader')}">
      <div class="page cover-p">${A.cover(esc(m.issue), m.year, i === 1 ? 3 : i)}</div>
      <div class="page"><h3>${t('contents')}</h3><ol>${m.toc.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
      ${m.toc.slice(0, 4).map((x, k) => `<div class="page"><h3>${esc(x)}</h3><p>${t('readerFiller')}</p><div class="pg-art">${A.tile(['flower', 'house', 'lotus', 'dhak'][k], k + 1, k)}</div><small class="muted">${num(k * 6 + 3)}</small></div>`).join('')}
    </div>
    <div class="row center"><button class="btn ghost" data-act="page" data-d="-1">← ${t('prev')}</button><button class="btn ghost" data-act="page" data-d="1">${t('next')} →</button><button class="btn ghost" data-act="pdf">${icon('download')} PDF</button></div>
    ${sample()}</div></section>`;
};

ROUTES.gallery = () => pageHead(t('subGallery'), t('galleryLead')) + `<section class="band"><div class="wrap">
  <div class="agrid">${D.albums.map((a, i) => `<a class="album" href="#album-${a.id}">${A.tile(a.motif, a.hue, i)}<b>${esc(L(a.title))}</b><small>${t('photosN', { n: num(a.count) })}</small></a>`).join('')}</div>
  ${sample('sampleArt')}</div></section>`;

ROUTES['album-*'] = id => {
  const a = D.albums.find(x => x.id === id); if (!a) return pageHead(t('notFound'));
  return pageHead(esc(L(a.title)), t('photosN', { n: num(a.count) }), loggedIn() ? `<label class="btn light small" for="up-photos">${icon('plus')} ${t('uploadPhotos')}</label><input id="up-photos" type="file" accept="image/*" multiple hidden data-act="upload">` : '') + `<section class="band"><div class="wrap">
    <div class="pgal">${Array.from({ length: a.count }, (_, i) => `<button class="ph" data-act="lightbox" data-a="${a.id}" data-i="${i}" aria-label="${t('photo')} ${i + 1}">${A.tile(a.motif, (a.hue + (i % 3 === 2 ? 1 : 0)), i + 1)}</button>`).join('')}</div>
    <a href="#gallery">← ${t('subGallery')}</a></div></section>`;
};

ROUTES.contacts = () => pageHead(t('subContacts'), t('contactsLead')) + `<section class="band"><div class="wrap">
  <h2>${t('emergency')}</h2>
  <div class="egrid">${D.contacts.emergency.map(([n, l]) => `<a class="ecard" href="tel:${n}">${icon('phone')}<b>${n}</b><span>${esc(L(l))}</span></a>`).join('')}</div>
  <div class="grid3 cgroups">
    <div class="card"><h3>${t('localServicesH')}</h3>${D.contacts.local.map(([n, k]) => `<div class="crow"><span><b>${esc(L(n))}</b><small>${esc(L(k))}</small></span><span class="muted">${t('toAdd')}</span></div>`).join('')}</div>
    <div class="card"><h3>${t('committeeContactsH')}</h3>${D.contacts.committee.map(([r, p]) => `<div class="crow"><span><b>${esc(r)}</b></span>${loggedIn() ? `<a href="tel:${p.replace(/\s/g, '')}">${p}</a>` : `<span class="muted">${icon('lock')}</span>`}</div>`).join('')}</div>
    <div class="card"><h3>${t('tradesH')}</h3>${D.contacts.services.map(([r, p]) => `<div class="crow"><span><b>${esc(r)}</b></span>${loggedIn() ? `<a href="tel:${p.replace(/\s/g, '')}">${p}</a>` : `<span class="muted">${icon('lock')}</span>`}</div>`).join('')}</div>
  </div>
  <p class="sample">${t('contactsNote')}</p>
  ${loggedIn() ? `<button class="btn ghost" data-act="suggestcontact">${t('suggestContact')}</button>` : ''}
</div></section>`;

/* ---- My BBCA ---- */
ROUTES.my = () => {
  const u = S.user; const next = upcoming()[0]; const mine = S.complaints.filter(c => c.mine);
  const unreadAnn = S.ann.filter(n => !S.readAnn.includes(n.id));
  return `<section class="band myhead"><div class="wrap"><p class="kicker">${t('navMy')}</p><h1>${t('hello', { n: esc(u.name.split(' ')[0]) })}</h1>
    <p class="lead">${esc(u.house)} · ${t('memberNo', { n: u.member })} · <span class="pill st-resolved">${t('memberActive')}</span></p></div></section>
  <section class="band"><div class="wrap dash">
    <div class="card"><h3>${t('nextUp')}</h3>${next ? evCard(next) : ''}<a class="more" href="#events">${t('allEvents')} →</a></div>
    <div class="card"><h3>${t('subNotices')} <span class="pill">${num(unreadAnn.length)}</span></h3><div class="stack-list">${S.ann.slice(0, 3).map(annCard).join('')}</div></div>
    <div class="card"><h3>${t('myComplaints')}</h3>${mine.map(c => `<a class="crow" href="#complaint-${c.id}"><span><b>${esc(c.title)}</b><small>${c.id}</small></span>${statusPill(c.status)}</a>`).join('') || `<p class="muted">${t('noComplaints')}</p>`}<a class="more" href="#new-complaint">${t('reportProblem')} →</a></div>
    <div class="card"><h3>${t('duesH')}</h3>${S.dues.map(d => `<div class="crow"><span><b>${esc(d.what)}</b><small>${t('dueBy', { d: fd(d.due) })}</small></span><button class="btn small" data-act="pay" data-what="${esc(d.what)}" data-amt="${d.amt}" data-due="${d.id}">${money(d.amt)}</button></div>`).join('') || `<p class="ok">${icon('check')} ${t('allPaid')}</p>`}<a class="more" href="#membership">${t('subMembership')} →</a></div>
    <div class="card span2"><h3>${t('quickActions')}</h3><div class="row">
      <a class="btn ghost" href="#new-complaint">${icon('shield')} ${t('reportProblem')}</a>
      <button class="btn ghost" data-act="newthread">${icon('chat')} ${t('newThread')}</button>
      <a class="btn ghost" href="#pujo">${icon('cal')} ${t('bhogH')}</a>
      <a class="btn ghost" href="#alerts">${icon('bell')} ${t('subAlerts')}</a></div></div>
  </div></section>`;
};

ROUTES.membership = () => pageHead(t('subMembership'), t('membershipLead')) + `<section class="band"><div class="wrap grid2">
  <div class="card mcard">${A.badge(72)}<div><b>${esc(S.user.name)}</b><small>${t('memberNo', { n: S.user.member })}</small><small>${esc(S.user.house)} · ${t(S.user.type === 'Tenant' ? 'tenant' : 'owner')}</small><span class="pill st-resolved">${t('memberActive')}</span></div></div>
  <div class="card"><h3>${t('duesH')}</h3>${S.dues.map(d => `<div class="crow"><span><b>${esc(d.what)}</b><small>${t('dueBy', { d: fd(d.due) })}</small></span><button class="btn small" data-act="pay" data-what="${esc(d.what)}" data-amt="${d.amt}" data-due="${d.id}">${t('pay')} ${money(d.amt)}</button></div>`).join('') || `<p class="ok">${icon('check')} ${t('allPaid')}</p>`}</div>
  <div class="card span2"><h3>${t('receipts')}</h3><div class="scroll"><table class="tbl"><thead><tr><th>${t('receiptNo')}</th><th>${t('forWhat')}</th><th>${t('amount')}</th><th>${t('date')}</th><th></th></tr></thead><tbody>
    ${S.paid.map(p => `<tr><td><code>${p.id}</code></td><td>${esc(p.what)}</td><td>${money(p.amt)}</td><td>${fd(p.date)}</td><td><button class="btn small ghost" data-act="receipt" data-id="${p.id}">${t('view')}</button></td></tr>`).join('')}</tbody></table></div></div>
</div>${sample('samplePay')}</section>`;

ROUTES.alerts = () => {
  const P = S.prefs; const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  return pageHead(t('subAlerts'), t('alertsLead')) + `<section class="band"><div class="wrap grid2">
    <div class="card"><h3>${t('channels')}</h3>${['push', 'email', 'whatsapp', 'sms'].map(k => `<label class="switch"><span><b>${t('ch_' + k)}</b><small>${t('chD_' + k)}</small></span><input type="checkbox" role="switch" id="ch-${k}" data-act="pref" data-g="ch" data-k="${k}" ${P.ch[k] ? 'checked' : ''}></label>`).join('')}
      <p class="muted">${t('pushStatus')}: <b>${t('perm_' + perm)}</b></p>
      <div class="row"><button class="btn small" data-act="enablepush">${t('enablePush')}</button><button class="btn small ghost" data-act="testpush">${t('testPush')}</button></div></div>
    <div class="card"><h3>${t('topics')}</h3>${Object.keys(P.topics).map(k => `<label class="switch"><span><b>${t('acat_' + k)}</b></span><input type="checkbox" role="switch" id="tp-${k}" data-act="pref" data-g="topics" data-k="${k}" ${P.topics[k] ? 'checked' : ''}></label>`).join('')}
      <label class="switch"><span><b>${t('quietHours')}</b><small>${t('quietD')}</small></span><input type="checkbox" role="switch" id="pf-quiet" data-act="pref" data-g="" data-k="quiet" ${P.quiet ? 'checked' : ''}></label></div>
  </div></section>`;
};

ROUTES.profile = () => pageHead(t('subProfile'), t('profileLead')) + `<section class="band"><div class="wrap narrow">
  <form class="card form" data-form="profile" id="f-prof">
    <label for="pr-name">${t('fullName')}</label><input id="pr-name" name="name" value="${esc(S.user.name)}">
    <label for="pr-house">${t('houseNo')}</label><input id="pr-house" name="house" value="${esc(S.user.house)}">
    <div class="two"><div><label for="pr-phone">${t('phoneLabel')}</label><input id="pr-phone" name="phone" value="${esc(S.user.phone)}"></div><div><label for="pr-email">${t('emailLabel')}</label><input id="pr-email" name="email" value="${esc(S.user.email)}"></div></div>
    <label class="switch"><span><b>${t('directory')}</b><small>${t('directoryD')}</small></span><input type="checkbox" role="switch" id="pr-dir" data-act="pref" data-g="" data-k="directory" ${S.prefs.directory ? 'checked' : ''}></label>
    <button class="btn">${t('saveChanges')}</button>
  </form>
  <div class="card"><h3>${t('privacyH')}</h3><p>${t('privacyP')}</p><div class="row"><button class="btn small ghost" data-act="mydata">${t('downloadMyData')}</button><button class="btn small ghost" data-act="logout">${t('logout')}</button></div></div>
</div></section>`;

/* ---- Committee admin ---- */
ROUTES.admin = () => {
  const tabs = ['overview', 'approvals', 'complaints', 'compose', 'event', 'moderation', 'outbox'];
  const T = S.adminTab;
  const openC = S.complaints.filter(c => !['resolved', 'closed'].includes(c.status));
  let body = '';
  if (T === 'overview') body = `<div class="kpis">${[
      ['kMembers', 186], ['kApp', 142], ['kPush', 118], ['kPending', S.regs.length], ['kOpen', openC.length], ['kRsvp', 64 + Object.keys(S.rsvp).length]
    ].map(([k, n]) => `<div class="kpi"><b>${num(n)}</b><span>${t(k)}</span></div>`).join('')}</div>${sample('sampleKpi')}
    <div class="grid2"><div class="card"><h3>${t('needsAttention')}</h3>
      ${S.regs.length ? `<button class="crow linkrow" data-act="admintab" data-tab="approvals"><span><b>${t('kPending')}</b></span><span class="pill">${num(S.regs.length)}</span></button>` : ''}
      ${openC.map(c => `<a class="crow" href="#complaint-${c.id}"><span><b>${esc(c.title)}</b><small>${c.id}</small></span>${statusPill(c.status)}</a>`).join('')}
      ${S.reported.length ? `<button class="crow linkrow" data-act="admintab" data-tab="moderation"><span><b>${t('reportedPosts')}</b></span><span class="pill">${num(S.reported.length)}</span></button>` : ''}</div>
      <div class="card"><h3>${t('quickActions')}</h3><div class="col"><button class="btn" data-act="admintab" data-tab="compose">${icon('bell')} ${t('newAnnouncement')}</button><button class="btn ghost" data-act="admintab" data-tab="event">${icon('cal')} ${t('createEvent')}</button><button class="btn ghost" data-act="pdf">${icon('download')} ${t('uploadDoc')}</button></div></div></div>`;
  if (T === 'approvals') body = `<div class="stack-list">${S.regs.map(r => `<div class="card crow"><span><b>${esc(r.name)}</b><small>${esc(r.house)} · ${esc(r.type)} · ${fd(r.date)}</small></span><span class="row"><button class="btn small" data-act="approve" data-id="${r.id}">${t('approve')}</button><button class="btn small ghost" data-act="reject" data-id="${r.id}">${t('reject')}</button></span></div>`).join('') || `<p class="muted">${t('noPending')}</p>`}</div><p class="muted">${t('approveNote')}</p>`;
  if (T === 'complaints') body = `<div class="kanban">${['submitted', 'ack', 'progress', 'resolved'].map(s => `<div class="kcol"><h3>${t('st_' + s)} <span class="pill">${num(S.complaints.filter(c => c.status === s).length)}</span></h3>
      ${S.complaints.filter(c => c.status === s).map(c => `<div class="kcard"><code>${c.id}</code><b>${esc(c.title)}</b><small>${esc(catName(D.complaintCats, c.cat))} · ${c.public ? t('visPublicShort') : t('visPrivateShort')}</small>
        <form class="form" data-form="cstatus" data-id="${c.id}" id="f-cs-${c.id}"><label for="cs-${c.id}">${t('moveTo')}</label><select id="cs-${c.id}" name="status">${['submitted', 'ack', 'progress', 'resolved', 'closed'].map(x => `<option value="${x}" ${x === c.status ? 'selected' : ''}>${t('st_' + x)}</option>`).join('')}</select>
        <label for="csn-${c.id}">${t('noteToResident')}</label><input id="csn-${c.id}" name="note"><button class="btn small">${t('updateNotify')}</button></form></div>`).join('')}</div>`).join('')}</div>`;
  if (T === 'compose') body = `<form class="card form" data-form="announce" id="f-ann">
      <label for="an-title">${t('cTitle')}</label><input id="an-title" name="title" required>
      <label for="an-body">${t('message')}</label><textarea id="an-body" name="body" rows="4" required></textarea>
      <div class="two"><div><label for="an-cat">${t('category')}</label><select id="an-cat" name="cat">${['official', 'event', 'civic', 'payment'].map(k => `<option value="${k}">${t('acat_' + k)}</option>`).join('')}</select></div>
      <div><label for="an-aud">${t('audience')}</label><select id="an-aud" name="aud"><option>${t('audAll')}</option><option>${t('audCommittee')}</option>${[1, 2, 3, 4, 5].map(n => `<option>${t('laneN', { n: num(n) })}</option>`).join('')}</select></div></div>
      <fieldset><legend>${t('sendVia')}</legend><div class="chips">${['push', 'email', 'whatsapp', 'sms'].map(k => `<label class="chipbtn radio"><input type="checkbox" name="ch" value="${k}" ${k !== 'sms' ? 'checked' : ''} id="an-${k}"> ${t('ch_' + k)}</label>`).join('')}</div></fieldset>
      <label class="chk"><input type="checkbox" name="pin" id="an-pin"> ${t('pinIt')}</label>
      <label class="chk"><input type="checkbox" name="tr" checked id="an-tr"> ${t('autoTranslate')}</label>
      <button class="btn">${icon('bell')} ${t('publishSend')}</button></form>`;
  if (T === 'event') body = `<form class="card form" data-form="newevent" id="f-ev">
      <label for="ev-title">${t('cTitle')}</label><input id="ev-title" name="title" required>
      <div class="two"><div><label for="ev-type">${t('type')}</label><select id="ev-type" name="type"><option value="cultural">${t('type_cultural')}</option><option value="official">${t('type_official')}</option></select></div>
      <div><label for="ev-venue">${t('venue')}</label><input id="ev-venue" name="venue" value="${t('venueHall')}"></div></div>
      <div class="two"><div><label for="ev-date">${t('date')}</label><input id="ev-date" name="date" type="date" required value="${ymd(new Date(today().getTime() + 10 * 864e5))}"></div>
      <div><label for="ev-time">${t('time')}</label><input id="ev-time" name="time" type="time" value="18:00" required></div></div>
      <label for="ev-desc">${t('cDesc')}</label><textarea id="ev-desc" name="desc" rows="3"></textarea>
      <label class="chk"><input type="checkbox" name="notify" checked id="ev-notify"> ${t('notifyResidents')}</label>
      <button class="btn">${t('createEvent')}</button></form>`;
  if (T === 'moderation') body = `<div class="stack-list">${S.reported.map(id => { const th = S.threads.find(x => x.id === id); return th ? `<div class="card crow"><span><b>${esc(th.title)}</b><small>${esc(th.by)} · ${S.hidden.includes(id) ? t('hiddenState') : t('visibleState')}</small></span><span class="row"><button class="btn small" data-act="hide" data-id="${id}">${S.hidden.includes(id) ? t('restore') : t('hide')}</button><button class="btn small ghost" data-act="dismiss" data-id="${id}">${t('dismiss')}</button></span></div>` : ''; }).join('') || `<p class="muted">${t('noReports')}</p>`}</div>`;
  if (T === 'outbox') body = `<div class="scroll"><table class="tbl"><thead><tr><th>${t('sentAt')}</th><th>${t('message')}</th><th>${t('audience')}</th><th>${t('delivery')}</th><th></th></tr></thead><tbody>
      ${S.outbox.map(o => `<tr><td>${fdt(o.date)}</td><td>${esc(o.title)}</td><td>${esc(o.aud)}</td><td class="deliv">${Object.entries(o.ch).filter(([, n]) => n).map(([k, n]) => `<span>${t('ch_' + k)} ${num(n)}</span>`).join('')}</td><td><button class="btn small ghost" data-act="emailprev" data-id="${o.id}">${t('previewEmail')}</button></td></tr>`).join('')}</tbody></table></div>`;
  return `<section class="band myhead admin"><div class="wrap"><p class="kicker">${t('navAdmin')}</p><h1>${t('adminTitle')}</h1><p class="lead">${t('adminLead', { n: esc(S.user.name), p: esc(S.user.post || '') })}</p></div></section>
  <nav class="subnav band-x scroll">${tabs.map(k => `<button data-act="admintab" data-tab="${k}" class="${T === k ? 'on' : ''}">${t('at_' + k)}</button>`).join('')}</nav>
  <section class="band"><div class="wrap">${body}</div></section>`;
};

/* ================= ACTIONS ================= */
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
const setRole = r => {
  S.role = r;
  S.user = r === 'resident' ? clone(DEMO_RESIDENT) : r === 'committee' ? clone(DEMO_COMMITTEE) : null;
  save(); render(); toast(t('nowViewing', { r: t('role_' + r) }));
};
const ics = e => {
  const d = (s, tm) => s.replace(/-/g, '') + 'T' + tm.replace(':', '') + '00';
  const endD = e.endDate || e.date;
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BBCA//Demo//EN', 'BEGIN:VEVENT', `UID:${e.id}@bbca.demo`, `DTSTART;TZID=Asia/Kolkata:${d(e.date, e.time)}`, `DTEND;TZID=Asia/Kolkata:${d(endD, e.end)}`,
    `SUMMARY:${L(e.title)}`, `LOCATION:${L(e.venue)}, Basanta Bihar, Belghoria`, `DESCRIPTION:${L(e.desc)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = e.id + '.ics';
    document.body.append(a); a.click(); a.remove(); toast(t('calSaved'));
  } catch { toast(t('calFail')); }
};
const payModal = (what, amt, due) => modal(`<h2>${t('payTitle')}</h2><p class="big">${money(amt)}</p><p>${esc(what)}</p>
  <div class="upi"><div class="qr">${Array.from({ length: 49 }, (_, i) => `<i class="${(i * 7 + i % 5) % 3 ? '' : 'on'}"></i>`).join('')}</div>
  <div><p><b>${t('upiTo')}</b> bbca@upi</p><p class="muted">${t('upiNote')}</p></div></div>
  <p class="sample">${t('payDemo')}</p>
  <div class="row"><button class="btn" data-act="paid" data-what="${esc(what)}" data-amt="${amt}" data-due="${due || ''}">${t('markPaid')}</button><button class="btn ghost" data-act="close">${t('cancel')}</button></div>`);

const ACT = {
  role: el => setRole(el.dataset.r),
  reset: () => { const keep = S.lang; S = fresh(); S.lang = keep; save(); go('home'); toast(t('demoReset')); },
  lang: el => { S.lang = el.dataset.l; save(); render(); },
  drawer: () => $('#drawer').classList.toggle('open'),
  close: closeModal,
  logout: () => setRole('visitor'),
  bell: () => {
    modal(`<h2>${t('notifications')}</h2><div class="stack-list">${S.notes.map(n => `<a class="note ${n.read ? '' : 'unread'}" href="#${n.link}" data-act="close"><b>${esc(n.t)}</b><span>${esc(n.b)}</span><small>${fdt(n.at)}</small></a>`).join('') || `<p class="muted">${t('nothingHere')}</p>`}</div>
      <div class="row"><a class="btn small ghost" href="#alerts" data-act="close">${t('subAlerts')}</a></div>`);
    S.notes.forEach(n => n.read = true); save(); chrome();
  },
  person: el => { const p = D.eminent.find(x => x.id === el.dataset.id); modal(`<h2>${esc(p.name)}</h2><p class="tag cultural">${esc(L(p.field))}</p><p class="lead">${esc(L(p.bio))}</p>${sample('sampleEminent')}<button class="btn" data-act="close">${t('close')}</button>`); },
  nominate: () => modal(`<h2>${t('nominate')}</h2><form class="form" data-form="nominate" id="f-nom"><label for="nm-name">${t('fullName')}</label><input id="nm-name" name="name" required><label for="nm-why">${t('nominateWhy')}</label><textarea id="nm-why" name="why" rows="3" required></textarea><button class="btn">${t('send')}</button></form>`),
  compare: el => el.previousElementSibling.previousElementSibling.style.setProperty('--x', el.value + '%'),
  cal: el => { const base = S.cal || ymd(today()).slice(0, 7); const [y, m] = base.split('-').map(Number); const d = new Date(y, m - 1 + Number(el.dataset.d), 1); S.cal = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; save(); render(); },
  evf: el => { S.evFilter = el.dataset.v; save(); render(); },
  evv: el => { S.evView = el.dataset.v; save(); render(); },
  rsvp: el => {
    if (!loggedIn()) return go('login');
    const id = el.dataset.e; S.rsvp[id] = { s: el.dataset.s, g: S.rsvp[id]?.g || 0 }; save(); render();
    toast(t('rsvpSaved', { s: t('rsvp_' + el.dataset.s) }));
    if (el.dataset.s === 'yes') notify(t('rsvpNoteT'), L(events().find(e => e.id === id).title), 'event-' + id, 'event');
  },
  vol: el => {
    if (!loggedIn()) return go('login');
    const id = el.dataset.e, v = el.dataset.v, list = S.vol[id] || (S.vol[id] = []);
    const i = list.indexOf(v); i < 0 ? list.push(v) : list.splice(i, 1); save(); render();
    toast(i < 0 ? t('volAdded', { v }) : t('volRemoved', { v }));
  },
  ics: el => ics(events().find(e => e.id === el.dataset.e)),
  sharelink: async el => {
    const url = location.href.split('#')[0] + '#' + el.dataset.h;
    try { await navigator.clipboard.writeText(url); toast(t('linkCopied')); } catch { modal(`<h2>${t('shareLink')}</h2><p><code>${esc(url)}</code></p><button class="btn" data-act="close">${t('close')}</button>`); }
  },
  pday: el => { S.pujoDay = Number(el.dataset.i); save(); render(); },
  bhog: el => { const k = el.dataset.k; S.bhog[k] = Math.max(0, Math.min(10, (S.bhog[k] || 0) + Number(el.dataset.d))); save(); render(); },
  bhogbook: () => {
    const n = Object.values(S.bhog).reduce((a, b) => a + b, 0);
    if (!n) return toast(t('bhogNone'));
    const code = 'BHOG-' + String(1000 + Math.floor(Math.random() * 9000));
    modal(`<h2>${t('bhogBooked')}</h2><div class="coupon"><b>${code}</b><span>${t('platesN', { n: num(n) })}</span>${D.pujoDays.slice(1, 4).map((d, i) => S.bhog[i] ? `<small>${esc(L(d.day))}: ${num(S.bhog[i])}</small>` : '').join('')}</div><p class="muted">${t('bhogShow')}</p><button class="btn" data-act="close">${t('close')}</button>`);
    notify(t('bhogBooked'), code + ' · ' + t('platesN', { n: num(n) }), 'pujo', 'event');
  },
  pay: el => { if (!loggedIn()) return go('login'); payModal(el.dataset.what, Number(el.dataset.amt), el.dataset.due); },
  paid: el => {
    const id = 'RCPT-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9000) + 1000);
    S.paid.unshift({ id, what: el.dataset.what, amt: Number(el.dataset.amt), date: ymd(today()), status: 'paid' });
    if (el.dataset.due) S.dues = S.dues.filter(d => d.id !== el.dataset.due);
    save(); closeModal(); render(); toast(t('paymentDone'));
    notify(t('receiptReady'), `${id} · ${money(Number(el.dataset.amt))}`, 'membership', 'payment');
  },
  receipt: el => { const p = S.paid.find(x => x.id === el.dataset.id); modal(`<div class="receipt">${A.badge(96, 'login-badge')}<h2>${t('receipt')}</h2><p><code>${p.id}</code></p><p>${t('receivedFrom')} <b>${esc(S.user.name)}</b>, ${esc(S.user.house)}</p><p>${esc(p.what)}</p><p class="big">${money(p.amt)}</p><p class="muted">${fd(p.date)} · ${t('orgName')}</p></div><p class="sample">${t('samplePay')}</p><button class="btn" data-act="close">${t('close')}</button>`); },
  pdf: () => toast(t('pdfDemo')),
  ctab: el => { S.cTab = el.dataset.v; save(); render(); },
  photo: () => {},
  metoo: el => { const c = S.complaints.find(x => x.id === el.dataset.id); c.voted = !c.voted; c.votes += c.voted ? 1 : -1; save(); render(); },
  rate: el => { const c = S.complaints.find(x => x.id === el.dataset.id); c.rating = Number(el.dataset.n); save(); render(); toast(t('thanksRating')); },
  reopen: el => { const c = S.complaints.find(x => x.id === el.dataset.id); c.status = 'submitted'; c.log.push([ymd(today()), 'submitted', t('reopenedNote')]); save(); render(); },
  fcat: el => { S.fCat = el.dataset.v; save(); render(); },
  newthread: () => {
    if (!loggedIn()) return go('login');
    modal(`<h2>${t('newThread')}</h2><form class="form" data-form="thread" id="f-thread">
      <label for="th-cat">${t('category')}</label><select id="th-cat" name="cat">${D.forumCats.map(c => `<option value="${c.id}">${esc(L(c))}</option>`).join('')}</select>
      <label for="th-title">${t('cTitle')}</label><input id="th-title" name="title" required maxlength="100">
      <label for="th-body">${t('message')}</label><textarea id="th-body" name="body" rows="4" required></textarea>
      <label class="chk"><input type="checkbox" required name="coc" id="th-coc"> ${t('agreeCoc')}</label>
      <button class="btn">${t('post')}</button></form>`);
  },
  like: el => { const th = S.threads.find(x => x.id === el.dataset.id); const o = el.dataset.r != null ? th.replies[Number(el.dataset.r)] : th; o.liked = !o.liked; o.likes += o.liked ? 1 : -1; save(); render(); },
  report: el => { if (!S.reported.includes(el.dataset.id)) S.reported.push(el.dataset.id); save(); toast(t('reported')); },
  follow: el => toast(t('followDemo', { n: el.dataset.n })),
  page: el => { const r = $('#reader'); r.scrollBy({ left: Number(el.dataset.d) * r.clientWidth, behavior: 'smooth' }); },
  lightbox: el => {
    const a = D.albums.find(x => x.id === el.dataset.a), i = Number(el.dataset.i);
    modal(`<div class="lb">${A.tile(a.motif, a.hue + (i % 3 === 2 ? 1 : 0), i + 1)}</div><p class="center">${esc(L(a.title))} · ${num(i + 1)} / ${num(a.count)}</p>
      <div class="row center"><button class="btn ghost" data-act="lightbox" data-a="${a.id}" data-i="${(i - 1 + a.count) % a.count}">← ${t('prev')}</button><button class="btn ghost" data-act="lightbox" data-a="${a.id}" data-i="${(i + 1) % a.count}">${t('next')} →</button><button class="btn ghost" data-act="close">${t('close')}</button></div>`);
  },
  upload: () => {},
  suggestcontact: () => modal(`<h2>${t('suggestContact')}</h2><form class="form" data-form="nominate" id="f-sc"><label for="sc-name">${t('fullName')}</label><input id="sc-name" name="name" required><label for="sc-why">${t('serviceAndNumber')}</label><textarea id="sc-why" name="why" rows="2" required></textarea><button class="btn">${t('send')}</button></form>`),
  pref: el => {
    const g = el.dataset.g, k = el.dataset.k;
    if (g) S.prefs[g][k] = el.checked; else S.prefs[k] = el.checked;
    save(); toast(t('saved'));
  },
  enablepush: async () => {
    if (!('Notification' in window)) return toast(t('perm_unsupported'));
    try { const p = await Notification.requestPermission(); render(); toast(t('perm_' + p)); } catch { toast(t('perm_unsupported')); }
  },
  testpush: () => { const was = S.prefs.topics.official; S.prefs.topics.official = true; notify(t('testPushT'), t('testPushB'), 'alerts', 'official'); S.prefs.topics.official = was; save(); toast(t('testSent')); },
  mydata: () => modal(`<h2>${t('downloadMyData')}</h2><pre>${esc(JSON.stringify({ profile: S.user, rsvp: S.rsvp, complaints: S.complaints.filter(c => c.mine).map(c => c.id), payments: S.paid.map(p => p.id), prefs: S.prefs }, null, 2))}</pre><button class="btn" data-act="close">${t('close')}</button>`),
  admintab: el => { S.adminTab = el.dataset.tab; save(); go('admin'); },
  approve: el => {
    const r = S.regs.find(x => x.id === el.dataset.id); S.regs = S.regs.filter(x => x.id !== r.id);
    S.outbox.unshift({ id: 'o' + Date.now(), date: nowIso(), title: `Welcome to BBCA, ${r.name}`, aud: r.name, ch: { push: 0, email: 1, whatsapp: 1, sms: 1 } });
    save(); render(); toast(t('approvedT', { n: r.name }));
  },
  reject: el => { const r = S.regs.find(x => x.id === el.dataset.id); S.regs = S.regs.filter(x => x.id !== r.id); save(); render(); toast(t('rejectedT', { n: r.name })); },
  hide: el => { const id = el.dataset.id, i = S.hidden.indexOf(id); i < 0 ? S.hidden.push(id) : S.hidden.splice(i, 1); save(); render(); },
  dismiss: el => { S.reported = S.reported.filter(x => x !== el.dataset.id); save(); render(); },
  emailprev: el => {
    const o = S.outbox.find(x => x.id === el.dataset.id); const n = S.ann.find(a => L(a.title) === o.title || a.title.en === o.title);
    modal(`<div class="email"><div class="em-h"><small>${t('emFrom')}: BBCA &lt;notices@bbca.example&gt;</small><small>${t('emTo')}: ${esc(o.aud)}</small><small>${t('emSubject')}: ${esc(o.title)}</small></div>
      <div class="em-b"><div class="em-brand">${A.badge(56)}<b>${t('orgName')}</b></div><h2>${esc(o.title)}</h2><p>${esc(n ? L(n.body) : t('welcomeEmail'))}</p>
      <p><span class="btn small">${t('openInApp')}</span></p><p class="muted">${t('emFooter')}</p></div></div><button class="btn" data-act="close">${t('close')}</button>`);
  },
  install: async () => {
    if (window.__bip) { window.__bip.prompt(); const r = await window.__bip.userChoice; window.__bip = null; toast(r.outcome === 'accepted' ? t('installed') : t('installLater')); }
    else go('install');
  }
};

/* ================= FORMS ================= */
const FORM = {
  pwlogin: (f, fd) => {
    const u = String(fd.get('user') || '').trim().toLowerCase(), p = String(fd.get('pass') || '');
    const acct = DEMO_ACCOUNTS.find(a => a.u === u && a.p === p);
    if (!acct) { f.querySelector('#pw-pass').value = ''; return toast(t('pwWrong')); }
    S.role = acct.role; S.user = clone(acct.role === 'committee' ? DEMO_COMMITTEE : DEMO_RESIDENT);
    if (acct.role === 'committee') S.adminTab = 'overview';
    save(); toast(t('welcomeBack', { n: S.user.name.split(' ')[0] })); go(acct.role === 'committee' ? 'admin' : 'my');
  },
  otp: (f, fd) => {
    const step = $('#otp-step');
    if (step.hidden) { step.hidden = false; $('#lg-btn').textContent = t('verify'); $('#lg-otp').focus(); toast(t('otpSent')); return; }
    if ((fd.get('otp') || '').trim() !== '123456') return toast(t('otpWrong'));
    S.role = 'resident'; S.user = clone(DEMO_RESIDENT); save(); toast(t('welcomeBack', { n: S.user.name.split(' ')[0] })); go('my');
  },
  register: (f, fd) => {
    const name = fd.get('name'); S.regs.push({ id: 'r' + Date.now(), name, house: `${fd.get('house')}, ${fd.get('lane')}`, type: fd.get('type'), date: ymd(today()) });
    if (fd.get('lang')) S.lang = fd.get('lang');
    save();
    $('#view').innerHTML = pageHead(t('regDoneTitle'), t('regDoneLead', { n: esc(name) })) + `<section class="band"><div class="wrap narrow"><ol class="stepper"><li class="done cur"><span>${icon('check')}</span>${t('regS1')}</li><li><span>${num(2)}</span>${t('regS2')}</li><li><span>${num(3)}</span>${t('regS3')}</li></ol><p class="sample">${t('regDemoTip')}</p><div class="row"><button class="btn" data-act="role" data-r="committee">${t('demoSwitchCommittee')}</button><a class="btn ghost" href="#home">${t('navHome')}</a></div></div></section>`;
    chrome();
  },
  memory: (f, fd) => { S.memories.unshift({ id: 'm' + Date.now(), by: S.user.name, year: fd.get('year') || '—', text: fd.get('text') }); save(); render(); toast(t('memThanks')); },
  perform: (f, fd) => { S.perform.push({ name: fd.get('name'), item: fd.get('item') }); save(); render(); toast(t('performThanks')); notify(t('performH'), `${fd.get('name')} · ${fd.get('item')}`, 'pujo', 'event'); },
  complaint: (f, fd) => {
    const n = 237 + S.complaints.filter(c => c.id.startsWith('BBCA-C-02') && Number(c.id.slice(-4)) >= 237).length;
    const id = 'BBCA-C-' + String(n).padStart(4, '0');
    const c = { id, cat: fd.get('cat'), title: fd.get('title'), desc: fd.get('desc'), where: fd.get('where'), by: 'You', mine: true, public: fd.get('vis') === 'public', votes: 0, status: 'submitted', date: ymd(today()), log: [[ymd(today()), 'submitted', '']] };
    const prev = $('#photo-prev img'); if (prev && prev.src.length < 400000) c.photo = prev.src;
    S.complaints.unshift(c); save(); go('complaint-' + id);
    toast(t('complaintFiled', { id }));
    notify(t('complaintRecvT', { id }), fd.get('title'), 'complaint-' + id, 'complaint');
    setTimeout(() => {
      const x = S.complaints.find(y => y.id === id);
      if (x && x.status === 'submitted') { x.status = 'ack'; x.log.push([ymd(today()), 'ack', t('autoAck')]); save(); notify(t('complaintAckT', { id }), t('autoAck'), 'complaint-' + id, 'complaint'); if (parse().p === id) render(); }
    }, 7000);
  },
  ccomment: (f, fd) => { const c = S.complaints.find(x => x.id === f.dataset.id); c.log.push([ymd(today()), c.status, (isAdmin() ? '' : t('residentSaid') + ' ') + fd.get('text')]); save(); render(); },
  thread: (f, fd) => {
    const id = 't' + Date.now(); S.threads.unshift({ id, cat: fd.get('cat'), title: fd.get('title'), body: fd.get('body'), by: S.user.name, date: ymd(today()), likes: 0, replies: [] });
    save(); closeModal(); go('thread-' + id); toast(t('posted'));
  },
  reply: (f, fd) => { const th = S.threads.find(x => x.id === f.dataset.id); th.replies.push({ by: S.user.name, date: ymd(today()), text: fd.get('text'), likes: 0 }); save(); render(); },
  article: (f) => { f.reset(); toast(t('articleThanks')); },
  nominate: () => { closeModal(); toast(t('sentToCommittee')); },
  profile: (f, fd) => { ['name', 'house', 'phone', 'email'].forEach(k => S.user[k] = fd.get(k)); save(); render(); toast(t('saved')); },
  cstatus: (f, fd) => {
    const c = S.complaints.find(x => x.id === f.dataset.id); const s = fd.get('status'), note = fd.get('note');
    c.status = s; c.log.push([ymd(today()), s, note || '']); save();
    if (c.mine) notify(t('complaintUpdT', { id: c.id, s: t('st_' + s) }), note || c.title, 'complaint-' + c.id, 'complaint');
    S.outbox.unshift({ id: 'o' + Date.now(), date: nowIso(), title: `${c.id}: ${t('st_' + s)}`, aud: c.mine ? S.user.name : 'Complainant', ch: { push: 1, email: 1, whatsapp: 1, sms: 0 } });
    save(); render(); toast(t('statusUpdated'));
  },
  announce: (f, fd) => {
    const ch = fd.getAll('ch'); const title = fd.get('title'), body = fd.get('body');
    const n = { id: 'n' + Date.now(), pinned: !!fd.get('pin'), date: ymd(today()), cat: fd.get('cat'), by: S.user.post || S.user.name, title: { en: title, bn: title, hi: title }, body: { en: body, bn: body, hi: body } };
    S.ann.unshift(n);
    const all = fd.get('aud') === t('audAll'), base = all ? 1 : fd.get('aud') === t('audCommittee') ? 0.09 : 0.2;
    const counts = { push: 118, email: 96, whatsapp: 131, sms: 142 };
    const o = { id: 'o' + Date.now(), date: nowIso(), title, aud: fd.get('aud'), ch: {} };
    ['push', 'email', 'whatsapp', 'sms'].forEach(k => o.ch[k] = ch.includes(k) ? Math.round(counts[k] * base) : 0);
    S.outbox.unshift(o); save();
    if (ch.includes('push')) notify(title, body, 'notice-' + n.id, n.cat);
    modal(`<h2>${t('sentTitle')}</h2><p>${t('sentLead', { a: esc(o.aud) })}</p><div class="deliv big">${Object.entries(o.ch).filter(([, v]) => v).map(([k, v]) => `<span>${t('ch_' + k)}<b>${num(v)}</b></span>`).join('')}</div>
      <p class="sample">${t('sentDemo')}</p><div class="row"><button class="btn" data-act="emailprev" data-id="${o.id}">${t('previewEmail')}</button><a class="btn ghost" href="#notice-${n.id}" data-act="close">${t('viewNotice')}</a></div>`);
    f.reset();
  },
  newevent: (f, fd) => {
    const id = 'ev' + Date.now();
    const v = fd.get('venue'), ttl = fd.get('title'), ds = fd.get('desc') || '';
    const [h, m] = fd.get('time').split(':').map(Number);
    S.extraEvents.push({ id, type: fd.get('type'), date: fd.get('date'), time: fd.get('time'), end: `${String(Math.min(23, h + 2)).padStart(2, '0')}:${String(m).padStart(2, '0')}`, venue: { en: v }, title: { en: ttl }, desc: { en: ds }, volunteer: ['Help on the day'] });
    if (fd.get('notify')) {
      S.outbox.unshift({ id: 'o' + Date.now(), date: nowIso(), title: `New event: ${ttl}`, aud: 'All residents', ch: { push: 118, email: 96, whatsapp: 131, sms: 0 } });
      notify(t('newEventT'), `${ttl} · ${fd.get('date')}`, 'event-' + id, 'event');
    }
    save(); go('event-' + id); toast(t('eventCreated'));
  }
};

/* ================= WIRING ================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (el.tagName !== 'A') e.preventDefault();
  fn(el, e);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.act === 'compare') ACT.compare(el);
  if (el.id === 'f-search') { S.fq = el.value; save(); const pos = el.selectionStart; render(); const n = $('#f-search'); n.focus(); n.setSelectionRange(pos, pos); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.act === 'pref') ACT.pref(el);
  if (el.dataset.act === 'guests') { S.rsvp[el.dataset.e].g = Math.max(0, Math.min(10, Number(el.value) || 0)); save(); toast(t('saved')); }
  if (el.dataset.act === 'photo' && el.files[0]) {
    const r = new FileReader(); r.onload = () => { $('#photo-prev').innerHTML = `<img src="${r.result}" alt="" class="cphoto">`; }; r.readAsDataURL(el.files[0]);
  }
  if (el.dataset.act === 'upload' && el.files.length) toast(t('uploadedN', { n: num(el.files.length) }));
});
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.form) return;
  e.preventDefault(); FORM[f.dataset.form](f, new FormData(f));
});
document.addEventListener('keydown', e => {
  const r = $('#reader'); if (!r || !['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.matches('input,textarea,select')) return;
  r.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * r.clientWidth, behavior: 'smooth' });
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
addEventListener('hashchange', render);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__bip = e; });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.link) location.hash = e.data.link; });
render();
}
