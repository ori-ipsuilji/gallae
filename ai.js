'use strict';
/* ---------- AI에게 부탁하기 ----------
   서버 주소가 비어 있으면 AI 버튼이 화면에 나오지 않습니다. 버셀에 올린 뒤 주소를 적으면 켜집니다 (README 참고) */
const AI_URL = location.hostname === 'localhost' ? 'http://localhost:4174/api/ai' : '';
const aiOn = !!AI_URL, CODE = 'gallae.code';

/* 입력칸 아래에 눌러 쓰는 예시를 붙입니다 */
const exs = (name, list, label = '예시') => list.length ? `<div class="exs" role="group" aria-label="눌러서 쓰는 예시"><small>${label}</small>${list.map(t => `<button type="button" data-ex="${name}">${esc(t)}</button>`).join('')}</div>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ex]'); if (!b) return;
  const el = b.closest('form').elements[b.dataset.ex]; if (!el) return;
  el.value = b.textContent; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); el.setSelectionRange?.(el.value.length, el.value.length);
});

const PLAN_EX = ['엄마랑 교토 3일, 많이 안 걷고 맛집 위주로', '친구 넷이 다낭 4일, 바다랑 마사지 꼭 넣어줘', '아이랑 부산 2일, 실내 위주로', '혼자 파리 5일, 미술관이랑 빵집 많이'];
/* 지금 일정을 보고 어울리는 예시를 고릅니다 */
function editEx() {
  const n = nDays(trip), full = Array.from({ length: n }, (_, i) => of(i).length), most = full.indexOf(Math.max(...full)), blank = full.findIndex(x => !x), out = [];
  if (n > 1) out.push('둘째 날 비 온대, 실내로 바꿔줘');
  if (full[most] > 3) out.push(`${most + 1}일차가 너무 빡빡해, 여유 있게 줄여줘`);
  if (blank >= 0 && full.some(Boolean)) out.push(`${blank + 1}일차가 비어 있어, 근처로 채워줘`);
  out.push('매일 저녁에 갈 맛집을 하나씩 넣어줘');
  if (n > 1) out.push('마지막 날은 공항 가기 전에 쇼핑만 하게 해줘');
  return out.slice(0, 4);
}
const PASTE_EX = ['첫날은 광장시장에서 빈대떡 먹고 익선동 카페 갔어요. 다음 날은 경복궁이랑 통인시장 추천!', '야 이치란 말고 신신라멘 가봐ㅋㅋ 오호리공원 스벅도 좋았어'];
const AI_KINDS = {
  plan: { name: '일정 짜기', does: '어디로, 며칠, 누구랑, 뭘 좋아하는지 편하게 적어주세요.', ask: '일정 짜줘', hold: PLAN_EX[0], max: 600, ex: () => PLAN_EX, wait: ['어디가 좋을지 고르고 있어요', '가까운 곳끼리 묶고 있어요', '맛집 자리를 잡고 있어요'] },
  edit: { name: '일정 고치기', does: '바꾸고 싶은 걸 말하듯이 적어주세요. 바꾸기 전에 먼저 보여드려요.', ask: '고쳐줘', hold: '둘째 날 비 온대, 실내로 바꿔줘', max: 600, ex: editEx, wait: ['지금 일정을 읽고 있어요', '바꿀 곳을 고르고 있어요', '동선을 다시 맞추고 있어요'] },
  paste: { name: '글에서 장소 뽑기', does: '블로그 글이나 카톡에서 받은 추천을 그대로 붙여넣으면 장소만 골라 담아요. 링크 말고 글 내용을 붙여주세요.', ask: '장소 뽑아줘', hold: '여기에 글을 붙여넣으세요', max: 8000, ex: () => PASTE_EX, wait: ['글을 읽고 있어요', '장소를 골라내고 있어요'] },
  receipt: { name: '영수증 읽기', does: '영수증을 찍으면 가게와 금액을 읽어서 가계부에 적어드려요.', photo: true, tip: '금액이 보이게 펴서 찍고, 카드 번호가 있으면 가려주세요.', wait: ['영수증을 읽고 있어요', '금액을 확인하고 있어요'] },
  menu: { name: '메뉴판 읽기', does: '외국어 메뉴판을 찍으면 한국어로 바꿔드려요. 고른 메뉴는 직원에게 크게 보여줄 수 있어요.', photo: true, tip: '한 쪽씩, 글자가 또렷하게 찍어주세요.', wait: ['메뉴판을 읽고 있어요', '한국어로 옮기고 있어요'] },
};
const AI_ERR = {
  code: '초대 암호가 맞지 않아요.', setup: 'AI가 아직 연결되지 않았어요. 갈래를 만든 사람에게 알려주세요.', daily: '오늘 쓸 수 있는 횟수를 다 썼어요. 내일 다시 부탁해 주세요.',
  empty: 'AI 이용 금액이 다 됐어요. 갈래를 만든 사람에게 알려주세요.', busy: 'AI가 지금 바빠요. 잠시 뒤 다시 눌러주세요.', slow: '너무 오래 걸려서 멈췄어요. 일수를 줄이거나 짧게 나눠서 부탁해 주세요.',
  long: '내용이 너무 길어요. 나눠서 부탁해 주세요.', refusal: '이 부탁은 들어드릴 수 없어요. 다르게 적어주세요.', photo: '이 사진은 읽을 수 없어요. 다른 사진으로 해주세요.', net: '연결하지 못했어요. 인터넷을 확인하고 다시 눌러주세요.',
};
const aiFail = why => Object.assign(new Error('ai'), { why });
async function askAi(body, signal) {
  let r, j;
  try {
    r = await fetch(AI_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, code: getFlag(CODE) || '', today: today() }), signal });
    j = await r.json();
  } catch (e) { if (e.name === 'AbortError') throw e; throw aiFail(r?.status === 504 ? 'slow' : r ? 'busy' : 'net'); }
  if (!r.ok) throw aiFail(j.error === 'code' && r.status === 429 ? 'daily' : j.error);
  return j.data ?? j;
}
/* 사진은 줄여서 보냅니다. 다시 그리면서 찍은 위치 같은 숨은 정보도 사라집니다 */
async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); img.close();
  return c.toDataURL('image/jpeg', .82);
}

/* ---------- AI가 말한 곳이 지도에 정말 있는지 확인 ---------- */
const flat = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/* 두 이름이 얼마나 비슷한지 0~1로 잽니다 */
function alike(a, b) {
  a = flat(a); b = flat(b); if (a.length < 2 || b.length < 2) return 0; if (a === b) return 1;
  const [s, l] = a.length < b.length ? [a, b] : [b, a]; if (l.includes(s) && s.length / l.length > .4) return .9;
  const two = x => Array.from({ length: x.length - 1 }, (_, i) => x.slice(i, i + 2)), A = two(a), B = two(b); let n = 0;
  A.forEach(x => { const i = B.indexOf(x); if (i >= 0) { n++; B.splice(i, 1); } });
  return 2 * n / (a.length + b.length - 2);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const REACH = 80; // 여행지에서 이보다 멀면 같은 이름의 다른 곳으로 봅니다
async function locate(p, near) {
  const score = x => Math.max(alike(x.name, p.name), alike(x.name, p.local), alike(x.loc, p.local), alike(x.loc, p.name));
  const best = (xs, min) => xs.filter(x => has(x) && dist(x, near) < REACH).map(x => ({ x, v: score(x) })).filter(o => o.v >= min).sort((a, b) => (b.v - dist(b.x, near) / 900) - (a.v - dist(a.x, near) / 900))[0]?.x;
  const known = best([...(trip?.places || []), ...GUIDES.flatMap(g => g.places.map(q => ({ name: q[1], loc: q[2], lat: q[4], lon: q[5], addr: '' })))], .9);
  if (known) return known;
  for (const q of new Set([p.local, p.name].filter(Boolean))) { const x = best(await photon(q, near).catch(() => wait(1500).then(() => photon(q, near))).catch(() => []), .55); if (x) return x; }
  return best(await nominatim(p.local || p.name, near, true).catch(() => []), .45) || null;
}
async function locateAll(list, near, tick, alive) {
  let i = 0, n = 0;
  const one = async () => { while (i < list.length && alive()) { const p = list[i++], x = near ? await locate(p, near) : null; if (x) Object.assign(p, { lat: x.lat, lon: x.lon, addr: x.addr || '', found: true }); tick(++n, list.length); } };
  await Promise.all([one(), one()]);
}
const tidy = p => ({ name: str(p?.name, 100), loc: str(p?.local, 100), local: str(p?.local, 100), cat: Object.hasOwn(CATS, p?.cat) ? p.cat : 'etc', time: /^([01]\d|2[0-3]):[0-5]\d$/.test(p?.time) ? p.time : '', memo: str(p?.memo, 300), lat: null, lon: null, addr: '' });
const bare = ({ found, local, ...p }) => p;
const nearTrip = () => has(trip.dest) ? trip.dest : trip.places.find(has) || null;

/* ---------- 부탁하는 창 ---------- */
function codeDlg(next, wrong) {
  const f = openDlg('초대 암호를 알려주세요', `<p>AI는 쓸 때마다 돈이 들어서 초대받은 사람만 쓸 수 있어요. 갈래를 알려준 친구에게 물어보세요. 이 기기에서 한 번만 적으면 돼요.</p><label class="f">초대 암호<input name="code" autocomplete="off" autocapitalize="off" maxlength="60"></label><p class="err" role="alert">${wrong ? AI_ERR.code : ''}</p><div class="acts"><button class="main">확인</button></div>`, async (d, err) => {
    const v = d.get('code').trim(), b = $('button.main', f), old = getFlag(CODE) || ''; if (!v) return err('암호를 적어주세요.');
    b.disabled = true; setFlag(CODE, v);
    try { await askAi({ kind: 'hello' }); if (f.isConnected && dlg.open) { closeDlg(); next(); } } catch (e) { setFlag(CODE, old); b.disabled = false; err(AI_ERR[e.why] || AI_ERR.busy); }
  });
}
const aiTabs = k => trip && k !== 'plan' ? `<div class="chips aitabs" role="group" aria-label="무엇을 부탁할까요">${['edit', 'paste', 'receipt', 'menu'].map(x => `<button type="button" data-a="ai" data-v="${x}" aria-pressed="${x === k}">${AI_KINDS[x].name}</button>`).join('')}</div>` : '';
function aiDlg(kind, text = '', run = false) {
  const K = AI_KINDS[kind]; if (!getFlag(CODE)) return codeDlg(() => aiDlg(kind, text, run));
  const f = openDlg(kind === 'plan' ? 'AI와 일정 짜기' : 'AI에게 부탁하기', `${aiTabs(kind)}<p>${K.does}</p>
  ${K.photo ? `<div class="snap"><label class="btn main">${ico('camera')}사진 찍기<input class="sr" type="file" accept="image/*" capture="environment"></label><label class="btn">앨범에서 고르기<input class="sr" type="file" accept="image/*"></label></div><p class="small mute">${K.tip}</p>`
    : `<label class="f"><span class="sr">부탁할 내용</span><textarea name="ask" rows="${kind === 'paste' ? 6 : 3}" placeholder="${esc(K.hold)}">${esc(text)}</textarea></label>${exs('ask', K.ex(), kind === 'paste' ? '이런 글도 돼요' : '눌러서 써보세요')}`}
  <p class="err" role="alert"></p><p class="small mute">${K.photo ? '사진은 AI가 읽는 데만 쓰고 갈래에 저장하지 않아요.' : kind === 'edit' ? '장소 이름, 시간, 여행 날짜만 AI에 보내요. 메모와 가계부는 보내지 않아요.' : '적은 내용이 AI에 보내져요. 전화번호나 여권 번호는 적지 마세요.'}</p>
  ${K.photo ? '' : `<div class="acts"><button class="main">${K.ask}</button></div>`}`, (d, err) => {
    const t = d.get('ask').trim(); if (!t) { err('부탁할 내용을 적어주세요. 예시를 눌러도 돼요.'); return f.elements.ask.focus(); }
    if (t.length > K.max) return err(`${K.max.toLocaleString('ko-KR')}자까지 보낼 수 있어요. 지금은 ${t.length.toLocaleString('ko-KR')}자예요. 나눠서 부탁해 주세요.`);
    send({ text: t }, t);
  });
  const send = async (body, t) => {
    const me = trip, stop = new AbortController(), box = document.createElement('div'), alive = () => box.isConnected && dlg.open && trip === me; let i = 0;
    box.className = 'finding aiwait'; box.innerHTML = `<svg viewBox="0 0 334 46" aria-hidden="true">${TRAIN}</svg><p role="status">${K.wait[0]}</p><small class="mute">${K.photo ? '보통 금방 끝나요' : '1분쯤 걸릴 수 있어요'}</small><button type="button" class="quiet">그만두기</button>`;
    const parts = [...f.children].slice(1); parts.forEach(x => { x.hidden = true; }); f.append(box);
    const line = $('p', box), timer = setInterval(() => { line.textContent = K.wait[++i % K.wait.length]; }, 4000);
    const quit = () => { if (dlg.open) return; stop.abort(); end(); }, end = () => { clearInterval(timer); dlg.removeEventListener('close', quit); };
    const back = m => { end(); if (!box.isConnected) return; box.remove(); parts.forEach(x => { x.hidden = false; }); $('.err', f).textContent = m || ''; };
    $('button', box).onclick = () => { stop.abort(); back(); };
    dlg.addEventListener('close', quit);
    const tick = (n, all) => { clearInterval(timer); line.textContent = `지도에 정말 있는지 확인하고 있어요 ${n}/${all}`; };
    try {
      const r = await askAi({ kind, ...body, ...(kind === 'edit' ? { trip: forAi() } : {}) }, stop.signal); if (!alive()) return;
      const m = await AI_DONE[kind](r, { tick, alive, text: t }); if (m) back(m); else end();
    } catch (e) {
      if (e.name === 'AbortError' || !alive()) return;
      if (e.why === 'code') { end(); return codeDlg(() => aiDlg(kind, t), true); }
      back(AI_ERR[e.why] || AI_ERR.busy); if (!e.why) console.error(e);
    }
  };
  f.querySelectorAll('input[type=file]').forEach(el => { el.onchange = async () => { const file = el.files[0]; el.value = ''; if (!file) return; let photo; try { photo = await shrink(file); } catch { $('.err', f).textContent = AI_ERR.photo; return; } send({ photo }, ''); }; });
  if (run && text) f.requestSubmit(); else if (!K.photo && matchMedia('(pointer:fine)').matches) f.elements.ask.focus();
}
/* 일정을 고칠 때 보내는 내용. 메모, 사람 이름, 가계부는 넣지 않습니다 */
const forAi = () => ({ dest: trip.dest.name || trip.title, days: nDays(trip), start: trip.start, places: trip.places.map((p, i) => ({ ref: 'p' + i, day: p.day < 0 ? -1 : p.day + 1, name: p.name, cat: p.cat, time: p.time })) });

/* ---------- 결과 보여주기 ---------- */
const lostHtml = list => list.length ? `<div class="lost"><b>지도에서 못 찾은 ${list.length}곳</b><p class="small">없는 곳이거나 이름이 다를 수 있어서 뺐어요. 직접 확인한 곳만 골라주세요.</p>${list.map((p, i) => `<label><input type="checkbox" name="lost" value="${i}"><span>${esc(p.name)}</span><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.local || p.name)}">확인하기</a></label>`).join('')}</div>` : '';
const keeper = (d, lost) => { const on = new Set(d.getAll('lost').map(Number)); return p => p.found || p.id || on.has(lost.indexOf(p)); };
const CHECK = '<p class="small mute">AI가 만든 일정이에요. 문 여는 시간과 쉬는 날은 가기 전에 꼭 확인하세요.</p>';
const AI_DONE = {
  async plan(r, { tick, alive, text }) {
    const days = arr(r.days, 14).map(x => ({ theme: str(x?.theme, 60), places: arr(x?.places, 12).map(tidy).filter(p => p.name) }));
    if (!days.some(x => x.places.length)) return str(r.note, 200) || '어디로 며칠 가는지 조금 더 적어주세요.';
    const name = str(r.dest, 80), all = days.flatMap(x => x.places), at = regionIn(name) || (await search(str(r.dest_local, 80) || name, null).catch(() => []))[0] || null;
    await locateAll(all, at, tick, alive); if (!alive()) return;
    const lost = all.filter(p => !p.found), start = isDate(r.start) && r.start >= today() ? r.start : iso(toMs(today()) + 14 * DAYMS), title = str(r.title, 60) || name + ' 여행';
    const g = GUIDES.find(x => at && dist({ lat: x.places[0][4], lon: x.places[0][5] }, at) < 30), pk = PICKS.flatMap(c => c[4]).find(x => name && x[0].includes(name));
    afterClose = null;
    openDlg(title, `${r.note ? `<p>${esc(str(r.note, 300))}</p>` : ''}<ol class="gdays">${days.map((x, i) => `<li style="--c:${color(i)}"><b>${i + 1}일차${x.theme ? ` <span class="mute small">${esc(x.theme)}</span>` : ''}</b><span>${x.places.filter(p => p.found).map(p => esc(p.name)).join(' → ') || '<span class="mute">지도에서 찾은 곳이 없어요</span>'}</span></li>`).join('')}</ol>${lostHtml(lost)}<label class="f">언제 떠나요?<input type="date" name="start" value="${start}"></label>${CHECK}<p class="err" role="alert"></p><div class="acts"><button type="button" class="again">다시 부탁하기</button><button class="main">이 일정으로 시작</button></div>`, (d, err) => {
      const s = d.get('start'); if (!isDate(s)) return err('떠나는 날을 골라주세요.');
      const ok = keeper(d, lost), cc = at ? at.cc ?? ccOf(at.addr || '') : '';
      const t = clean({ id: uid(), title, start: s, end: iso(toMs(s) + (days.length - 1) * DAYMS), cover: g?.cover || pk?.[3] || 'city', dest: { name, lat: at?.lat ?? null, lon: at?.lon ?? null, cc }, members: ['나'], places: days.flatMap((x, i) => x.places.filter(ok).map(p => ({ ...bare(p), id: uid(), day: i }))), checks: [...PACK, ...(LANDS[cc]?.pack || [])].map(t => ({ t })) });
      if (!t) return err('날짜를 확인해 주세요.'); closeDlg(); add(t);
    });
    $('.again', dlg).onclick = () => aiDlg('plan', text);
  },
  async edit(r, { tick, alive, text }) {
    const n = nDays(trip), by = new Map(trip.places.map((p, i) => ['p' + i, p])), seen = new Set(), days = [];
    for (const x of arr(r.days, 60)) {
      const d = x?.day - 1; if (!(d >= 0 && d < n) || days.some(y => y.d === d)) continue;
      days.push({ d, places: arr(x.places, 20).map(p => {
        const old = by.get(p?.ref), v = tidy(p); if (!old) return v.name ? v : null; if (seen.has(p.ref)) return null;
        seen.add(p.ref); return { ...old, time: v.time || (old.day === d ? old.time : '') };
      }).filter(Boolean) });
    }
    if (!days.length) return str(r.summary, 300) || '무엇을 바꿀지 조금 더 자세히 적어주세요.';
    const fresh = days.flatMap(x => x.places.filter(p => !p.id)); await locateAll(fresh, nearTrip(), tick, alive); if (!alive()) return;
    const lost = fresh.filter(p => !p.found), hit = new Set(days.map(x => x.d)), kept = new Set(days.flatMap(x => x.places.map(p => p.id)).filter(Boolean)), out = trip.places.filter(p => hit.has(p.day) && !kept.has(p.id));
    days.sort((a, b) => a.d - b.d); afterClose = null;
    openDlg('이렇게 바꿀까요?', `<p>${esc(str(r.summary, 400))}</p><ol class="gdays">${days.map(x => `<li style="--c:${color(x.d)}"><b>${x.d + 1}일차</b><span>${x.places.filter(p => p.id || p.found).map(p => p.id ? esc(p.name) : `<mark>${esc(p.name)}</mark>`).join(' → ') || '<span class="mute">비어 있어요</span>'}</span></li>`).join('')}</ol>${out.length ? `<p class="small"><b>${out.map(p => esc(p.name)).join(', ')}</b> 일정에서 빼고 찜한 곳에 남겨둬요.</p>` : ''}${lostHtml(lost)}${CHECK}<div class="acts"><button type="button" class="again">다시 부탁하기</button><button class="main">이대로 바꾸기</button></div>`, d => {
      const ok = keeper(d, lost), gone = new Set(out.map(p => p.id)); closeDlg();
      const done = change(t => {
        const at = new Map(t.places.map(p => [p.id, p]));
        const put = days.flatMap(x => x.places.filter(ok).map(p => p.id ? at.has(p.id) && Object.assign(at.get(p.id), { day: x.d, time: p.time }) : { ...bare(p), id: uid(), day: x.d })).filter(Boolean), ids = new Set(put.map(p => p.id));
        t.places.forEach(p => { if (gone.has(p.id)) p.day = -1; }); t.places = [...t.places.filter(p => !ids.has(p.id)), ...put];
      }, '일정을 바꿨어요.');
      if (done) { tab = 'plan'; day = 'all'; render(); confetti(); }
    });
    $('.again', dlg).onclick = () => aiDlg('edit', text);
  },
  async paste(r, { tick, alive }) {
    const all = arr(r.places, 40).map(tidy).filter(p => p.name), dup = all.filter(p => trip.places.some(x => flat(x.name) === flat(p.name))), list = all.filter(p => !dup.includes(p));
    if (!all.length) return str(r.note, 300) || '글에서 장소를 찾지 못했어요. 장소 이름이 들어간 글을 붙여주세요.';
    if (!list.length) return '글에 나온 곳은 이미 다 담겨 있어요.';
    await locateAll(list, nearTrip(), tick, alive); if (!alive()) return;
    const ok = list.filter(p => p.found), lost = list.filter(p => !p.found); afterClose = null;
    openDlg(`장소 ${list.length}곳을 찾았어요`, `${ok.length ? `<p>담을 곳만 남겨두세요. 찜한 곳에 모아드려요.</p><div class="picklist">${ok.map((p, i) => `<label><input type="checkbox" name="ok" value="${i}" checked>${ico(p.cat)}<span>${esc(p.name)}${p.memo ? `<small>${esc(p.memo)}</small>` : ''}</span></label>`).join('')}</div>` : ''}${lostHtml(lost)}${dup.length ? `<p class="small mute">이미 담긴 곳은 뺐어요: ${dup.map(p => esc(p.name)).join(', ')}</p>` : ''}<p class="err" role="alert"></p><div class="acts"><button type="button" data-a="close">그만두기</button><button class="main">찜한 곳에 담기</button></div>`, (d, err) => {
      const on = new Set(d.getAll('ok').map(Number)), l = new Set(d.getAll('lost').map(Number)), put = [...ok.filter((_, i) => on.has(i)), ...lost.filter((_, i) => l.has(i))];
      if (!put.length) return err('담을 곳을 골라주세요.'); closeDlg();
      if (change(t => t.places.push(...put.map(p => ({ ...bare(p), id: uid(), day: -1, time: '' }))), `${put.length}곳을 찜한 곳에 담았어요.`)) { tab = 'plan'; day = 'all'; render(); }
    });
  },
  async receipt(r) {
    const total = numOr(r.total, 0), cur = str(r.currency, 5).toUpperCase(), known = Object.hasOwn(CURS, cur);
    if (!(total > 0)) return str(r.note, 300) || '금액을 읽지 못했어요. 금액이 보이게 다시 찍어주세요.';
    const lines = arr(r.lines, 12).map(x => esc(str(x, 80))); afterClose = null;
    moneyDlg(null, { title: str(r.title, 60), amount: total, cur: known ? cur : '', cat: r.cat, note: `<b>영수증에서 읽은 내용이에요. 금액이 맞는지 확인해 주세요.</b>${known ? '' : ` ${esc(cur || '이 나라')} 돈은 목록에 없으니 통화를 직접 골라주세요.`}${r.note ? ' ' + esc(str(r.note, 200)) : ''}${lines.length ? `<details><summary>산 것 보기</summary>${lines.join('<br>')}</details>` : ''}` });
  },
  async menu(r) {
    const list = arr(r.items, 40).filter(x => x?.name); if (!list.length) return str(r.note, 300) || '메뉴를 읽지 못했어요. 글자가 또렷하게 다시 찍어주세요.';
    const show = () => {
      openDlg('메뉴판', `<p class="small mute">메뉴를 누르면 직원에게 보여줄 큰 글자가 나와요.</p><ul class="list menu">${list.map((x, i) => `<li><button type="button" class="open" data-m="${i}"><span class="grow"><b>${esc(str(x.name, 80))}</b><small>${esc(str(x.desc, 120))}</small>${arr(x.tags, 6).length ? `<span class="tags">${arr(x.tags, 6).map(t => `<i>${esc(str(t, 12))}</i>`).join('')}</span>` : ''}</span><span class="amt">${esc(str(x.price, 20))}</span></button></li>`).join('')}</ul><p class="small">사진만 보고 읽은 거라 재료가 틀릴 수 있어요. <b>알레르기가 있으면 꼭 직원에게 물어보세요.</b></p><div class="acts"><button type="button" class="main" data-a="close">닫기</button></div>`);
      dlg.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const x = list[b.dataset.m]; showBig(str(x.name, 80), str(x.local, 120), ''); afterClose = () => setTimeout(show, 0); }; });
    };
    afterClose = null; show();
  },
};

/* ---------- 화면에 붙이는 부분 ---------- */
const aiHome = () => aiOn ? `<form class="aihome" data-f="aihome"><div><h2>말로 부탁하면 일정이 나와요</h2><p>어디로, 며칠, 누구랑 가는지 편하게 적어주세요.</p></div><div class="askrow"><textarea name="ask" rows="2" maxlength="600" placeholder="${PLAN_EX[0]}" aria-label="AI에게 부탁할 여행"></textarea><button>일정 짜줘</button></div>${exs('ask', PLAN_EX, '눌러서 써보세요')}</form>` : '';
const aiBar = () => aiOn && !isPast(trip) ? `<button class="aibar" data-a="ai" data-v="edit"><span class="spark" aria-hidden="true"></span><span><b>AI에게 부탁하기</b><small>예: ${esc(editEx()[0])}</small></span></button>` : '';
