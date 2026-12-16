'use strict';
/* 갈래: 서버 없는 여행 일정표. 여행은 이 브라우저(localStorage)에만 저장됩니다. */
const KEY = 'gallae.trips.v1';
const COLORS = ['#d9432b', '#1f63d6', '#0a7f5a', '#8a45c9', '#b35c00', '#c02672', '#0b7891', '#55606f'];
const CATS = { sight: '볼거리', food: '맛집', cafe: '카페', shop: '쇼핑', stay: '숙소', move: '교통', etc: '기타' };
const ECATS = { food: ['식비', '#ff7a5c'], stay: ['숙박', '#5b8def'], move: ['교통', '#3fb68b'], shop: ['쇼핑', '#ffd84a'], fun: ['관광', '#b98be8'], etc: ['기타', '#a9b4c8'] };
const CURS = { KRW: '원', JPY: '엔', USD: '달러', EUR: '유로', TWD: '대만 달러', HKD: '홍콩 달러', CNY: '위안', THB: '바트', VND: '동', PHP: '페소', SGD: '싱가포르 달러', GBP: '파운드', AUD: '호주 달러' };
const COVERS = { sea: '바다', city: '도시', mountain: '산', night: '밤', spring: '꽃길' };
const PACK = ['여권 또는 신분증', '항공권과 숙소 예약 확인', '여행자 보험', '유심 또는 eSIM', '충전기와 보조배터리', '멀티 어댑터', '상비약', '세면도구', '갈아입을 옷'];
const ICON = {
  sight: '<path d="M3 20h18M5 20V10l7-6 7 6v10M10 20v-6h4v6"/>', food: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-3 0-3-11 0-11z"/>',
  cafe: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1a3 3 0 0 1 0 6h-1M8 3v3M12 3v3"/>', shop: '<path d="M5 8h14l1 13H4zM9 11V7a3 3 0 0 1 6 0v4"/>',
  stay: '<path d="M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 12h.01"/>', move: '<path d="M6 4h12v12H6zM6 11h12M9 20l-2-4M15 20l2-4"/>', etc: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 10h.01"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', share: '<path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  drag: '<path d="M5 9h14M5 15h14"/>', big: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', route: '<path d="M6 19h8a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h8"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ICON.etc}</svg>`;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(36).padStart(2, '0')).join('');
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- 날짜 ---------- */
const DAYMS = 864e5;
const toMs = s => Date.parse(s + 'T00:00:00Z');
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(toMs(s));
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const today = () => { const d = new Date(); return iso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };
const nDays = t => Math.round((toMs(t.end) - toMs(t.start)) / DAYMS) + 1;
const dayIso = (t, i) => iso(toMs(t.start) + i * DAYMS);
const fmt = s => { const d = new Date(toMs(s)); return `${d.getUTCMonth() + 1}.${d.getUTCDate()} ${'일월화수목금토'[d.getUTCDay()]}`; };
const color = d => d < 0 ? '#55606f' : COLORS[d % COLORS.length];
function dday(t) {
  const a = Math.round((toMs(t.start) - toMs(today())) / DAYMS), b = Math.round((toMs(t.end) - toMs(today())) / DAYMS);
  return a > 0 ? `D-${a}` : b >= 0 ? `여행 ${1 - a}일차` : '다녀온 여행';
}

/* ---------- 저장. 링크나 파일로 들어온 값도 여기서 모두 걸러집니다 ---------- */
const str = (v, n) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';
const arr = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];
const numOr = (v, d) => v !== null && v !== '' && Number.isFinite(+v) ? +v : d;
const okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : uid();
/* 같은 번호가 둘이면 끌어 옮길 때 하나가 사라지므로 겹치면 새로 매깁니다 */
const uniq = a => { const seen = new Set(); a.forEach(x => { while (seen.has(x.id)) x.id = uid(); seen.add(x.id); }); return a; };
function coords(p) {
  const la = numOr(p.lat, null), lo = numOr(p.lon, null);
  return la !== null && lo !== null && Math.abs(la) <= 90 && Math.abs(lo) <= 180 ? { lat: la, lon: lo } : { lat: null, lon: null };
}
function clean(t, mine) {
  const cap = mine ? Infinity : 2000;
  if (!t || typeof t !== 'object' || !isDate(t.start) || !isDate(t.end)) return null;
  const o = { id: okId(t.id), title: str(t.title, 60) || '이름 없는 여행', start: t.start, end: t.end, cover: Object.hasOwn(COVERS, t.cover) ? t.cover : 'sea' };
  if (toMs(o.end) < toMs(o.start)) o.end = o.start;
  if (nDays(o) > 60) o.end = iso(toMs(o.start) + 59 * DAYMS);
  const n = nDays(o), d = t.dest && typeof t.dest === 'object' ? t.dest : {};
  o.dest = { name: str(d.name, 80), ...coords(d) };
  o.members = [...new Set(arr(t.members, 20).map(m => str(m, 20).trim()).filter(Boolean))];
  if (!o.members.length) o.members = ['나'];
  const objs = v => arr(v, cap).filter(x => x && typeof x === 'object');
  o.places = uniq(objs(t.places).map(p => ({
    id: okId(p.id), day: Number.isInteger(p.day) && p.day >= 0 && p.day < n ? p.day : -1, name: str(p.name, 100) || '이름 없는 곳', cat: Object.hasOwn(CATS, p.cat) ? p.cat : 'etc',
    ...coords(p), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) ? p.time : '', memo: str(p.memo, 1000), addr: str(p.addr, 200)
  })));
  o.expenses = uniq(objs(t.expenses).map(e => {
    const payer = str(e.payer, 20) || o.members[0], split = arr(e.split, 20).map(m => str(m, 20)).filter(Boolean);
    return { id: okId(e.id), title: str(e.title, 60) || '지출', amount: Math.max(0, numOr(e.amount, 0)), cur: Object.hasOwn(CURS, e.cur) ? e.cur : 'KRW', rate: Math.max(0, numOr(e.rate, 1)), payer, split: split.length ? split : [payer], cat: Object.hasOwn(ECATS, e.cat) ? e.cat : 'etc' };
  }));
  o.checks = uniq(objs(t.checks).map(c => ({ id: okId(c.id), t: str(c.t, 100), done: !!c.done })));
  o.notes = uniq(objs(t.notes).map(c => ({ id: okId(c.id), t: str(c.t, 100), d: str(c.d, 2000) })));
  return o;
}
let trips = [];
function load() {
  const raw = localStorage.getItem(KEY);
  try { trips = uniq(arr(JSON.parse(raw || '[]'), Infinity).map(t => clean(t, true)).filter(Boolean)); }
  catch { trips = []; try { localStorage.setItem(KEY + '.broken', raw); } catch { } }
}
function toast(msg, undo) {
  const el = $('#toast'); clearTimeout(toast.t);
  el.innerHTML = `<span>${esc(msg)}</span>`;
  if (undo) { const b = document.createElement('button'); b.textContent = '되돌리기'; b.onclick = () => { el.innerHTML = ''; undo(); }; el.append(b); }
  toast.t = setTimeout(() => { el.innerHTML = ''; }, undo ? 8000 : 4000);
}
const FULL = '저장하지 못해서 바꾸기 전으로 되돌렸어요. 브라우저 저장 공간이나 사생활 보호 모드를 확인해 주세요.';
/* 저장에 실패하면 화면도 바꾸기 전으로 되돌립니다. 새로 저장하면 이전 '되돌리기'는 사라집니다 */
function commit(fn) {
  const snap = clone(trips); fn();
  try { localStorage.setItem(KEY, JSON.stringify(trips)); }
  catch { trips = snap; relink(); toast(FULL); return false; }
  if ($('#toast button')) $('#toast').innerHTML = '';
  return true;
}
const relink = () => { if (trip) trip = trips.find(t => t.id === trip.id) || null; };
function change(fn, msg) {
  const before = clone(trip), ok = commit(() => fn(trip)); render();
  if (ok && msg) toast(msg, () => { commit(() => { const i = trips.findIndex(t => t.id === before.id); if (i < 0) trips.unshift(before); else trips[i] = before; }); render(); });
  return ok;
}

