'use strict';
/* ---------- 갈래 AI(Claude 페이지)와 주고받기 ----------
   AI는 claude.ai에 올린 페이지(claude/index.html)가 맡고, 쓰는 사람의 Claude 계정으로 돌아갑니다.
   결과는 #a= 주소로 받아서, 지도에 정말 있는 곳인지 확인하고 미리 보여준 뒤에 넣습니다 */
const AI_PAGE = 'https://claude.ai/artifact/68m6fd3EYT3mbmKsKczggX';
const zip = o => LZString.compressToEncodedURIComponent(JSON.stringify(o)).replace(/\+/g, '_');
/* 갈래 AI에서 한 번이라도 넘어온 기기에서만 버튼을 보여줍니다. 그 페이지를 못 여는 사람에게는 보이지 않습니다 */
const aiReady = () => !!AI_PAGE && !!getFlag('gallae.ai');
const aiBox = kind => aiReady() ? `<div class="toai"><span>더 어려운 부탁은 Claude가 잘해요.</span>${kind === 'plan' ? `<a class="btn" target="_blank" rel="noopener" href="${AI_PAGE}">갈래 AI 열기</a>` : '<button type="button" data-a="toai">Claude에게 맡기기</button>'}</div>` : '';
/* 장소 이름, 날짜, 시간만 담습니다. 메모, 사람 이름, 가계부는 넣지 않습니다 */
const tripCode = () => '갈래일정:' + zip({ i: trip.id, t: trip.title, d: trip.dest.name, n: nDays(trip), s: trip.start, p: trip.places.map(p => [p.id, p.day, p.name, p.cat, p.time]) });
async function toAi() {
  const code = tripCode(), done = await copy(code, '지금 일정을 복사했어요.');
  openDlg('Claude에게 맡기기', `<p>${done ? '지금 일정을 복사했어요. 갈래 AI를 열고 <b>일정 고치기</b>나 <b>준비물 챙기기</b>에 붙여넣으세요.' : '아래 글자를 모두 복사해서 갈래 AI에 붙여넣으세요.'}</p>${done ? '' : `<textarea readonly rows="4" aria-label="지금 일정">${esc(code)}</textarea>`}<p class="small mute">장소 이름과 날짜, 시간만 들어 있어요. 메모와 가계부는 보내지 않아요.</p><div class="acts"><a class="btn main" target="_blank" rel="noopener" href="${AI_PAGE}">갈래 AI 열기</a></div>`);
}

