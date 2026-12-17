'use strict';
/* ---------- 말로 부탁하기 ----------
   서버나 AI 없이 낱말을 읽고, 안내서 자료(guides.js, spots.js)에서 장소를 고릅니다 */

/* 입력칸 아래에 눌러 쓰는 예시를 붙입니다 */
const exs = (name, list, label = '예시') => list.length ? `<div class="exs" role="group" aria-label="눌러서 쓰는 예시"><small>${label}</small>${list.map(t => `<button type="button" data-ex="${name}">${esc(t)}</button>`).join('')}</div>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ex]'); if (!b) return;
  const el = b.closest('form').elements[b.dataset.ex]; if (!el) return;
  el.value = b.textContent; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); el.setSelectionRange?.(el.value.length, el.value.length);
});

/* ---------- 문장 읽기 ---------- */
const LIKES = {
  food: ['맛집', /맛집|먹방|먹거리|먹으러|미식|음식|야시장/], cafe: ['카페', /카페|커피|디저트|빵/], shop: ['쇼핑', /쇼핑|(?:^|[^야])시장|기념품|백화점/],
  sea: ['바다', /바다|해변|해수욕|바닷가/], green: ['자연', /자연|공원|숲|산책|등산|꽃|호수/], old: ['역사', /역사|궁|사찰|사원|신사|유적|옛/],
  art: ['미술관과 박물관', /미술관|박물관|전시|예술/], play: ['놀거리', /놀거리|놀이|액티비티|체험|테마파크/], night: ['야경', /야경|밤/],
};
const FIT = {
  sea: /해변|해수욕장|바다|해안|해양|비치|섬|beach|coast|island/i, green: /공원|산$|숲|정원|식물원|호수|폭포|계곡|오름|park|garden|lake|falls|mountain/i, old: /궁|성$|사$|사원|신사|유적|고분|한옥|서원|대성당|temple|shrine|palace|castle|cathedral/i,
  art: /미술관|박물관|전시|갤러리|museum|gallery/i, night: /타워|전망|야경|다리|대교|tower|view|bridge/i,
};
const INDOOR = /박물관|미술관|전시|갤러리|기념관|과학관|수족관|아쿠아리움|백화점|쇼핑몰|상가|도서관|극장|온천|찜질|스파|타워|실내|museum|gallery|aquarium|mall|department|library|theat|tower|spa\b|onsen/i;
const indoor = p => ['food', 'cafe', 'shop'].includes(p.cat) || INDOOR.test([p.name, p.loc, p.note, p.memo].join(' '));
const NUMS = { 하루: 1, 이틀: 2, 사흘: 3, 나흘: 4, 닷새: 5, 엿새: 6, 일주일: 7 };
const KIN = ['엄마', '아빠', '할머니', '할아버지', '남편', '아내', '남자친구', '여자친구', '언니', '누나', '오빠', '동생'];
const RAIN = /비가|비\s*(?:온|와|올|오|예보)|실내|눈\s*(?:온|와|올|오)/, NOT = /^[^\s,.]{0,3}\s*(?:는|은|도|를|을)?\s*(?:빼|말고|싫|제외|없이|안\s*(?:가|좋))/;
/* '쇼핑 빼고'처럼 싫다고 한 것은 따로 모읍니다 */
function likesIn(s) {
  const yes = new Set(), no = new Set();
  for (const [k, [, re]] of Object.entries(LIKES)) { const m = s.match(re); if (m) (NOT.test(s.slice(m.index + m[0].length)) ? no : yes).add(k); }
  return { yes, no };
}
function readWish(text) {
  let s = text, start = '', m; const now = toMs(today()), wd = new Date(now).getUTCDay(), sat = now + ((6 - wd + 7) % 7) * DAYMS;
  if ((m = s.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/) || s.match(/(\d{1,2})\/(\d{1,2})/))) { const y = +today().slice(0, 4), at = y => `${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`; start = isDate(at(y)) && at(y) >= today() ? at(y) : isDate(at(y + 1)) ? at(y + 1) : ''; s = s.replace(m[0], ' '); }
  else if (/모레/.test(s)) start = iso(now + 2 * DAYMS); else if (/내일/.test(s)) start = iso(now + DAYMS); else if (/다음\s*주말/.test(s)) start = iso(sat + 7 * DAYMS); else if (/주말/.test(s)) start = iso(sat);
  let days = 0; if ((m = s.match(/(\d+)\s*박\s*(\d+)\s*일/))) days = +m[2]; else if ((m = s.match(/(\d+)\s*박/))) days = +m[1] + 1; else if ((m = s.match(/(\d+)\s*일(?!차|월)/))) days = +m[1]; else if (/당일/.test(s)) days = 1; else if ((m = s.match(/(\d+|한|두)\s*주(?:일|\s|$|동안)/))) days = 7 * ({ 한: 1, 두: 2 }[m[1]] || +m[1]); else { const k = Object.keys(NUMS).reverse().find(k => s.includes(k)); if (k) days = NUMS[k]; else if (/주말/.test(s)) days = 2; }
  const kin = KIN.filter(k => s.includes(k)); if (/부모님/.test(s)) kin.push('엄마', '아빠');
  const kids = /아이|아기|애들|애랑|딸|아들|조카/.test(s), slow = kids || /여유|느긋|천천히|쉬엄|안\s*걷|덜\s*걷|조금만\s*걷|부모님|할머니|할아버지|엄마|아빠/.test(s), busy = /빡빡|알차|꽉|부지런/.test(s);
  return { region: regionIn(text), days: Math.min(14, Math.max(1, days || 3)), said: !!days, cut: days > 14, start, kin: [...new Set(kin)], kids, per: busy ? 6 : slow ? 3 : 4, rain: RAIN.test(s), ...likesIn(s) };
}

/* ---------- 장소 고르기 ---------- */
/* 예시 여행에 쓴 장소를 앞에, 안내서 장소를 뒤에 둡니다 */
async function poolOf(r) {
  const mine = GUIDES.flatMap(g => g.places).map(p => ({ name: p[1], loc: p[2], cat: p[3], lat: p[4], lon: p[5], memo: p[7], top: 1, near: r.name })).filter(p => dist(r, p) < 38 && p.cat !== 'move' && p.cat !== 'stay');
  let more = []; try { more = await spotsOf(r); } catch (e) { if (mine.length < 6) throw e; }
  const used = new Set(mine.flatMap(p => [p.name, p.loc].filter(Boolean)));
  return [...mine, ...more.filter(p => p.cat !== 'stay' && !used.has(p.name) && !used.has(p.loc) && !mine.some(m => m.cat === p.cat && dist(m, p) < .06))];
}
const fits = (p, k) => LIKES[k] && (p.cat === k || FIT[k]?.test([p.name, p.loc, p.note].join(' ')));
/* turn이 1 이상이면 점수를 조금씩 흔들어 다른 곳이 나오게 합니다 */
function rankFor(pool, w, turn = 0) {
  const c = { lat: mid(pool.map(p => p.lat)), lon: mid(pool.map(p => p.lon)) }, rnd = p => ([...p.name].reduce((h, x) => (h * 31 + x.charCodeAt(0) + turn * 977) % 9973, 7) / 9973) * (turn ? 7 : .5);
  return pool.filter(p => ![...w.no].some(k => fits(p, k)) && !(w.rain && !indoor(p)))
    .map(p => ({ p, v: (p.top ? 4 : 0) + (/[가-힣]/.test(p.name) ? 2 : 0) + Math.min(6, p.rank || 0) / 2 + [...w.yes].filter(k => fits(p, k)).length * 5 + (w.kids && /동물원|수족관|아쿠아리움|놀이|테마|과학관|zoo|aquarium|theme/i.test(p.name + p.note) ? 5 : 0) - Math.min(6, dist(p, c) / 5) + rnd(p) }))
    .sort((a, b) => b.v - a.v).map(x => x.p);
}
async function makePlan(w, turn) {
  const pool = await poolOf(w.region); if (!w.no.has('food') && pool.filter(p => p.cat === 'food').length < w.days) pool.push(...await moreOnMap(w.region, 'food').catch(() => []));
  if (!pool.length) return null;
  const list = rankFor(pool, w, turn), food = w.no.has('food') ? 0 : w.yes.has('food') && w.per > 3 ? 2 : 1, cafe = w.yes.has('cafe') && w.per > food + 1 ? 1 : 0, see = w.per - food - cafe, start = w.start || iso(toMs(today()) + 14 * DAYMS);
  /* 볼거리를 먼저 날짜에 나누고, 그날 동선에서 가까운 밥집과 카페를 끼웁니다 */
  let shops = w.yes.has('shop') ? w.days : Math.ceil(w.days / 3); const sights = list.filter(p => p.cat !== 'food' && p.cat !== 'cafe' && (p.cat !== 'shop' || shops-- > 0)).slice(0, w.days * see);
  const t = { start, end: iso(toMs(start) + (w.days - 1) * DAYMS), places: sights.map(p => ({ ...p, id: uid(), day: -1, time: '' })) }, a = arrange(t, see), used = new Set();
  const days = a.days.map(x => {
    const day = x.list.slice(); for (const [k, n] of [['food', food], ['cafe', cafe]]) for (let i = 0; i < n; i++) {
      const c = day.length ? mean(day) : list[0], v = list.filter(p => p.cat === k && !used.has(p)).slice(0, 40).map((p, i) => ({ p, v: dist(p, c) + i * .08 })).sort((m, n) => m.v - n.v)[0]?.p;
      if (!v || (day.length && dist(v, c) > 20)) break; used.add(v); day.splice(k === 'cafe' ? Math.max(1, day.length - 1) : i ? day.length : Math.ceil(day.length / 2), 0, v);
    } return day;
  });
  return { start, days, rest: [...a.over, ...a.far] };
}
const bare = p => ({ name: str(p.name, 100), loc: str(p.loc, 100), cat: p.cat, lat: p.lat ?? null, lon: p.lon ?? null, time: p.time || '', memo: str(p.memo, 300), addr: str(p.addr, 200) });
const andWith = n => n + (((n.charCodeAt(n.length - 1) - 0xac00) % 28) ? '이랑' : '랑');

/* ---------- 부탁하는 창 ---------- */
const PLAN_EX = ['엄마랑 교토 3일, 많이 안 걷고 맛집 위주로', '친구들이랑 다낭 4일, 바다랑 카페 많이', '아이랑 부산 2일, 실내 위주로', '혼자 파리 5일, 미술관이랑 빵집'];
/* 지금 일정을 보고 어울리는 예시를 고릅니다 */
function editEx() {
  const n = nDays(trip), full = Array.from({ length: n }, (_, i) => of(i).length), most = full.indexOf(Math.max(...full)), blank = full.findIndex(x => !x), out = [];
  if (blank >= 0) out.push(`${blank + 1}일차가 비어 있어, 근처로 채워줘`);
  if (full.some(Boolean)) { out.push(`${(full[1] ? 1 : most) + 1}일차에 비 온대, 실내로 바꿔줘`); if (full[most] > 3) out.push(`${most + 1}일차가 너무 빡빡해, 여유 있게 줄여줘`); out.push('매일 갈 맛집을 하나씩 넣어줘', `${n}일차에 쇼핑할 곳 넣어줘`); }
  return out.slice(0, 4);
}
const PASTE_EX = () => { const g = guideOf(), a = g?.places.filter(p => p[3] !== 'move').slice(0, 3).map(p => p[1]); return a?.length > 2 ? [`${a[0]} 보고 ${a[1]} 갔다가 ${a[2]} 들렀어요. 다 좋았어요!`] : []; };
const ASKS = {
  plan: { name: '일정 짜기', does: '어디로, 며칠, 누구랑, 뭘 좋아하는지 편하게 적어주세요.', ask: '일정 짜줘', hold: PLAN_EX[0], max: 600, ex: () => PLAN_EX, wait: '어울리는 곳을 고르고 있어요' },
  edit: { name: '일정 고치기', does: '실내로 바꾸기, 여유 있게 줄이기, 맛집·카페·쇼핑 넣기, 빈 날 채우기를 할 수 있어요. 바꾸기 전에 먼저 보여드려요.', ask: '고쳐줘', hold: '2일차에 비 온대, 실내로 바꿔줘', max: 600, ex: editEx, wait: '바꿀 곳을 고르고 있어요' },
  paste: { name: '글에서 장소 뽑기', does: '블로그 글이나 카톡에서 받은 추천을 붙여넣으면 장소만 골라 담아요. 링크 말고 글 내용을 붙여주세요.', ask: '장소 뽑아줘', hold: '여기에 글을 붙여넣으세요.\n한 줄에 하나씩 적으면 더 잘 찾아요.', max: 20000, ex: PASTE_EX, wait: '글에서 장소를 찾고 있어요' },
};
const askTabs = k => k === 'plan' ? '' : `<div class="chips aitabs" role="group" aria-label="무엇을 부탁할까요">${['edit', 'paste'].map(x => `<button type="button" data-a="ask" data-v="${x}" aria-pressed="${x === k}">${ASKS[x].name}</button>`).join('')}</div>`;
function askDlg(kind, text = '', run = false) {
  const K = ASKS[kind], f = openDlg(kind === 'plan' ? '말로 일정 짜기' : '말로 부탁하기', `${askTabs(kind)}<p>${K.does}</p><label class="f"><span class="sr">부탁할 내용</span><textarea name="ask" rows="${kind === 'paste' ? 6 : 3}" placeholder="${esc(K.hold)}">${esc(text)}</textarea></label>${exs('ask', K.ex(), '눌러서 써보세요')}<p class="err" role="alert"></p><div class="acts"><button class="main">${K.ask}</button></div>${aiBox(kind)}`, async (d, err) => {
    const t = d.get('ask').trim(); if (!t) { err('부탁할 내용을 적어주세요. 예시를 눌러도 돼요.'); return f.elements.ask.focus(); }
    if (t.length > K.max) return err(`${K.max.toLocaleString('ko-KR')}자까지 읽을 수 있어요. 나눠서 붙여주세요.`);
    if ($('.aiwait', f)) return;
    const me = trip, box = document.createElement('div'), parts = [...f.children].slice(1); let off = false; const alive = () => !off && box.isConnected && dlg.open && trip === me;
    box.className = 'finding aiwait'; box.innerHTML = `<svg viewBox="0 0 334 46" aria-hidden="true">${TRAIN}</svg><p role="status">${K.wait}</p><button type="button" class="quiet">그만두기</button>`;
    parts.forEach(x => { x.hidden = true; }); f.append(box);
    const back = m => { box.remove(); parts.forEach(x => { x.hidden = false; }); $('.err', f).textContent = m || ''; };
    $('button', box).onclick = () => { off = true; back(); };
    try { const m = await DO[kind](t, alive, (n, all) => { $('p', box).textContent = `지도에서 확인하고 있어요 ${n}/${all}`; }); if (m && alive()) back(m); }
    catch (e) { if (alive()) back('장소 자료를 불러오지 못했어요. 인터넷을 확인하고 다시 눌러주세요.'); console.warn(e); }
  });
  if (run && text) f.requestSubmit(); else if (matchMedia('(pointer:fine)').matches) f.elements.ask.focus();
}
const dayList = days => `<ol class="gdays">${days.map(x => `<li style="--c:${color(x.d)}"><b>${x.d + 1}일차</b><span>${x.places.map(p => p.isNew ? `<mark>${esc(p.name)}</mark>` : esc(p.name)).join(' → ') || '<span class="mute">비어 있어요</span>'}</span></li>`).join('')}</ol>`;
const CHECK = '<p class="small mute">여행 안내서와 지도 자료에서 골랐어요. 문 여는 시간과 쉬는 날은 가기 전에 꼭 확인하세요.</p>';
const homeRegion = () => findRegion(trip.dest.name || trip.title, has(trip.dest) ? trip.dest : trip.places.find(has) || { lat: null, lon: null });

/* 몇 일차를 말하는지 읽습니다. 말하지 않았으면 null */
function dayIn(s) {
  const n = nDays(trip); let m; if ((m = s.match(/(\d+)\s*(?:일\s*차|일째|번째\s*날)/))) return +m[1] - 1; if (/마지막\s*날/.test(s)) return n - 1;
  const i = ['첫', '둘째|두\\s*번째', '셋째|세\\s*번째', '넷째|네\\s*번째', '다섯째|다섯\\s*번째'].findIndex(k => new RegExp(`(?:${k})\\s*날`).test(s)); if (i >= 0) return i;
  const live = liveDay(trip); if (live >= 0 && live < n) { if (/오늘/.test(s)) return live; if (/내일/.test(s)) return live + 1; } return null;
}
const DO = {
  async plan(text, alive, tick, turn = 0) {
    const w = readWish(text); if (!w.region) return '어디로 가는지 못 찾았어요. "교토 3일"처럼 도시 이름을 넣어주세요. 잘 알려지지 않은 곳은 새 여행 만들기에서 찾을 수 있어요.';
    const p = await makePlan(w, turn); if (!alive()) return; if (!p || !p.days.some(x => x.length)) return `${w.region.name}은 아직 고를 만한 자료가 모자라요. 다른 곳으로 해보거나, 원하는 조건을 줄여주세요.`;
    const name = w.region.name, title = (w.kin.length === 1 ? andWith(w.kin[0]) + ' ' : w.kids ? '아이랑 ' : '') + name + (w.kin.length === 1 || w.kids ? '' : ' 여행'), got = [name, w.days + '일' + (w.cut ? ' (14일까지 돼요)' : w.said ? '' : ' (안 적어서 3일로)'), w.per === 3 ? '여유 있게' : w.per === 6 ? '알차게' : '', w.rain ? '실내 위주' : '', ...[...w.yes].map(k => LIKES[k][0]), ...[...w.no].map(k => LIKES[k][0] + ' 빼고')].filter(Boolean);
    const g = GUIDES.find(x => dist({ lat: x.places[0][4], lon: x.places[0][5] }, w.region) < 30), pk = PICKS.flatMap(c => c[4]).find(x => x[0].includes(name)), n = p.days.filter(x => x.length < 2).length;
    const f = openDlg(title, `<div class="heard" aria-label="이렇게 알아들었어요">${got.map(x => `<i>${esc(x)}</i>`).join('')}</div>${dayList(p.days.map((places, d) => ({ d, places })))}${n ? `<p class="small">고를 곳이 모자라서 ${n}일은 거의 비어 있어요. 만든 뒤에 장소를 더 담아보세요.</p>` : ''}<label class="f">언제 떠나요?<input type="date" name="start" value="${p.start}"></label>${CHECK}<p class="err" role="alert"></p><div class="acts"><button type="button" class="again">고쳐 적기</button><button type="button" class="re">다시 뽑기</button><button class="main">이대로 시작</button></div>`, (d, err) => {
      const s = d.get('start'); if (!isDate(s)) return err('떠나는 날을 골라주세요.');
      const t = clean({ id: uid(), title, start: s, end: iso(toMs(s) + (w.days - 1) * DAYMS), cover: g?.cover || pk?.[3] || 'city', dest: { name, lat: w.region.lat, lon: w.region.lon, cc: w.region.cc }, members: ['나', ...w.kin], places: [...p.days.flatMap((x, i) => x.map(q => ({ ...bare(q), id: uid(), day: i }))), ...p.rest.map(q => ({ ...bare(q), id: uid(), day: -1 }))], checks: [...PACK, ...(LANDS[w.region.cc]?.pack || [])].map(t => ({ t })) });
      if (!t) return err('날짜를 확인해 주세요.'); closeDlg(); add(t);
    });
    $('.again', f).onclick = () => askDlg('plan', text);
    $('.re', f).onclick = async e => { e.target.disabled = true; const ok = () => f.isConnected && dlg.open; try { const m = await DO.plan(text, ok, tick, turn + 1); if (m && ok()) $('.err', f).textContent = m; } catch { if (ok()) { e.target.disabled = false; $('.err', f).textContent = '다시 뽑지 못했어요. 잠시 뒤에 눌러주세요.'; } } };
  },
  async edit(text, alive) {
    const n = nDays(trip), at = dayIn(text), { yes, no } = likesIn(text), rain = RAIN.test(text.replace(/비어|비었|비워/g, '')), fill = /비어|비었|빈\s*날|채워|채우/.test(text), light = /빡빡|여유|줄여|힘들|느긋|널널|많아/.test(text), kind = ['food', 'cafe', 'shop', 'play'].find(k => yes.has(k)) || (/저녁|점심|밥|식당/.test(text) ? 'food' : '');
    if (at !== null && (at < 0 || at >= n)) return `이 여행은 ${n}일차까지 있어요.`; if (no.size) return '빼고 싶은 곳은 일정에서 장소를 눌러 바로 지울 수 있어요.';
    if (!rain && !fill && !light && !kind) return '어떻게 바꿀지 못 알아들었어요. 실내로 바꾸기, 여유 있게 줄이기, 맛집·카페·쇼핑 넣기, 빈 날 채우기를 부탁해 주세요.';
    if ((rain || light) && at === null && n > 1) return '며칠째 날인지도 적어주세요. 예: 2일차';
    const targets = at !== null ? [at] : fill ? Array.from({ length: n }, (_, i) => i).filter(i => !of(i).length) : Array.from({ length: n }, (_, i) => i); if (!targets.length) return '비어 있는 날이 없어요.';
    const r = light && !rain && !fill ? null : await homeRegion(); if (!alive()) return; if (!r && !(light && !rain && !fill)) return '여행지를 먼저 정해주세요. 위쪽 연필 버튼에서 적을 수 있어요.';
    const used = new Set(trip.places.flatMap(p => [p.name, p.loc].filter(Boolean))), raw = r ? await poolOf(r) : []; if (!alive()) return;
    const w = { yes: new Set(yes), no: new Set(), rain, kids: false }, pool = raw.length ? rankFor(raw, w).filter(p => !used.has(p.name) && !used.has(p.loc)) : [], mark = p => { pool.splice(pool.indexOf(p), 1); return { ...p, isNew: true }; };
    const base = trip.places.filter(has), all = base.length ? mean(base) : r, days = []; let why = '';
    const near = (c, ok, far = 15) => { const a = pool.filter(p => ok(p) && dist(p, c) < far); return a.slice(0, 25).sort((x, y) => dist(x, c) - dist(y, c))[0]; };
    for (const d of targets) {
      let list = of(d).slice(); const h = list.filter(has), c = h.length ? mean(h) : all; let touched = false;
      if (light && list.length > 3) { const keep = list.slice().sort((a, b) => !!b.time - !!a.time || (has(a) ? dist(a, c) : 99) - (has(b) ? dist(b, c) : 99)).slice(0, 3), meal = list.find(p => p.cat === 'food'); if (meal && !keep.some(p => p.cat === 'food')) keep[2] = meal; list = list.filter(p => keep.includes(p)); touched = true; }
      if (rain) list = list.flatMap(p => { if (indoor(p) || p.cat === 'move' || p.cat === 'stay' || p.cat === 'etc') return [p]; const x = near(has(p) ? p : c, q => q.cat !== 'food'); touched = true; return x ? [mark(x)] : []; });
      if (fill && (!list.length || at !== null)) { let o = c; if (!h.length && pool.length) o = pool.find(p => p.cat === 'sight' && !base.some(b => dist(b, p) < 1.5)) || pool[0]; for (const k of ['sight', 'food', 'sight', 'cafe'].slice(0, Math.max(1, 4 - list.length))) { const x = near(o, q => k === 'sight' ? ['sight', 'play', 'shop'].includes(q.cat) : q.cat === k) || near(o, () => true); if (x) { list.push(mark(x)); touched = true; } } }
      else if (kind && !light && !rain) { let x = near(c, q => q.cat === kind); if (!x && r) { pool.push(...(await moreOnMap(r, kind).catch(() => [])).filter(p => !used.has(p.name) && !pool.some(q => q.name === p.name))); if (!alive()) return; x = near(c, q => q.cat === kind); } if (x) { const v = mark(x); if (list.some(has)) slot(list, v); else list.push(v); touched = true; } else why = `가까운 ${CATS[kind]}을 찾지 못한 날은 그대로 뒀어요.`; }
      if (touched) days.push({ d, places: list });
    }
    if (!days.length) return light ? '그날은 세 곳 이하라서 이미 여유로워요.' : rain ? '그날은 이미 실내 위주예요.' : '가까운 곳에서 알맞은 장소를 찾지 못했어요.';
    const kept = new Set(days.flatMap(x => x.places.map(p => p.id)).filter(Boolean)), hit = new Set(days.map(x => x.d)), out = trip.places.filter(p => hit.has(p.day) && !kept.has(p.id));
    const f = openDlg('이렇게 바꿀까요?', `${dayList(days)}${days.some(x => x.places.some(p => p.isNew)) ? '<p class="small">노란색이 새로 넣는 곳이에요.</p>' : ''}${out.length ? `<p class="small"><b>${out.map(p => esc(p.name)).join(', ')}</b> 일정에서 빼고 찜한 곳에 남겨둬요.</p>` : ''}${why ? `<p class="small">${why}</p>` : ''}${CHECK}<div class="acts"><button type="button" class="again">고쳐 적기</button><button class="main">이대로 바꾸기</button></div>`, () => {
      const gone = new Set(out.map(p => p.id)); closeDlg();
      const ok = change(t => { const by = new Map(t.places.map(p => [p.id, p])), put = days.flatMap(x => x.places.map(p => p.isNew ? { ...bare(p), id: uid(), day: x.d, done: '' } : by.get(p.id))).filter(Boolean), ids = new Set(put.map(p => p.id)); t.places.forEach(p => { if (gone.has(p.id)) p.day = -1; }); t.places = [...t.places.filter(p => !ids.has(p.id)), ...put]; }, '일정을 바꿨어요.');
      if (ok) { tab = 'plan'; day = 'all'; render(); confetti(); }
    });
    $('.again', f).onclick = () => askDlg('edit', text);
  },
  async paste(text, alive, tick) {
    const r = regionIn(text) || await homeRegion(); if (!alive()) return; if (!r) return '여행지를 먼저 정해주세요. 위쪽 연필 버튼에서 적을 수 있어요.';
    const pool = await poolOf(r).catch(() => []); if (!alive()) return; const body = flat(text), found = [], have = p => [...found, ...trip.places].some(x => flat(x.name) === flat(p.name) || (p.loc && flat(x.loc) === flat(p.loc)));
    let dup = 0; const put = p => { if (have(p)) { if (trip.places.some(x => flat(x.name) === flat(p.name))) dup++; } else found.push(p); };
    pool.forEach(p => { if ([p.name, p.loc].some(n => flat(n).length > (/[가-힣A-Za-z]/.test(n) ? 2 : 1) && body.includes(flat(n)))) put(p); });
    /* 안내서에 없는 이름은 지도에서 찾아봅니다. 한 줄에 하나씩 적은 것과 '~시장', '~카페'처럼 끝나는 낱말만 봅니다 */
    const asks = new Map(); text.split(/\n/).forEach(l => { const v = l.replace(/^[\s\-*•·✔✅📍]*(?:\d+[.)]\s*)?/u, '').replace(/\s*[(（:：].*$/, '').trim(); if (v.length > 1 && v.length <= 20 && v.split(/\s+/).length < 4 && !/[.!?~ㅋㅎㅠ]|(?:요|다|해|어|음|까)$|^\d+일/.test(v)) asks.set(v, true); });
    for (const m of text.matchAll(/([가-힣A-Za-z0-9]{1,12}(?:시장|공원|궁|사원|신사|박물관|미술관|수족관|카페|식당|라멘|타워|역|해변|해수욕장|거리|마을|호수|폭포|온천|국밥|칼국수|냉면|베이커리|전망대|동물원|광장|성당|대교|백화점))(?=에서|에|은|는|이|가|을|를|랑|하고|과|와|도|의|으로|로|까지|부터|[^가-힣]|$)/g)) if (m[1].length > 2 && !asks.has(m[1])) asks.set(m[1], false);
    const todo = [...asks].filter(([v]) => !regionIn(v) || flat(v).length > flat(r.name).length + 1).filter(([v]) => !have({ name: v }) && !found.some(p => flat(p.name).includes(flat(v)) || flat(v).includes(flat(p.name)))), list = todo.slice(0, 20), lost = []; let i = 0;
    for (const [v, line] of list) { tick(++i, list.length); const x = await locate(v, r); if (!alive()) return; if (x) put({ name: v, loc: x.loc && x.loc !== v ? x.loc : '', cat: kindOf(v), lat: x.lat, lon: x.lon, addr: x.addr, memo: '' }); else if (line) lost.push({ name: v, loc: '', cat: kindOf(v), memo: '' }); }
    if (!found.length && !lost.length) return dup ? '글에 나온 곳은 이미 다 담겨 있어요.' : '글에서 장소를 찾지 못했어요. 장소 이름을 한 줄에 하나씩 적으면 더 잘 찾아요.';
    const f = openDlg(`장소 ${found.length + lost.length}곳을 찾았어요`, `${found.length ? `<p>담을 곳만 남겨두세요. 찜한 곳에 모아드려요.</p><div class="picklist">${found.map((p, i) => `<label><input type="checkbox" name="ok" value="${i}" checked>${ico(p.cat)}<span>${esc(p.name)}</span></label>`).join('')}</div>` : ''}${lost.length ? `<div class="lost"><b>지도에서 못 찾은 ${lost.length}곳</b><p class="small">이름이 다르게 적혀 있을 수 있어요. 담고 싶은 곳만 골라주세요.</p>${lost.map((p, i) => `<label><input type="checkbox" name="lost" value="${i}"><span>${esc(p.name)}</span><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + ' ' + p.name)}">확인하기</a></label>`).join('')}</div>` : ''}<p class="small mute">${dup ? `이미 담긴 ${dup}곳은 뺐어요. ` : ''}${todo.length > 20 ? '글이 길어서 앞쪽 20곳만 지도에서 찾았어요. ' : ''}빠진 곳은 장소 추가에서 직접 넣어주세요.</p><p class="err" role="alert"></p><div class="acts"><button type="button" class="again">고쳐 적기</button><button class="main">찜한 곳에 담기</button></div>`, (d, err) => {
      const add = [...d.getAll('ok').map(i => found[i]), ...d.getAll('lost').map(i => lost[i])]; if (!add.length) return err('담을 곳을 골라주세요.'); closeDlg();
      if (change(t => t.places.push(...add.map(p => ({ ...bare(p), id: uid(), day: -1, done: '' }))), `${add.length}곳을 찜한 곳에 담았어요.`)) { tab = 'plan'; day = 'all'; render(); }
    });
    $('.again', f).onclick = () => askDlg('paste', text);
  },
};
const kindOf = n => /카페|커피|베이커리/.test(n) ? 'cafe' : /식당|라멘|국밥|칼국수|냉면|횟집|맛집/.test(n) ? 'food' : /시장|백화점|상가|몰$/.test(n) ? 'shop' : /역$|공항|터미널/.test(n) ? 'move' : /호텔|숙소|리조트/.test(n) ? 'stay' : 'sight';