/* ---------- 표지 그림 ---------- */
function cover(k) {
  const s = {
    sea: '<path fill="#8fd6ee" d="M0 0h400v200H0z"/><circle cx="305" cy="62" r="30" fill="#ffd84a"/><path fill="#2f93c8" d="M0 100h400v100H0z"/><path fill="#54b3dc" d="M0 122q50-14 100 0t100 0 100 0 100 0v20q-50-14-100 0t-100 0-100 0-100 0z"/><path fill="#fff" d="M112 108V52l42 56z"/><path fill="#ff7a5c" d="M104 108V66l-28 42z"/><path fill="#17203a" d="M72 113h90l-14 17H88z"/><path fill="#ffe9b8" d="M0 200v-22q110-34 230-6t170-4v32z"/>',
    city: '<path fill="#ffc9a8" d="M0 0h400v200H0z"/><circle cx="92" cy="80" r="36" fill="#ff7a5c"/><path fill="#e79a86" d="M0 120h40V84h44v30h36V66h38v50h50V90h40v28h52V74h40v40h60v86H0z"/><path fill="#17203a" d="M0 150h34v-22h40v30h44v-44h34v40h40V60l9-32 9 32v92h42v-34h46v28h36v-20h40v24h26v50H0z"/><path stroke="#ffd84a" stroke-width="5" stroke-dasharray="5 11" d="M44 142v26M128 128v40M262 132v38M284 132v38M350 140v26"/>',
    mountain: '<path fill="#cfe9dd" d="M0 0h400v200H0z"/><circle cx="84" cy="54" r="22" fill="#ffd84a"/><path fill="#6fae9a" d="M0 150L90 78l60 48 92-96 158 124v46H0z"/><path fill="#fff" d="M242 30l-32 33 16 8 14-11 18 13 18-14z"/><path fill="#2c7a62" d="M0 168q90-50 190-14t210-16v62H0z"/><path fill="#17594a" d="M60 178l16-40 16 40zM92 186l13-32 13 32zM318 176l17-44 17 44z"/>',
    night: '<path fill="#1d2a57" d="M0 0h400v200H0z"/><path fill="#ffd84a" d="M322 30a32 32 0 1 0 24 52 36 36 0 0 1-24-52z"/><path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M40 40h.1M96 72h.1M150 28h.1M206 62h.1M256 34h.1M374 104h.1M66 108h.1M244 98h.1"/><path fill="#34488a" d="M0 140q100-46 200-8t200-12v80H0z"/><path fill="#ff7a5c" d="M104 168l40-58 40 58z"/><path fill="#ffd84a" d="M132 168l12-34 12 34z"/><path fill="#111a3b" d="M0 166q200-12 400 0v34H0z"/>',
    spring: '<path fill="#d7ecfa" d="M0 0h400v200H0z"/><path fill="#a6d3a0" d="M0 140q200-40 400 0v60H0z"/><path fill="#fff3d6" d="M178 200l18-70h10l30 70z"/><path stroke="#7a4b3a" stroke-width="10" d="M78 168V96M318 172V92M130 148v-36M268 148v-36"/><g fill="#ffa9bd"><circle cx="56" cy="80" r="34"/><circle cx="102" cy="76" r="36"/><circle cx="80" cy="50" r="32"/><circle cx="296" cy="76" r="34"/><circle cx="342" cy="78" r="36"/><circle cx="318" cy="46" r="32"/></g><g fill="#ffc9d6"><circle cx="130" cy="104" r="22"/><circle cx="268" cy="104" r="22"/></g>'
  }[k];
  return `<svg class="cover" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

/* ---------- 화면 ---------- */
let trip = null, tab = 'plan', day = 'all', map = null, layer = null, picking = false, bigMap = false, sorts = [], fitKey = '';
const app = $('#app');
function route() {
  const h = location.hash;
  closeDlg();
  if (h.startsWith('#s=')) { const raw = h.slice(3); history.replaceState(null, '', location.pathname); trip = null; render(); return receive(raw); }
  const id = h.startsWith('#t=') ? h.slice(3) : '';
  const next = trips.find(t => t.id === id) || null;
  if (next !== trip) { tab = 'plan'; day = 'all'; picking = false; bigMap = false; fitKey = ''; scrollTo(0, 0); }
  trip = next; render();
}
const go = id => { const h = id ? '#t=' + id : ''; if (location.hash === h) route(); else if (id) location.hash = h; else { history.pushState(null, '', location.pathname); route(); } };
const keyOf = el => { const b = el?.closest?.('#app [data-a]'); return b ? `#app [data-a="${b.dataset.a}"]` + (b.dataset.v ? `[data-v="${b.dataset.v}"]` : '') : ''; };
function render() { const k = keyOf(document.activeElement); paint(); if (k && !dlg.open) $(k)?.focus({ preventScroll: true }); }
function paint() {
  sorts.forEach(s => s.destroy()); sorts = [];
  relink();
  if (!trip) { if (map) { map.remove(); map = null; } document.title = '갈래 | 같이 짜는 여행 일정'; return renderHome(); }
  document.title = trip.title + ' | 갈래';
  if (day !== 'all' && day >= nDays(trip)) day = 'all';
  if (!$('.plan')) {
    app.innerHTML = '<main class="plan"><div class="side"><header class="top"></header><nav class="tabs" aria-label="여행 메뉴"></nav><div class="days"></div><section class="body"></section><button class="fab sun" data-a="addPlace"></button></div><div class="mapbox"><div id="map"></div><div class="hint" hidden></div><button class="size ico" data-a="big"></button></div></main>';
    $('.fab').innerHTML = ico('plus') + '장소 추가'; $('.size').innerHTML = ico('big');
  }
  $('.top').innerHTML = `${cover(trip.cover)}<div><div class="row"><button class="ico" data-a="home" aria-label="여행 목록으로">${ico('back')}</button><span class="grow"></span><button class="ico" data-a="editTrip" aria-label="여행 정보 고치기">${ico('edit')}</button><button class="sun" data-a="share">${ico('share')}보내기</button></div><h1>${esc(trip.title)}</h1><p>${fmt(trip.start)} ~ ${fmt(trip.end)} · ${dday(trip)}${trip.dest.name ? ' · ' + esc(trip.dest.name) : ''}</p></div>`;
  $('.tabs').innerHTML = [['plan', '일정'], ['money', '가계부'], ['ready', '준비']].map(([k, n]) => `<button aria-current="${tab === k}" data-a="tab" data-v="${k}">${n}</button>`).join('');
  const plan = tab === 'plan';
  $('.days').hidden = $('.fab').hidden = !plan;
  $('.mapbox').hidden = !plan && innerWidth < 940;
  $('.mapbox').classList.toggle('big', bigMap);
  $('.size').setAttribute('aria-label', bigMap ? '지도 줄이기' : '지도 크게 보기');
  $('.hint').hidden = !picking;
  $('.hint').innerHTML = '지도에서 추가할 곳을 눌러주세요<button data-a="pickOff">취소</button>';
  ({ plan: renderPlan, money: renderMoney, ready: renderReady })[tab]();
  if (!$('.mapbox').hidden) drawMap();
}
function renderHome() {
  const list = [...trips].sort((a, b) => { const pa = a.end < today(), pb = b.end < today(); return pa - pb || (pa ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)); });
  app.innerHTML = `<main class="home"><div class="brand"><img src="icon.svg" alt="">갈래</div>
  <div class="hero"><div><h1>이번엔<br>어디로 갈래?</h1><p>가고 싶은 곳을 모아 날짜별로 놓으면 지도에 동선이 그려져요. 다 짰으면 링크로 보내세요.</p></div>
  ${list.length ? `<button class="main" data-a="newTrip">${ico('plus')}새 여행</button>` : ''}</div>
  ${list.length ? `<div class="trips">${list.map(t => `<a class="trip" href="#t=${t.id}">${cover(t.cover)}<div><h2>${esc(t.title)}</h2><p class="mute">${fmt(t.start)} ~ ${fmt(t.end)} · ${dday(t)}</p></div></a>`).join('')}</div>`
    : `<div class="empty">${cover('sea')}<div><h2>첫 여행을 만들어 볼까요?</h2><p>날짜만 정해도 시작할 수 있어요.</p><div class="row"><button class="main" data-a="newTrip">${ico('plus')}새 여행</button><button data-a="sample">예시 여행 둘러보기</button></div></div></div>`}
  <div class="foot"><p>여행은 지금 쓰는 이 브라우저에만 저장돼요. 방문 기록과 사이트 데이터를 지우면 함께 사라지니 가끔 백업해 두세요.</p><p style="margin-top:6px">지도·검색 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · 날씨 <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · 환율 <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p><div class="row" style="margin-top:8px">${list.length ? '<button data-a="backup">전체 백업</button>' : ''}<button data-a="restore">백업 파일 불러오기</button></div></div></main>`;
}