/* ---------- 결과 받기 ---------- */
function fromAi(raw) {
  let j = null; try { j = JSON.parse(LZString.decompressFromEncodedURIComponent(raw.replace(/_/g, '+'))); } catch { }
  if (!j || !Object.hasOwn(TAKE, j.k) || !j.r || typeof j.r !== 'object') return openDlg('링크를 열지 못했어요', '<p>링크가 중간에 잘린 것 같아요. 갈래 AI에서 다시 복사해 주세요.</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>');
  if (j.k === 'plan') return takeIt(j);
  const t = trips.find(x => x.id === j.i); if (t) return enter(t.id, j);
  if (j.k === 'edit') return openDlg('고칠 여행을 찾지 못했어요', '<p>이 브라우저에는 그 여행이 없어요. 여행을 만든 브라우저에서 링크를 열어주세요.</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>');
  const list = trips.filter(x => !isPast(x)).concat(trips.filter(isPast)); if (!list.length) return openDlg('먼저 여행을 만들어주세요', '<p>담을 여행이 아직 없어요. 새 여행을 만든 뒤 링크를 다시 열어주세요.</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>');
  if (list.length === 1) return enter(list[0].id, j);
  const f = openDlg('어느 여행에 넣을까요?', `<ul class="list which">${list.map((x, i) => `<li><button type="button" class="open" data-w="${i}"><span class="grow"><b>${esc(x.title)}</b><small>${fmt(x.start)} ~ ${fmt(x.end)}</small></span></button></li>`).join('')}</ul>`);
  f.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => enter(list[b.dataset.w].id, j); });
}
/* 여행 화면이 열린 다음에 결과 창을 띄웁니다 */
function enter(id, j) { closeDlg(); setFlag('gallae.tour.v1', '1'); go(id); let n = 0; const on = () => trip?.id === id ? takeIt(j) : ++n < 40 && setTimeout(on, 50); setTimeout(on, 60); }
async function takeIt(j) {
  const me = trip, f = openDlg('갈래 AI에서 받은 내용', `<div class="finding aiwait"><svg viewBox="0 0 334 46" aria-hidden="true">${TRAIN}</svg><p role="status">지도에 정말 있는지 확인하고 있어요</p><button type="button" class="quiet" data-a="close">그만두기</button></div>`), alive = () => f.isConnected && dlg.open && trip === me;
  const halt = m => openDlg('넣지 못했어요', `<p>${esc(m)}</p><div class="acts"><button type="button" class="main" data-a="close">확인</button></div>`);
  try { const m = await TAKE[j.k](j.r, alive, (n, all) => { const p = $('.aiwait p', f); if (p) p.textContent = `지도에 정말 있는지 확인하고 있어요 ${n}/${all}`; }); if (m && alive()) halt(m); } catch (e) { console.warn(e); if (alive()) halt('받은 내용을 읽지 못했어요. 갈래 AI에서 다시 부탁해 주세요.'); }
}
const tidy = p => ({ name: str(p?.name, 100), loc: str(p?.local, 100), cat: Object.hasOwn(CATS, p?.cat) ? p.cat : 'etc', time: /^([01]\d|2[0-3]):[0-5]\d$/.test(p?.time) ? p.time : '', memo: str(p?.memo, 300), lat: null, lon: null, addr: '' });
async function locateAll(list, near, tick, alive) {
  const known = [...(trip?.places || []), ...GUIDES.flatMap(g => g.places.map(q => ({ name: q[1], loc: q[2], lat: q[4], lon: q[5] })))].filter(x => has(x) && near && dist(x, near) < 80), same = (x, p) => [x.name, x.loc].some(a => a && [p.name, p.loc].some(b => b && flat(a) === flat(b)));
  let i = 0, n = 0; const one = async () => { while (i < list.length && alive()) { const p = list[i++]; let x = known.find(k => same(k, p)); if (!x && near) { x = p.loc && await locate(p.loc, near); if (!x && p.name !== p.loc && alive()) x = await locate(p.name, near); } if (x) Object.assign(p, { lat: x.lat, lon: x.lon, addr: x.addr || '', found: true }); tick(++n, list.length); } };
  await Promise.all([one(), one()]);
}
const lostHtml = list => list.length ? `<div class="lost"><b>지도에서 못 찾은 ${list.length}곳</b><p class="small">없는 곳이거나 이름이 다를 수 있어서 뺐어요. 직접 확인한 곳만 골라주세요.</p>${list.map((p, i) => `<label><input type="checkbox" name="lost" value="${i}"><span>${esc(p.name)}</span><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.loc || p.name)}">확인하기</a></label>`).join('')}</div>` : '';
const keeper = (d, lost) => { const on = new Set(d.getAll('lost').map(Number)); return p => p.found || p.id || on.has(lost.indexOf(p)); };
const AI_CHECK = '<p class="small mute">AI가 만든 내용이에요. 문 여는 시간과 쉬는 날은 가기 전에 꼭 확인하세요.</p>';
const nearTrip = () => has(trip.dest) ? trip.dest : regionIn(trip.dest.name || trip.title) || trip.places.find(has) || null;
const TAKE = {
  async plan(r, alive, tick) {
    const days = arr(r.days, 14).map(x => ({ theme: str(x?.theme, 60), places: arr(x?.places, 12).map(tidy).filter(p => p.name) })), name = str(r.dest, 80), all = days.flatMap(x => x.places); if (!all.length) return '일정이 비어 있어요. 갈래 AI에서 다시 부탁해 주세요.';
    const at = regionIn(name) || (await search(str(r.dest_local, 80) || name, null).catch(() => []))[0] || null; if (!alive()) return; await locateAll(all, at, tick, alive); if (!alive()) return;
    const lost = all.filter(p => !p.found), title = str(r.title, 60) || name + ' 여행', start = isDate(r.start) && r.start >= today() ? r.start : iso(toMs(today()) + 14 * DAYMS), g = GUIDES.find(x => at && dist({ lat: x.places[0][4], lon: x.places[0][5] }, at) < 30), pk = PICKS.flatMap(c => c[4]).find(x => name && x[0].includes(name)), cc = at ? at.cc ?? ccOf(at.addr || '') : '';
    openDlg(title, `${r.note ? `<p>${esc(str(r.note, 300))}</p>` : ''}${dayList(days.map((x, d) => ({ d, places: x.places.filter(p => p.found) })))}${lostHtml(lost)}<label class="f">언제 떠나요?<input type="date" name="start" value="${start}"></label>${AI_CHECK}<p class="err" role="alert"></p><div class="acts"><button type="button" data-a="close">그만두기</button><button class="main">이 일정으로 시작</button></div>`, (d, err) => {
      const s = d.get('start'); if (!isDate(s)) return err('떠나는 날을 골라주세요.'); const ok = keeper(d, lost);
      const t = clean({ id: uid(), title, start: s, end: iso(toMs(s) + (days.length - 1) * DAYMS), cover: g?.cover || pk?.[3] || 'city', dest: { name, lat: at?.lat ?? null, lon: at?.lon ?? null, cc }, members: ['나'], places: days.flatMap((x, i) => x.places.filter(ok).map(p => ({ ...bare(p), id: uid(), day: i }))), checks: [...PACK, ...(LANDS[cc]?.pack || [])].map(t => ({ t })) });
      if (!t) return err('날짜를 확인해 주세요.'); closeDlg(); add(t);
    });
  },
  async edit(r, alive, tick) {
    const n = nDays(trip), by = new Map(trip.places.map(p => [p.id, p])), seen = new Set(), days = [];
    for (const x of arr(r.days, 60)) { const d = x?.day - 1; if (!(d >= 0 && d < n) || days.some(y => y.d === d)) continue; days.push({ d, places: arr(x.places, 20).map(p => { const old = by.get(p?.ref), v = tidy(p); if (!old) return v.name ? { ...v, isNew: true } : null; if (seen.has(old.id)) return null; seen.add(old.id); return { ...old, time: v.time || (old.day === d ? old.time : '') }; }).filter(Boolean) }); }
    if (!days.length) return str(r.summary, 300) || '바뀐 내용이 없어요.'; const fresh = days.flatMap(x => x.places.filter(p => p.isNew)); await locateAll(fresh, nearTrip(), tick, alive); if (!alive()) return;
    const lost = fresh.filter(p => !p.found), hit = new Set(days.map(x => x.d)), out = trip.places.filter(p => hit.has(p.day) && !seen.has(p.id)); days.sort((a, b) => a.d - b.d);
    openDlg('이렇게 바꿀까요?', `<p>${esc(str(r.summary, 400))}</p>${dayList(days.map(x => ({ d: x.d, places: x.places.filter(p => p.id || p.found) })))}${out.length ? `<p class="small"><b>${out.map(p => esc(p.name)).join(', ')}</b> 일정에서 빼고 찜한 곳에 남겨둬요.</p>` : ''}${lostHtml(lost)}${AI_CHECK}<div class="acts"><button type="button" data-a="close">그만두기</button><button class="main">이대로 바꾸기</button></div>`, d => {
      const ok = keeper(d, lost), gone = new Set(out.map(p => p.id)); closeDlg();
      if (change(t => { const at = new Map(t.places.map(p => [p.id, p])), put = days.flatMap(x => x.places.filter(ok).map(p => p.id ? at.has(p.id) && Object.assign(at.get(p.id), { day: x.d, time: p.time }) : { ...bare(p), id: uid(), day: x.d, done: '' })).filter(Boolean), ids = new Set(put.map(p => p.id)); t.places.forEach(p => { if (gone.has(p.id)) p.day = -1; }); t.places = [...t.places.filter(p => !ids.has(p.id)), ...put]; }, '일정을 바꿨어요.')) { tab = 'plan'; day = 'all'; render(); confetti(); }
    });
  },
  async paste(r, alive, tick) {
    const all = arr(r.places, 40).map(tidy).filter(p => p.name), list = all.filter(p => !trip.places.some(x => flat(x.name) === flat(p.name))); if (!list.length) return all.length ? '받은 곳은 이미 다 담겨 있어요.' : '받은 장소가 없어요.';
    const area = str(r.area, 80); await locateAll(list, regionIn(area) || nearTrip() || (area && (await search(area, null).catch(() => []))[0]) || null, tick, alive); if (!alive()) return; const found = list.filter(p => p.found), lost = list.filter(p => !p.found);
    openDlg(`장소 ${list.length}곳을 받았어요`, `${found.length ? `<p>담을 곳만 남겨두세요. <b>${esc(trip.title)}</b>의 찜한 곳에 모아드려요.</p><div class="picklist">${found.map((p, i) => `<label><input type="checkbox" name="ok" value="${i}" checked>${ico(p.cat)}<span>${esc(p.name)}${p.memo ? `<small>${esc(p.memo)}</small>` : ''}</span></label>`).join('')}</div>` : ''}${lostHtml(lost)}<p class="err" role="alert"></p><div class="acts"><button type="button" data-a="close">그만두기</button><button class="main">찜한 곳에 담기</button></div>`, (d, err) => {
      const put = [...d.getAll('ok').map(i => found[i]), ...d.getAll('lost').map(i => lost[i])]; if (!put.length) return err('담을 곳을 골라주세요.'); closeDlg();
      if (change(t => t.places.push(...put.map(p => ({ ...bare(p), id: uid(), day: -1, time: '', done: '' }))), `${put.length}곳을 찜한 곳에 담았어요.`)) { tab = 'plan'; day = 'all'; render(); }
    });
  },
  receipt(r) {
    const total = numOr(r.total, 0), cur = str(r.currency, 5).toUpperCase(), known = Object.hasOwn(CURS, cur); if (!(total > 0)) return '영수증에서 금액을 읽지 못했어요.';
    tab = 'money'; render(); moneyDlg(); const f = $('form', dlg), el = f.elements; el.title.value = str(r.title, 60); el.amount.value = total; const c = f.querySelector(`[name=cat][value="${Object.hasOwn(ECATS, r.cat) ? r.cat : 'etc'}"]`); if (c) c.checked = true;
    if (known && el.cur.value !== cur) { el.cur.value = cur; el.cur.dispatchEvent(new Event('change', { bubbles: true })); }
    $('.dh', f).insertAdjacentHTML('afterend', `<div class="readnote"><b>영수증에서 읽은 내용이에요. 금액이 맞는지 확인해 주세요.</b>${known ? '' : ` ${esc(cur || '이 나라')} 돈은 목록에 없으니 통화를 직접 골라주세요.`}</div>`);
  },
  pack(r) {
    const list = arr(r.items, 30).map(x => str(x, 60)).filter(x => x && !trip.checks.some(c => flat(c.t) === flat(x))); if (!list.length) return '받은 준비물은 이미 다 들어 있어요.';
    openDlg('준비물에 넣을까요?', `<div class="picklist">${list.map((x, i) => `<label><input type="checkbox" name="ok" value="${i}" checked><span>${esc(x)}</span></label>`).join('')}</div><p class="err" role="alert"></p><div class="acts"><button type="button" data-a="close">그만두기</button><button class="main">준비물에 넣기</button></div>`, (d, err) => {
      const put = d.getAll('ok').map(i => list[i]); if (!put.length) return err('넣을 것을 골라주세요.'); closeDlg(); if (change(t => t.checks.push(...put.map(t => ({ id: uid(), t, done: false }))), `${put.length}개를 넣었어요.`)) { tab = 'ready'; render(); }
    });
  },
};