/* ---------- 이름으로 지도에서 찾기 ---------- */
const flat = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const alike = (a, b) => { a = flat(a); b = flat(b); if (a.length < 2 || b.length < 2) return false; const [s, l] = a.length < b.length ? [a, b] : [b, a]; return s === l || (l.includes(s) && s.length / l.length > .5); };
const pause = ms => new Promise(r => setTimeout(r, ms));
async function locate(name, near) {
  const best = xs => xs.filter(x => has(x) && dist(x, near) < 60 && (alike(x.name, name) || alike(x.loc, name))).sort((a, b) => dist(a, near) - dist(b, near))[0];
  return best(await photon(name, near).catch(() => pause(1500).then(() => photon(name, near))).catch(() => [])) || best(await nominatim(name, near, true).catch(() => [])) || null;
}

/* ---------- 화면에 붙이는 부분 ---------- */
const askHome = () => `<form class="aihome" data-f="askhome"><div><h2>말로 적으면 일정이 나와요</h2><p>어디로, 며칠, 누구랑 가는지 편하게 적어주세요.</p></div><div class="askrow"><textarea name="ask" rows="2" maxlength="600" placeholder="${PLAN_EX[0]}" aria-label="가고 싶은 여행"></textarea><button>일정 짜줘</button></div>${exs('ask', PLAN_EX, '눌러서 써보세요')}${aiBox('plan')}</form>`;
const askBar = () => isPast(trip) || !(trip.dest.name || regionIn(trip.title) || trip.places.length) ? '' : `<div class="aibars"><button class="aibar" data-a="ask" data-v="edit"><span class="spark" aria-hidden="true"></span><span><b>말로 부탁하기</b><small>예: ${esc(editEx()[0])}</small></span></button><button class="aibar ai" data-a="toai"><span class="spark" aria-hidden="true"></span><span><b>AI에게 맡기기</b><small>무엇이든 자유롭게, Claude 로그인 필요</small></span></button></div>`;
