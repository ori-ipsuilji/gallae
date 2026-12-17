'use strict';
/* ---------- 취향에 맞는 나라와 지역 추천 ----------
   나라: [이름, 알맞은 최소 일수, 최대 일수, 잘 맞는 이유, 지역들]
   지역: [이름, 취향 점수, 인기(1~3), 표지, 한 줄 소개, 예시 여행 id]. 취향 점수는 맛집·자연·역사·도시·바다 순서로 0~3 */
const TASTES = { f: '맛집', n: '자연', h: '역사와 옛 거리', c: '도시와 쇼핑', s: '바다와 휴양' }, SPANS = { any: '상관없어요', short: '짧게 2~3일', long: '4일 이상' };
const PICKS = [
  ['한국', 1, 3, '여권 없이 주말에도 떠나요', [['제주', '23013', 3, 'isle', '오름과 바다를 하루에 다 만나요'], ['부산', '31123', 3, 'port', '바다 앞에서 먹는 돼지국밥과 회'], ['강릉', '22113', 2, 'sea', '바다 보며 커피 한 잔'], ['경주', '21300', 2, 'hanok', '밤에 더 예쁜 고분과 연못'], ['전주', '30300', 2, 'hanok', '한옥마을에서 비빔밥까지'], ['여수', '32113', 2, 'port', '밤바다와 케이블카'], ['속초', '23012', 2, 'mountain', '설악산 보고 바다에서 물회'], ['서울', '31330', 2, 'hanok', '궁궐 옆에 새로 생긴 가게들']]],
  ['일본', 2, 5, '비행기로 금방이라 짧게도 좋아요', [['오사카·교토', '31320', 3, 'spring', '먹거리 도시와 옛 도시를 한 번에', 'osaka'], ['도쿄', '31230', 3, 'temple', '동네마다 분위기가 다른 큰 도시', 'tokyo'], ['후쿠오카', '30121', 3, 'city', '라멘 먹으러 가볍게 다녀오기 좋아요', 'fukuoka'], ['삿포로·오타루', '33111', 2, 'snow', '눈 오는 운하와 해산물', 'sapporo'], ['오키나와', '13113', 2, 'sea', '드라이브하며 보는 맑은 바다', 'okinawa'], ['나고야', '31220', 1, 'mountain', '장어덮밥과 산골 마을', 'nagoya']]],
  ['중국', 3, 5, '거리는 가까운데 풍경은 아주 커요', [['상하이', '20231', 3, 'skyline', '강 건너 야경이 화려해요', 'shanghai'], ['베이징', '21310', 2, 'pagoda', '자금성과 만리장성', 'beijing'], ['시안', '21300', 1, 'pagoda', '병마용과 성벽 자전거', 'xian'], ['청두', '32210', 2, 'pagoda', '판다 보고 훠궈 먹기', 'chengdu'], ['장자제', '03100', 2, 'mountain', '구름 위로 솟은 바위 기둥', 'zhangjiajie'], ['칭다오', '21112', 2, 'sea', '붉은 지붕 바닷가에서 맥주', 'qingdao']]],
  ['대만', 3, 4, '야시장이 있어서 밤까지 즐거워요', [['타이베이', '31220', 3, 'lantern', '야시장과 온천, 근교 기차 여행'], ['타이난', '30300', 1, 'lantern', '골목마다 오래된 사원과 간식'], ['가오슝', '31122', 1, 'port', '항구 도시에서 느긋하게']]],
  ['홍콩·마카오', 2, 4, '작은 곳에 볼거리가 꽉 차 있어요', [['홍콩', '31131', 3, 'lights', '딤섬 먹고 항구 야경까지'], ['마카오', '20320', 2, 'oldtown', '포르투갈풍 골목과 에그타르트']]],
  ['베트남', 4, 5, '쉬면서 맛있는 걸 먹기 좋아요', [['다낭', '22113', 3, 'palm', '리조트 바다와 쌀국수'], ['호이안', '31312', 2, 'lantern', '등불이 켜지는 옛 거리'], ['나트랑', '22013', 2, 'port', '바다에서 놀고 머드 온천'], ['하노이', '31320', 2, 'oldtown', '구시가 골목에서 분짜'], ['푸꾸옥', '12013', 2, 'palm', '섬에서 보는 노을'], ['사파', '03200', 1, 'mountain', '계단식 논을 따라 걷기']]],
  ['태국', 4, 6, '먹고 쉬고 구경하기가 다 돼요', [['방콕', '31330', 3, 'wat', '사원과 시장, 루프톱 야경'], ['치앙마이', '32310', 2, 'mountain', '산 아래 조용한 카페와 사원'], ['푸켓', '22013', 2, 'palm', '배 타고 섬 돌아보기'], ['끄라비', '13003', 1, 'isle', '바위 절벽이 있는 해변']]],
  ['필리핀', 4, 5, '물놀이가 목적이라면 딱이에요', [['보라카이', '12003', 3, 'palm', '하얗고 고운 모래 해변'], ['세부', '12013', 3, 'palm', '바닷속 구경과 리조트'], ['보홀', '13003', 2, 'palm', '초콜릿 언덕과 맑은 바다']]],
  ['인도네시아', 5, 7, '숲과 바다에서 푹 쉬어요', [['발리', '23213', 3, 'isle', '논 풍경과 해변, 요가']]],
  ['싱가포르', 3, 5, '걷기 편하고 먹을 게 많아요', [['싱가포르', '32131', 3, 'lights', '호커센터와 거대한 정원']]],
  ['말레이시아', 4, 5, '도시와 섬을 골라 갈 수 있어요', [['코타키나발루', '23013', 2, 'isle', '노을이 유명한 바닷가'], ['쿠알라룸푸르', '31131', 2, 'lights', '쌍둥이 빌딩과 여러 나라 음식'], ['페낭', '30311', 1, 'oldtown', '벽화 골목과 길거리 음식']]],
  ['프랑스', 5, 8, '미술관과 골목만 걸어도 하루가 가요', [['파리', '31330', 3, 'tower', '센강을 따라 걷는 미술관 여행', 'paris'], ['니스', '22213', 2, 'sea', '파란 지중해와 언덕 마을']]],
  ['영국', 5, 8, '무료 박물관과 공연이 많아요', [['런던', '21330', 3, 'clock', '박물관과 뮤지컬, 시장', 'london'], ['에든버러', '13310', 2, 'oldtown', '언덕 위 성과 중세 골목']]],
  ['스페인', 6, 9, '먹는 즐거움과 건축이 다 있어요', [['바르셀로나', '31332', 3, 'gaudi', '가우디 건축 보고 해변 산책', 'barcelona'], ['세비야', '31300', 2, 'palace', '오렌지 나무와 플라멩코'], ['그라나다', '22300', 1, 'palace', '알람브라 궁전의 노을']]],
  ['이탈리아', 6, 9, '어딜 가도 맛있고 오래됐어요', [['로마', '31320', 3, 'arena', '고대 유적과 젤라토', 'rome'], ['베네치아', '20301', 2, 'canal', '물길 사이를 걷는 도시', 'venice'], ['피렌체', '31320', 2, 'oldtown', '붉은 지붕과 티본스테이크'], ['나폴리', '32212', 1, 'isle', '피자의 고향과 남부 해안']]],
  ['체코', 5, 8, '동화 같은 거리를 걸어요', [['프라하', '21310', 3, 'oldtown', '카를교 야경과 맥주', 'prague']]],
  ['오스트리아', 5, 8, '궁전과 음악, 호수가 이어져요', [['비엔나', '21320', 2, 'palace', '궁전과 오래된 카페', 'vienna'], ['잘츠부르크', '13310', 2, 'alps', '모차르트의 도시와 호수 마을']]],
  ['스위스', 5, 8, '자연을 보러 간다면 여기예요', [['인터라켄', '13001', 3, 'alps', '기차 타고 오르는 알프스', 'interlaken'], ['루체른', '13210', 2, 'alps', '호수와 나무다리, 산 전망']]],
  ['포르투갈', 6, 8, '언덕과 바다가 있는 느긋한 나라예요', [['리스본', '31312', 2, 'oldtown', '노란 트램과 에그타르트'], ['포르투', '31311', 2, 'canal', '강가 노을과 와인']]],
  ['튀르키예', 7, 9, '풍경과 역사가 모두 커요', [['이스탄불', '31320', 2, 'palace', '두 대륙 사이의 사원과 시장'], ['카파도키아', '13300', 2, 'mountain', '열기구가 뜨는 바위 마을']]],
  ['호주', 6, 9, '도시에서 바로 바다로 나가요', [['시드니', '22032', 2, 'port', '오페라하우스와 해변 산책'], ['멜버른', '32131', 1, 'city', '카페 골목과 해안 도로'], ['케언스', '13003', 1, 'palm', '큰 산호초가 있는 바다']]],
  ['미국', 6, 9, '한 번쯤 가보고 싶은 큰 도시들', [['뉴욕', '31131', 3, 'city', '미술관과 공연, 마천루'], ['하와이', '23023', 3, 'isle', '화산과 해변이 함께 있는 섬'], ['샌프란시스코', '22031', 1, 'port', '언덕 도시와 금문교']]],
  ['괌·사이판', 3, 5, '짧게 다녀오는 따뜻한 바다예요', [['괌', '12023', 2, 'palm', '아이와 가기 좋은 얕은 바다'], ['사이판', '12013', 1, 'palm', '조용하고 물이 맑은 섬']]],
];
const want = new Set(); let span2 = 'any', turnNo = 0, allOpen = false;
/* 고른 취향이 여러 개면 골고루 맞는 곳을 위로 올립니다. 모두 잘 맞아야 하니 제일 낮은 점수도 봅니다 */
function rankPicks() {
  const keys = Object.keys(TASTES), on = [...want], daily = [...today()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  const fit = r => { const v = on.map(k => +r[1][keys.indexOf(k)]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length + Math.min(...v) * .6 + r[2] * .22 : r[2]; };
  return PICKS.filter(([, a, b]) => span2 === 'any' || (span2 === 'short' ? a <= 3 : b >= 4)).map(([name, min, max, why, rs], i) => {
    const list = rs.map(r => ({ r, v: fit(r) })).sort((a, b) => b.v - a.v), top = list[0];
    return { name, min, max, why, list, v: top.v + (list[1] ? list[1].v * .12 : 0) + (((daily + i * 37) % 10) / 10) * (on.length ? .12 : .9), ok: !on.length || on.every(k => +top.r[1][keys.indexOf(k)] >= (on.length > 2 ? 1 : 2)) };
  }).sort((a, b) => b.ok - a.ok || b.v - a.v);
}
const tasteWords = () => [...want].map(k => TASTES[k]).join(', ');
function tickets() {
  const all = rankPicks(), good = want.size ? all.filter(c => c.ok) : all, base = good.length >= 3 ? good : all, from = (turnNo * 3) % base.length, keys = Object.keys(TASTES);
  const three = Array.from({ length: 3 }, (_, i) => base[(from + i) % base.length]);
  const html = three.map((c, i) => {
    const { r } = c.list[0], tags = keys.filter((k, j) => +r[1][j] >= 2).sort((a, b) => want.has(b) - want.has(a)).slice(0, 3), more = c.list.slice(1, 4).map(x => x.r);
    return `<li class="slip" style="--i:${i}"><article class="tk"><button class="tkmain" data-a="pick" data-v="${r[0]}">${cover(r[3])}<span class="tkb"><small class="land">${c.name}</small><b>${r[0]}</b><span>${r[4]}</span><span class="tags">${tags.map(k => `<i${want.has(k) ? ' class="hit"' : ''}>${TASTES[k]}</i>`).join('')}<i>${c.min}~${c.max}일</i></span></span></button>
    <div class="stub"><p>${c.why}</p>${more.length ? `<div class="near2"><small>${c.name}의 다른 곳</small>${more.map(x => `<button data-a="pick" data-v="${x[0]}">${x[0]}</button>`).join('')}</div>` : ''}<button class="sun" data-a="pick" data-v="${r[0]}">${r[5] ? '예시 일정 보기' : '여행 만들기'}</button></div></article></li>`;
  }).join('');
  const names = three.map(c => c.name).join(', '), last = names.at(-1).charCodeAt(0), j = last >= 0xac00 && (last - 0xac00) % 28 ? '이' : '가';
  return { html, say: want.size ? `<b>${tasteWords()}</b> 취향이면 <b>${names}</b>${j} 잘 맞아요` : `오늘은 <b>${names}</b>${j === '이' ? '을' : '를'} 뽑아봤어요`, more: base.length > 3 };
}
function tasteHtml() {
  const t = tickets(), chip = (a, o, on) => Object.entries(o).map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${on(k)}">${n}</button>`).join('');
  return `<section class="samples"><div class="sh"><h2>어디로 갈지 고민이라면</h2></div>
  <div class="booth"><div class="ask"><div role="group" aria-labelledby="tq1"><h3 id="tq1">뭐가 끌려요? <small>여러 개 골라도 돼요</small></h3><div class="keys">${chip('taste', TASTES, k => want.has(k))}</div></div><div role="group" aria-labelledby="tq2"><h3 id="tq2">며칠 가요?</h3><div class="keys">${chip('span', SPANS, k => k === span2)}</div></div></div><div class="slotbar"><p class="say" role="status">${t.say}</p><button data-a="reroll">다른 곳 보기</button></div><div class="slot" aria-hidden="true"></div></div>
  <ul class="tickets">${t.html}</ul>
  <div class="allbar"><button data-a="allTrips" aria-expanded="${allOpen}" aria-controls="allTrips">${allLabel()}</button></div>
  <div id="allTrips"${allOpen ? '' : ' hidden'}><div class="seg">${[['all', '전체'], ...Object.entries(LANDS).filter(([, l]) => !l.zone).map(([k, l]) => [k, l.name]), ...(LANDS.fr ? [['eu', '유럽']] : [])].map(([k, n]) => `<button data-a="area" data-v="${k}" aria-pressed="${area === k}">${n}</button>`).join('')}</div><div class="sgrid">${cards()}</div></div></section>`;
}
const allLabel = () => allOpen ? '예시 여행 접기' : `예시 여행 ${GUIDES.length}개 모두 보기`;
function printTickets(next) {
  turnNo = next; const t = tickets(), ul = $('.tickets'); if (!ul) return;
  document.querySelectorAll('[data-a=taste]').forEach(b => b.setAttribute('aria-pressed', want.has(b.dataset.v))); document.querySelectorAll('[data-a=span]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === span2));
  $('.say').innerHTML = t.say; ul.innerHTML = t.html; const b = $('.booth'); b.classList.remove('printing'); void b.offsetWidth; b.classList.add('printing');
}
function pickPlace(name) {
  for (const [, min, max, , rs] of PICKS) { const r = rs.find(x => x[0] === name); if (!r) continue; if (r[5] && GUIDES.some(g => g.id === r[5])) return guideDlg(r[5]);
    const days = span2 === 'short' ? Math.min(3, max) : span2 === 'long' ? Math.max(4, min) : Math.max(2, min); return tripDlg(null, { title: name + ' 여행', cover: r[3], days }); }
}
const toggleAll = () => { allOpen = !allOpen; $('#allTrips').hidden = !allOpen; const b = $('[data-a=allTrips]'); b.setAttribute('aria-expanded', allOpen); b.textContent = allLabel(); if (allOpen) watch(); };