/* ---------- 일정 ---------- */
const of = d => trip.places.filter(p => p.day === d);
const has = p => p.lat !== null;
function dist(a, b) { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2), y = Math.sin((b.lon - a.lon) * r / 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a.lat * r) * Math.cos(b.lat * r) * y * y))); }
const km = n => n < 1 ? Math.round(n * 100) * 10 + 'm' : n.toFixed(1) + 'km';
const pathLen = a => a.slice(1).reduce((s, p, i) => s + dist(a[i], p), 0);
function stopHtml(p, i, prev) {
  const gap = prev && has(prev) && has(p) ? `앞 장소에서 직선 ${km(dist(prev, p))}` : '';
  const sub = [has(p) ? '' : '지도 위치 없음', gap].filter(Boolean).join(' · ');
  return `<li class="stop" data-id="${p.id}"><span class="pin">${p.day < 0 ? '' : i + 1}</span><div class="card"><button class="open" data-a="editPlace" data-v="${p.id}">${ico(p.cat)}<span><b>${p.time ? `<time>${p.time}</time>` : ''}${esc(p.name)}</b>${p.memo ? `<small>${esc(p.memo.slice(0, 90))}</small>` : ''}${sub ? `<small>${sub}</small>` : ''}</span></button><button class="drag ico" aria-label="${esc(p.name)} 끌어서 옮기기" tabindex="-1">${ico('drag')}</button></div></li>`;
}
function gmaps(ps) {
  const q = p => `${p.lat},${p.lon}`, u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1'); u.searchParams.set('origin', q(ps[0])); u.searchParams.set('destination', q(ps.at(-1)));
  if (ps.length > 2) u.searchParams.set('waypoints', ps.slice(1, -1).slice(0, 9).map(q).join('|'));
  return u.href;
}
function renderPlan() {
  const n = nDays(trip), w = weather();
  const old = $('.days').scrollLeft;
  $('.days').innerHTML = `<button data-a="day" data-v="all" aria-pressed="${day === 'all'}">전체<small>${n}일</small></button>` + Array.from({ length: n }, (_, i) => `<button style="--c:${color(i)}" data-a="day" data-v="${i}" aria-pressed="${day === i}">${i + 1}일차<small>${fmt(dayIso(trip, i))}</small></button>`).join('');
  $('.days').scrollLeft = old;
  const shown = day === 'all' ? Array.from({ length: n }, (_, i) => i) : [day];
  $('.body').innerHTML = shown.map(d => {
    const ps = of(d), loc = ps.filter(has);
    return `<section class="day" style="--c:${color(d)}"><div class="dayhead"><h2>${d + 1}일차</h2><span class="mute small">${fmt(dayIso(trip, d))}${w[dayIso(trip, d)] ? ' · ' + w[dayIso(trip, d)] : ''}${loc.length > 1 ? ` · 직선 ${km(pathLen(loc))}` : ''}</span></div>
    <ol class="stops line" data-day="${d}" data-empty="아직 비어 있어요. 장소를 추가하거나 찜한 곳을 끌어오세요.">${ps.map((p, i) => stopHtml(p, i, ps[i - 1])).join('')}</ol>
    ${loc.length > 1 ? `<div class="dayact">${loc.length > 2 ? `<button data-a="optimize" data-v="${d}">${ico('route')}가까운 순서로</button>` : ''}<a class="btn" target="_blank" rel="noopener" href="${esc(gmaps(loc))}">구글 지도 길찾기</a></div>` : ''}</section>`;
  }).join('') + `<section class="day" style="--c:${color(-1)}"><div class="dayhead"><h2>찜한 곳</h2><span class="mute small">날짜를 아직 안 정한 곳</span></div><ol class="stops" data-day="-1" data-empty="가고 싶은 곳을 일단 여기 모아두세요.">${of(-1).map((p, i) => stopHtml(p, i)).join('')}</ol></section>`;
  document.querySelectorAll('.stops').forEach(el => sorts.push(new Sortable(el, { group: 'stops', handle: '.drag', animation: 150, scroll: true, forceFallback: true, fallbackOnBody: false, onEnd: e => { if (e.from !== e.to || e.oldIndex !== e.newIndex) dropped(); } })));
}
function dropped() {
  const by = new Map(trip.places.map(p => [p.id, p])), moved = [];
  document.querySelectorAll('.stops').forEach(el => el.querySelectorAll('.stop').forEach(li => { const p = by.get(li.dataset.id); if (p) { moved.push([p, +el.dataset.day]); by.delete(p.id); } }));
  // Sortable이 DOM 정리를 끝낸 뒤 다시 그립니다
  setTimeout(() => change(t => { moved.forEach(([p, d]) => { p.day = d; }); t.places = [...by.values(), ...moved.map(m => m[0])]; }), 0);
}
/* 첫 장소는 그대로 두고, 시간이 정해진 곳끼리의 순서도 지키면서 더 짧은 길을 찾습니다 */
function shorter(ps) {
  const fixed = ps.filter(p => p.time).map(p => p.id).join(), ok = a => a.filter(p => p.time).map(p => p.id).join() === fixed;
  let best = ps, len = pathLen(ps), again = true, guard = 0;
  while (again && guard++ < 200) {
    again = false;
    const tries = [];
    for (let i = 1; i < best.length; i++) for (let j = 1; j < best.length; j++) {
      if (i === j) continue;
      const a = best.slice(); a.splice(j, 0, a.splice(i, 1)[0]); tries.push(a);
      if (i < j) tries.push([...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)]);
    }
    for (const a of tries) { const l = pathLen(a); if (l < len - .001 && ok(a)) { best = a; len = l; again = true; } }
  }
  return best;
}
function optimize(d) {
  const ps = of(d), loc = ps.filter(has), best = shorter(loc), a = pathLen(loc), b = pathLen(best);
  if (a - b < .05) return toast('지금 순서가 이미 짧아요.');
  change(t => { let k = 0; const next = ps.map(p => has(p) ? best[k++] : p); t.places = [...t.places.filter(p => p.day !== d), ...next]; }, `직선거리 ${km(a)}에서 ${km(b)}로 줄였어요.`);
}

