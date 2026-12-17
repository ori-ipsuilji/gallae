'use strict';
/* ---------- 찜한 곳을 날짜에 나누기. 가까운 곳끼리 같은 날에 묶습니다 ---------- */
const mean = a => ({ lat: a.reduce((s, p) => s + p.lat, 0) / a.length, lon: a.reduce((s, p) => s + p.lon, 0) / a.length });
const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
/* 다른 곳들보다 유난히 멀면 하루를 따로 써야 하니 남겨둡니다. 제주처럼 원래 넓은 여행은 기준도 넓어집니다 */
const farFrom = ds => Math.min(60, Math.max(12, 4 * mid(ds)));
function arrange(t, per) {
  const n = nDays(t), from = Math.max(0, liveDay(t)), days = Array.from({ length: n - from }, (_, i) => ({ d: from + i, old: t.places.filter(p => p.day === from + i), add: [] }));
  const saved = t.places.filter(p => p.day < 0), stay = [], lost = [], far = []; let pool = [];
  saved.forEach(p => (p.cat === 'stay' ? stay : has(p) ? pool : lost).push(p));
  const all = t.places.filter(has); let limit = 12; if (pool.length) { const c = { lat: mid(all.map(p => p.lat)), lon: mid(all.map(p => p.lon)) }; limit = farFrom(all.map(p => dist(p, c))); pool = pool.filter(p => dist(p, c) <= limit || all.some(q => q !== p && dist(p, q) <= 12) || (far.push(p), false)); }
  const room = x => Math.max(0, per - x.old.length - x.add.length), center = x => { const a = [...x.old, ...x.add].filter(has); return a.length ? mean(a) : null; };
  const base = days.map(center), empty = days.map((x, i) => i).filter(i => !base[i] && room(days[i]) > 0), busy = days.filter((x, i) => base[i]).length;
  const want = Math.max(1, Math.ceil(pool.length / Math.min(per, Math.max(2, Math.ceil(pool.length / days.length))))), use = empty.slice(0, Math.max(0, Math.min(empty.length, want + (busy ? 1 : 0))));
  let best = null, seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
  /* 시작점을 바꿔가며 나눠보고, 남는 곳이 적고 덜 걷고 고르게 나뉜 것을 고릅니다 */
  for (let go = 0; pool.length && go < 80; go++) {
    const left = pool.slice(), seeds = base.slice(); use.forEach(i => { const p = left.length && left.splice(rnd(left.length), 1)[0]; if (p) seeds[i] = { lat: p.lat, lon: p.lon }; });
    for (let turn = 0; turn < 10; turn++) {
      days.forEach(x => { x.add = []; }); const done = new Set();
      const even = Math.ceil(pool.length / Math.max(1, days.filter((x, i) => seeds[i] && room(x) > 0).length)) + 1;
      const pairs = pool.flatMap(p => days.map((x, i) => seeds[i] && [dist(p, seeds[i]), p, x]).filter(v => v && v[0] <= limit)).sort((m, n) => m[0] - n[0]);
      for (const cap of [even, per]) for (const [, p, x] of pairs) if (!done.has(p) && room(x) > 0 && x.add.length < cap) { x.add.push(p); done.add(p); }
      const next = days.map((x, i) => center(x) || seeds[i]), moved = next.some((v, i) => v && dist(v, seeds[i]) > .05); next.forEach((v, i) => { seeds[i] = v; }); if (!moved) break;
    }
    const n = days.reduce((v, x) => v + x.add.length, 0), on = days.filter(x => x.add.length || x.old.length), avg = on.reduce((v, x) => v + x.add.length + x.old.length, 0) / Math.max(1, on.length);
    const score = (pool.length - n) * 40 + on.reduce((v, x) => { const c = center(x); return v + [...x.old, ...x.add].filter(has).reduce((w, p) => w + dist(p, c), 0) + 1.2 * (x.add.length + x.old.length - avg) ** 2; }, 0);
    if (!best || score < best.score - 1e-6) best = { score, adds: days.map(x => x.add) };
  }
  days.forEach((x, i) => { x.add = best ? best.adds[i] : []; });
  const placed = new Set(days.flatMap(x => x.add));
  days.forEach(x => { x.list = weave(x.old, x.add); });
  return { days, stay, lost, far, over: pool.filter(p => !placed.has(p)) };
}
/* 이미 있던 순서는 그대로 두고 덜 돌아가는 자리에 끼웁니다. 새 날은 짧은 길로 잇고 밥집을 가운데로 옮깁니다 */
function weave(old, add) {
  if (!add.length) return old;
  if (!old.length) {
    const c = mean(add), food = add.filter(p => p.cat === 'food'), rest = add.filter(p => p.cat !== 'food'); let list = rest.length ? [rest.slice().sort((a, b) => dist(b, c) - dist(a, c))[0]] : [];
    const left = rest.filter(p => p !== list[0]); while (left.length) { const l = list.at(-1), i = left.reduce((b, p, k) => dist(p, l) < dist(left[b], l) ? k : b, 0); list.push(left.splice(i, 1)[0]); }
    list = list.length > 2 ? shorter(list) : list;
    food.forEach((p, k) => { const at = k === 0 ? Math.ceil(list.length / 2) : k === 1 ? list.length : null; if (at !== null) list.splice(at, 0, p); else slot(list, p); }); return list;
  }
  const list = old.slice(); add.forEach(p => slot(list, p)); return list;
}
function slot(list, p) { let best = list.length, cost = Infinity; for (let i = 1; i <= list.length; i++) { const a = list[i - 1], b = list[i]; if (!has(a) || (b && !has(b))) continue; const v = dist(a, p) + (b ? dist(p, b) - dist(a, b) : 0); if (v < cost) { cost = v; best = i; } } list.splice(best, 0, p); }
function arrangeDlg() {
  const count = trip.places.filter(p => p.day < 0).length, busy = Math.max(0, ...Array.from({ length: nDays(trip) }, (_, i) => of(i).length));
  const PER = { 3: '3곳', 4: '4곳', 5: '5곳', 7: '7곳' }; let plan;
  const f = openDlg('날짜에 알아서 나누기', `<p>찜한 ${count}곳을 가까운 곳끼리 묶어봤어요.${busy ? ' 이미 짜둔 일정은 그대로 둬요.' : ''}</p><div class="f">하루에 최대 몇 곳 갈까요?${radios('per', PER, '5')}</div><ol class="gdays"></ol><p class="small mute left"></p><div class="acts"><button type="button" data-a="close">그만두기</button><button class="main">이대로 넣기</button></div>`, () => {
    const by = new Map(plan.days.flatMap(x => x.list.map(p => [p.id, x.d]))), order = plan.days.flatMap(x => x.list.map(p => p.id)), n = plan.days.reduce((s, x) => s + x.add.length, 0);
    if (!n) return closeDlg(); closeDlg();
    if (change(t => { const at = new Map(t.places.map(p => [p.id, p])); t.places = [...t.places.filter(p => !by.has(p.id)), ...order.map(id => Object.assign(at.get(id), { day: by.get(id) }))]; }, `${n}곳을 날짜에 나눠 넣었어요.`)) { if (day !== 'all') { day = 'all'; render(); } confetti(); }
  });
  const draw = () => {
    plan = arrange(trip, +f.elements.per.value); const n = plan.days.reduce((s, x) => s + x.add.length, 0);
    $('.gdays', f).innerHTML = plan.days.filter(x => x.list.length).map(x => `<li style="--c:${color(x.d)}"><b>${x.d + 1}일차 <span class="mute small">${fmt(dayIso(trip, x.d))}</span></b><span>${x.list.map(p => x.add.includes(p) ? `<mark>${esc(p.name)}</mark>` : esc(p.name)).join(' → ')}</span></li>`).join('') || '<li style="--c:#55606f">넣을 수 있는 곳이 없어요.</li>';
    const why = [[plan.stay, '숙소는 찜한 곳에 그대로 둬요'], [plan.far, '너무 멀어서 하루를 따로 잡는 게 좋아요'], [plan.over, '날짜가 모자라서 남겨뒀어요'], [plan.lost, '지도 위치가 없어서 남겨뒀어요']].filter(([a]) => a.length);
    $('.left', f).innerHTML = why.map(([a, s]) => `<b>${a.slice(0, 4).map(p => esc(p.name)).join(', ')}${a.length > 4 ? ` 외 ${a.length - 4}곳` : ''}</b> ${s}.`).join('<br>'); $('button.main', f).disabled = !n;
  };
  f.addEventListener('change', draw); draw();
}
const canArrange = () => !isPast(trip) && trip.places.filter(p => p.day < 0 && has(p) && p.cat !== 'stay').length > 1;

