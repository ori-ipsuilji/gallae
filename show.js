'use strict';
/* ---------- 움직이는 풍경과 효과. JS는 CSS 변수와 클래스만 바꾸고, 모습은 style.css가 맡습니다 ---------- */
const TRAIN = '<g fill="#fff"><path d="M0 14a14 14 0 0 1 14-14h92v46H0zM110 0h100v46H110zM214 0h74q34 4 44 46H214z"/></g><path fill="#d9432b" d="M0 32h106v7H0zM110 32h100v7H110zM214 32h113l3 7H214z"/><path class="panes" fill="#17203a" d="M14 10h20v14H14zM42 10h20v14H42zM70 10h20v14H70zM122 10h20v14h-20zM150 10h20v14h-20zM178 10h20v14h-20zM226 10h20v14h-20zM254 10h20v14h-20zM284 10h10q14 3 20 14h-30z"/>';
const dots = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const balloon = (x, y, s, a, b, k) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="rise r${k}"><g class="bob b${k}"><path fill="${a}" d="M-46-10a46 46 0 0 1 92 0c0 28-26 44-34 62h-24c-8-18-34-34-34-62z"/><path fill="${b}" d="M-16-10c0-25 7-46 16-46s16 21 16 46c0 28-8 44-10 62h-12c-2-18-10-34-10-62z"/><path stroke="#5b4034" stroke-width="2.5" d="M-11 52l3 14M11 52l-3 14"/><circle class="flame" cy="60" r="5" fill="#ffd84a"/><rect x="-10" y="66" width="20" height="14" rx="3" fill="#7a4b3a"/></g></g></g>`;
const house = (x, y, w, roof) => `<g transform="translate(${x} ${y})"><path class="wall" fill="#fff4e2" d="M0 0h${w}v-22H0z"/><path class="roof" fill="${roof}" d="M-5-22h${w + 10}l-8-15H3z"/><path class="lit" fill="#8aa4b8" d="M6-15h8v9H6zM${w - 14}-15h8v9h-8z"/></g>`;
const LAMPS = [[596, 520, 0], [668, 560, 5], [742, 500, 2.4], [806, 560, 7], [872, 530, 3.6], [936, 560, 1.2], [1004, 520, 6], [420, 540, 3], [500, 500, 8], [1110, 540, 4.4], [1210, 560, .6], [1330, 520, 6.6], [1530, 560, 5.6], [1440, 550, 2]];
const dayScene = () => `<svg class="scene" viewBox="0 -300 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b0"/><stop offset="1" stop-color="#ff9f7d"/></linearGradient><linearGradient id="eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1f4f"/><stop offset=".55" stop-color="#5a3f86"/><stop offset="1" stop-color="#e0718a"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient></defs>
<path fill="#c9eaf7" d="M0-900h1600V700H0z"/><path class="dusk" fill="url(#dusk)" d="M0-300h1600V560H0z"/><path class="eve" fill="url(#eve)" d="M0-300h1600V560H0z"/>
<g class="stars" fill="#fff">${dots(34, i => `<circle class="tw" style="animation-delay:${-(i % 7) * .6}s" cx="${(i * 197 + 90) % 1600}" cy="${(i * 83) % 560 - 280}" r="${i % 5 ? 2 : 3.2}"/>`)}</g>
<g transform="translate(1120 -180)"><path class="shoot" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M0 0l90-34"/></g>
<g transform="translate(955 330)"><path class="moon2" fill="#fff0b8" d="M-8-40a42 42 0 1 0 40 62 46 46 0 0 1-40-62z"/></g>
<g transform="translate(950 235)"><g class="sun"><circle class="halo" r="122" fill="#fff" opacity=".2"/><circle class="halo h2" r="88" fill="#fff" opacity=".28"/><path class="rays" stroke="#ffd84a" stroke-width="7" stroke-linecap="round" d="${dots(12, i => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return `M${(c * 70).toFixed(1)} ${(s * 70).toFixed(1)}L${(c * 84).toFixed(1)} ${(s * 84).toFixed(1)}`; })}"/><circle class="disc" r="54" fill="#ffd84a"/></g></g>
<g class="cloud" fill="#fff"><g class="drift"><path d="M930 70a30 30 0 0 1 56-12 25 25 0 0 1 40 20 19 19 0 0 1-3 38H923a24 24 0 0 1 7-46z"/></g><g class="drift d2"><path d="M1290-90a34 34 0 0 1 64-14 28 28 0 0 1 46 22 22 22 0 0 1-4 44h-114a27 27 0 0 1 8-52z"/></g></g>
<g class="cloud near" fill="#fff" opacity=".85"><g class="drift d3"><path d="M610 372a24 24 0 0 1 45-10 20 20 0 0 1 32 16 15 15 0 0 1-3 31h-80a19 19 0 0 1 6-37zM1430 270a30 30 0 0 1 56-12 25 25 0 0 1 40 20 19 19 0 0 1-3 38h-100a24 24 0 0 1 7-46zM190 300a30 30 0 0 1 56-12 25 25 0 0 1 40 20 19 19 0 0 1-3 38H183a24 24 0 0 1 7-46z"/></g></g>
<g class="fly"><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 15" d="M-22 2h-260"/><path fill="#cfdbe8" d="M60-6l-20-24h12l34 24z"/><path fill="#d9432b" d="M6-4l-12-25h15l17 20z"/><path fill="#fff" d="M0 0q6-10 22-10h72q22 0 30 10-8 10-30 10H14q-10 0-14-10z"/><path fill="#b9c8d8" d="M50 3l-24 30h15l38-30z"/><path stroke="#17203a" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 10" d="M34-3h58"/></g>
<g class="flock" fill="none" stroke="#34405e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${[[0, 0], [-36, -18], [-40, 16], [-76, -32], [-82, 30]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="flap" style="animation-delay:${-i * .13}s" d="M-13-6Q-5-9 0 0 5-9 13-6"/></g>`).join('')}</g>
${balloon(410, 250, .62, '#1f63d6', '#c9e0ff', 3)}${balloon(1235, 120, 1.25, '#ffd84a', '#fff6cf', 2)}
<g class="far"><path class="f1" fill="#8fc0d6" d="M-40 560l230-150 150 100 210-110 190 90 130-80 200 130 170-150 190 120 170-90 200 110v270H-40z"/><path class="f1s" fill="#fff" d="M1240 390l-51 45 27 13 25-17 30 19 34-18z"/></g>
${balloon(668, 265, .95, '#d9432b', '#ffe3d6', 1)}
<g class="mid"><path class="f2" fill="#5fab92" d="M0 600q200-110 420-40t420-30 420 20 340-50 300 40v260H0z"/>${house(606, 592, 44, '#d9432b')}${house(664, 590, 36, '#1f63d6')}${house(712, 580, 48, '#b35c00')}${house(1150, 512, 42, '#d9432b')}${house(1204, 530, 38, '#8a45c9')}${house(330, 560, 42, '#1f63d6')}
<g transform="translate(1000 488)"><path class="wall" fill="#fff4e2" d="M-11 4l4-58H7l4 58z"/><g transform="translate(0 -52)"><g class="mill"><path fill="#17594a" d="M-3 0v-40h12v30zM0-3h40v12H10zM3 0v40H-9V10zM0 3h-40V-9h30z"/></g></g></g></g>
<path class="f3" fill="#2c7a62" d="M0 656q260-50 560-14t560-12 480-6v176H0z"/>
<g class="trees"><path class="f4" fill="#17594a" d="${dots(13, i => { const x = 96 + i * 168 + (i % 3) * 26, b = 648 - (i % 4) * 3, s = 60 + (i % 3) * 12; return `M${x} ${b}l${s * .33} ${-s} ${s * .33} ${s}zM${x + 46} ${b + 3}l15-46 15 46z`; })}"/></g>
<g class="piers" fill="#e9eef4"><path class="f5" d="M0 618h2400v14H0z${dots(15, i => `M${60 + i * 160} 632h16v168h-16z`)}"/></g>
<g transform="translate(560 572)"><g class="train"><g class="roll"><g class="hum"><path class="beam" fill="#fff3b0" d="M330 30l230-26v62L332 40z"/>${TRAIN}</g></g></g></g>
<g class="lamps">${LAMPS.map(([x, y, t], i) => `<g transform="translate(${x} ${y}) scale(${i % 3 ? .8 : 1.1})"><g class="lamp" style="animation-delay:${-t}s;animation-duration:${9 + i % 4}s"><circle r="38" fill="url(#glow)"/><path fill="#ff9a4d" d="M-12-15q12-7 24 0l-3 29H-9z"/><path fill="#ffe08a" d="M-7 4q7-9 14 0l-1 10H-6z"/></g></g>`).join('')}</g></svg>`;
const nightScene = () => `<svg class="scene" viewBox="0 -180 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff">${dots(16, i => `<circle class="tw" style="animation-delay:${-(i % 6) * .7}s" cx="${1010 + (i * 211 + i * i * 37) % 570}" cy="${(i * 97 + i * i * 53) % 290 - 140}" r="${i % 4 ? 2 : 3}"/>`)}</g><path class="moon" fill="#ffd84a" d="M1150 0a46 46 0 1 0 36 76 52 52 0 0 1-36-76z"/>
<path class="mid" fill="#2b3a70" d="M0 300h90v-60h80v40h70v-90h70v70h110v-50h80v70h90v-110h60v80h110v-40h90v60h80v-90h70v70h120v-50h90v60h90v-80h80v60h120v-40h100v260H0z"/>
<g transform="translate(848 226)"><path stroke="#8d9bd0" stroke-width="7" stroke-linecap="round" d="M0 0l-44 130M0 0l44 130"/><g class="wheel"><circle r="84" fill="none" stroke="#c9d2f5" stroke-width="5"/><circle r="60" fill="none" stroke="#6f7fbd" stroke-width="2"/><path stroke="#6f7fbd" stroke-width="3" d="M-84 0H84M0-84V84M-59-59L59 59M-59 59L59-59"/>${dots(8, i => { const a = i * Math.PI / 4; return `<g transform="translate(${(Math.cos(a) * 84).toFixed(1)} ${(Math.sin(a) * 84).toFixed(1)})"><g class="gondola"><path fill="${['#ffd84a', '#ff7a5c', '#7fd1ff', '#ffa9bd'][i % 4]}" d="M-11-3h22v12a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z"/></g></g>`; })}</g><circle r="9" fill="#ffd84a"/></g>
<path fill="#101736" d="M0 340h130v-50h70v60h120v-80h60v70h140v-40h90v50h70V230l14-60 14 60v110h150v-60h80v50h130v-70h70v80h120v-50h90v60h110v-80h60v60h82v170H0z"/><circle class="tw" cx="694" cy="168" r="5" fill="#ff7a5c"/>${['M150 306v50M340 290v50', 'M560 320v40M900 300v50M870 296v50', 'M1130 280v60M1150 280v60M1370 310v50', 'M1500 290v60M364 290v50M176 306v50', 'M590 320v40M930 300v50M1396 310v50'].map((d, i) => `<path class="win" style="animation-delay:${-i * 1.7}s" stroke="#ffd84a" stroke-width="8" stroke-dasharray="8 16" d="${d}"/>`).join('')}
<path fill="#4a5a94" d="M0 372h1600v10H0z"/><g transform="translate(620 326)"><g class="arrive"><path fill="#fff3b0" opacity=".35" d="M330 30l230-26v62L332 40z"/><g class="glowing">${TRAIN}</g></g></g></svg>`;

/* 기기에서 움직임을 줄이라고 했으면 멈추고, 이 앱에서 직접 고른 값이 있으면 그걸 따릅니다 */
const lessMotion = matchMedia('(prefers-reduced-motion:reduce)'), calm = { matches: false };
function setMotion() {
  let v = null; try { v = localStorage.getItem('gallae.motion'); } catch { }
  calm.matches = v ? v === 'off' : lessMotion.matches; document.documentElement.classList.toggle('calm', calm.matches);
  if (calm.matches) { $('.sky')?.removeAttribute('style'); $('.stage')?.classList.remove('evening'); $('.night')?.removeAttribute('style'); $('.top')?.style.removeProperty('--t'); $('.tok')?.remove(); sparks.clear(); }
}
lessMotion.addEventListener('change', setMotion);

/* ---------- 스크롤 ---------- */
let queued = false, nowId = '';
const clamp = v => Math.min(1, Math.max(0, v));
function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
/* 휠은 한 칸씩 건너뛰므로, 풍경과 기차는 목표 위치까지 조금씩 따라가며 그 사이를 채웁니다 */
const glide = new Map(); let frameAt = 0, dt = .016;
function frame(t) { queued = false; dt = Math.min(.05, Math.max(.001, (t - frameAt) / 1000)); if (dt === .05) dt = .016; frameAt = t; scene(); }
function ease(key, to, near, tau = .13) {
  const from = glide.get(key); if (from === undefined || calm.matches) { glide.set(key, to); return to; }
  const v = Math.abs(to - from) < near ? to : from + (to - from) * (1 - Math.exp(-dt / tau)); glide.set(key, v); if (v !== to) onScroll(); return v;
}
const set = (el, k, v) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); };
function scene() {
  const sky = $('.sky'), night = $('.night');
  if (sky && !calm.matches) {
    const stage = $('.stage'), room = sky.offsetHeight - stage.offsetHeight, p = ease('p', clamp(scrollY / (room > 20 ? room : sky.offsetHeight * .8)), .0004), nr = night.getBoundingClientRect();
    /* 색은 움직임보다 성기게 바꿔서 느린 휴대폰의 부담을 줄입니다 */
    set(sky, '--p', p.toFixed(4)); set(sky, '--d', (Math.round(clamp((p - .08) / .42) * 60) / 60).toFixed(3)); set(sky, '--n', (Math.round(clamp((p - .52) / .4) * 60) / 60).toFixed(3));
    stage.classList.toggle('evening', p > .66);
    set(night, '--q', ease('q', clamp((innerHeight - nr.top) / nr.height), .0004).toFixed(4));
  }
  if ($('.plan')) follow();
}
const marks = new Map(); let mapTrain = null;
const FRONT = '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="3" y="1" width="20" height="23" rx="8" fill="#17203a"/><path fill="#fff" d="M6 9q7-5 14 0v5H6z"/><path fill="#ffd84a" d="M7 17h4v3H7zM15 17h4v3h-4z"/></svg>';
/* 스크롤 위치에 있는 장소를 일정, 날짜 버튼, 지도에서 함께 짚고, 작은 기차가 노선을 따라갑니다 */
function follow() {
  const side = $('.side'), wide = innerWidth >= 940, box = wide ? side : document.scrollingElement;
  if (!calm.matches) $('.top').style.setProperty('--t', Math.min(box.scrollTop, 220) + 'px');
  const stops = tab === 'plan' ? [...document.querySelectorAll('.line .stop')] : [], max = box.scrollHeight - box.clientHeight;
  let best = null, y = 0; const mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
  if (stops.length && box.scrollTop > 8) {
    y = 130 + (innerHeight - 180) * clamp(ease('list', box.scrollTop, .4, .09) / Math.max(1, max)); let gap = Infinity;
    stops.forEach(el => { const g = Math.abs(mid(el) - y); if (g < gap) { gap = g; best = el; } });
  }
  ride(best, y, mid);
  const id = best?.dataset.id || '';
  if (id === nowId && (!best || best.classList.contains('now'))) return;
  nowId = id;
  document.querySelectorAll('.stop.now').forEach(e => e.classList.remove('now')); best?.classList.add('now');
  const d = best ? best.parentElement.dataset.day : '';
  document.querySelectorAll('.days button').forEach(b => b.classList.toggle('now', day === 'all' && b.dataset.v === d));
  const chip = $('.days button.now'), bar = $('.days'); if (chip) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  marks.forEach((m, k) => { m.getElement()?.firstElementChild?.classList.toggle('now', k === id); m.setZIndexOffset(k === id ? 1000 : 0); });
}
function ride(best, y, mid) {
  const row = best && !calm.matches ? [...best.parentElement.children].filter(e => e.classList.contains('stop')) : [];
  if (row.length < 2) { $('.tok')?.remove(); if (tab === 'plan') mapTrain?.remove(); return; }
  const c = row.map(mid), sec = best.closest('.day'), top = sec.getBoundingClientRect().top, goal = Math.min(c.at(-1), Math.max(c[0], y)) - top;
  if (ride.sec !== sec) { ride.sec = sec; glide.set('tok', goal); } const at = ease('tok', goal, .3) + top;
  let i = 0; while (i < c.length - 2 && at >= c[i + 1]) i++;
  const f = clamp((at - c[i]) / Math.max(1, c[i + 1] - c[i]));
  let tok = $('.tok'); if (!tok) { tok = document.createElement('i'); tok.className = 'tok'; tok.innerHTML = FRONT; }
  if (tok.parentElement !== sec) sec.append(tok);
  tok.style.transform = `translateY(${(at - top).toFixed(1)}px)`;
  const a = marks.get(row[i].dataset.id)?.getLatLng(), b = marks.get(row[i + 1].dataset.id)?.getLatLng();
  if (a && b && map) putTrain([a.lat + (b.lat - a.lat) * f, a.lng + (b.lng - a.lng) * f]); else mapTrain?.remove();
}
function putTrain(ll) {
  if (!mapTrain) mapTrain = L.marker(ll, { interactive: false, keyboard: false, zIndexOffset: 900, icon: L.divIcon({ className: 'mtrain', iconSize: [30, 30], html: FRONT }) });
  mapTrain.setLatLng(ll); if (!map.hasLayer(mapTrain)) mapTrain.addTo(map);
}
document.addEventListener('scroll', onScroll, { capture: true, passive: true });

/* 윈도우에서 애니메이션을 끄면 브라우저의 부드러운 휠도 꺼집니다. 갈래에서 움직임을 켠 사람에게만 휠을 이어줍니다 */
let wheelTo = null, wheelAt = 0, wheelBox = null;
document.addEventListener('wheel', e => {
  const page = document.scrollingElement, box = $('.plan') && innerWidth >= 940 ? e.target.closest?.('.side') : page;
  if (!lessMotion.matches || calm.matches || !box || !e.cancelable || e.ctrlKey || e.shiftKey || e.defaultPrevented || $('#dlg').open || Math.abs(e.deltaY) < 50 || e.target.closest?.('.mapbox,.tour,input,textarea,select')) { wheelTo = null; return; }
  e.preventDefault(); const run = wheelTo !== null && wheelBox === box; wheelBox = box;
  wheelTo = Math.min(box.scrollHeight - box.clientHeight, Math.max(0, (run ? wheelTo : box.scrollTop) + e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1)));
  if (run) return; wheelAt = performance.now(); let y = box.scrollTop; const me = {}; wheelBox.ride = me;
  requestAnimationFrame(function step(t) {
    if (wheelTo === null || wheelBox !== box || box.ride !== me) return; const d = Math.min(.05, Math.max(0, (t - wheelAt) / 1000)); wheelAt = t;
    if (Math.abs(box.scrollTop - y) > 3) { wheelTo = null; return; } // 스크롤 막대나 키보드로 움직이면 양보합니다
    y += (wheelTo - y) * (1 - Math.exp(-d / .09)); if (Math.abs(wheelTo - y) < .6) y = wheelTo;
    box.scrollTop = y; if (y === wheelTo) wheelTo = null; else requestAnimationFrame(step);
  });
}, { passive: false });

/* ---------- 화면에 들어온 것만 움직입니다 ---------- */
const shown = new Set();
const eye = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  e.target.classList.toggle('vis', e.isIntersecting);
  if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.dataset.k) shown.add(e.target.dataset.k); }
  if (e.target.classList.contains('night')) e.isIntersecting ? nightShow() : clearInterval(nightShow.t);
}), { rootMargin: '0px 0px -6% 0px' }) : null;
function watch(root = app) {
  if (root === app) eye?.disconnect();
  root.querySelectorAll('.sky,.night,.scard,.trip,.how,.sh,.booth,.tickets').forEach((el, i) => {
    const k = el.dataset.v || el.getAttribute('href') || el.className.split(' ')[0]; el.dataset.k = k;
    if (shown.has(k) || !eye) el.classList.add('in'); if (!eye) el.classList.add('vis');
    el.style.setProperty('--i', i % 4); eye?.observe(el);
  });
}
/* 마우스를 따라 카드가 살짝 기울어집니다 */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.addEventListener('pointermove', e => {
  const c = e.target.closest?.('.scard,.trip'); if (watch.c && watch.c !== c) watch.c.style.removeProperty('transform'); watch.c = c;
  if (!c || calm.matches) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.style.transform = `perspective(700px) rotateX(${(-y * 9).toFixed(1)}deg) rotateY(${(x * 11).toFixed(1)}deg) translateY(-4px)`;
}, { passive: true });

/* ---------- 불꽃과 색종이 ---------- */
const sparks = (() => {
  const HUES = ['#ffd84a', '#ff7a5c', '#7fd1ff', '#ffa9bd', '#b9f2c8', '#fff']; let list = [], on = false, last = 0; const used = new Set();
  const fit = c => { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } return r; };
  function step(t) {
    const dt = Math.min(.04, (t - last) / 1000 || .016); last = t;
    used.forEach(c => { const x = c.getContext('2d'), r = fit(c); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, c.clientWidth, c.clientHeight); });
    const born = [];
    list = list.filter(s => {
      if (!s.c.isConnected || (s.life -= dt) <= 0) { if (s.boom && s.c.isConnected) born.push(s); return false; }
      const x = s.c.getContext('2d'), ox = s.x, oy = s.y; s.vx *= 1 - s.drag * dt; s.vy = s.vy * (1 - s.drag * dt) + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      x.globalAlpha = Math.min(1, s.life / s.fade); x.fillStyle = x.strokeStyle = s.color;
      if (s.paper) { s.a += s.spin * dt; x.save(); x.translate(s.x, s.y); x.rotate(s.a); x.scale(1, Math.cos(s.a * 2.3)); x.fillRect(-5, -3.5, 10, 7); x.restore(); }
      else { x.lineWidth = s.w; x.lineCap = 'round'; x.beginPath(); x.moveTo(ox - s.vx * .035, oy - s.vy * .035); x.lineTo(s.x, s.y); x.stroke(); }
      x.globalAlpha = 1; return true;
    });
    born.forEach(s => burst(s.c, s.x, s.y, s.color, s.size));
    if (list.length) requestAnimationFrame(step); else { on = false; used.forEach(c => { c.getContext('2d').clearRect(0, 0, c.width, c.height); if (c.classList.contains('over')) c.remove(); }); used.clear(); }
  }
  const go = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(step); } };
  function burst(c, x, y, color, size = 1) {
    const n = 46, two = HUES[Math.random() * HUES.length | 0];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .1, v = (i % 2 ? 190 : 115) * size * (.9 + Math.random() * .2); list.push({ c, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, drag: 1.7, life: 1.1 + Math.random() * .5, fade: .7, w: 2.6, color: i % 2 ? color : two }); }
  }
  return {
    rocket(c, x, y, size) { used.add(c); const h = c.clientHeight, t = .75; list.push({ c, x, y: h, vx: 0, vy: -(h - y) / t, g: 0, drag: 0, life: t, fade: .1, w: 3, color: HUES[Math.random() * HUES.length | 0], boom: true, size }); go(); },
    paper(c) { used.add(c); const w = c.clientWidth, h = c.clientHeight; for (let i = 0; i < 130; i++) { const l = i % 2; list.push({ c, paper: true, x: l ? w + 10 : -10, y: h * .72, vx: (l ? -1 : 1) * (120 + Math.random() * Math.min(900, w * 1.2)), vy: -300 - Math.random() * h * .95, g: 620, drag: 1.1, life: 2.4 + Math.random() * 1.2, fade: .5, a: Math.random() * 6, spin: 4 + Math.random() * 7, color: ['#ffd84a', '#d9432b', '#1f63d6', '#0a7f5a', '#ffa9bd'][i % 5] }); } go(); },
    clear() { list = []; document.querySelectorAll('.over').forEach(c => c.remove()); }
  };
})();
const overlay = () => { const c = document.createElement('canvas'); c.className = 'over'; c.setAttribute('aria-hidden', 'true'); document.body.append(c); return c; };
function confetti() { if (!calm.matches) sparks.paper(overlay()); }
function fireworks() { if (calm.matches) return; const c = overlay(), w = c.clientWidth, h = c.clientHeight; sparks.paper(c); [0, 350, 700, 1150, 1500].forEach((t, i) => setTimeout(() => { if (c.isConnected) sparks.rocket(c, w * [.5, .22, .78, .36, .66][i], h * [.25, .36, .32, .2, .28][i], Math.min(1.3, w / 600 + .4)); }, t)); }
function nightShow() {
  clearInterval(nightShow.t); if (calm.matches) return;
  const shoot = () => { const c = $('.night canvas'); if (!c || document.hidden || calm.matches) return; const w = c.clientWidth, h = c.clientHeight, wide = w > 800; sparks.rocket(c, w * (wide ? .58 + Math.random() * .38 : .12 + Math.random() * .76), h * (wide ? .14 + Math.random() * .26 : .5 + Math.random() * .1), wide ? 1.25 + Math.random() * .5 : .75); };
  shoot(); setTimeout(shoot, 450); nightShow.t = setInterval(() => { shoot(); if (Math.random() < .5) setTimeout(shoot, 300); }, 1250);
}