/* ---------- 지도 ---------- */
function drawMap() {
  if (map && !document.contains(map.getContainer())) { map.remove(); map = null; }
  if (!map) {
    map = L.map('map', { zoomControl: innerWidth >= 940 }).setView([36.3, 127.8], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    layer = L.layerGroup().addTo(map); fitKey = '';
    map.on('click', e => { if (picking) { resumePick({ lat: +e.latlng.lat.toFixed(6), lon: +e.latlng.wrap().lng.toFixed(6), addr: '' }); } });
  }
  map.invalidateSize(); layer.clearLayers();
  map.getContainer().style.cursor = picking ? 'crosshair' : '';
  const pts = [], shown = [...(day === 'all' ? Array.from({ length: nDays(trip) }, (_, i) => i) : [day]), -1];
  for (const d of shown) {
    const line = [];
    of(d).forEach((p, i) => {
      if (!has(p)) return;
      const ll = [p.lat, p.lon], z = d < 0 ? 18 : 30; line.push(ll);
      if (d >= 0 || day === 'all') pts.push(ll);
      const el = document.createElement('div'); el.innerHTML = `<b>${esc(p.name)}</b><br>${d < 0 ? '찜한 곳' : `${d + 1}일차 ${i + 1}번째`}`;
      L.marker(ll, { icon: L.divIcon({ className: '', iconSize: [z, z], html: `<div class="mk" style="--c:${color(d)};width:${z}px;height:${z}px">${d < 0 ? '' : i + 1}</div>` }), alt: p.name, keyboard: true }).bindPopup(el).addTo(layer);
    });
    if (d >= 0 && line.length > 1) L.polyline(line, { color: color(d), weight: 5, opacity: .85 }).addTo(layer);
  }
  const key = JSON.stringify([trip.id, day, pts, bigMap, trip.dest.lat, trip.dest.lon]);
  if (key !== fitKey) {
    fitKey = key;
    if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 15, animate: false });
    else if (has(trip.dest)) map.setView([trip.dest.lat, trip.dest.lon], 11, { animate: false });
  }
}

/* ---------- 바깥 서비스: 날씨, 환율, 장소 검색 ---------- */
async function getJson(url) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
}
const wx = {};
const sky = c => c === 0 ? '맑음' : c <= 2 ? '구름 조금' : c === 3 ? '흐림' : c <= 48 ? '안개' : c <= 57 ? '이슬비' : c <= 67 ? '비' : c <= 77 ? '눈' : c <= 82 ? '소나기' : c <= 86 ? '눈' : '뇌우';
function weather() {
  const d = has(trip.dest) ? trip.dest : trip.places.find(has);
  if (!d || toMs(trip.end) < toMs(today()) || toMs(trip.start) > toMs(today()) + 15 * DAYMS) return {};
  const k = `${d.lat.toFixed(2)},${d.lon.toFixed(2)}`;
  if (!wx[k]) {
    wx[k] = {};
    getJson(`https://api.open-meteo.com/v1/forecast?latitude=${d.lat.toFixed(2)}&longitude=${d.lon.toFixed(2)}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=16`)
      .then(j => { j.daily.time.forEach((s, i) => { if (j.daily.temperature_2m_max[i] !== null) wx[k][s] = `${sky(j.daily.weather_code[i])} ${Math.round(j.daily.temperature_2m_min[i])}~${Math.round(j.daily.temperature_2m_max[i])}°`; }); if (trip && tab === 'plan' && !$('.sortable-chosen')) render(); }).catch(() => { });
  }
  return wx[k];
}
let rates = null;
const rateOf = async cur => { if (cur === 'KRW') return 1; rates ||= getJson('https://open.er-api.com/v6/latest/KRW').then(j => j.rates); try { return 1 / (await rates)[cur]; } catch { rates = null; return null; } };
/* Nominatim 이용 정책에 맞춰 검색 버튼을 눌렀을 때만, 1초에 한 번 이하로 찾고 결과를 기억합니다 */
const found = new Map(); let lastAsk = 0;
async function nominatim(q, near, bounded) {
  const wait = lastAsk + 1100 - Date.now(); lastAsk = Math.max(Date.now(), lastAsk + 1100);
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  const u = new URL('https://nominatim.openstreetmap.org/search');
  Object.entries({ q, format: 'jsonv2', limit: '8', 'accept-language': 'ko' }).forEach(e => u.searchParams.set(...e));
  if (near) u.searchParams.set('viewbox', [near.lon - .7, near.lat + .6, near.lon + .7, near.lat - .6].join());
  if (bounded) u.searchParams.set('bounded', '1');
  return (await getJson(u)).map(x => ({ name: x.name || x.display_name.split(',')[0], addr: x.display_name, lat: +x.lat, lon: +x.lon, cat: guess(x) }));
}
async function photon(q, near) {
  const u = new URL('https://photon.komoot.io/api/');
  u.searchParams.set('q', q); u.searchParams.set('limit', '8');
  if (near) { u.searchParams.set('lat', near.lat); u.searchParams.set('lon', near.lon); }
  return (await getJson(u)).features.map(({ properties: p, geometry: g }) => ({ name: p.name || p.street || q, addr: [p.street, p.district, p.city, p.state, p.country].filter(Boolean).join(', '), lat: g.coordinates[1], lon: g.coordinates[0], cat: guess({ category: p.osm_key, type: p.osm_value }) }));
}
/* 여행지 근처를 먼저 찾고, 없을 때만 넓혀서 찾습니다 */
async function search(q, near) {
  const k = q + '|' + (near ? near.lat.toFixed(1) + ',' + near.lon.toFixed(1) : '');
  if (found.has(k)) return found.get(k);
  let r = near ? await nominatim(q, near, true) : [];
  if (near && !r.length) r = (await photon(q, near).catch(() => [])).filter(x => dist(x, near) < 100);
  if (!r.length) r = await nominatim(q, near, false);
  found.set(k, r); return r;
}
function guess(x) {
  const t = x.type;
  if (['restaurant', 'fast_food', 'bar', 'pub', 'food_court', 'izakaya'].includes(t)) return 'food';
  if (['cafe', 'bakery', 'ice_cream'].includes(t)) return 'cafe';
  if (['hotel', 'hostel', 'guest_house', 'motel', 'apartment', 'camp_site'].includes(t)) return 'stay';
  if (x.category === 'shop' || t === 'marketplace') return 'shop';
  if (['railway', 'aeroway', 'public_transport'].includes(x.category) || ['bus_station', 'ferry_terminal'].includes(t)) return 'move';
  return ['tourism', 'historic', 'natural', 'leisure', 'man_made'].includes(x.category) || ['place_of_worship', 'theatre'].includes(t) ? 'sight' : 'etc';
}
function fromGoogle(s) {
  const m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/[?&](?:q|query|ll)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i);
  if (!m) return null;
  let name = ''; try { name = decodeURIComponent((s.match(/\/place\/([^/@?]+)/) || [])[1] || '').replace(/\+/g, ' '); } catch { }
  return { name, ...coords({ lat: m[1], lon: m[2] }), addr: '' };
}

