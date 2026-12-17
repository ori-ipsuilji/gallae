'use strict';
/* ---------- 여행 당일: 지금 갈 곳 하나를 크게 보여줍니다. 여행 전에는 미리 보기로 열립니다 ---------- */
const seenInPreview = new Set();
let railAt = null;
const liveDay = t => { const i = Math.round((toMs(today()) - toMs(t.start)) / DAYMS); return i >= 0 && i < nDays(t) ? i : -1; };
const isPast = t => t.end < today();
const todayIdx = () => { const i = liveDay(trip); if (i >= 0) return i; const p = trip.places.filter(x => x.day >= 0).sort((a, b) => a.day - b.day)[0]; return p ? p.day : 0; };
/* 다녀온 날짜를 함께 적어서, 장소를 다른 날로 옮기면 표시가 저절로 풀립니다 */
const isDone = (t, p) => liveDay(t) >= 0 ? p.done === dayIso(t, p.day) : seenInPreview.has(p.id);
const nextOf = t => { const d = liveDay(t); return d < 0 ? null : t.places.find(p => p.day === d && !isDone(t, p)) || null; };
const mins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const span = m => [m >= 60 ? Math.floor(m / 60) + '시간' : '', m % 60 ? m % 60 + '분' : ''].filter(Boolean).join(' ');
function eta(p) {
  if (!p.time) return '시간은 정하지 않았어요';
  const [h, m] = p.time.split(':').map(Number), d = h * 60 + m - mins();
  if (liveDay(trip) < 0) return `${p.time} 예정`;
  return `${p.time} 예정 · ` + (Math.abs(d) < 5 ? '지금이에요' : d > 0 ? `${span(d)} 남았어요` : `${span(-d)} 지났어요`);
}
const wayTo = p => inKorea(p) ? `https://map.kakao.com/link/to/${encodeURIComponent((p.loc || p.name).replace(/,/g, ' '))},${p.lat},${p.lon}` : land() === 'cn'
  ? `https://uri.amap.com/navigation?to=${p.lon},${p.lat},${encodeURIComponent(p.loc || p.name)}&coordinate=wgs84&callnative=1`
  : `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;

function renderToday() {
  const d = todayIdx(), live = liveDay(trip) >= 0, ps = of(d), done = ps.filter(p => isDone(trip, p)), next = ps.find(p => !isDone(trip, p)), w = weather()[dayIso(trip, d)];
  const h = new Date().getHours(), tone = h >= 6 && h < 17 ? 'noon' : h >= 17 && h < 20 ? 'eve' : 'dark';
  const last = done.length ? ps.indexOf(done.at(-1)) : -1, at = last < 0 ? 0 : (last + .5) / ps.length;
  const tomorrow = d + 1 < nDays(trip) ? of(d + 1)[0] : null, all = ps.length && !next;
  const head = !ps.length ? '오늘은 비어 있어요' : all ? '오늘 일정을 다 돌았어요!' : done.length ? `${ps.length}곳 중 ${done.length}곳 다녀왔어요` : `오늘은 ${ps.length}곳에 가요`;
  $('.body').innerHTML = `${live ? '' : '<div class="resend pre"><span>미리 보기예요. 여행 날이 되면 갈래를 열 때 이 화면이 먼저 나와요. 지금 눌러본 건 저장되지 않아요.</span></div>'}
  <section class="now-sky ${tone}" style="--c:${color(d)}"><i class="orb"></i><i class="puff"></i><i class="puff two-p"></i><div><p>${d + 1}일차 · ${fmt(dayIso(trip, d))}${w ? ' · ' + w : ''}</p><h2>${head}</h2></div>
    ${ps.length ? `<div class="rail" style="--at:${railAt ?? at}">${ps.map((p, i) => `<b class="${isDone(trip, p) ? 'ok' : p === next ? 'nx' : ''}"><i>${ps.length > 9 ? '' : i + 1}</i></b>`).join('')}<svg class="mini" viewBox="0 0 334 46" aria-hidden="true">${TRAIN}</svg></div>` : ''}</section>
  ${next ? `<section class="box nextup" style="--c:${color(d)}"><p class="lbl">${done.length ? '다음은 여기예요' : '첫 번째로 갈 곳'}</p><h2>${esc(next.name)}</h2><p class="eta">${eta(next)}</p>${next.memo ? `<p class="memo">${esc(next.memo)}</p>` : ''}
    <div class="two">${has(next) ? `<a class="btn sunny" target="_blank" rel="noopener" href="${esc(wayTo(next))}">${ico('route')}길찾기</a>` : `<button data-a="editPlace" data-v="${next.id}">위치 정하기</button>`}<button class="main" data-a="visit" data-v="${next.id}">다녀왔어요</button></div>
    ${next.loc ? `<button class="quiet wide" data-a="big2" data-v="${next.id}">택시 기사님께 보여주기</button>` : ''}</section>`
      : `<section class="box nextup" style="--c:${color(d)}"><h2>${all ? '수고했어요!' : '어디로 가볼까요?'}</h2><p class="memo">${all ? (tomorrow ? `내일은 ${esc(tomorrow.name)}부터 시작해요.${tomorrow.time ? ` ${tomorrow.time} 예정이에요.` : ''}` : d + 1 < nDays(trip) ? '내일 일정은 아직 비어 있어요.' : '여행의 마지막 날이에요. 조심히 돌아오세요.') : '발길 닿는 대로 다녀도 좋고, 지금 한 곳을 넣어도 좋아요.'}</p>${all ? '' : '<button class="main" data-a="addToday">오늘 갈 곳 추가</button>'}</section>`}
  ${ps.length ? `<section class="box"><h2>오늘 일정</h2><ul class="list visits" style="--c:${color(d)}">${ps.map(p => `<li><button class="tick${isDone(trip, p) ? ' ok' : ''}" data-a="visit" data-v="${p.id}" aria-pressed="${isDone(trip, p)}" aria-label="${esc(p.name)} 다녀옴">${ico('check')}</button><button class="open" data-a="editPlace" data-v="${p.id}"><span>${p.time ? `<time>${p.time}</time>` : ''}${esc(p.name)}</span></button></li>`).join('')}</ul></section>` : ''}
  <div class="quick"><button data-a="addMoney">쓴 돈 적기</button>${ps.length ? '<button data-a="addToday">장소 추가</button>' : ''}${land() ? '<button data-a="tab" data-v="ready">현지어 보기</button>' : ''}${aiOn && !inKorea(trip.places.find(has) || trip.dest) ? '<button data-a="ai" data-v="menu">메뉴판 읽기</button>' : ''}</div>`;
  const rail = $('.rail'); if (rail) requestAnimationFrame(() => requestAnimationFrame(() => rail.style.setProperty('--at', at)));
  railAt = at;
}
function visit(id) {
  const p = trip.places.find(x => x.id === id); if (!p) return;
  const was = isDone(trip, p);
  if (liveDay(trip) < 0) { was ? seenInPreview.delete(id) : seenInPreview.add(id); render(); }
  else if (!change(() => { p.done = was ? '' : dayIso(trip, p.day); }, was ? '' : `${p.name}, 다녀왔어요.`)) return;
  if (!was && of(todayIdx()).every(x => isDone(trip, x))) fireworks();
}
let stamp = '';
setInterval(() => {
  stamp ||= today();
  if (stamp !== today()) { stamp = today(); railAt = null; if (!dlg.open && !draft) render(); return; }
  const p = trip && tab === 'today' && of(todayIdx()).find(x => !isDone(trip, x)), el = $('.eta'); if (p && el) el.textContent = eta(p);
}, 20000);