/* ---------- 현지 시각과 환율 계산 ---------- */
const zones = new Map();
const TZ_CUR = [[/Tokyo/, 'JPY'], [/Shanghai|Chongqing/, 'CNY'], [/Taipei/, 'TWD'], [/Hong_Kong/, 'HKD'], [/Bangkok/, 'THB'], [/Ho_Chi_Minh|Saigon/, 'VND'], [/Manila/, 'PHP'], [/Singapore/, 'SGD'], [/Kuala|Kuching/, 'MYR'], [/Jakarta|Makassar/, 'IDR'], [/London/, 'GBP'], [/Prague/, 'CZK'], [/Budapest/, 'HUF'], [/Zurich/, 'CHF'], [/Istanbul/, 'TRY'], [/Australia/, 'AUD'], [/Paris|Madrid|Rome|Berlin|Vienna|Amsterdam|Brussels|Lisbon|Athens|Helsinki|Zagreb|Dublin/, 'EUR'], [/Guam|Saipan|Honolulu|New_York|Los_Angeles|Chicago|Denver/, 'USD']];
async function zoneOf(d) { const k = d.lat.toFixed(1) + ',' + d.lon.toFixed(1); if (!zones.has(k)) { const j = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${d.lat.toFixed(2)}&longitude=${d.lon.toFixed(2)}&current=temperature_2m&timezone=auto`); zones.set(k, { tz: j.timezone, temp: j.current?.temperature_2m }); } return zones.get(k); }
const offset = (tz, at) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at).map(x => [x.type, +x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at) / 6e4); };
const gapText = (tz, at) => { const g = offset(tz, at) - offset('Asia/Seoul', at); return g ? `한국보다 ${span(Math.abs(g))} ${g < 0 ? '느려요' : '빨라요'}` : '한국과 시각이 같아요'; };
const toolsHtml = () => { const d = has(trip.dest) ? trip.dest : trip.places.find(has); return !d || inKorea(d) ? '' : `<div class="box tools"><h2>현지 시각과 환율</h2><p class="clock mute">현지 시각을 확인하고 있어요</p><div class="calc"><label class="f"><span class="cname">현지 돈</span><input name="fx" type="number" inputmode="decimal" min="0" step="any"></label><label class="f">통화<select name="fc">${opt(Object.fromEntries(Object.entries(CURS).filter(([k]) => k !== 'KRW')), '')}</select></label><label class="f">한국 돈 (원)<input name="kr" type="number" inputmode="numeric" min="0" step="any"></label></div><p class="small mute fxnote"></p></div>`; };
async function tools() {
  const el = $('.tools'); if (!el) return; const d = has(trip.dest) ? trip.dest : trip.places.find(has), q = n => el.querySelector(`[name=${n}]`), me = trip.id;
  let rate = null, touched = false; const set = async cur => { q('fc').value = cur; $('.cname', el).textContent = `현지 돈 (${CURS[cur]})`; const r = await rateOf(cur); if (!el.isConnected || q('fc').value !== cur) return; rate = r; $('.fxnote', el).textContent = r ? `1 ${CURS[cur]} = ${r.toLocaleString('ko-KR', { maximumFractionDigits: 1 })}원 정도예요. 실제 결제 금액은 카드사와 환전소에 따라 달라요.` : '지금은 환율을 불러오지 못했어요.'; if (r && r < 1) $('.fxnote', el).textContent = `100 ${CURS[cur]} = ${(r * 100).toFixed(1)}원 정도예요. 실제 결제 금액은 카드사와 환전소에 따라 달라요.`; turn('fx'); };
  const turn = from => { if (!rate) return; const v = parseFloat(q(from).value); if (from === 'fx') q('kr').value = Number.isFinite(v) ? Math.round(v * rate) : ''; else q('fx').value = Number.isFinite(v) ? +(v / rate).toFixed(2) : ''; };
  q('fx').oninput = () => turn('fx'); q('kr').oninput = () => turn('kr'); q('fc').onchange = () => { touched = true; set(q('fc').value); };
  const first = CC_CUR[land()] || trip.expenses.findLast?.(e => e.cur !== 'KRW')?.cur; q('fx').value = ({ JPY: 1000, VND: 100000, IDR: 100000, HUF: 1000, CZK: 100, THB: 100, TWD: 100, PHP: 100, CNY: 100 })[first] || 10; if (first) set(first);
  try {
    const z = await zoneOf(d); if (!el.isConnected || trip?.id !== me) return; const c = $('.clock', el), start = new Date(trip.start + 'T12:00:00Z');
    const show = () => { const now = new Date(), a = gapText(z.tz, now), b = gapText(z.tz, start); c.innerHTML = `<b>${new Intl.DateTimeFormat('ko-KR', { timeZone: z.tz, month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(now)}</b>${Number.isFinite(z.temp) ? ` · 지금 ${Math.round(z.temp)}°` : ''}<br>${a}${a !== b && start > now ? `. 여행 때는 ${b.replace('한국보다 ', '')}` : ''}`; };
    c.classList.remove('mute'); show(); clearInterval(tools.t); tools.t = setInterval(() => c.isConnected ? show() : clearInterval(tools.t), 20000);
    if (!first && !touched) { const cur = TZ_CUR.find(([r]) => r.test(z.tz))?.[1] || 'USD'; if (['VND', 'IDR'].includes(cur)) q('fx').value = 100000; else if (['THB', 'TWD', 'PHP', 'JPY'].includes(cur)) q('fx').value = 100; set(cur); }
  } catch { const c = $('.clock', el); if (c) c.textContent = '지금은 현지 시각을 불러오지 못했어요.'; if (!first && !touched) set('USD'); }
}