/* ---------- 창 ---------- */
const dlg = $('#dlg'); let opener = '';
function openDlg(title, html, onSubmit) {
  dlg.innerHTML = `<form novalidate><div class="dh"><h2>${esc(title)}</h2><button type="button" class="ico quiet" data-a="close" aria-label="닫기">${ico('x')}</button></div>${html}</form>`;
  const f = $('form', dlg);
  f.onsubmit = e => { e.preventDefault(); onSubmit?.(new FormData(f), m => { const el = $('.err', f); if (el) el.textContent = m; }); };
  if (!dlg.open) { opener = keyOf(document.activeElement); dlg.showModal(); } dlg.scrollTop = 0; return f;
}
const closeDlg = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('close', () => { if (dlg.open) return; dlg.innerHTML = ''; if (opener && !document.activeElement?.closest('#app')) $(opener)?.focus({ preventScroll: true }); });
/* 검색칸. 엔터와 버튼 모두 검색만 하고 폼은 보내지 않습니다 */
function wireSearch(f, near, pick) {
  const inp = $('[name=q]', f), out = $('.res', f), btn = $('.find', f);
  const run = async () => {
    const q = inp.value.trim(); if (!q) return inp.focus();
    const c = q.match(/^\(?(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\)?$/), at = c && coords({ lat: c[1], lon: c[2] });
    if (at && has(at)) { pick({ name: '', cat: 'etc', addr: '', ...at }); out.innerHTML = '<p class="small">좌표로 위치를 정했어요.</p>'; return; }
    if (/^https?:\/\//.test(q)) {
      const g = fromGoogle(q);
      if (g && has(g)) { pick({ cat: 'etc', ...g }); out.innerHTML = '<p class="small">링크에서 위치를 가져왔어요.</p>'; }
      else out.innerHTML = '<p class="err">이 링크에는 위치가 없어요. 짧은 공유 링크라면 브라우저에서 한 번 연 뒤, 주소창의 긴 주소를 붙여넣으세요.</p>';
      return;
    }
    btn.disabled = true; out.innerHTML = '<p class="small mute">찾는 중…</p>';
    try {
      const r = await search(q, near); if (!out.isConnected) return;
      out.innerHTML = r.length ? r.map((x, i) => `<button type="button" data-i="${i}"><span>${esc(x.name)}<small>${near && dist(x, near) > 100 ? `여행지에서 ${Math.round(dist(x, near)).toLocaleString('ko-KR')}km 떨어진 곳 · ` : ''}${esc(x.addr)}</small></span></button>`).join('') : '<p class="small">찾지 못했어요. 현지어나 영어 이름으로 다시 찾아보세요.</p>';
      out.innerHTML += `<p class="small mute">찾는 곳이 없나요? <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}">구글 지도에서 찾은 뒤</a> 좌표나 주소창의 주소를 복사해 위 칸에 붙여넣으세요.</p>`;
      out.querySelectorAll('button').forEach(b => b.onclick = () => { pick(r[b.dataset.i]); out.innerHTML = ''; });
    } catch { out.innerHTML = '<p class="err">검색 서비스에 연결하지 못했어요. 잠시 뒤 다시 해주세요.</p>'; }
    btn.disabled = false;
  };
  btn.onclick = run;
  inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); run(); } };
}
const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
const radios = (name, o, v) => `<div class="chips">${Object.entries(o).map(([k, n]) => `<label><input type="radio" name="${name}" value="${k}"${k === v ? ' checked' : ''}><span>${name === 'cat' && CATS[k] === n ? ico(k) : ''}${n}</span></label>`).join('')}</div>`;

function tripDlg(t) {
  let dest = t ? { ...t.dest } : { name: '', lat: null, lon: null };
  const f = openDlg(t ? '여행 정보' : '새 여행', `
  <label class="f">여행 이름<input name="title" maxlength="60" value="${esc(t?.title)}" placeholder="예: 엄마랑 교토" autocomplete="off"></label>
  <div class="two"><label class="f">가는 날<input type="date" name="start" value="${t?.start || today()}"></label><label class="f">오는 날<input type="date" name="end" value="${t?.end || iso(toMs(today()) + 2 * DAYMS)}"></label></div>
  <div class="f"><label for="q">어디로 가요?</label><div class="row" style="flex-wrap:nowrap"><input id="q" name="q" value="${esc(dest.name)}" placeholder="도시 이름" autocomplete="off"><button type="button" class="find">찾기</button></div><div class="res"></div><small>도시를 찾아 고르면 날씨가 나오고 장소 검색이 정확해져요.</small></div>
  <label class="f">같이 가는 사람<input name="members" value="${esc((t?.members || ['나']).join(', '))}" autocomplete="off"><small>쉼표로 나눠 적으면 가계부에서 정산할 수 있어요.</small></label>
  <div class="f">표지<div class="covers">${Object.entries(COVERS).map(([k, n]) => `<label><input type="radio" name="cover" value="${k}" aria-label="${n}"${k === (t?.cover || 'sea') ? ' checked' : ''}>${cover(k)}</label>`).join('')}</div></div>
  <p class="err" role="alert"></p>
  <div class="acts">${t ? `<button type="button" class="quiet bad" data-a="delTrip">여행 지우기</button><span class="grow"></span>` : ''}<button class="main">${t ? '저장' : '여행 만들기'}</button></div>`,
    (d, err) => {
      const s = d.get('start'), e = d.get('end'), q = d.get('q').trim();
      if (!isDate(s) || !isDate(e)) return err('가는 날과 오는 날을 골라주세요.');
      if (toMs(e) < toMs(s)) return err('오는 날이 가는 날보다 빨라요.');
      if (toMs(e) - toMs(s) > 59 * DAYMS) return err('여행은 60일까지 만들 수 있어요.');
      if (q !== dest.name) dest = { name: q, lat: null, lon: null };
      const v = { title: d.get('title').trim() || (q ? q + ' 여행' : '새 여행'), start: s, end: e, dest, cover: d.get('cover'), members: d.get('members').split(/[,，]/) };
      if (v.members.length > 20) return err('같이 가는 사람은 20명까지 적을 수 있어요.');
      let ok;
      if (t) { const out = trip.places.filter(p => p.day >= Math.round((toMs(e) - toMs(s)) / DAYMS) + 1).length; ok = change(x => Object.assign(x, clean({ ...x, ...v }, true)), out ? `없어진 날의 장소 ${out}곳을 찜한 곳으로 옮겼어요.` : '저장했어요.'); }
      else { const n = clean({ ...v, id: uid(), checks: PACK.map(x => ({ t: x })) }); ok = commit(() => trips.unshift(n)); if (ok) go(n.id); }
      if (ok) closeDlg(); else err(FULL);
    });
  wireSearch(f, null, r => { dest = { name: r.name || f.q.value, lat: r.lat, lon: r.lon }; f.q.value = dest.name; });
}
/* 지도에서 찍는 동안 적던 내용을 들고 있다가 그대로 다시 엽니다 */
let draft = null;
function resumePick(at = {}) { const { id, ...v } = draft || {}; draft = null; picking = false; render(); placeDlg({ ...v, ...at }, trip.places.find(x => x.id === id) || null); }
function placeDlg(init = {}, p = null) {
  const v0 = { ...p, ...init };
  let pos = { lat: v0.lat ?? null, lon: v0.lon ?? null }, addr = v0.addr || '';
  const near = has(trip.dest) ? trip.dest : trip.places.find(has) || null;
  const days = { '-1': '찜한 곳 (날짜 미정)' }; for (let i = 0; i < nDays(trip); i++) days[i] = `${i + 1}일차 · ${fmt(dayIso(trip, i))}`;
  const dv = v0.day ?? (day === 'all' ? -1 : day);
  // 정수처럼 보이는 키가 앞으로 정렬되므로 '찜한 곳'은 따로 맨 앞에 둡니다
  const first = `<option value="-1"${dv === -1 ? ' selected' : ''}>${days['-1']}</option>`; delete days['-1'];
  const f = openDlg(p ? '장소 고치기' : '장소 추가', `
  <div class="f"><label for="q">장소 찾기</label><div class="row" style="flex-wrap:nowrap"><input id="q" name="q" placeholder="이름, 좌표, 구글 지도 주소" autocomplete="off"><button type="button" class="find">찾기</button></div><div class="res"></div>
  <div class="row small"><span class="pos mute"></span><button type="button" class="quiet pickbtn">지도에서 직접 찍기</button></div></div>
  <label class="f">이름<input name="name" maxlength="100" value="${esc(v0.name)}" autocomplete="off"></label>
  <div class="f">종류${radios('cat', CATS, v0.cat || 'sight')}</div>
  <div class="two"><label class="f">날짜<select name="day">${first}${opt(days, dv)}</select></label><label class="f">시간<input type="time" name="time" value="${esc(v0.time)}"></label></div>
  <label class="f">메모<textarea name="memo" maxlength="1000" placeholder="예약 번호, 먹고 싶은 메뉴">${esc(v0.memo)}</textarea></label>
  <p class="err" role="alert"></p>
  <div class="acts">${p ? `<button type="button" class="quiet bad" data-a="delPlace" data-v="${p.id}">지우기</button>${p.day >= 0 ? `<button type="button" data-a="nudge" data-v="${p.id}" data-n="-1">위로</button><button type="button" data-a="nudge" data-v="${p.id}" data-n="1">아래로</button>` : ''}<span class="grow"></span>` : ''}<button class="main">${p ? '저장' : '추가'}</button></div>`,
    (d, err) => {
      const name = d.get('name').trim(); if (!name) { err('장소 이름을 적어주세요.'); return f.elements.name.focus(); }
      const v = { name, cat: d.get('cat'), day: +d.get('day'), time: d.get('time'), memo: d.get('memo').trim(), addr, ...pos };
      const ok = change(t => {
        const x = p && t.places.find(y => y.id === p.id); if (!x) return t.places.push({ id: uid(), ...v });
        if (x.day !== v.day) t.places = [...t.places.filter(y => y !== x), x];
        Object.assign(x, v);
      });
      if (!ok) return err(FULL);
      closeDlg(); if (!p) toast(v.day < 0 ? '찜한 곳에 담았어요.' : `${v.day + 1}일차에 넣었어요.`);
    });
  const showPos = () => { $('.pos', f).innerHTML = has(pos) ? `위치가 정해졌어요. <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${pos.lat},${pos.lon}">구글 지도에서 확인</a>` : '위치 없이 이름만 적어도 돼요.'; };
  showPos();
  $('.pickbtn', f).onclick = () => { const d = new FormData(f); draft = { id: p?.id, name: d.get('name'), cat: d.get('cat'), day: +d.get('day'), time: d.get('time'), memo: d.get('memo'), addr, ...pos }; closeDlg(); picking = true; render(); $('.mapbox').scrollIntoView({ block: 'center' }); };
  wireSearch(f, near, r => { pos = { lat: r.lat, lon: r.lon }; addr = r.addr; if (r.name) f.elements.name.value = r.name; if (r.cat !== 'etc') { const c = $(`[name=cat][value=${r.cat}]`, f); if (c) c.checked = true; } showPos(); });
}

