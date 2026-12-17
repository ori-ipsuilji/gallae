'use strict';
var LANDS = window.LANDS || {}, GUIDES = window.GUIDES || [];
/* 갈래: 서버 없는 여행 일정표. 여행은 이 브라우저(localStorage)에만 저장됩니다. */
const KEY = 'gallae.trips.v1', SEEN = 'gallae.tour.v1';
const COLORS = ['#d9432b', '#1f63d6', '#0a7f5a', '#8a45c9', '#b35c00', '#c02672', '#0b7891', '#55606f'];
const CATS = { sight: '볼거리', play: '놀거리', food: '맛집', cafe: '카페', shop: '쇼핑', stay: '숙소', move: '교통', etc: '기타' };
const ECATS = { food: ['식비', '#ff7a5c'], stay: ['숙박', '#5b8def'], move: ['교통', '#3fb68b'], shop: ['쇼핑', '#ffd84a'], fun: ['관광', '#b98be8'], etc: ['기타', '#a9b4c8'] };
const CURS = { KRW: '원', JPY: '엔', USD: '달러', EUR: '유로', TWD: '대만 달러', HKD: '홍콩 달러', CNY: '위안', THB: '바트', VND: '동', PHP: '페소', SGD: '싱가포르 달러', GBP: '파운드', AUD: '호주 달러', CHF: '스위스 프랑', CZK: '체코 코루나', HUF: '헝가리 포린트', MYR: '링깃', IDR: '루피아', TRY: '튀르키예 리라' };
const CCS = ['jp', 'cn', 'fr', 'gb', 'es', 'it', 'cz', 'at', 'ch'], CC_CUR = { jp: 'JPY', cn: 'CNY', fr: 'EUR', gb: 'GBP', es: 'EUR', it: 'EUR', cz: 'CZK', at: 'EUR', ch: 'CHF' };
const ccOf = addr => /일본$/.test(addr) ? 'jp' : /(중국|中国)$/.test(addr) ? (/홍콩|마카오|香港|澳門|澳门/.test(addr) ? '' : 'cn') : { '프랑스': 'fr', '영국': 'gb', '스페인': 'es', '이탈리아': 'it', '체코': 'cz', '오스트리아': 'at', '스위스': 'ch' }[addr.split(',').at(-1).trim()] || '';
const COVERS = { sea: '바다', city: '도시', mountain: '산', night: '밤', spring: '꽃길', temple: '신사', pagoda: '누각', snow: '눈', tower: '에펠탑', clock: '시계탑', gaudi: '성당', arena: '콜로세움', canal: '운하', oldtown: '구시가', palace: '궁전', alps: '알프스', palm: '야자수 해변', isle: '화산섬', port: '항구', lantern: '등불 거리', skyline: '상하이 야경', hanok: '한옥', wat: '황금 사원', lights: '항구 야경' };
const PACK = ['여권 또는 신분증', '항공권과 숙소 예약 확인', '여행자 보험', '유심 또는 eSIM', '충전기와 보조배터리', '멀티 어댑터', '상비약', '세면도구', '갈아입을 옷'];
const ICON = {
  camera: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  sight: '<path d="M3 20h18M5 20V10l7-6 7 6v10M10 20v-6h4v6"/>', food: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-3 0-3-11 0-11z"/>',
  play: '<path d="M4 7h16v4a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v3M14 14v4"/>',
  cafe: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1a3 3 0 0 1 0 6h-1M8 3v3M12 3v3"/>', shop: '<path d="M5 8h14l1 13H4zM9 11V7a3 3 0 0 1 6 0v4"/>',
  stay: '<path d="M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 12h.01"/>', move: '<path d="M6 4h12v12H6zM6 11h12M9 20l-2-4M15 20l2-4"/>', etc: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 10h.01"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', share: '<path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  drag: '<path d="M5 9h14M5 15h14"/>', big: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', route: '<path d="M6 19h8a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h8"/>', help: '<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', swap: '<path d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>', image: '<path d="M4 4h16v16H4zM4 16l5-5 5 5 2-2 4 4M15 9h.01"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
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
  o.dest = { name: str(d.name, 80), ...coords(d), cc: CCS.includes(d.cc) ? d.cc : '' };
  o.members = [...new Set(arr(t.members, 20).map(m => str(m, 20).trim()).filter(Boolean))];
  if (!o.members.length) o.members = ['나'];
  const objs = v => arr(v, cap).filter(x => x && typeof x === 'object');
  o.places = uniq(objs(t.places).map(p => ({
    id: okId(p.id), day: Number.isInteger(p.day) && p.day >= 0 && p.day < n ? p.day : -1, name: str(p.name, 100) || '이름 없는 곳', cat: Object.hasOwn(CATS, p.cat) ? p.cat : 'etc',
    ...coords(p), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) ? p.time : '', memo: str(p.memo, 1000), addr: str(p.addr, 200), loc: str(p.loc, 100), done: mine && isDate(p.done) ? p.done : ''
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
    sea: '<path fill="#8fd6ee" d="M0 0h400v200H0z"/><circle class="c-sun" cx="305" cy="62" r="30" fill="#ffd84a"/><path fill="#2f93c8" d="M0 100h400v100H0z"/><path class="c-wave" fill="#54b3dc" d="M0 122q50-14 100 0t100 0 100 0 100 0v20q-50-14-100 0t-100 0-100 0-100 0z"/><g class="c-boat"><path fill="#fff" d="M112 108V52l42 56z"/><path fill="#ff7a5c" d="M104 108V66l-28 42z"/><path fill="#17203a" d="M72 113h90l-14 17H88z"/></g><path fill="#ffe9b8" d="M0 200v-22q110-34 230-6t170-4v32z"/>',
    city: '<path fill="#ffc9a8" d="M0 0h400v200H0z"/><circle class="c-sun" cx="92" cy="80" r="36" fill="#ff7a5c"/><path fill="#e79a86" d="M0 120h40V84h44v30h36V66h38v50h50V90h40v28h52V74h40v40h60v86H0z"/><path fill="#17203a" d="M0 150h34v-22h40v30h44v-44h34v40h40V60l9-32 9 32v92h42v-34h46v28h36v-20h40v24h26v50H0z"/><path class="c-blink" stroke="#ffd84a" stroke-width="5" stroke-dasharray="5 11" d="M44 142v26M128 128v40M350 140v26"/><path class="c-blink c-2" stroke="#ffd84a" stroke-width="5" stroke-dasharray="5 11" d="M262 132v38M284 132v38"/>',
    mountain: '<path fill="#cfe9dd" d="M0 0h400v200H0z"/><circle class="c-sun" cx="84" cy="54" r="22" fill="#ffd84a"/><path class="c-drift" fill="#fff" d="M150 44a13 13 0 0 1 25-5 11 11 0 0 1 17 9 8 8 0 0 1-1 16h-44a10 10 0 0 1 3-20z"/><path fill="#6fae9a" d="M0 150L90 78l60 48 92-96 158 124v46H0z"/><path fill="#fff" d="M242 30l-32 33 16 8 14-11 18 13 18-14z"/><path fill="#2c7a62" d="M0 168q90-50 190-14t210-16v62H0z"/><path fill="#17594a" d="M60 178l16-40 16 40zM92 186l13-32 13 32zM318 176l17-44 17 44z"/>',
    night: '<path fill="#1d2a57" d="M0 0h400v200H0z"/><path fill="#ffd84a" d="M322 30a32 32 0 1 0 24 52 36 36 0 0 1-24-52z"/><path class="c-blink" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M40 40h.1M150 28h.1M256 34h.1M66 108h.1"/><path class="c-blink c-2" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M96 72h.1M206 62h.1M374 104h.1M244 98h.1"/><path fill="#34488a" d="M0 140q100-46 200-8t200-12v80H0z"/><path fill="#ff7a5c" d="M104 168l40-58 40 58z"/><path fill="#ffd84a" d="M132 168l12-34 12 34z"/><path fill="#111a3b" d="M0 166q200-12 400 0v34H0z"/>',
    spring: '<path fill="#d7ecfa" d="M0 0h400v200H0z"/><path fill="#a6d3a0" d="M0 140q200-40 400 0v60H0z"/><path fill="#fff3d6" d="M178 200l18-70h10l30 70z"/><path stroke="#7a4b3a" stroke-width="10" d="M78 168V96M318 172V92M130 148v-36M268 148v-36"/><g fill="#ffa9bd"><circle cx="56" cy="80" r="34"/><circle cx="102" cy="76" r="36"/><circle cx="80" cy="50" r="32"/><circle cx="296" cy="76" r="34"/><circle cx="342" cy="78" r="36"/><circle cx="318" cy="46" r="32"/></g><g fill="#ffc9d6"><circle cx="130" cy="104" r="22"/><circle cx="268" cy="104" r="22"/></g><g class="c-fall" fill="#ff8fab"><path d="M30 30q8-4 10 4-8 4-10-4zM120 90q8-4 10 4-8 4-10-4zM190 40q8-4 10 4-8 4-10-4zM240 140q8-4 10 4-8 4-10-4zM370 60q8-4 10 4-8 4-10-4zM70 160q8-4 10 4-8 4-10-4zM30-170q8-4 10 4-8 4-10-4zM120-110q8-4 10 4-8 4-10-4zM190-160q8-4 10 4-8 4-10-4zM240-60q8-4 10 4-8 4-10-4zM370-140q8-4 10 4-8 4-10-4zM70-40q8-4 10 4-8 4-10-4z"/></g>',
    temple: '<path fill="#ffe0c2" d="M0 0h400v200H0z"/><circle class="c-sun" cx="200" cy="92" r="58" fill="#fff6e6"/><g class="c-drift" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round"><path d="M44 44q6-7 11 0 5-7 11 0M72 60q5-6 9 0 4-6 9 0M330 38q6-7 11 0 5-7 11 0"/></g><path fill="#8fc4b4" d="M0 150q90-60 180-20t220-30v100H0z"/><path fill="#3f8f7b" d="M0 176q200-30 400 0v24H0z"/><path fill="#d9432b" d="M112 46q88 14 176 0v18q-88 12-176 0zM126 84h148v13H126zM142 62h17v128h-17zM241 62h17v128h-17zM193 66h14v20h-14z"/>',
    pagoda: '<path fill="#f7d9a0" d="M0 0h400v200H0z"/><circle class="c-sun" cx="318" cy="56" r="26" fill="#ff7a5c"/><path fill="#d8a873" d="M0 150l70-46 70 40 90-58 80 50 90-40v104H0z"/><path fill="#17203a" d="M140 92q60-14 60-44 0 30 60 44l-8 10H148zM120 138q44-10 52-30h56q8 20 52 30l-8 11H128zM162 102h76v8h-76zM148 149h104v36H148z"/><path class="c-blink" fill="#ffd84a" d="M190 158h20v27h-20zM160 160h14v14h-14zM226 160h14v14h-14z"/><path fill="#a8663d" d="M0 184h400v16H0z"/>',
    tower: '<path fill="#ffd9c9" d="M0 0h400v200H0z"/><circle class="c-sun" cx="300" cy="62" r="28" fill="#ff8a66"/><path class="c-drift" fill="#fff" opacity=".9" d="M60 56a14 14 0 0 1 27-6 12 12 0 0 1 19 10 9 9 0 0 1-1 18H57a11 11 0 0 1 3-22z"/><path fill="#c7a3b5" d="M0 150h46v-26h40v16h38v-30h30v40h92v-34h34v22h44v-28h40v40h36v50H0z"/><path fill="#5fab7c" d="M0 172q200-22 400 0v28H0z"/><path fill="#17203a" d="M197 14h6l5 46 9 50 27 72h-24q-7-30-20-30t-20 30h-24l27-72 9-50zM180 106h40v7h-40zM188 64h24v6h-24z"/>',
    clock: '<path fill="#cddcec" d="M0 0h400v200H0z"/><path class="c-drift" fill="#fff" d="M70 44a14 14 0 0 1 27-6 12 12 0 0 1 19 10 9 9 0 0 1-1 18H67a11 11 0 0 1 3-22zM300 70a12 12 0 0 1 23-5 10 10 0 0 1 16 8 8 8 0 0 1-1 15h-40a9 9 0 0 1 2-18z"/><path fill="#9aa9c4" d="M0 150h60v-18h50v-22h14v22h40v18h236v50H0z"/><path fill="#c08a4a" d="M252 64h42v92h-42z"/><path fill="#17203a" d="M248 60l25-46 25 46z"/><circle cx="273" cy="84" r="15" fill="#fff8e6"/><path stroke="#17203a" stroke-width="3" stroke-linecap="round" d="M273 84v-9M273 84l7 4"/><path stroke="#8d6231" stroke-width="3" d="M262 108v42M273 108v42M284 108v42"/><path fill="#4c5b80" d="M0 156h400v44H0z"/><g class="c-drift"><path fill="#d9332b" d="M92 120h78a6 6 0 0 1 6 6v42H86v-42a6 6 0 0 1 6-6z"/><path fill="#cfe6f5" d="M94 127h14v12H94zM112 127h14v12h-14zM130 127h14v12h-14zM148 127h20v12h-20zM94 146h14v10H94zM112 146h14v10h-14zM148 146h20v10h-20z"/><circle cx="106" cy="169" r="8" fill="#17203a"/><circle cx="156" cy="169" r="8" fill="#17203a"/></g>',
    gaudi: '<path fill="#bfe7f3" d="M0 0h400v200H0z"/><circle class="c-sun" cx="72" cy="54" r="26" fill="#ffd84a"/><path fill="#58b7d6" d="M0 138h400v62H0z"/><path fill="#c98a52" d="M148 180V84q6-40 12-48 6 8 12 48v96zM176 180V66q7-42 14-52 7 10 14 52v114zM208 180V66q7-42 14-52 7 10 14 52v114zM240 180V84q6-40 12-48 6 8 12 48v96z"/><path fill="#a96d3b" d="M140 132h132v54H140z"/><path fill="#ffd84a" d="M155 36h10v-9h-10zM185 14h10V5h-10zM217 14h10V5h-10zM247 36h10v-9h-10z"/><path class="c-blink" stroke="#ffe7a8" stroke-width="5" stroke-dasharray="6 9" d="M160 70v56M190 56v70M222 56v70M252 70v56"/><path fill="#5b3a22" d="M194 186v-28q12-18 24 0v28zM158 186v-20q8-12 16 0v20zM238 186v-20q8-12 16 0v20z"/><path fill="#2f8f6b" d="M0 186q60-34 128-6 72 10 144 0 70-28 128 4v16H0z"/><g fill="#d9432b"><circle cx="60" cy="184" r="5"/><circle cx="96" cy="180" r="5"/><circle cx="322" cy="180" r="5"/><circle cx="356" cy="184" r="5"/></g>',
    arena: '<path fill="#ffe2b0" d="M0 0h400v200H0z"/><circle class="c-sun" cx="86" cy="60" r="30" fill="#ff9a5a"/><path fill="#dca36b" d="M76 176V96q58-18 124-18l64-32q60 8 62 52v78z"/><path fill="#b97c48" d="M76 120q124-24 250 0v8q-126-22-250 0zM76 148q124-18 250 0v7q-126-16-250 0z"/><g fill="#5b3421"><path d="M92 116v-10q6-9 12 0v8zM116 112v-10q6-9 12 0v8zM142 109V99q6-9 12 0v9zM168 107V97q6-9 12 0v10zM194 106V96q6-9 12 0v10zM222 106V96q6-9 12 0v10zM248 108V98q6-9 12 0v10zM274 110v-10q6-9 12 0v12zM300 114v-10q6-9 12 0v12z"/><path d="M90 146v-12q7-10 14 0v10zM116 142v-12q7-10 14 0v10zM142 140v-12q7-10 14 0v11zM168 139v-12q7-10 14 0v12zM194 139v-12q7-10 14 0v12zM222 139v-12q7-10 14 0v12zM248 140v-11q7-10 14 0v13zM274 142v-11q7-10 14 0v13zM300 145v-11q7-10 14 0v13zM90 176v-14q7-10 14 0v14zM116 176v-16q7-10 14 0v16zM142 176v-17q7-10 14 0v17zM168 176v-17q7-10 14 0v17zM194 176v-17q7-10 14 0v17zM222 176v-17q7-10 14 0v17zM248 176v-17q7-10 14 0v17zM274 176v-16q7-10 14 0v16zM300 176v-14q7-10 14 0v14z"/></g><path fill="#7fae6b" d="M0 174h400v26H0z"/><path fill="#2f6b4a" d="M34 176c-16-4-18-22-2-28 2-16 26-16 28 0 16 6 12 26-4 28zM352 176c-14-4-16-20-2-25 2-14 23-14 25 0 14 5 11 23-3 25z"/>',
    canal: '<path fill="#ffdcc4" d="M0 0h400v200H0z"/><circle class="c-sun" cx="200" cy="74" r="28" fill="#ff8a66"/><path fill="#e8795a" d="M0 44h58v96H0z"/><path fill="#ffd27a" d="M58 60h46v80H58z"/><path fill="#8fc7b5" d="M104 78h36v62h-36z"/><path fill="#f3b0a4" d="M342 40h58v100h-58z"/><path fill="#7db4d8" d="M296 62h46v78h-46z"/><path fill="#f4e0b5" d="M260 80h36v60h-36z"/><path fill="#17203a" d="M12 62h12v18H12zM34 62h12v18H34zM12 96h12v18H12zM34 96h12v18H34zM70 76h9v15h-9zM86 76h9v15h-9zM70 104h9v15h-9zM86 104h9v15h-9zM116 92h9v14h-9zM354 60h12v18h-12zM378 60h12v18h-12zM354 96h12v18h-12zM378 96h12v18h-12zM306 78h9v15h-9zM324 78h9v15h-9zM306 106h9v15h-9zM324 106h9v15h-9zM273 94h9v14h-9z"/><path fill="#3a9bb8" d="M0 140h400v60H0z"/><path fill="none" stroke="#fff6ea" stroke-width="11" d="M138 142q62-46 124 0"/><path class="c-wave" fill="#62b6cd" d="M0 164q50-10 100 0t100 0 100 0 100 0v10q-50-10-100 0t-100 0-100 0-100 0z"/><g class="c-boat"><path fill="#17203a" d="M120 158q14 22 40 22h80q28 0 44-26-18 12-44 12h-80q-24 0-40-8z"/><path stroke="#7a4b3a" stroke-width="4" stroke-linecap="round" d="M250 120l-22 66"/><circle cx="246" cy="130" r="7" fill="#ffd9b8"/><path fill="#fff" d="M239 138h14v26h-14z"/><path fill="#d9432b" d="M239 144h14v5h-14zM239 154h14v5h-14zM237 125h18v4h-18z"/></g>',
    oldtown: '<path fill="#f9dfb8" d="M0 0h400v200H0z"/><circle class="c-sun" cx="320" cy="52" r="26" fill="#ff9a5a"/><path fill="#c8b6a6" d="M0 130q110-46 220-20t180-16v106H0z"/><path fill="#5a5f80" d="M120 106V60l10-30 10 30v46zM150 106V60l10-30 10 30v46z"/><path fill="#fff2dc" d="M20 178v-46h52v46zM76 178v-58h46v58zM176 178v-54h50v54zM232 178v-42h54v42zM292 178v-56h44v56zM342 178v-40h50v40z"/><path fill="#d9532f" d="M14 134l32-28 32 28zM70 122l29-30 29 30zM170 126l31-30 31 30zM226 138l33-26 33 26zM286 124l28-30 28 30zM336 140l31-26 31 26z"/><path fill="#b98a58" d="M126 178v-72h44v72z"/><circle cx="148" cy="126" r="13" fill="#17203a"/><path stroke="#ffd84a" stroke-width="3" stroke-linecap="round" d="M148 126v-8M148 126l6 3"/><path class="c-blink" fill="#ffb73d" d="M34 146h10v12H34zM52 146h10v12H52zM88 138h9v12h-9zM104 138h9v12h-9zM188 142h10v12h-10zM206 142h10v12h-10zM248 150h10v11h-10zM266 150h10v11h-10zM304 140h9v12h-9zM318 140h9v12h-9zM356 150h10v11h-10z"/><path fill="#5d9fc0" d="M0 176h400v24H0z"/>',
    palace: '<path fill="#d5ecf6" d="M0 0h400v200H0z"/><path class="c-drift" fill="#fff" d="M60 42a14 14 0 0 1 27-6 12 12 0 0 1 19 10 9 9 0 0 1-1 18H57a11 11 0 0 1 3-22zM300 34a12 12 0 0 1 23-5 10 10 0 0 1 16 8 8 8 0 0 1-1 15h-40a9 9 0 0 1 2-18z"/><path fill="#7fb48a" d="M0 136q90-30 200-14t200-8v86H0z"/><path fill="#f2c14e" d="M50 92h300v62H50zM160 70h80v84h-80z"/><path fill="#8a5a3c" d="M44 84h312l-12 10H56zM154 64l46-26 46 26v8h-92z"/><path fill="#fff" d="M50 120h300v4H50z"/><path fill="#5b6f96" d="M64 100h10v14H64zM86 100h10v14H86zM108 100h10v14h-10zM130 100h10v14h-10zM260 100h10v14h-10zM282 100h10v14h-10zM304 100h10v14h-10zM326 100h10v14h-10zM64 130h10v18H64zM86 130h10v18H86zM108 130h10v18h-10zM130 130h10v18h-10zM260 130h10v18h-10zM282 130h10v18h-10zM304 130h10v18h-10zM326 130h10v18h-10zM172 84h12v20h-12zM194 84h12v20h-12zM216 84h12v20h-12zM190 154v-24q10-12 20 0v24z"/><path fill="#4c9a66" d="M0 154h400v46H0z"/><path fill="#f3e3c0" d="M176 154h48l34 46H142z"/><g fill="#e4587a"><circle cx="60" cy="178" r="7"/><circle cx="84" cy="184" r="7"/><circle cx="108" cy="176" r="7"/><circle cx="292" cy="176" r="7"/><circle cx="316" cy="184" r="7"/><circle cx="340" cy="178" r="7"/></g>',
    alps: '<path fill="#bfe1f5" d="M0 0h400v200H0z"/><circle class="c-sun" cx="60" cy="46" r="22" fill="#ffd84a"/><path fill="#7c94bd" d="M-10 160L84 66l54 50 76-96 70 82 46-40 90 98z"/><path fill="#fff" d="M214 20l-40 51 18 12 20-18 22 20 26-12zM84 66l-24 24 14 8 12-10 14 10 8-8zM330 62l-22 19 14 9 10-8 14 10 12-8z"/><path class="c-drift" fill="#fff" opacity=".9" d="M286 46a12 12 0 0 1 23-5 10 10 0 0 1 16 8 8 8 0 0 1-1 15h-40a9 9 0 0 1 2-18z"/><path fill="#6dbb6a" d="M0 152q110-40 220-12t180-14v74H0z"/><path fill="#3f9150" d="M0 182q120-26 240-8t160-8v34H0z"/><path stroke="#e9eef4" stroke-width="5" d="M0 170h400"/><g class="c-boat"><path fill="#d9332b" d="M96 144h62v22H96zM162 144h62v22h-62zM228 144h46q16 4 20 22h-66z"/><path fill="#fff3c9" d="M102 149h12v8h-12zM120 149h12v8h-12zM138 149h12v8h-12zM168 149h12v8h-12zM186 149h12v8h-12zM204 149h12v8h-12zM234 149h12v8h-12zM252 149h12v8h-12z"/></g><path fill="#8a5a3c" d="M318 168v-20h34v20z"/><path fill="#5b3421" d="M310 150l25-18 25 18z"/><path fill="#1f6b46" d="M30 170l12-34 12 34zM58 172l10-26 10 26z"/>',
    palm: '<path fill="#9fe3e0" d="M0 0h400v200H0z"/><circle class="c-sun" cx="206" cy="66" r="30" fill="#fff3a6"/><path fill="#22a7b5" d="M0 104h400v60H0z"/><path class="c-wave" fill="#57cbd0" d="M0 122q50-8 100 0t100 0 100 0 100 0v10q-50-8-100 0t-100 0-100 0-100 0z"/><path fill="#ffe7b0" d="M0 152q200-34 400 6v42H0z"/><path fill="none" stroke="#8a5a3c" stroke-width="10" stroke-linecap="round" d="M112 176q-4-60 26-104M300 178q10-44-10-88"/><g fill="#1f8a5c"><path d="M138 72q-36-22-62 4 34-8 62-4zM138 72q-20-36-50-34 30 12 50 34zM138 72q16-34 48-28-32 8-48 28zM138 72q34-12 54 16-28-16-54-16zM138 72q-34 6-36 36 12-24 36-36z"/><path d="M290 90q-30-18-52 4 28-6 52-4zM290 90q-16-30-42-28 26 10 42 28zM290 90q14-28 40-22-26 6-40 22zM290 90q28-10 46 14-24-14-46-14z"/></g><path fill="#ff7a5c" d="M186 160a34 22 0 0 1 60-8z"/><path stroke="#17203a" stroke-width="4" d="M216 152l8 26"/><path fill="#fff" d="M176 178h62v8h-62z"/>',
    isle: '<path fill="#ffd3bf" d="M0 0h400v200H0z"/><circle class="c-sun" cx="106" cy="62" r="26" fill="#ff8a66"/><path class="c-drift" fill="#fff" d="M250 34a14 14 0 0 1 27-6 12 12 0 0 1 19 10 9 9 0 0 1-1 18h-48a11 11 0 0 1 3-22z"/><path fill="#4f8f77" d="M62 138q70-8 110-76 10-10 26-6t28 0q12-4 20 10 42 64 112 72z"/><path fill="#35705c" d="M176 62q12 10 24 4t24 4 22-4q-4-12-20-10t-28 0-22 6z"/><path fill="#7fc08d" d="M86 138q40-26 90-12t88-6 72 18z"/><path fill="#2f86b8" d="M0 134h400v66H0z"/><path class="c-wave" fill="#56a9d2" d="M0 156q50-9 100 0t100 0 100 0 100 0v10q-50-9-100 0t-100 0-100 0-100 0z"/><g fill="#ffd84a"><circle cx="126" cy="132" r="5"/><circle cx="142" cy="128" r="5"/><circle cx="158" cy="131" r="5"/><circle cx="282" cy="131" r="5"/><circle cx="268" cy="128" r="5"/></g><g class="c-boat"><path fill="#17203a" d="M300 168h50l-9 13h-32z"/><path fill="#fff" d="M324 164v-34l20 34z"/></g>',
    port: '<path fill="#bcdcf2" d="M0 0h400v200H0z"/><path class="c-drift" fill="#fff" d="M70 34a14 14 0 0 1 27-6 12 12 0 0 1 19 10 9 9 0 0 1-1 18H67a11 11 0 0 1 3-22z"/><path fill="#7da7c9" d="M0 112l46-30 40 22 44-34 60 42h210v30H0z"/><path fill="#e9eef6" d="M268 112V66h22v46zM294 112V50h24v62zM322 112V74h20v38zM346 112V58h22v54z"/><path fill="#2d7fb0" d="M0 124h400v76H0z"/><path stroke="#fff" stroke-width="7" d="M0 120h400"/><path fill="none" stroke="#d9432b" stroke-width="5" d="M0 76q50 42 104-32 96 126 192 0 54 74 104 32"/><path fill="#d9432b" d="M98 36h12v108H98zM290 36h12v108h-12z"/><path stroke="#d9432b" stroke-width="2" d="M128 70v48M152 92v26M176 104v14M200 107v11M224 104v14M248 92v26M272 70v48M76 74v44M50 88v30M24 88v30M324 74v44M350 88v30M376 88v30"/><path class="c-wave" fill="#58a3cd" d="M0 158q50-9 100 0t100 0 100 0 100 0v10q-50-9-100 0t-100 0-100 0-100 0z"/><g class="c-boat"><path fill="#fff" d="M168 150h56v14h-56z"/><path fill="#17203a" d="M152 164h92l-14 18h-64z"/><path fill="#ffd84a" d="M182 138h22v12h-22z"/></g>',
    lantern: '<path fill="#3a2350" d="M0 0h400v200H0z"/><path fill="#54336b" d="M0 78l50-22 50 22v122H0zM104 88l54-24 54 24v112H104zM216 80l48-22 48 22v120h-96zM316 88l48-24 48 24v112h-96z"/><path fill="#ffb73d" d="M14 104h22v24H14zM58 104h22v24H58zM122 112h20v22h-20zM174 112h20v22h-20zM232 104h20v24h-20zM276 104h20v24h-20zM334 112h20v22h-20z"/><path fill="none" stroke="#1d1030" stroke-width="3" d="M0 30q100 46 200 8 100 38 200-8"/><g class="c-blink"><path fill="#ff5a3c" d="M40 46h32v26H40zM148 54h32v26h-32zM318 46h32v26h-32z"/><path fill="#ffd84a" d="M94 56h32v26H94zM222 50h32v26h-32zM270 58h32v26h-32z"/></g><path stroke="#ffe7a8" stroke-width="3" d="M56 72v9M110 82v9M164 80v9M238 76v9M286 84v9M334 72v9"/><path fill="#22122f" d="M0 176h400v24H0z"/><path fill="#d9432b" d="M66 140h110l10 18H56zM226 140h110l10 18H216z"/><path fill="#fff" d="M88 140h22l-2 18H82zM132 140h22l6 18h-24zM248 140h22l-2 18h-26zM292 140h22l6 18h-24z"/><path fill="#8a5a3c" d="M66 158h110v24H66zM226 158h110v24H226z"/><g fill="#fff3c9"><circle cx="92" cy="156" r="7"/><circle cx="118" cy="156" r="7"/><circle cx="146" cy="156" r="7"/><circle cx="256" cy="156" r="7"/><circle cx="284" cy="156" r="7"/><circle cx="310" cy="156" r="7"/></g>',
    skyline: '<path fill="#25306b" d="M0 0h400v200H0z"/><circle cx="330" cy="42" r="18" fill="#ffe7a8"/><path fill="#3c4a94" d="M0 144V92h34V70h30v36h30V58h34v40h26V80h36v64zM220 144V88h30V64h32v30h28V76h34v28h26V84h30v60z"/><path fill="#ff7ab0" d="M190 144V30l8-20 8 20v114z"/><circle cx="198" cy="66" r="15" fill="#ff9cc6"/><circle cx="198" cy="112" r="20" fill="#ff9cc6"/><path fill="#7fd1ff" d="M256 144V44l22-18 12 18v100zM104 144V54h30v90z"/><g class="c-blink" fill="#ffe27a"><path d="M10 100h8v8h-8zM42 80h8v8h-8zM74 114h8v8h-8zM112 64h14v5h-14zM112 78h14v5h-14zM112 92h14v5h-14zM112 106h14v5h-14zM162 90h8v8h-8zM264 54h16v5h-16zM264 68h16v5h-16zM264 82h16v5h-16zM264 96h16v5h-16zM264 110h16v5h-16zM320 86h8v8h-8zM352 112h8v8h-8zM378 94h8v8h-8z"/></g><path fill="#141b45" d="M0 144h400v56H0z"/><path class="c-wave" fill="#4a5cb5" opacity=".8" d="M180 154h38v4h-38zM188 168h24v4h-24zM104 156h30v4h-30zM258 160h32v4h-32zM30 164h34v4H30zM330 156h36v4h-36z"/><g class="c-boat"><path fill="#ffd84a" d="M60 170h60v8H60z"/><path fill="#d9432b" d="M48 178h84l-12 12H60z"/></g>',
    hanok: '<path fill="#ffe6cf" d="M0 0h400v200H0z"/><circle class="c-sun" cx="318" cy="56" r="26" fill="#ff9a6a"/><path fill="#b9cfae" d="M0 112q70-50 150-18t130-12 120 22v96H0z"/><path fill="#8fb28a" d="M0 138q110-30 220-8t180-6v76H0z"/><path fill="#2c3350" d="M62 92q52-4 74-34h128q22 30 74 34l-12 16H74z"/><path fill="#454e74" d="M132 64h136l6 8H126z"/><path fill="#fff6e6" d="M88 108h224v54H88z"/><path fill="#8a4b32" d="M84 106h232v8H84zM88 108h10v54H88zM142 108h10v54h-10zM248 108h10v54h-10zM302 108h10v54h-10z"/><path fill="#e2c49a" d="M106 120h30v34h-30zM264 120h30v34h-30zM160 118h36v44h-36zM204 118h36v44h-36z"/><path stroke="#8a4b32" stroke-width="2" d="M121 120v34M106 131h30M106 143h30M279 120v34M264 131h30M264 143h30M178 118v44M160 132h36M160 146h36M222 118v44M204 132h36M204 146h36"/><path fill="#a9a195" d="M76 162h248v10H76z"/><path fill="#d8c8a8" d="M0 172h400v28H0z"/><path fill="#7a4b3a" d="M34 172v-40h8v40z"/><g fill="#ffa9bd"><circle cx="26" cy="126" r="16"/><circle cx="48" cy="120" r="18"/><circle cx="40" cy="104" r="14"/></g><path fill="#4c8a66" d="M352 174v-20h6v20zM336 158l19-40 19 40z"/>',
    wat: '<path fill="#ffdca0" d="M0 0h400v200H0z"/><circle class="c-sun" cx="92" cy="62" r="30" fill="#ff8f5a"/><path fill="#e9a35c" d="M0 140q80-24 180-8t220-10v78H0z"/><path fill="#c78a1e" d="M112 168q6-48 22-70 6-30 10-66 4 36 10 66 16 22 22 70z"/><path fill="#f5c542" d="M120 168q6-44 18-66l6-40 6 40q12 22 18 66z"/><path fill="#1f7a5c" d="M204 104l62-52 62 52z"/><path fill="#d9432b" d="M216 104l50-42 50 42zM192 128l26-24h96l26 24z"/><path fill="#f5c542" d="M204 104l62-52 62 52-6 2-56-46-56 46zM262 34h8v22h-8z"/><path fill="#fff6e6" d="M206 128h120v40H206z"/><path fill="#c78a1e" d="M206 128h8v40h-8zM236 128h8v40h-8zM288 128h8v40h-8zM318 128h8v40h-8z"/><path fill="#7a2f22" d="M252 168v-26l14-12 14 12v26z"/><path fill="#8f6a48" d="M96 168h250v10H96z"/><path fill="#4f9a72" d="M0 178h400v22H0z"/><path fill="none" stroke="#7a4b3a" stroke-width="7" stroke-linecap="round" d="M44 180q-2-40 6-66"/><g fill="#2f8a5c"><path d="M50 114q-26-14-40 8 22-6 40-8zM50 114q-12-26-34-22 22 8 34 22zM50 114q12-24 34-18-22 6-34 18zM50 114q24-8 36 14-18-14-36-14z"/></g>',
    lights: '<path fill="#1f2a5c" d="M0 0h400v200H0z"/><circle cx="66" cy="40" r="17" fill="#ffe7a8"/><path fill="#33427f" d="M0 128l70-54 60 36 80-60 90 58 100-40v70H0z"/><path fill="#4b5da6" d="M16 146V96h34v50zM60 146V78h28v68zM300 146V82h32v64zM342 146v-44h40v44z"/><path fill="#7fa8e0" d="M98 146V62l18-14v98zM126 146V88h34v58zM240 146V74h26v72zM274 146v-40h20v40z"/><path fill="#a9d3f5" d="M170 146V52l16-28 16 28v94zM210 146V66l22-16v96z"/><g class="c-blink" fill="#ffe27a"><path d="M24 106h7v7h-7zM37 120h7v7h-7zM68 90h7v7h-7zM68 112h7v7h-7zM102 74h8v6h-8zM102 92h8v6h-8zM102 110h8v6h-8zM134 98h7v7h-7zM147 114h7v7h-7zM180 60h12v5h-12zM180 76h12v5h-12zM180 92h12v5h-12zM180 108h12v5h-12zM216 76h10v6h-10zM216 96h10v6h-10zM248 86h8v6h-8zM248 106h8v6h-8zM310 94h8v7h-8zM310 114h8v7h-8zM352 112h8v7h-8zM368 126h8v7h-8z"/></g><path fill="#101739" d="M0 146h400v54H0z"/><path class="c-wave" fill="#ffd84a" opacity=".5" d="M98 154h20v3H98zM172 156h30v3h-30zM214 164h18v3h-18zM242 154h24v3h-24zM62 162h24v3H62zM304 158h26v3h-26z"/><g class="c-boat"><path fill="#d9432b" d="M196 130q44 6 54 40h-54zM190 136q-28 8-34 34h34z"/><path fill="#8a5a3c" d="M144 174h118l-14 14h-90z"/></g>',
    snow: '<path fill="#cfe2f5" d="M0 0h400v200H0z"/><path fill="#a9c6e4" d="M0 130l90-60 70 50 80-70 160 90v60H0z"/><path fill="#fff" d="M0 160q100-34 210-8t190-12v60H0z"/><path fill="#c9543d" d="M150 124h84v44h-84z"/><path fill="#fff" d="M138 128l54-42 54 42q-54-16-108 0z"/><path fill="#ffd84a" d="M166 136h16v16h-16zM202 136h16v16h-16z"/><path fill="#2c7a62" d="M70 170l20-54 20 54zM292 166l22-62 22 62z"/><path class="c-fall" stroke="#fff" stroke-width="7" stroke-linecap="round" d="M40 40h.1M110 26h.1M176 48h.1M250 30h.1M330 52h.1M370 24h.1M62 88h.1M286 84h.1M140 120h.1M220 150h.1M350 130h.1M40-160h.1M110-174h.1M176-152h.1M250-170h.1M330-148h.1M370-176h.1M62-112h.1M286-116h.1M140-80h.1M220-50h.1M350-70h.1"/>'
  }[k];
  return `<svg class="cover" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

/* ---------- 화면 ---------- */
let area = 'all', trip = null, tab = 'plan', day = 'all', map = null, layer = null, picking = false, bigMap = false, sorts = [], fitKey = '', bodyKey = '', greeted = false;
const app = $('#app');
function route() {
  const h = location.hash;
  afterClose = null; closeDlg();
  if (h.startsWith('#s=')) { const raw = h.slice(3); history.replaceState(null, '', location.pathname); trip = null; render(); return receive(raw); }
  if (h.startsWith('#k=')) { let k = ''; try { k = decodeURIComponent(h.slice(3)).slice(0, 60); } catch { } history.replaceState(null, '', location.pathname); if (k) setFlag(CODE, k); }
  const id = h.startsWith('#t=') ? h.slice(3) : '';
  const next = trips.find(t => t.id === id) || null;
  if (id && !next) { history.replaceState(null, '', location.pathname); trip = null; render(); return openDlg('이 여행은 여기에 없어요', '<p>여행은 만든 사람의 브라우저에만 저장돼요. 주소창의 주소를 받았다면, 보낸 사람에게 갈래의 <b>보내기</b> 버튼으로 다시 보내달라고 해주세요.</p><p class="small mute">내가 만든 여행이라면 만들 때 쓴 브라우저에서 열어보세요.</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>'); }
  if (next !== trip) { tab = next && liveDay(next) >= 0 && next.places.some(p => p.day >= 0) ? 'today' : 'plan'; day = 'all'; picking = false; bigMap = false; fitKey = ''; railAt = null; bodyKey = ''; seenInPreview.clear(); scrollTo(0, 0); }
  trip = next; render(); if (trip && tab === 'plan' && trip.places.length) setTimeout(firstTour, 400);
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
  $('.top').innerHTML = `${cover(trip.cover)}<div><div class="row"><button class="ico" data-a="home" aria-label="여행 목록으로">${ico('back')}</button><span class="grow"></span><button class="ico" data-a="tour" aria-label="사용법 보기">${ico('help')}</button><button class="ico" data-a="editTrip" aria-label="여행 정보 고치기">${ico('edit')}</button><button class="sun" data-a="share">${ico('share')}보내기</button></div><h1>${esc(trip.title)}</h1><p>${fmt(trip.start)} ~ ${fmt(trip.end)} · ${dday(trip)}${trip.dest.name ? ' · ' + esc(trip.dest.name) : ''}</p></div>`;
  $('.tabs').innerHTML = [...(isPast(trip) ? [] : [['today', liveDay(trip) >= 0 ? '오늘' : '당일']]), ['plan', '일정'], ['money', '가계부'], ['ready', '준비']].map(([k, n]) => `<button aria-current="${tab === k}" data-a="tab" data-v="${k}">${n}</button>`).join('');
  if (tab === 'today' && isPast(trip)) tab = 'plan';
  const plan = tab === 'plan';
  $('.days').hidden = $('.fab').hidden = !plan;
  $('.mapbox').hidden = !plan && innerWidth < 940;
  $('.mapbox').classList.toggle('big', bigMap);
  $('.size').setAttribute('aria-label', bigMap ? '지도 줄이기' : '지도 크게 보기');
  $('.hint').hidden = !picking;
  $('.hint').innerHTML = '지도에서 추가할 곳을 눌러주세요<button data-a="pickOff">취소</button>';
  ({ today: renderToday, plan: renderPlan, money: renderMoney, ready: renderReady })[tab]();
  const key = [trip.id, tab, day].join(), el = $('.body'); if (key !== bodyKey) { bodyKey = key; el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); clearTimeout(paint.t); paint.t = setTimeout(() => el.classList.remove('enter'), 1600); }
  if (!$('.mapbox').hidden) drawMap();
  onScroll();
}
const letters = (t, n = 0) => [...t].map((c, i) => c === ' ' ? ' ' : `<i style="--i:${i + n}">${c}</i>`).join('');
const cards = () => GUIDES.filter(x => area === 'all' || x.cc === area || LANDS[x.cc]?.zone === area).map(x => `<button class="scard" data-a="guide" data-v="${x.id}">${cover(x.cover)}<span><b>${x.name}</b><small>${x.area} · ${x.days - 1}박 ${x.days}일</small><small>${x.sum}</small></span></button>`).join('');
function renderHome() {
  const list = [...trips].sort((a, b) => { const pa = a.end < today(), pb = b.end < today(); return pa - pb || (pa ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)); });
  const soon = list[0] && !isPast(list[0]) ? list[0] : null;
  app.innerHTML = `<main class="home"><header class="sky${list.length ? ' brief' : ''}"><div class="stage${greeted ? '' : ' hello'}">${dayScene()}<div class="wrap"><div class="brand"><img src="icon.svg" alt="">갈래${lessMotion.matches && calm.matches ? '<button class="wake" data-a="motion">움직임 켜기</button>' : ''}</div>
  <div class="hero"><div><h1><span class="sr">이번엔 어디로 갈래?</span><span aria-hidden="true">${letters('이번엔')}<br>${letters('어디로 갈래?', 3)}</span></h1><p>가고 싶은 곳을 모아 날짜별로 놓으면 지도에 동선이 그려져요. 로그인은 필요 없어요.</p></div><div class="go"><button class="main" data-a="newTrip">${ico('plus')}새 여행</button>${soon ? `<a class="btn soon" href="#t=${soon.id}"><span>${liveDay(soon) >= 0 ? '오늘 일정 보기' : `${esc(soon.title)} ${dday(soon)}`}</span></a>` : ''}</div></div></div><button class="cue" data-a="down">아래로 내려보세요<i></i></button></div></header><div class="wrap">${tipHtml()}
  ${list.length ? `<div class="trips">${list.map(t => `<a class="trip" href="#t=${t.id}">${cover(t.cover)}<div><h2>${esc(t.title)}</h2><p class="mute">${fmt(t.start)} ~ ${fmt(t.end)} · ${dday(t)}</p>${nextOf(t) ? `<p class="then">다음은 ${esc(nextOf(t).name)}</p>` : ''}</div></a>`).join('')}</div>`
    : `<ol class="how"><li><b>여행 만들기</b><span>날짜만 정하면 돼요. 아래에서 취향에 맞는 곳을 추천받아도 좋아요.</span></li><li><b>장소 담기</b><span>이름으로 찾거나 추천 장소에서 골라요. 날짜는 나중에 정해도 돼요.</span></li><li><b>순서 정하기</b><span>끌어서 옮기거나 가까운 순서로 한 번에 정리해요.</span></li><li><b>친구에게 보내기</b><span>링크나 이미지로 보내요. 친구도 로그인 없이 봐요.</span></li></ol>`}
  ${aiHome()}${tasteHtml()}
  </div><footer class="night">${nightScene()}<canvas aria-hidden="true"></canvas><div class="foot wrap"><p>여행은 지금 쓰는 이 브라우저에만 저장돼요. 방문 기록과 사이트 데이터를 지우면 함께 사라지니 가끔 백업해 두세요.</p><p style="margin-top:6px">지도·검색 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · 추천 장소 <a href="https://en.wikivoyage.org/" target="_blank" rel="noopener">Wikivoyage</a> · 날씨 <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · 환율 <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p><div class="row" style="margin-top:8px">${list.length ? '<button data-a="backup">전체 백업</button>' : ''}<button data-a="restore">백업 파일 불러오기</button><button data-a="invite">친구에게 갈래 알려주기</button><button data-a="motion">${calm.matches ? '움직임 켜기' : '움직임 끄기'}</button></div></div></footer></main>`;
  greeted = true; watch();
  onScroll();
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
  const guide = guideOf();
  const start = trip.places.length ? '' : `<div class="box start"><h2>${guide ? `${guide.name}, 어디부터 갈까요?` : '가고 싶은 곳부터 담아볼까요?'}</h2><p class="mute">날짜는 몰라도 괜찮아요. 일단 담아두고 나중에 끌어서 날짜에 넣으면 돼요.</p><div class="row">${canRec() ? '<button class="main" data-a="recs">추천 장소 보기</button>' : ''}<button data-a="addPlace">이름으로 찾기</button></div></div>`;
  $('.body').innerHTML = aiBar() + (staleSent() ? '<div class="resend"><span>보낸 뒤에 일정이 바뀌었어요. 친구는 아직 예전 일정을 보고 있어요.</span><button data-a="share">다시 보내기</button></div>' : '') + start + shown.map(d => {
    const ps = of(d), loc = ps.filter(has);
    return `<section class="day" style="--c:${color(d)}"><div class="dayhead"><h2>${d + 1}일차</h2><span class="mute small">${fmt(dayIso(trip, d))}${w[dayIso(trip, d)] ? ' · ' + w[dayIso(trip, d)] : ''}${loc.length > 1 ? ` · 직선 ${km(pathLen(loc))}` : ''}</span></div>
    <ol class="stops line" data-day="${d}" data-empty="아직 비어 있어요. 장소를 추가하거나 찜한 곳을 끌어오세요.">${ps.map((p, i) => stopHtml(p, i, ps[i - 1])).join('')}</ol>
    ${ps.length && (n > 1 || loc.length > 1) ? `<div class="dayact">${loc.length > 2 ? `<button data-a="optimize" data-v="${d}">${ico('route')}가까운 순서로</button>` : ''}${land() === 'cn' || loc.length < 2 ? '' : `<a class="btn" target="_blank" rel="noopener" href="${esc(gmaps(loc))}">구글 지도 길찾기</a>`}${n > 1 && ps.length ? `<button data-a="swap" data-v="${d}">${ico('swap')}날짜 바꾸기</button>` : ''}</div>` : ''}</section>`;
  }).join('') + `<section class="day" style="--c:${color(-1)}"><div class="dayhead"><h2>찜한 곳</h2><span class="mute small">날짜를 아직 안 정한 곳</span>${canRec() ? `<button class="quiet swap" data-a="recs">${ico('plus')}추천 장소</button>` : ''}</div>${canArrange() ? `<button class="main auto" data-a="arrange">${ico('route')}날짜에 알아서 나누기</button>` : ''}<ol class="stops" data-day="-1" data-empty="가고 싶은 곳을 일단 여기 모아두세요.">${of(-1).map((p, i) => stopHtml(p, i)).join('')}</ol></section>`;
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
const dayNow = () => day;
function drawMap() {
  const view = dayNow();
  if (map && !document.contains(map.getContainer())) { map.remove(); map = null; }
  if (!map) {
    map = L.map('map', { zoomControl: innerWidth >= 940 }).setView([36.3, 127.8], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    layer = L.layerGroup().addTo(map); fitKey = '';
    map.on('click', e => { if (picking) { resumePick({ lat: +e.latlng.lat.toFixed(6), lon: +e.latlng.wrap().lng.toFixed(6), addr: '', loc: '' }); } });
  }
  map.invalidateSize(); layer.clearLayers(); marks.clear(); nowId = ''; mapTrain?.remove();
  const day = tab === 'today' ? todayIdx() : view, lines = [];
  map.getContainer().style.cursor = picking ? 'crosshair' : '';
  const pts = [], shown = [...(day === 'all' ? Array.from({ length: nDays(trip) }, (_, i) => i) : [day]), -1];
  for (const d of shown) {
    const line = [];
    of(d).forEach((p, i) => {
      if (!has(p)) return;
      const ll = [p.lat, p.lon], z = d < 0 ? 18 : 30; line.push(ll);
      if (d >= 0 || day === 'all') pts.push(ll);
      const el = document.createElement('div'); el.innerHTML = `<b>${esc(p.name)}</b><br>${d < 0 ? '찜한 곳' : `${d + 1}일차 ${i + 1}번째`}`;
      const mk = L.marker(ll, { icon: L.divIcon({ className: '', iconSize: [z, z], html: `<div class="mk" style="--c:${color(d)};width:${z}px;height:${z}px">${d < 0 ? '' : i + 1}</div>` }), alt: p.name, keyboard: true }).bindPopup(el).addTo(layer); marks.set(p.id, mk);
    });
    if (d >= 0 && line.length > 1) lines.push(L.polyline(line, { color: color(d), weight: 5, opacity: .85 }).addTo(layer));
  }
  if (tab === 'today') { const ps = of(day).filter(has), k = ps.filter(p => isDone(trip, p)).length; if (ps.length > 1) putTrain([ps[Math.max(0, k - 1)].lat, ps[Math.max(0, k - 1)].lon]); }
  const key = JSON.stringify([trip.id, day, pts, bigMap, trip.dest.lat, trip.dest.lon]);
  if (key !== fitKey) {
    fitKey = key; if (!calm.matches) { lines.forEach(l => { const e = l.getElement(); if (!e) return; e.setAttribute('pathLength', '1'); e.classList.add('drawn'); e.addEventListener('animationend', () => { e.classList.remove('drawn'); e.removeAttribute('pathLength'); }, { once: true }); }); let i = 0; marks.forEach(m => { const e = m.getElement()?.firstElementChild; if (e) { e.style.animationDelay = Math.min(i++, 16) * 45 + 'ms'; e.classList.add('pop'); } }); }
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
      .then(j => { j.daily.time.forEach((s, i) => { if (j.daily.temperature_2m_max[i] !== null) wx[k][s] = `${sky(j.daily.weather_code[i])} ${Math.round(j.daily.temperature_2m_min[i])}~${Math.round(j.daily.temperature_2m_max[i])}°`; }); if (trip && (tab === 'plan' || tab === 'today') && !$('.sortable-chosen')) render(); }).catch(() => { });
  }
  return wx[k];
}
let rates = null;
const rateOf = async cur => { if (cur === 'KRW') return 1; rates ||= getJson('https://open.er-api.com/v6/latest/KRW').then(j => j.rates); try { return 1 / (await rates)[cur]; } catch { rates = null; return null; } };
/* Nominatim 이용 정책에 맞춰 검색 버튼을 눌렀을 때만, 1초에 한 번 이하로 찾고 결과를 기억합니다 */
const found = new Map(); let lastAsk = 0;
async function nominatim(q, near, bounded, { limit = 8, box = 0 } = {}) {
  const wait = lastAsk + 1100 - Date.now(); lastAsk = Math.max(Date.now(), lastAsk + 1100);
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  const u = new URL('https://nominatim.openstreetmap.org/search');
  Object.entries({ q, format: 'jsonv2', limit, 'accept-language': 'ko', namedetails: '1' }).forEach(e => u.searchParams.set(...e));
  if (near) u.searchParams.set('viewbox', [near.lon - (box || .7), near.lat + (box || .6), near.lon + (box || .7), near.lat - (box || .6)].join());
  if (bounded) u.searchParams.set('bounded', '1');
  return (await getJson(u)).map(x => ({ name: x.name || x.display_name.split(',')[0], addr: x.display_name, lat: +x.lat, lon: +x.lon, cat: guess(x), loc: x.namedetails?.name || '' }));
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
const dlg = $('#dlg'); let opener = '', afterClose = null, typed = null;
/* 장소 창 위에 다른 창을 열었다 닫으면 쓰던 내용 그대로 돌아옵니다 */
const overPlace = open => { const d = $('[name=q][placeholder^="이름, 좌표"]', dlg) && typed?.(); open(); if (d) { const { id, ...v } = d; afterClose = () => placeDlg(v, trip.places.find(x => x.id === id) || null); } };
function openDlg(title, html, onSubmit) {
  dlg.innerHTML = `<form novalidate><div class="dh"><h2>${esc(title)}</h2><button type="button" class="ico quiet" data-a="close" aria-label="닫기">${ico('x')}</button></div>${html}</form>`;
  const f = $('form', dlg);
  f.onsubmit = e => { e.preventDefault(); onSubmit?.(new FormData(f), m => { const el = $('.err', f); if (el) el.textContent = m; }); };
  if (!dlg.open) { opener = keyOf(document.activeElement); dlg.showModal(); } dlg.scrollTop = 0; return f;
}
const closeDlg = () => { if (dlg.open) { dlg.close(); closed(); } };
/* Esc로 닫으면 close 이벤트로, 나머지는 closeDlg에서 바로 정리합니다. 두 번 불려도 괜찮습니다 */
dlg.addEventListener('close', closed);
function closed() { if (dlg.open) return; dlg.innerHTML = ''; const next = afterClose; afterClose = null; if (next && trip) return next(); if (opener && !document.activeElement?.closest('#app')) $(opener)?.focus({ preventScroll: true }); }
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

function tripDlg(t, pre) {
  let dest = t ? { ...t.dest } : { name: '', lat: null, lon: null };
  const f = openDlg(t ? '여행 정보' : '새 여행', `
  <label class="f">여행 이름<input name="title" maxlength="60" value="${esc(t?.title)}" placeholder="예: 엄마랑 교토" autocomplete="off"></label>${t || pre ? '' : exs('title', ['엄마랑 교토', '부산 먹방 여행', '친구들과 다낭', '제주 한 바퀴'])}
  <div class="two"><label class="f">가는 날<input type="date" name="start" value="${t?.start || today()}"></label><label class="f">오는 날<input type="date" name="end" value="${t?.end || iso(toMs(today()) + 2 * DAYMS)}"></label></div>
  <div class="f"><label for="q">어디로 가요?</label><div class="row" style="flex-wrap:nowrap"><input id="q" name="q" value="${esc(dest.name)}" placeholder="도시 이름" autocomplete="off"><button type="button" class="find">찾기</button></div><div class="res"></div><small class="hintq">도시를 정하면 날씨와 추천 장소가 나와요.</small></div>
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
      const r = !has(dest) && regionIn(q || (t ? '' : d.get('title'))); if (r) dest = { name: q || r.name, lat: r.lat, lon: r.lon, cc: r.cc };
      const v = { title: d.get('title').trim() || (q ? q + ' 여행' : '새 여행'), start: s, end: e, dest, cover: d.get('cover'), members: d.get('members').split(/[,，]/) };
      if (v.members.length > 20) return err('같이 가는 사람은 20명까지 적을 수 있어요.');
      let ok;
      if (t) { const out = trip.places.filter(p => p.day >= Math.round((toMs(e) - toMs(s)) / DAYMS) + 1).length; ok = change(x => Object.assign(x, clean({ ...x, ...v }, true)), out ? `없어진 날의 장소 ${out}곳을 찜한 곳으로 옮겼어요.` : '저장했어요.'); }
      else { const n = clean({ ...v, id: uid(), checks: PACK.map(x => ({ t: x })) }); ok = commit(() => trips.unshift(n)); if (ok) { closeDlg(); go(n.id); confetti(); setTimeout(() => { if (trip?.id === n.id && !dlg.open && canRec()) recsDlg(true); }, 700); return; } }
      if (ok) closeDlg(); else err(FULL);
    });
  wireSearch(f, null, r => { dest = { name: r.name || f.q.value, lat: r.lat, lon: r.lon, cc: ccOf(r.addr) }; f.q.value = dest.name; auto = ''; });
  /* 여행 이름에 적은 지역을 여행지로 채웁니다. 직접 적은 여행지는 건드리지 않습니다 */
  let auto = '';
  if (!t) f.elements.title.addEventListener('input', () => {
    if (f.q.value && f.q.value !== auto) return; const r = regionIn(f.elements.title.value), n = r?.name || ''; if (n === auto) return;
    auto = n; f.q.value = n; dest = r ? { name: n, lat: r.lat, lon: r.lon, cc: r.cc } : { name: '', lat: null, lon: null };
    const h = $('.hintq', f); h.textContent = n ? `${n} 여행이네요! 만들면 추천 장소를 바로 보여드릴게요.` : '도시를 정하면 날씨와 추천 장소가 나와요.'; h.classList.toggle('got', !!n);
  });
  if (pre) { const el = f.elements, s = iso(toMs(today()) + 14 * DAYMS); el.title.value = pre.title; el.start.value = s; el.end.value = iso(toMs(s) + (pre.days - 1) * DAYMS); el.cover.value = pre.cover; el.title.dispatchEvent(new Event('input')); }
}
/* 지도에서 찍는 동안 적던 내용을 들고 있다가 그대로 다시 엽니다 */
let draft = null;
function resumePick(at = {}) { const { id, ...v } = draft || {}; draft = null; picking = false; render(); placeDlg({ ...v, ...at }, trip.places.find(x => x.id === id) || null); }
function placeDlg(init = {}, p = null) {
  const v0 = { ...p, ...init };
  let pos = { lat: v0.lat ?? null, lon: v0.lon ?? null }, addr = v0.addr || '', loc = v0.loc || '';
  const near = has(trip.dest) ? trip.dest : trip.places.find(has) || null;
  const days = { '-1': '찜한 곳 (날짜 미정)' }; for (let i = 0; i < nDays(trip); i++) days[i] = `${i + 1}일차 · ${fmt(dayIso(trip, i))}`;
  const dv = v0.day ?? (day === 'all' ? -1 : day);
  // 정수처럼 보이는 키가 앞으로 정렬되므로 '찜한 곳'은 따로 맨 앞에 둡니다
  const first = `<option value="-1"${dv === -1 ? ' selected' : ''}>${days['-1']}</option>`; delete days['-1'];
  const f = openDlg(p ? '장소 고치기' : '장소 추가', `
  ${!p && canRec() ? `<button type="button" class="sun" data-a="recs">추천 장소에서 고르기</button>` : ''}
  <div class="f"><label for="q">장소 찾기</label><div class="row" style="flex-wrap:nowrap"><input id="q" name="q" placeholder="이름, 좌표, 구글 지도 주소" autocomplete="off"><button type="button" class="find">찾기</button></div>${p || v0.name ? '' : exs('q', searchEx(), '이렇게 찾아요')}<div class="res"></div>
  <div class="row small"><span class="pos mute"></span><button type="button" class="quiet pickbtn">지도에서 직접 찍기</button></div></div>
  ${p?.loc ? `<button type="button" data-a="big2" data-v="${p.id}">택시 기사님께 보여주기 (현지어)</button>` : ''}
  <label class="f">이름<input name="name" maxlength="100" value="${esc(v0.name)}" autocomplete="off"></label>
  <div class="f">종류${radios('cat', CATS, v0.cat || 'sight')}</div>
  <div class="two"><label class="f">날짜<select name="day">${first}${opt(days, dv)}</select></label><label class="f">시간<input type="time" name="time" value="${esc(v0.time)}"></label></div>
  <label class="f">메모<textarea name="memo" maxlength="1000" placeholder="예약 번호, 먹고 싶은 메뉴">${esc(v0.memo)}</textarea></label>${v0.memo ? '' : exs('memo', ['예약했어요. 예약 번호: ', '꼭 먹을 것: ', '노을 질 때 가기'])}
  <p class="err" role="alert"></p>
  <div class="acts">${p ? `<button type="button" class="quiet bad" data-a="delPlace" data-v="${p.id}">지우기</button>${p.day >= 0 ? `<button type="button" data-a="nudge" data-v="${p.id}" data-n="-1">위로</button><button type="button" data-a="nudge" data-v="${p.id}" data-n="1">아래로</button>` : ''}<span class="grow"></span>` : ''}<button class="main">${p ? '저장' : '추가'}</button></div>`,
    (d, err) => {
      const name = d.get('name').trim(); if (!name) { err('장소 이름을 적어주세요.'); return f.elements.name.focus(); }
      const v = { name, cat: d.get('cat'), day: +d.get('day'), time: d.get('time'), memo: d.get('memo').trim(), addr, loc: p && name !== p.name && loc === p.loc ? '' : loc, ...pos };
      const ok = change(t => {
        const x = p && t.places.find(y => y.id === p.id); if (!x) return t.places.push({ id: uid(), ...v });
        if (x.day !== v.day) t.places = [...t.places.filter(y => y !== x), x];
        Object.assign(x, v);
      });
      if (!ok) return err(FULL);
      closeDlg(); if (!p) toast(v.day < 0 ? '찜한 곳에 담았어요.' : `${v.day + 1}일차에 넣었어요.`);
    });
  const showPos = () => { $('.pos', f).innerHTML = has(pos) ? `위치가 정해졌어요. ${land() === 'cn' ? `<a target="_blank" rel="noopener" href="https://uri.amap.com/marker?position=${pos.lon},${pos.lat}&name=${encodeURIComponent(loc || v0.name || '위치')}&coordinate=wgs84">고덕지도에서 보기</a>` : `<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${pos.lat},${pos.lon}">구글 지도에서 보기</a>`}` : '위치 없이 이름만 적어도 돼요.'; };
  showPos();
  typed = () => { const d = new FormData(f); return { id: p?.id, name: d.get('name'), cat: d.get('cat'), day: +d.get('day'), time: d.get('time'), memo: d.get('memo'), addr, loc, ...pos }; };
  $('.pickbtn', f).onclick = () => { draft = typed(); closeDlg(); picking = true; render(); $('.mapbox').scrollIntoView({ block: 'center' }); };
  wireSearch(f, near, r => { pos = { lat: r.lat, lon: r.lon }; addr = r.addr; loc = r.loc || ''; if (r.name) f.elements.name.value = r.name; if (r.cat !== 'etc') { const c = $(`[name=cat][value=${r.cat}]`, f); if (c) c.checked = true; } showPos(); });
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
function moneyDlg(e, pre) {
  const last = trip.expenses.at(-1), cur = e?.cur || pre?.cur || last?.cur || curHere(), who = [...new Set([...trip.members, ...(e ? [e.payer, ...e.split] : [])])];
  const whoOpt = Object.fromEntries(who.map(m => [' ' + m, m]));
  const f = openDlg(e ? '지출 고치기' : '쓴 돈 적기', `
  ${pre ? `<div class="readnote">${pre.note}</div>` : !e && aiOn ? `<button type="button" class="sun" data-a="ai" data-v="receipt">${ico('camera')}영수증 찍어서 적기</button>` : ''}
  <label class="f">무엇에 썼어요?<input name="title" maxlength="60" value="${esc(e?.title ?? pre?.title)}" placeholder="예: 라멘" autocomplete="off"></label>${e || pre ? '' : exs('title', ['점심', '교통카드 충전', '입장권', '편의점', '숙소'])}
  <div class="two"><label class="f">금액<input name="amount" type="number" inputmode="decimal" min="0" step="any" value="${e?.amount ?? pre?.amount ?? ''}"></label><label class="f">통화<select name="cur">${opt(CURS, cur)}</select></label></div>
  <label class="f rate">환율 (1 단위에 몇 원)<input name="rate" type="number" inputmode="decimal" min="0" step="any" value="${e?.rate ?? ''}"><small>오늘 환율을 넣어드려요. 카드 환율에 맞게 고쳐도 돼요.</small></label>
  <div class="f">종류${radios('cat', Object.fromEntries(Object.entries(ECATS).map(([k, v]) => [k, v[0]])), e?.cat || (Object.hasOwn(ECATS, pre?.cat) ? pre.cat : 'food'))}</div>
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
  <form class="inline" data-f="check"><input name="t" maxlength="100" placeholder="더 챙길 것" aria-label="더 챙길 것" autocomplete="off"><button class="main">추가</button>${exs('t', ['접는 우산', '선크림', '슬리퍼', '잠옷', '간식', '선글라스'].filter(x => !trip.checks.some(c => c.t === x)).slice(0, 4))}</form></div>
  <div class="box"><h2>예약과 메모</h2><p class="mute small">항공편, 숙소 주소, 체크인 시간을 적어두세요. 여권 번호나 카드 번호는 적지 마세요.</p><ul class="list">${trip.notes.map(c => `<li><button class="open" data-a="editNote" data-v="${c.id}"><span>${esc(c.t)}<small style="white-space:pre-line">${esc(c.d)}</small></span></button></li>`).join('')}</ul><button style="margin-top:10px" data-a="addNote">${ico('plus')}메모 추가</button></div>${toolsHtml()}${landHtml()}`; tools();
}
function noteDlg(c) {
  openDlg(c ? '메모 고치기' : '메모 추가', `<label class="f">제목<input name="t" maxlength="100" value="${esc(c?.t)}" placeholder="예: 가는 비행기" autocomplete="off"></label>${c ? '' : exs('t', ['가는 비행기', '숙소 주소', '체크인 시간', '렌터카 예약'])}<label class="f">내용<textarea name="d" rows="5" maxlength="2000">${esc(c?.d)}</textarea></label><p class="err" role="alert"></p><div class="acts">${c ? `<button type="button" class="quiet bad" data-a="delNote" data-v="${c.id}">지우기</button><span class="grow"></span>` : ''}<button class="main">저장</button></div>`,
    (d, err) => { const v = { t: d.get('t').trim(), d: d.get('d').trim() }; if (!v.t) return err('제목을 적어주세요.'); if (change(t => { const x = c && t.notes.find(y => y.id === c.id); if (x) Object.assign(x, v); else t.notes.push({ id: uid(), ...v }); })) closeDlg(); else err(FULL); });
}

/* ---------- 필요한 순간에만 나오는 안내 ---------- */
const APP = location.origin + location.pathname;
const getFlag = k => { try { return localStorage.getItem(k); } catch { return null; } }, setFlag = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
/* 메신저나 SNS 앱 안에서 열린 화면은 저장 공간이 따로라서, 여행을 만들기 전에 알려줍니다 */
function inApp() { const u = navigator.userAgent; return /KAKAOTALK/i.test(u) ? '카카오톡' : /Instagram/i.test(u) ? '인스타그램' : /NAVER\(inapp/i.test(u) ? '네이버 앱' : /\bLine\//i.test(u) ? '라인' : /FBAN|FBAV/.test(u) ? '페이스북' : ''; }
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), isAndroid = () => /Android/.test(navigator.userAgent);
const installed = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
let installer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (!trip && !dlg.open) render(); });
addEventListener('appinstalled', () => { installer = null; if (!trip) render(); });
async function openOutside(url = location.href) {
  if (/KAKAOTALK/i.test(navigator.userAgent)) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url); return; }
  if (isAndroid()) { location.href = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;end'; return; }
  const ok = await copy(url, '링크를 복사했어요. 사파리 주소창에 붙여넣으세요.'); if (!ok) toast('화면의 메뉴에서 다른 브라우저로 열기를 눌러주세요.');
}
function tipHtml() {
  const a = inApp();
  if (a) return `<aside class="tipbar"><div><b>지금 ${a} 안에서 보고 있어요</b><p>여기서 만든 여행은 사파리나 크롬에서 안 보일 수 있어요. 브라우저에서 시작하는 게 안전해요.</p></div><button class="sun" data-a="outside">${isAndroid() || a === '카카오톡' ? '브라우저로 열기' : '링크 복사'}</button></aside>`;
  if (installed() || getFlag('gallae.install') || !(isIOS() || isAndroid() || installer)) return '';
  return `<aside class="tipbar"><div><b>홈 화면에 두면 앱처럼 열려요</b><p>${isIOS() && !trips.length ? '아이폰은 여행을 만들기 전에 추가하는 게 좋아요.' : '주소를 찾을 필요 없이 바로 열 수 있어요.'}</p></div><button class="sun" data-a="install">추가하기</button><button class="ico quiet" data-a="noInstall" aria-label="이 안내 닫기">${ico('x')}</button></aside>`;
}
async function install() {
  if (installer) { const p = installer; installer = null; await p.prompt(); const r = await p.userChoice; if (r.outcome === 'accepted') setFlag('gallae.install', '1'); return render(); }
  const ios = isIOS();
  openDlg('홈 화면에 추가하기', `<ol class="steps">${(ios ? ['화면의 공유 버튼을 눌러요. 네모에서 화살표가 올라가는 모양이에요.', '목록을 내려 <b>홈 화면에 추가</b>를 눌러요.', '홈 화면에 생긴 갈래를 열고, 거기서 여행을 만들어요.'] : ['브라우저의 메뉴 버튼을 눌러요. 크롬은 점 세 개 모양이에요.', '<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 눌러요.', '홈 화면에 생긴 갈래를 열어요.']).map(x => `<li>${x}</li>`).join('')}</ol>
  ${ios && trips.length ? '<p class="small">아이폰에서는 홈 화면의 갈래가 따로 저장돼서 지금 여행이 안 보일 수 있어요. 먼저 <b>전체 백업</b>을 저장한 뒤, 새로 연 갈래에서 불러오세요.</p>' : ''}
  <div class="acts">${ios && trips.length ? '<button type="button" data-a="backup">전체 백업</button>' : ''}<button type="button" class="main" data-a="close">알겠어요</button></div>`);
}
async function invite() {
  const text = '여행 일정 짜는 사이트야. 로그인 없이 바로 쓸 수 있어. 어디 갈지 모르겠으면 취향만 골라봐, 나라랑 지역을 추천해줘!';
  const url = APP + (aiOn && getFlag(CODE) ? '#k=' + encodeURIComponent(getFlag(CODE)) : '');
  if (navigator.share) { try { await navigator.share({ title: '갈래', text, url }); } catch { } return; }
  if (!await copy(text + '\n' + url, '소개 글과 링크를 복사했어요. 친구에게 붙여넣으세요.')) toast('복사하지 못했어요. 주소창의 주소를 보내주세요.');
}
/* 보낸 뒤에 일정이 바뀌면 다시 보내라고 알려줍니다. 내용이 아니라 짧은 지문만 기억합니다 */
function print(t) { const { i, ...v } = pack(t, false, false); let h = 5381; for (const c of JSON.stringify(v)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); }
const sentMap = () => { try { return JSON.parse(getFlag('gallae.sent')) || {}; } catch { return {}; } };
const markSent = () => { const m = sentMap(); m[trip.id] = print(trip); setFlag('gallae.sent', JSON.stringify(m)); if (tab === 'plan') render(); };
const staleSent = () => { const v = sentMap()[trip.id]; return !!v && v !== print(trip); };

/* ---------- 보내기와 받기. 내용은 # 뒤에 들어가서 서버로 전송되지 않습니다 ---------- */
const r5 = n => n === null ? null : +n.toFixed(5);
function pack(t, money, notes) {
  return { v: 1, i: t.id, n: t.title, s: t.start, e: t.end, c: t.cover, d: [t.dest.name, r5(t.dest.lat), r5(t.dest.lon), t.dest.cc], m: t.members, p: t.places.map(p => [p.day, p.name, p.cat, r5(p.lat), r5(p.lon), p.time, p.memo, p.loc]), ...(money ? { x: t.expenses.map(e => [e.title, e.amount, e.cur, e.rate, e.payer, e.split, e.cat]) } : {}), ...(notes ? { o: t.notes.map(c => [c.t, c.d]) } : {}) };
}
function unpack(j) {
  const a = v => Array.isArray(v) ? v : [], d = a(j.d);
  return clean({ id: j.i, title: j.n, start: j.s, end: j.e, cover: j.c, dest: { name: d[0], lat: d[1], lon: d[2], cc: d[3] }, members: j.m, places: a(j.p).map(a).map(p => ({ day: p[0], name: p[1], cat: p[2], lat: p[3], lon: p[4], time: p[5], memo: p[6], loc: p[7] })), expenses: a(j.x).map(a).map(e => ({ title: e[0], amount: e[1], cur: e[2], rate: e[3], payer: e[4], split: e[5], cat: e[6] })), notes: a(j.o).map(a).map(c => ({ t: c[0], d: c[1] })) });
}
const linkFor = (m, n) => location.href.split('#')[0] + '#s=' + LZString.compressToEncodedURIComponent(JSON.stringify(pack(trip, m, n))).replace(/\+/g, '_');
async function copy(s, msg) { try { await navigator.clipboard.writeText(s); toast(msg); return true; } catch { return false; } }
function shareDlg() {
  const f = openDlg('친구에게 보내기', `<p>링크를 열면 로그인 없이 일정을 보고, 자기 여행으로 저장해서 고칠 수 있어요.</p>
  <div><label class="check"><input type="checkbox" name="m">가계부도 같이 보내기</label><label class="check"><input type="checkbox" name="o">예약과 메모도 같이 보내기</label></div>
  <label class="f">링크<input name="link" readonly></label>
  <p class="small mute">지금 일정을 담은 사본이에요. 나중에 고치면 링크를 다시 보내주세요. 같이 가는 여행은 한 명이 맡아서 고치면 덜 헷갈려요. 주소창의 주소로는 일정이 안 보이니 꼭 이 링크를 보내세요. 장소 메모까지 들어 있고, 링크가 있으면 누구나 볼 수 있어요.</p><p class="small long" hidden>일정이 많아 링크가 길어요. 메신저에서 링크가 잘리면 파일로 보내주세요.</p>
  <div class="acts"><button type="button" data-a="image">${ico('image')}이미지로 저장</button><button type="button" data-a="file">파일로 저장</button>${navigator.share ? '<button type="button" class="via">다른 앱으로 보내기</button>' : ''}<button class="main">링크 복사</button></div>`,
    async () => { if (await copy(f.link.value, '링크를 복사했어요. 친구에게 붙여넣으세요.')) { markSent(); closeDlg(); } else { f.link.select(); toast('복사하지 못했어요. 선택된 링크를 직접 복사해 주세요.'); } });
  const up = () => { f.link.value = linkFor(f.m.checked, f.o.checked); $('.long', f).hidden = f.link.value.length < 4000; };
  f.m.onchange = f.o.onchange = up; up();
  const via = $('.via', f); if (via) via.onclick = () => navigator.share({ title: trip.title, text: `${trip.title} 일정이야. 로그인 없이 바로 볼 수 있어.`, url: f.link.value }).then(() => { markSent(); closeDlg(); }, () => { });
}
function receive(raw) {
  let t = null, j = null;
  try { j = JSON.parse(LZString.decompressFromEncodedURIComponent(raw.replace(/_/g, '+'))); t = unpack(j); } catch { }
  if (!t) return openDlg('링크를 열지 못했어요', '<p>링크가 중간에 잘린 것 같아요. 보낸 사람에게 다시 받거나 파일로 받아주세요.</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>');
  incoming(t, !!j.x, !!j.o, false, APP + '#s=' + raw);
}
function incoming(t, money, notes, full, url) {
  const mine = trips.find(x => x.id === t.id);
  const f = openDlg(t.title, `${cover(t.cover).replace('class="cover"', 'class="cover" style="width:100%;height:130px;border-radius:14px"')}<p>${fmt(t.start)} ~ ${fmt(t.end)} · 장소 ${t.places.length}곳</p>${mine ? '<p>이미 가지고 있는 여행이에요. 받은 내용으로 바꾸면 내가 고친 일정은 사라져요.</p>' : '<p>내 여행으로 저장하면 마음대로 고칠 수 있어요. 보낸 사람의 일정은 바뀌지 않아요. 로그인은 필요 없어요.</p>'}
  ${url && inApp() ? `<div class="resend"><span>지금 ${inApp()} 안이에요. 나중에 다시 보려면 브라우저에서 저장하는 게 안전해요.</span><button type="button" class="out">${isAndroid() || inApp() === '카카오톡' ? '브라우저로 열기' : '링크 복사'}</button></div>` : ''}
  <div class="acts">${mine ? '<button type="button" class="sep">따로 저장</button>' : ''}<button class="main">${mine ? '받은 내용으로 바꾸기' : '내 여행으로 저장'}</button></div>`, () => {
    if (mine) {
      t.places.forEach(p => { p.done = p.done || mine.places.find(x => x.day === p.day && x.name === p.name)?.done || ''; });
      const before = clone(mine), ok = commit(() => Object.assign(mine, t, { checks: full ? t.checks : before.checks, expenses: money ? t.expenses : before.expenses, notes: notes ? t.notes : before.notes }));
      if (ok) { go(t.id); toast('받은 일정으로 바꿨어요.', () => { commit(() => { trips[trips.findIndex(x => x.id === t.id)] = before; }); render(); }); }
    } else { if (!t.checks.length && !full) t.checks = PACK.map(x => ({ id: uid(), t: x, done: false })); add(t); }
  });
  const out = $('.out', f); if (out) out.onclick = () => openOutside(url);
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

/* ---------- 예시 여행과 추천 장소 ---------- */
function guideOf() {
  const d = has(trip.dest) ? trip.dest : trip.places.find(has); if (!d) return null;
  const near = GUIDES.map(g => [g, Math.min(...g.places.map(p => dist(d, { lat: p[4], lon: p[5] })))]).sort((a, b) => a[1] - b[1])[0];
  return near && near[1] < 40 ? near[0] : null;
}
/* 장소 찾기 예시: 예시 여행이 있는 곳이면 아직 안 담은 장소, 아니면 흔히 찾는 곳 */
const searchEx = () => { const g = guideOf(), used = new Set(trip.places.map(p => p.name)), a = (g?.places || []).filter(p => !used.has(p[1])).slice(0, 3).map(p => p[1]); return a.length ? a : trip.dest.name ? [trip.dest.name + ' 시장', trip.dest.name + ' 공항'] : []; };
const curHere = () => CC_CUR[land()] || 'KRW';
const land = () => { const c = trip.dest.cc || guideOf()?.cc || ''; return LANDS[c] ? c : ''; };
const gp = (p, day = p[0]) => ({ id: uid(), day, name: p[1], loc: p[2], cat: p[3], lat: p[4], lon: p[5], time: day < 0 ? '' : p[6], memo: p[7], addr: '' });
function guideDlg(id) {
  const g = GUIDES.find(x => x.id === id), days = Array.from({ length: g.days }, (_, i) => g.places.filter(p => p[0] === i));
  openDlg(g.name, `${cover(g.cover).replace('class="cover"', 'class="cover" style="width:100%;height:130px;border-radius:14px"')}<p>${g.sum}</p>
  <ol class="gdays">${days.map((ps, i) => `<li style="--c:${color(i)}"><b>${i + 1}일차</b><span>${ps.map(p => p[1]).join(' → ')}</span></li>`).join('')}</ol>
  <label class="f">언제 떠나요?<input type="date" name="start" value="${iso(toMs(today()) + 14 * DAYMS)}"><small>아직 모르면 그대로 두세요. 나중에 바꿀 수 있어요.</small></label>
  <p class="small mute">동선을 참고하는 예시예요. 운영 시간, 휴무일, 예약은 가기 전에 꼭 확인하세요.</p><p class="err" role="alert"></p>
  <div class="acts"><button class="main">이 일정으로 시작</button></div>`, (d, err) => {
    const s = d.get('start'); if (!isDate(s)) return err('떠나는 날을 골라주세요.');
    const m = g.places.filter(p => p[0] >= 0);
    const t = clean({ id: uid(), title: g.name + ' 여행', start: s, end: iso(toMs(s) + (g.days - 1) * DAYMS), cover: g.cover, dest: { name: g.name, lat: m[0][4], lon: m[0][5], cc: g.cc }, members: ['나'], places: g.places.map(p => gp(p)), checks: [...PACK, ...LANDS[g.cc].pack].map(t => ({ t })) });
    if (!t) return err('날짜를 확인해 주세요.'); add(t);
  });
}
function swapDlg(a) {
  const o = {}; for (let i = 0; i < nDays(trip); i++) if (i !== a) o[i] = `${i + 1}일차 · ${fmt(dayIso(trip, i))} (${of(i).length}곳)`;
  openDlg('날짜 바꾸기', `<label class="f">${a + 1}일차 일정을 통째로 바꿀 날<select name="b">${opt(o)}</select><small>두 날의 장소가 서로 자리를 바꿔요.</small></label><div class="acts"><button class="main">바꾸기</button></div>`,
    d => { const b = +d.get('b'); closeDlg(); change(t => t.places.forEach(p => { p.day = p.day === a ? b : p.day === b ? a : p.day; }), `${a + 1}일차와 ${b + 1}일차를 바꿨어요.`); });
}

/* ---------- 현지 정보와 현지어 ---------- */
function landHtml() {
  const c = land(); if (!c) return ''; const l = LANDS[c];
  return `<div class="box"><h2>${l.name}에서 알아두기</h2><dl class="facts">${l.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="small mute">비자와 안전 정보는 바뀔 수 있어요. 출발 전에 <a href="https://www.0404.go.kr" target="_blank" rel="noopener">외교부 해외안전여행</a>에서 확인하세요.</p></div>
  <div class="box"><h2>눌러서 보여주는 ${l.lang}</h2><ul class="list">${l.say.map((x, i) => `<li><button class="open" data-a="say" data-v="${i}"><span>${x[0]}<small lang="${l.code}">${x[1]}</small></span></button></li>`).join('')}</ul></div>`;
}
function showBig(ko, text, pron) {
  const l = LANDS[land()], can = l && 'speechSynthesis' in window;
  openDlg(ko, `<p class="bigtext" lang="${l?.code || ''}">${esc(text)}</p>${pron ? `<p class="mute">${esc(pron)}</p>` : ''}<div class="acts">${can ? '<button type="button" class="main spk">소리 듣기</button>' : ''}</div>`);
  const b = $('.spk', dlg); if (b) b.onclick = () => { const u = new SpeechSynthesisUtterance(text); u.lang = l.code; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); };
}

/* ---------- 일정을 이미지 한 장으로 ---------- */
async function saveImage() {
  const W = 1080, P = 64, disp = '"Bagel Fat One","Pretendard Variable",sans-serif', body = '"Pretendard Variable","Malgun Gothic",sans-serif';
  const text = trip.title + trip.places.map(p => p.name + p.memo).join('') + '0123456789일차갈래';
  await Promise.all([document.fonts.load('60px "Bagel Fat One"', text), document.fonts.load('600 34px "Pretendard Variable"', text)]).catch(() => { });
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const wrap = (s, font, w, max) => { x.font = font; const out = ['']; for (const ch of s.replace(/\s+/g, ' ')) { if (x.measureText(out.at(-1) + ch).width > w) { if (out.length === max) { out[max - 1] = out[max - 1].slice(0, -1) + '…'; break; } out.push(''); } out[out.length - 1] += ch; } return out; };
  const F = { t: '76px ' + disp, d: '46px ' + disp, n: '600 34px ' + body, m: '400 27px ' + body }, ops = []; let y = 360;
  const title = wrap(trip.title, F.t, W - P * 2, 2);
  for (let d = 0; d < nDays(trip); d++) {
    const ps = of(d); if (!ps.length) continue;
    ops.push(['day', d, y]); y += 78; let prev = null;
    ps.forEach((p, i) => { const n = wrap((p.time ? p.time + '  ' : '') + p.name, F.n, W - P * 2 - 80, 2), m = p.memo ? wrap(p.memo, F.m, W - P * 2 - 80, 2) : [], h = n.length * 44 + m.length * 36 + 30; if (prev !== null) ops.unshift(['line', d, prev, y + 22]); prev = y + 22; ops.push(['stop', d, y, i + 1, n, m]); y += h; });
    y += 34;
  }
  const H = y + 70, k = Math.min(1, 12000 / H); c.width = W * k; c.height = H * k; x.scale(k, k);
  x.fillStyle = '#f3f6fa'; x.fillRect(0, 0, W, H);
  const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(cover(trip.cover).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="540"')); await img.decode();
  x.drawImage(img, 0, 110, 1080, 320, 0, 0, W, 320); x.fillStyle = '#17203a99'; x.fillRect(0, 0, W, 320);
  x.fillStyle = '#fff'; x.font = F.t; x.textBaseline = 'alphabetic'; title.forEach((l, i) => x.fillText(l, P, 236 - (title.length - 1 - i) * 84)); x.font = '600 32px ' + body; x.fillText(`${fmt(trip.start)} ~ ${fmt(trip.end)}`, P, 286);
  for (const o of ops) {
    const col = color(o[1]);
    if (o[0] === 'line') { x.fillStyle = col; x.fillRect(P + 18, o[2], 10, o[3] - o[2]); }
    else if (o[0] === 'day') { x.fillStyle = col; x.font = F.d; const s = o[1] + 1 + '일차'; x.fillText(s, P, o[2] + 46); const w = x.measureText(s).width; x.fillStyle = '#5a6580'; x.font = F.m; x.fillText(fmt(dayIso(trip, o[1])), P + w + 18, o[2] + 44); }
    else { const [, , yy, n, nm, me] = o; x.beginPath(); x.arc(P + 23, yy + 22, 20, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 8; x.strokeStyle = col; x.stroke(); x.fillStyle = '#17203a'; x.font = '800 22px ' + body; x.textAlign = 'center'; x.fillText(n, P + 23, yy + 30); x.textAlign = 'left'; x.font = F.n; nm.forEach((l, i) => x.fillText(l, P + 76, yy + 34 + i * 44)); x.fillStyle = '#5a6580'; x.font = F.m; me.forEach((l, i) => x.fillText(l, P + 76, yy + 34 + nm.length * 44 - 4 + i * 36)); }
  }
  x.fillStyle = '#5a6580'; x.font = '30px ' + disp; x.fillText('갈래', P, H - 36);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/png'));
}
async function imageAct() {
  if (!trip.places.some(p => p.day >= 0)) { closeDlg(); return toast('날짜에 넣은 장소가 있어야 이미지로 만들 수 있어요.'); }
  try {
    const b = await saveImage(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = trip.title.replace(/[\\/:*?"<>|]/g, ' ') + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    closeDlg(); toast('이미지로 저장했어요.');
  } catch { closeDlg(); toast('이미지를 만들지 못했어요.'); }
}

/* ---------- 처음 사용 안내. 실제 화면을 하나씩 짚어줍니다 ---------- */
const TOUR = [
  ['.days', '날짜를 골라요', '전체를 한눈에 보거나, 하루만 골라서 볼 수 있어요.'],
  ['.fab', '장소를 담아요', '이름으로 찾거나 추천 장소에서 골라요. 구글 지도에서 복사한 좌표도 돼요.'],
  ['.stops .drag', '끌어서 옮겨요', '이 손잡이를 잡고 순서나 날짜를 바꿔요. 실수해도 한동안은 되돌릴 수 있어요.'],
  ['[data-a=arrange]', '날짜 정하기가 어렵다면', '찜한 곳을 가까운 곳끼리 묶어서 날짜마다 나눠줘요.'],
  ['[data-a=optimize]', '덜 걷고 싶다면', '가까운 곳끼리 순서를 정리해 줘요. 첫 장소와 정해둔 시간의 순서는 지켜요.'],
  ['.tabs', '돈과 준비물도 여기서', '가계부는 정산까지 해주고, 준비에는 짐 목록과 현지 정보가 있어요.'],
  ['[data-a=share]', '다 짰으면 보내요', '링크나 이미지로 보낼 수 있어요. 이 안내는 옆의 물음표를 누르면 다시 나와요.']
];
let touring = false;
function tour() {
  if (touring) return; touring = true; try { localStorage.setItem(SEEN, '1'); } catch { }
  if (tab !== 'plan' || day !== 'all') { tab = 'plan'; day = 'all'; render(); }
  const steps = TOUR.filter(t => $(t[0])), el = document.createElement('div'); let i = 0;
  el.className = 'tour'; el.innerHTML = '<div class="hole"></div><div class="tip" role="dialog" aria-modal="true" aria-labelledby="tt"></div>'; document.body.append(el); app.inert = true;
  const place = () => { const b = $(steps[i][0]); if (!b) return; const r = b.getBoundingClientRect(), h = $('.hole', el).style, tip = $('.tip', el), g = 6; Object.assign(h, { left: r.left - g + 'px', top: r.top - g + 'px', width: r.width + g * 2 + 'px', height: r.height + g * 2 + 'px' }); const below = r.bottom + 18 + tip.offsetHeight < innerHeight; tip.style.top = Math.max(12, below ? r.bottom + 18 : r.top - 18 - tip.offsetHeight) + 'px'; tip.style.left = Math.min(Math.max(12, r.left), innerWidth - tip.offsetWidth - 12) + 'px'; };
  const end = () => { el.remove(); app.inert = false; touring = false; removeEventListener('resize', place); removeEventListener('scroll', place, true); removeEventListener('hashchange', end); $('[data-a=tour]')?.focus({ preventScroll: true }); };
  const show = () => {
    const [q, t, d] = steps[i], last = i === steps.length - 1;
    $('.tip', el).innerHTML = `<p class="small mute num">${i + 1} / ${steps.length}</p><h2 id="tt">${t}</h2><p>${d}</p><div class="row"><button class="quiet skip">${last ? '' : '그만 보기'}</button><span class="grow"></span>${i ? '<button class="prev">이전</button>' : ''}<button class="main next">${last ? '시작하기' : '다음'}</button></div>`;
    $('.skip', el).hidden = last; $('.skip', el).onclick = end; $('.next', el).onclick = () => { if (last) end(); else { i++; show(); } }; if (i) $('.prev', el).onclick = () => { i--; show(); };
    $(q).scrollIntoView({ block: 'center' }); place(); $('.next', el).focus({ preventScroll: true });
  };
  el.onkeydown = e => { if (e.key === 'Escape') end(); if (e.key === 'Tab') { const b = [...el.querySelectorAll('button:not([hidden])')], n = b.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1); e.preventDefault(); b[(n + b.length) % b.length].focus(); } };
  addEventListener('resize', place); addEventListener('scroll', place, true); addEventListener('hashchange', end); show();
}
const firstTour = () => { let seen = true; try { seen = !!localStorage.getItem(SEEN); } catch { } if (trip && !seen && !dlg.open) tour(); };

const add = t => { if (commit(() => trips.unshift(t))) { go(t.id); confetti(); } };
/* ---------- 누르기 ---------- */
const remove = (k, id, msg) => { closeDlg(); change(t => { t[k] = t[k].filter(x => x.id !== id); }, msg); };
const ACT = {
  outside: () => openOutside(), install, invite, noInstall: () => { setFlag('gallae.install', '1'); render(); toast('첫 화면에서 더 안 보여드릴게요.'); },
  motion: () => { try { localStorage.setItem('gallae.motion', calm.matches ? 'on' : 'off'); } catch { } setMotion(); render(); if (!calm.matches) scrollTo(0, 0); toast(calm.matches ? '움직임을 껐어요.' : '움직임을 켰어요. 천천히 스크롤해 보세요.'); },
  area: v => { area = v; document.querySelectorAll('[data-a=area]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); GUIDES.forEach(g => shown.delete(g.id)); $('.sgrid').innerHTML = cards(); watch(); },
  arrange: () => { closeDlg(); arrangeDlg(); }, visit, addToday: () => placeDlg({ day: todayIdx() }), down: () => scrollTo({ top: $('.sky').offsetHeight - 40, behavior: calm.matches ? 'auto' : 'smooth' }), guide: guideDlg, recs: () => overPlace(() => recsDlg()), swap: v => swapDlg(+v), tour, image: imageAct,
  say: v => { const x = LANDS[land()].say[v]; showBig(x[0], x[1], x[2]); }, big2: v => { const p = trip.places.find(x => x.id === v); overPlace(() => showBig(p.name, p.loc)); },
  taste: v => { want.has(v) ? want.delete(v) : want.add(v); printTickets(0); }, span: v => { span2 = v; printTickets(0); }, reroll: () => printTickets(turnNo + 1), pick: pickPlace, allTrips: toggleAll,
  ai: v => { afterClose = null; aiDlg(v); },
  home: () => go(''), close: closeDlg, newTrip: () => tripDlg(), editTrip: () => tripDlg(trip), restore, share: shareDlg,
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
document.addEventListener('submit', e => { if (e.target.dataset.f === 'aihome') { e.preventDefault(); const v = e.target.ask.value.trim(); return v ? aiDlg('plan', v, true) : e.target.ask.focus(); } if (e.target.dataset.f !== 'check') return; e.preventDefault(); const v = e.target.t.value.trim(); if (!v) return; change(t => t.checks.push({ id: uid(), t: v, done: false })); $('[data-f=check] input').focus(); });
addEventListener('hashchange', route);
addEventListener('popstate', () => { if (!location.hash) route(); });
/* 다른 탭에서 바뀌면 이어받습니다. 창에 쓰던 내용은 그대로 둡니다 */
addEventListener('storage', e => { if (e.key !== KEY) return; const open = !!trip; load(); relink(); $('#toast').innerHTML = ''; if (open && !trip) closeDlg(); if (!dlg.open) render(); });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (trip && !dlg.open) { $('.mapbox').hidden = tab !== 'plan' && innerWidth < 940; if (!$('.mapbox').hidden) drawMap(); } }, 150); });
setMotion(); load(); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