/* ---------- 가계부 ---------- */
const krw = e => e.amount * e.rate;
function settle(t) {
  const bal = Object.create(null); const add = (n, v) => { bal[n] = (bal[n] || 0) + v; };
  t.expenses.forEach(e => { add(e.payer, krw(e)); e.split.forEach(m => add(m, -krw(e) / e.split.length)); });
  const plus = Object.entries(bal).filter(x => x[1] > .5).sort((a, b) => b[1] - a[1]), minus = Object.entries(bal).filter(x => x[1] < -.5).sort((a, b) => a[1] - b[1]), out = [];
  for (let i = 0, j = 0; i < plus.length && j < minus.length;) {
    const v = Math.min(plus[i][1], -minus[j][1]); if (v >= .5) out.push([minus[j][0], plus[i][0], v]);
    plus[i][1] -= v; minus[j][1] += v; if (plus[i][1] < .5) i++; if (minus[j][1] > -.5) j++;
  }
  return out;
}
function renderMoney() {
  const es = trip.expenses, total = es.reduce((s, e) => s + krw(e), 0), by = {}; es.forEach(e => { by[e.cat] = (by[e.cat] || 0) + krw(e); });
  const st = settle(trip), n = trip.members.length;
  $('.body').innerHTML = `<div class="box sum"><span>지금까지 쓴 돈</span><strong class="num">${won(total)}</strong>${n > 1 && total ? `<span>${n}명이면 한 사람당 ${won(total / n)}</span>` : ''}
  ${total ? `<div class="bar">${Object.entries(by).map(([k, v]) => `<i style="flex:${v / total};background:${ECATS[k][1]}"></i>`).join('')}</div><div class="legend">${Object.entries(by).map(([k, v]) => `<span><i style="background:${ECATS[k][1]}"></i>${ECATS[k][0]} ${won(v)}</span>`).join('')}</div>` : ''}</div>
  <button class="sun" style="width:100%" data-a="addMoney">${ico('plus')}쓴 돈 적기</button>
  ${st.length ? `<div class="box"><h2>이렇게 보내면 끝</h2><ul class="list">${st.map(([a, b, v]) => `<li><span class="open" style="display:flex"><span>${esc(a)} → ${esc(b)}</span><span class="amt num">${won(v)}</span></span></li>`).join('')}</ul><button style="margin-top:8px" data-a="copySettle">정산 내용 복사</button></div>` : ''}
  <div class="box"><h2>쓴 내역</h2>${es.length ? `<ul class="list">${[...es].reverse().map(e => `<li><button class="open" data-a="editMoney" data-v="${e.id}"><span>${esc(e.title)}<small>${ECATS[e.cat][0]} · ${esc(e.payer)} 결제 · ${e.split.length}명 나눔</small></span><span class="amt num">${won(krw(e))}${e.cur !== 'KRW' ? `<small>${e.amount.toLocaleString('ko-KR')} ${CURS[e.cur]}</small>` : ''}</span></button></li>`).join('')}</ul>` : '<p class="mute">아직 적은 돈이 없어요. 외화로 적으면 원화로 바꿔드려요.</p>'}</div>`;
}
function moneyDlg(e) {
  const last = trip.expenses.at(-1), cur = e?.cur || last?.cur || 'KRW', who = [...new Set([...trip.members, ...(e ? [e.payer, ...e.split] : [])])];
  const whoOpt = Object.fromEntries(who.map(m => [' ' + m, m]));
  const f = openDlg(e ? '지출 고치기' : '쓴 돈 적기', `
  <label class="f">무엇에 썼어요?<input name="title" maxlength="60" value="${esc(e?.title)}" placeholder="예: 라멘" autocomplete="off"></label>
  <div class="two"><label class="f">금액<input name="amount" type="number" inputmode="decimal" min="0" step="any" value="${e?.amount ?? ''}"></label><label class="f">통화<select name="cur">${opt(CURS, cur)}</select></label></div>
  <label class="f rate">환율 (1 단위에 몇 원)<input name="rate" type="number" inputmode="decimal" min="0" step="any" value="${e?.rate ?? ''}"><small>오늘 환율을 넣어드려요. 카드 환율에 맞게 고쳐도 돼요.</small></label>
  <div class="f">종류${radios('cat', Object.fromEntries(Object.entries(ECATS).map(([k, v]) => [k, v[0]])), e?.cat || 'food')}</div>
  <label class="f">누가 냈어요?<select name="payer">${opt(whoOpt, ' ' + (e?.payer || last?.payer || who[0]))}</select></label>
  <div class="f">누구랑 나눠요?<div class="chips">${who.map(m => `<label><input type="checkbox" name="split" value="${esc(m)}"${!e || e.split.includes(m) ? ' checked' : ''}><span>${esc(m)}</span></label>`).join('')}</div></div>
  <p class="err" role="alert"></p>
  <div class="acts">${e ? `<button type="button" class="quiet bad" data-a="delMoney" data-v="${e.id}">지우기</button><span class="grow"></span>` : ''}<button class="main">${e ? '저장' : '적기'}</button></div>`,
    (d, err) => {
      const amount = +d.get('amount'), c = d.get('cur'), rate = c === 'KRW' ? 1 : +d.get('rate'), split = d.getAll('split');
      if (!(amount > 0)) return err('금액을 적어주세요.');
      if (!(rate > 0)) return err('환율을 적어주세요.');
      if (!split.length) return err('나눌 사람을 한 명 이상 골라주세요.');
      const v = { title: d.get('title').trim() || ECATS[d.get('cat')][0], amount, cur: c, rate, cat: d.get('cat'), payer: d.get('payer').slice(1), split };
      if (change(t => { const x = e && t.expenses.find(y => y.id === e.id); if (x) Object.assign(x, v); else t.expenses.push({ id: uid(), ...v }); })) closeDlg(); else err(FULL);
    });
  const el = f.elements;
  const sync = async keep => {
    const c = el.cur.value; $('.rate', f).hidden = c === 'KRW'; if (c === 'KRW' || keep) return;
    el.rate.value = ''; const r = await rateOf(c); if (el.cur.value === c && !el.rate.value && r) el.rate.value = +r.toPrecision(5);
  };
  el.cur.onchange = () => sync(); sync(!!e);
}

/* ---------- 준비 ---------- */
function renderReady() {
  const done = trip.checks.filter(c => c.done).length;
  $('.body').innerHTML = `<div class="box"><h2>챙길 것 <span class="mute num" style="font-size:17px">${done}/${trip.checks.length}</span></h2><ul class="list">${trip.checks.map(c => `<li><label><input type="checkbox" data-c="${c.id}"${c.done ? ' checked' : ''}><span>${esc(c.t)}</span></label><button class="ico quiet" data-a="delCheck" data-v="${c.id}" aria-label="${esc(c.t)} 지우기">${ico('x')}</button></li>`).join('')}</ul>
  <form class="inline" data-f="check"><input name="t" maxlength="100" placeholder="더 챙길 것" aria-label="더 챙길 것" autocomplete="off"><button class="main">추가</button></form></div>
  <div class="box"><h2>예약과 메모</h2><p class="mute small">항공편, 숙소 주소, 체크인 시간을 적어두세요. 여권 번호나 카드 번호는 적지 마세요.</p><ul class="list">${trip.notes.map(c => `<li><button class="open" data-a="editNote" data-v="${c.id}"><span>${esc(c.t)}<small style="white-space:pre-line">${esc(c.d)}</small></span></button></li>`).join('')}</ul><button style="margin-top:10px" data-a="addNote">${ico('plus')}메모 추가</button></div>`;
}
function noteDlg(c) {
  openDlg(c ? '메모 고치기' : '메모 추가', `<label class="f">제목<input name="t" maxlength="100" value="${esc(c?.t)}" placeholder="예: 가는 비행기" autocomplete="off"></label><label class="f">내용<textarea name="d" rows="5" maxlength="2000">${esc(c?.d)}</textarea></label><p class="err" role="alert"></p><div class="acts">${c ? `<button type="button" class="quiet bad" data-a="delNote" data-v="${c.id}">지우기</button><span class="grow"></span>` : ''}<button class="main">저장</button></div>`,
    (d, err) => { const v = { t: d.get('t').trim(), d: d.get('d').trim() }; if (!v.t) return err('제목을 적어주세요.'); if (change(t => { const x = c && t.notes.find(y => y.id === c.id); if (x) Object.assign(x, v); else t.notes.push({ id: uid(), ...v }); })) closeDlg(); else err(FULL); });
}

/* ---------- 보내기와 받기. 내용은 # 뒤에 들어가서 서버로 전송되지 않습니다 ---------- */
const r5 = n => n === null ? null : +n.toFixed(5);
function pack(t, money, notes) {
  return { v: 1, i: t.id, n: t.title, s: t.start, e: t.end, c: t.cover, d: [t.dest.name, r5(t.dest.lat), r5(t.dest.lon)], m: t.members, p: t.places.map(p => [p.day, p.name, p.cat, r5(p.lat), r5(p.lon), p.time, p.memo]), ...(money ? { x: t.expenses.map(e => [e.title, e.amount, e.cur, e.rate, e.payer, e.split, e.cat]) } : {}), ...(notes ? { o: t.notes.map(c => [c.t, c.d]) } : {}) };
}
function unpack(j) {
  const a = v => Array.isArray(v) ? v : [], d = a(j.d);
  return clean({ id: j.i, title: j.n, start: j.s, end: j.e, cover: j.c, dest: { name: d[0], lat: d[1], lon: d[2] }, members: j.m, places: a(j.p).map(a).map(p => ({ day: p[0], name: p[1], cat: p[2], lat: p[3], lon: p[4], time: p[5], memo: p[6] })), expenses: a(j.x).map(a).map(e => ({ title: e[0], amount: e[1], cur: e[2], rate: e[3], payer: e[4], split: e[5], cat: e[6] })), notes: a(j.o).map(a).map(c => ({ t: c[0], d: c[1] })) });
}
const linkFor = (m, n) => location.href.split('#')[0] + '#s=' + LZString.compressToEncodedURIComponent(JSON.stringify(pack(trip, m, n))).replace(/\+/g, '_');
async function copy(s, msg) { try { await navigator.clipboard.writeText(s); toast(msg); return true; } catch { return false; } }
function shareDlg() {
  const f = openDlg('친구에게 보내기', `<p>링크를 열면 로그인 없이 일정을 보고, 자기 여행으로 저장해서 고칠 수 있어요.</p>
  <div><label class="check"><input type="checkbox" name="m">가계부도 같이 보내기</label><label class="check"><input type="checkbox" name="o">예약과 메모도 같이 보내기</label></div>
  <label class="f">링크<input name="link" readonly></label>
  <p class="small mute">지금 일정을 담은 사본이에요. 나중에 고치면 링크를 다시 보내주세요. 장소 메모까지 들어 있고, 링크가 있으면 누구나 볼 수 있어요.</p><p class="small long" hidden>일정이 많아 링크가 길어요. 메신저에서 링크가 잘리면 파일로 보내주세요.</p>
  <div class="acts"><button type="button" data-a="file">파일로 저장</button>${navigator.share ? '<button type="button" class="via">다른 앱으로 보내기</button>' : ''}<button class="main">링크 복사</button></div>`,
    async () => { if (await copy(f.link.value, '링크를 복사했어요.')) closeDlg(); else { f.link.select(); toast('복사하지 못했어요. 선택된 링크를 직접 복사해 주세요.'); } });
  const up = () => { f.link.value = linkFor(f.m.checked, f.o.checked); $('.long', f).hidden = f.link.value.length < 4000; };
  f.m.onchange = f.o.onchange = up; up();
  const via = $('.via', f); if (via) via.onclick = () => navigator.share({ title: trip.title, url: f.link.value }).then(closeDlg, () => { });
}
function receive(raw) {
  let t = null, j = null;
  try { j = JSON.parse(LZString.decompressFromEncodedURIComponent(raw.replace(/_/g, '+'))); t = unpack(j); } catch { }
  if (!t) return openDlg('링크를 열지 못했어요', '<p>링크가 중간에 잘린 것 같아요. 보낸 사람에게 다시 받거나 파일로 받아주세요.</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>');
  incoming(t, !!j.x, !!j.o);
}
function incoming(t, money, notes, full) {
  const mine = trips.find(x => x.id === t.id);
  const f = openDlg(t.title, `${cover(t.cover).replace('class="cover"', 'class="cover" style="width:100%;height:130px;border-radius:14px"')}<p>${fmt(t.start)} ~ ${fmt(t.end)} · 장소 ${t.places.length}곳</p>${mine ? '<p>이미 가지고 있는 여행이에요. 받은 내용으로 바꾸면 내가 고친 일정은 사라져요.</p>' : '<p>내 여행으로 저장하면 마음대로 고칠 수 있어요. 보낸 사람의 일정은 바뀌지 않아요.</p>'}
  <div class="acts">${mine ? '<button type="button" class="sep">따로 저장</button>' : ''}<button class="main">${mine ? '받은 내용으로 바꾸기' : '내 여행으로 저장'}</button></div>`, () => {
    if (mine) {
      const before = clone(mine), ok = commit(() => Object.assign(mine, t, { checks: full ? t.checks : before.checks, expenses: money ? t.expenses : before.expenses, notes: notes ? t.notes : before.notes }));
      if (ok) { go(t.id); toast('받은 일정으로 바꿨어요.', () => { commit(() => { trips[trips.findIndex(x => x.id === t.id)] = before; }); render(); }); }
    } else { if (!t.checks.length && !full) t.checks = PACK.map(x => ({ id: uid(), t: x, done: false })); add(t); }
  });
  const sep = $('.sep', f); if (sep) sep.onclick = () => { t.id = uid(); t.title = (t.title + ' (받은 일정)').slice(0, 60); if (!full) t.checks = PACK.map(x => ({ id: uid(), t: x, done: false })); add(t); };
}
function download(name, data) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.download = name.replace(/[\\/:*?"<>|]/g, ' ') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function restore() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = async () => {
    try {
      const j = JSON.parse(await i.files[0].text()), list = arr(j.trips, 2000).map(t => clean(t, j.money === undefined)).filter(Boolean); if (!list.length) throw 0;
      if (list.length === 1) return incoming(list[0], j.money !== false, j.notes !== false, j.money === undefined);
      let added = 0; const ok = commit(() => list.forEach(t => { if (!trips.some(x => x.id === t.id)) { trips.push(t); added++; } }));
      render(); if (ok) toast(added < list.length ? `${added}개를 불러왔어요. 이미 있는 여행 ${list.length - added}개는 그대로 뒀어요.` : `여행 ${added}개를 불러왔어요.`);
    } catch { toast('갈래에서 저장한 파일이 아니에요.'); }
  };
  i.click();
}
function sample() {
  const s = iso(toMs(today()) + 7 * DAYMS), P = (day, name, cat, lat, lon, time = '', memo = '') => ({ day, name, cat, lat, lon, time, memo });
  const t = clean({ id: uid(), title: '후쿠오카 먹방 여행', start: s, end: iso(toMs(s) + 2 * DAYMS), cover: 'city', dest: { name: '후쿠오카', lat: 33.5902, lon: 130.4017 }, members: ['나', '친구'],
    places: [P(0, '하카타역', 'move', 33.5897, 130.4207, '11:00', '도착하면 코인 로커부터'), P(0, '구시다 신사', 'sight', 33.593, 130.4105), P(0, '텐진 지하상가', 'shop', 33.5903, 130.399), P(0, '캐널시티 하카타', 'shop', 33.5898, 130.411), P(0, '나카스 포장마차 거리', 'food', 33.5917, 130.4063, '19:00', '현금 챙기기'), P(1, '다자이후 텐만구', 'sight', 33.5215, 130.5349, '10:00'), P(1, '오호리 공원', 'sight', 33.5861, 130.3764), P(1, '후쿠오카 타워', 'sight', 33.5933, 130.3515, '17:30', '해 질 때 맞춰서'), P(-1, '모모치 해변', 'sight', 33.5948, 130.3525)],
    expenses: [{ title: '라멘', amount: 2400, cur: 'JPY', rate: 9.4, payer: '나', split: ['나', '친구'], cat: 'food' }], checks: PACK.map(x => ({ t: x })) });
  add(t);
}

/* ---------- 누르기 ---------- */
const remove = (k, id, msg) => { closeDlg(); change(t => { t[k] = t[k].filter(x => x.id !== id); }, msg); };
const add = t => { if (commit(() => trips.unshift(t))) go(t.id); };
const ACT = {
  home: () => go(''), close: closeDlg, newTrip: () => tripDlg(), editTrip: () => tripDlg(trip), sample, restore, share: shareDlg,
  backup: () => download('갈래 백업 ' + today(), { app: 'gallae', trips }),
  file: () => { const m = dlg.querySelector('[name=m]').checked, o = dlg.querySelector('[name=o]').checked, t = clone(trip); t.checks = []; if (!m) t.expenses = []; if (!o) t.notes = []; download(trip.title, { app: 'gallae', money: m, notes: o, trips: [t] }); },
  tab: v => { tab = v; picking = false; render(); if (innerWidth < 940) scrollTo(0, 0); }, day: v => { day = v === 'all' ? v : +v; render(); },
  big: () => { bigMap = !bigMap; render(); }, addPlace: () => placeDlg(), editPlace: v => placeDlg({}, trip.places.find(p => p.id === v)),
  pickOff: () => resumePick(),
  delPlace: v => remove('places', v, '장소를 지웠어요.'), optimize: v => optimize(+v),
  nudge: (v, b) => { const p = trip.places.find(x => x.id === v), ps = of(p.day), i = ps.indexOf(p), j = i + +b.dataset.n; if (j < 0 || j >= ps.length) return toast(j < 0 ? '이미 맨 위예요.' : '이미 맨 아래예요.'); const ok = change(t => { const a = t.places.indexOf(ps[i]), c = t.places.indexOf(ps[j]); [t.places[a], t.places[c]] = [t.places[c], t.places[a]]; }); if (ok) toast(`${j + 1}번째로 옮겼어요.`); },
  addMoney: () => moneyDlg(), editMoney: v => moneyDlg(trip.expenses.find(e => e.id === v)), delMoney: v => remove('expenses', v, '지출을 지웠어요.'),
  copySettle: async () => { const s = `[${trip.title}] 정산\n` + settle(trip).map(([a, b, v]) => `${a} → ${b} ${won(v)}`).join('\n'); if (!await copy(s, '정산 내용을 복사했어요.')) toast('복사하지 못했어요.'); },
  delCheck: v => remove('checks', v, '지웠어요.'), addNote: () => noteDlg(), editNote: v => noteDlg(trip.notes.find(c => c.id === v)), delNote: v => remove('notes', v, '메모를 지웠어요.'),
  delTrip: () => { const t = trip; if (!commit(() => { trips = trips.filter(x => x.id !== t.id); })) return; go(''); toast('여행을 지웠어요.', () => { commit(() => trips.unshift(t)); render(); }); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('change', e => { const id = e.target.dataset?.c; if (id) { if (!commit(() => { trip.checks.find(x => x.id === id).done = e.target.checked; })) return render(); $('.box h2 span').textContent = `${trip.checks.filter(x => x.done).length}/${trip.checks.length}`; } });
document.addEventListener('submit', e => { if (e.target.dataset.f !== 'check') return; e.preventDefault(); const v = e.target.t.value.trim(); if (!v) return; change(t => t.checks.push({ id: uid(), t: v, done: false })); $('[data-f=check] input').focus(); });
addEventListener('hashchange', route);
addEventListener('popstate', () => { if (!location.hash) route(); });
/* 다른 탭에서 바뀌면 이어받습니다. 창에 쓰던 내용은 그대로 둡니다 */
addEventListener('storage', e => { if (e.key !== KEY) return; const open = !!trip; load(); relink(); $('#toast').innerHTML = ''; if (open && !trip) closeDlg(); if (!dlg.open) render(); });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (trip && !dlg.open) { $('.mapbox').hidden = tab !== 'plan' && innerWidth < 940; if (!$('.mapbox').hidden) drawMap(); } }, 150); });
load(); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
