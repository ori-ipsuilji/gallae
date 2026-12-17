'use strict';
/* 자주 가는 지역: [부르는 이름, 나라, 위도, 경도, Wikivoyage 문서]. 여기 없는 곳은 좌표로 가까운 문서를 찾습니다 */
const REGIONS = [
  ["제주,제주도,서귀포", "kr", 33.394, 126.512, "Jeju City;Seogwipo;Jeju"],
  ["서울", "kr", 37.564, 126.985, "Seoul/Jongno;Seoul/Jung;Seoul/Gangnam;Seoul/Seodaemun-Mapo"],
  ["부산,해운대", "kr", 35.156, 129.084, "Busan/Haeundae;Busan/Suyeong;Busan/Central;Busan/North;Busan/West"],
  ["인천", "kr", 37.472, 126.643, "Incheon"],
  ["대구", "kr", 35.869, 128.598, "Daegu"],
  ["대전", "kr", 36.351, 127.390, "Daejeon"],
  ["광주", "kr", 35.149, 126.908, "Gwangju"],
  ["울산", "kr", 35.538, 129.321, "Ulsan"],
  ["수원", "kr", 37.282, 127.014, "Suwon"],
  ["강릉", "kr", 37.767, 128.899, "Gangneung"],
  ["속초,설악산", "kr", 38.194, 128.590, "Sokcho;Seoraksan National Park"],
  ["춘천", "kr", 37.892, 127.724, "Chuncheon"],
  ["평창", "kr", 37.639, 128.500, "Pyeongchang"],
  ["경주", "kr", 35.837, 129.218, "Gyeongju"],
  ["포항", "kr", 36.064, 129.369, "Pohang"],
  ["안동", "kr", 36.573, 128.733, "Andong"],
  ["전주", "kr", 35.817, 127.150, "Jeonju"],
  ["여수", "kr", 34.741, 127.737, "Yeosu"],
  ["순천", "kr", 34.955, 127.485, "Suncheon"],
  ["목포", "kr", 34.793, 126.386, "Mokpo"],
  ["통영", "kr", 34.853, 128.434, "Tongyeong"],
  ["거제", "kr", 34.850, 128.580, "Geoje"],
  ["남해", "kr", 34.790, 127.942, "Namhae"],
  ["군산", "kr", 35.980, 126.712, "Gunsan"],
  ["공주", "kr", 36.464, 127.123, "Gongju"],
  ["부여", "kr", 36.278, 126.911, "Buyeo"],
  ["담양", "kr", 35.322, 126.987, "Damyang"],
  ["울릉도", "kr", 37.498, 130.900, "Ulleungdo"],
  ["가평", "kr", 37.814, 127.476, "Gapyeong"],
  ["도쿄,동경", "jp", 35.691, 139.708, "Tokyo/Asakusa;Tokyo/Shibuya;Tokyo/Shinjuku;Tokyo/Ueno;Tokyo/Ginza"],
  ["오사카", "jp", 34.662, 135.505, "Osaka/Minami;Osaka/Kita;Osaka/Tennoji"],
  ["교토", "jp", 35.007, 135.763, "Kyoto/Higashiyama;Kyoto/Central;Kyoto/Arashiyama"],
  ["나라", "jp", 34.682, 135.831, "Nara"],
  ["고베", "jp", 34.693, 135.192, "Kobe"],
  ["후쿠오카", "jp", 33.591, 130.399, "Fukuoka"],
  ["유후인", "jp", 33.266, 131.367, "Yufuin"],
  ["벳푸", "jp", 33.301, 131.481, "Beppu"],
  ["나가사키", "jp", 32.749, 129.872, "Nagasaki"],
  ["구마모토", "jp", 32.805, 130.708, "Kumamoto"],
  ["가고시마", "jp", 31.596, 130.555, "Kagoshima"],
  ["삿포로", "jp", 43.058, 141.353, "Sapporo"],
  ["오타루", "jp", 43.196, 141.004, "Otaru"],
  ["하코다테", "jp", 41.773, 140.727, "Hakodate"],
  ["오키나와,나하", "jp", 26.400, 127.800, "Naha;Okinawa Island;Onna;Chatan;Motobu"],
  ["나고야", "jp", 35.169, 136.903, "Nagoya"],
  ["가나자와", "jp", 36.568, 136.656, "Kanazawa"],
  ["히로시마", "jp", 34.393, 132.462, "Hiroshima"],
  ["마쓰야마,마츠야마", "jp", 33.844, 132.785, "Matsuyama"],
  ["다카마쓰,다카마츠", "jp", 34.347, 134.053, "Takamatsu"],
  ["요코하마", "jp", 35.457, 139.636, "Yokohama"],
  ["하코네", "jp", 35.245, 139.046, "Hakone"],
  ["가마쿠라", "jp", 35.313, 139.536, "Kamakura"],
  ["센다이", "jp", 38.264, 140.866, "Sendai"],
  ["시즈오카", "jp", 34.973, 138.390, "Shizuoka"],
  ["상하이,상해", "cn", 31.218, 121.469, "Shanghai/Huangpu;Shanghai/French Concession;Shanghai/Pudong"],
  ["베이징,북경", "cn", 39.911, 116.397, "Beijing/Dongcheng;Beijing/Xicheng"],
  ["칭다오,청도", "cn", 36.066, 120.351, "Qingdao"],
  ["시안,서안", "cn", 34.257, 108.946, "Xi'an"],
  ["청두,성도", "cn", 30.659, 104.059, "Chengdu"],
  ["장자제,장가계", "cn", 29.139, 110.484, "Zhangjiajie;Wulingyuan"],
  ["항저우", "cn", 30.253, 120.141, "Hangzhou"],
  ["쑤저우", "cn", 31.314, 120.620, "Suzhou"],
  ["난징", "cn", 32.050, 118.782, "Nanjing"],
  ["다롄,대련", "cn", 38.908, 121.627, "Dalian/Zhongshan;Dalian/Xigang;Dalian/Shahekou"],
  ["광저우", "cn", 23.127, 113.268, "Guangzhou/Liwan;Guangzhou/Yuexiu;Guangzhou/Tianhe;Guangzhou/Haizhu"],
  ["충칭,중경", "cn", 29.557, 106.552, "Chongqing/Yuzhong;Chongqing/Shapingba;Chongqing/Chongqing South"],
  ["하얼빈", "cn", 45.765, 126.623, "Harbin"],
  ["쿤밍", "cn", 25.039, 102.718, "Kunming"],
  ["리장", "cn", 26.888, 100.232, "Lijiang"],
  ["하이난,싼야", "cn", 18.338, 109.716, "Sanya;Haikou"],
  ["홍콩", "", 22.296, 114.169, "Hong Kong/Central;Hong Kong/Kowloon"],
  ["마카오", "", 22.191, 113.547, "Macau/Peninsula;Macau/Taipa;Macau/Cotai;Macau/Coloane"],
  ["타이베이,타이페이,대만", "", 25.043, 121.514, "Taipei/Wanhua;Taipei/Xinyi;Taipei/Zhongzheng;Taipei/Datong;Taipei/Old Taipei"],
  ["타이중", "", 24.146, 120.676, "Taichung/Central Taichung;Taichung/Datun"],
  ["가오슝", "", 22.625, 120.288, "Kaohsiung"],
  ["타이난", "", 22.997, 120.204, "Tainan"],
  ["지우펀", "", 25.109, 121.843, "Jiufen;Ruifang"],
  ["방콕", "", 13.737, 100.530, "Bangkok/Rattanakosin;Bangkok/Siam Square;Bangkok/Sukhumvit;Bangkok/Silom"],
  ["치앙마이", "", 18.788, 98.991, "Chiang Mai"],
  ["푸켓,푸껫", "", 7.886, 98.368, "Phuket;Phuket Town;Patong"],
  ["파타야", "", 12.932, 100.884, "Pattaya"],
  ["끄라비", "", 8.042, 98.834, "Krabi Town;Ao Nang;Krabi"],
  ["코사무이", "", 9.474, 100.038, "Ko Samui;Chaweng;Lamai;Bophut"],
  ["다낭", "", 16.065, 108.229, "Da Nang"],
  ["호이안", "", 15.878, 108.329, "Hoi An"],
  ["나트랑,냐짱", "", 12.241, 109.195, "Nha Trang"],
  ["하노이", "", 21.031, 105.844, "Hanoi"],
  ["호치민,호찌민", "", 10.776, 106.698, "Ho Chi Minh City"],
  ["푸꾸옥", "", 10.201, 103.967, "Phu Quoc"],
  ["달랏", "", 11.942, 108.437, "Da Lat"],
  ["사파", "", 22.334, 103.842, "Sapa;Sa Pa"],
  ["하롱베이", "", 20.950, 107.050, "Halong Bay;Ha Long Bay"],
  ["발리", "", -8.514, 115.258, "Ubud;Kuta;Seminyak"],
  ["자카르타", "", -6.188, 106.826, "Jakarta/Central"],
  ["싱가포르", "", 1.299, 103.845, "Singapore/Marina Bay;Singapore/Orchard;Singapore/Chinatown;Singapore/Little India"],
  ["쿠알라룸푸르", "", 3.144, 101.698, "Kuala Lumpur/Golden Triangle;Kuala Lumpur/Old City Centre;Kuala Lumpur/Brickfields and Bangsar"],
  ["코타키나발루", "", 5.979, 116.076, "Kota Kinabalu"],
  ["페낭", "", 5.419, 100.332, "George Town (Malaysia);Penang"],
  ["세부", "", 10.310, 123.899, "Cebu City;Mactan"],
  ["보라카이", "", 11.962, 121.926, "Boracay"],
  ["보홀", "", 9.640, 123.856, "Panglao Island;Panglao;Tagbilaran;Bohol"],
  ["마닐라", "", 14.563, 121.018, "Manila/Intramuros;Manila/Ermita;Manila;Makati"],
  ["팔라완", "", 11.180, 119.390, "El Nido;Puerto Princesa"],
  ["씨엠립,앙코르와트", "", 13.358, 103.856, "Siem Reap"],
  ["프놈펜", "", 11.564, 104.923, "Phnom Penh"],
  ["루앙프라방", "", 19.889, 102.137, "Luang Prabang"],
  ["비엔티안", "", 17.966, 102.606, "Vientiane"],
  ["방비엥", "", 18.926, 102.447, "Vang Vieng"],
  ["울란바토르,몽골", "", 47.917, 106.912, "Ulaanbaatar"],
  ["몰디브", "", 4.178, 73.511, "Malé;Maafushi"],
  ["괌", "", 13.510, 144.804, "Guam;Tumon;Hagåtña"],
  ["사이판", "", 15.216, 145.718, "Saipan;Garapan"],
  ["하와이,호놀룰루", "", 21.277, -157.826, "Honolulu;Waikiki"],
  ["뉴욕", "", 40.760, -73.985, "Manhattan/Midtown;Manhattan/Lower Manhattan;Manhattan/Theater District"],
  ["로스앤젤레스,LA", "", 34.048, -118.335, "Los Angeles/Downtown;Los Angeles/Hollywood;Santa Monica"],
  ["샌프란시스코", "", 37.799, -122.421, "San Francisco/Fisherman's Wharf;San Francisco/Golden Gate;San Francisco/Union Square-Financial District"],
  ["라스베이거스,라스베가스", "", 36.118, -115.170, "Las Vegas/The Strip;Las Vegas/Downtown"],
  ["시애틀", "", 47.610, -122.340, "Seattle/Downtown"],
  ["밴쿠버", "", 49.283, -123.119, "Vancouver/City Centre"],
  ["토론토", "", 43.647, -79.386, "Toronto/Downtown"],
  ["파리", "fr", 48.863, 2.339, "Paris/1st arrondissement;Paris/7th arrondissement;Paris/4th arrondissement;Paris/18th arrondissement"],
  ["니스", "fr", 43.699, 7.272, "Nice"],
  ["런던", "gb", 51.508, -0.127, "London/Westminster;London/South Bank;London/Covent Garden;London/Soho"],
  ["에든버러", "gb", 55.951, -3.191, "Edinburgh/Old Town;Edinburgh/New Town"],
  ["바르셀로나", "es", 41.387, 2.169, "Barcelona/Ciutat Vella;Barcelona/Eixample;Barcelona/Gràcia"],
  ["마드리드", "es", 40.424, -3.688, "Madrid/Centro;Madrid/Retiro-Paseo del Arte;Madrid/Salamanca"],
  ["세비야", "es", 37.388, -5.991, "Seville"],
  ["그라나다", "es", 37.177, -3.597, "Granada (Spain)"],
  ["리스본", "", 38.714, -9.136, "Lisbon/Baixa;Lisbon/Alfama;Lisbon"],
  ["포르투", "", 41.148, -8.614, "Porto"],
  ["로마", "it", 41.898, 12.477, "Rome/Colosseo;Rome/Old Rome;Rome/Vatican"],
  ["피렌체", "it", 43.772, 11.255, "Florence"],
  ["베네치아,베니스", "it", 45.435, 12.335, "Venice/San Marco;Venice/Cannaregio;Venice/Dorsoduro;Venice/Castello;Venice/San Polo"],
  ["밀라노", "it", 45.468, 9.193, "Milan/Centro Storico;Milan/South;Milan/North"],
  ["나폴리", "it", 40.847, 14.251, "Naples"],
  ["프라하", "cz", 50.088, 14.406, "Prague/Old Town;Prague/Castle and Lesser Town;Prague/Castle;Prague/Lesser Town;Prague"],
  ["비엔나", "at", 48.208, 16.370, "Vienna/Innere Stadt"],
  ["잘츠부르크", "at", 47.800, 13.045, "Salzburg"],
  ["할슈타트", "at", 47.562, 13.649, "Hallstatt"],
  ["부다페스트", "", 47.501, 19.034, "Budapest/Castle Hill;Budapest"],
  ["인터라켄,스위스,융프라우", "ch", 46.686, 7.855, "Interlaken"],
  ["취리히", "ch", 47.373, 8.541, "Zurich"],
  ["루체른", "ch", 47.051, 8.309, "Lucerne"],
  ["뮌헨", "", 48.138, 11.570, "Munich/Altstadt;Munich/Maxvorstadt;Munich/Ludwigsvorstadt-Isarvorstadt"],
  ["베를린", "", 52.519, 13.391, "Berlin/Mitte"],
  ["프랑크푸르트", "", 50.110, 8.676, "Frankfurt/Altstadt;Frankfurt/Innenstadt;Frankfurt/Süd"],
  ["암스테르담", "", 52.373, 4.896, "Amsterdam/Binnenstad;Amsterdam"],
  ["브뤼셀", "", 50.847, 4.353, "Brussels/Centre;Brussels/Pentagon;Brussels/European Quarter"],
  ["코펜하겐", "", 55.679, 12.578, "Copenhagen/Indre By"],
  ["스톡홀름", "", 59.324, 18.072, "Stockholm/Gamla Stan;Stockholm/Norrmalm;Stockholm/Södermalm;Stockholm/Djurgården"],
  ["헬싱키", "", 60.167, 24.942, "Helsinki/Central;Helsinki/Kruununhaka and Katajanokka;Helsinki/South;Helsinki/Kamppi and Southwest"],
  ["아이슬란드,레이캬비크", "", 64.146, -21.933, "Reykjavík"],
  ["두브로브니크", "", 42.641, 18.109, "Dubrovnik"],
  ["자그레브", "", 45.810, 15.976, "Zagreb"],
  ["아테네", "", 37.977, 23.732, "Athens"],
  ["산토리니", "", 36.419, 25.432, "Santorini;Fira;Oia"],
  ["이스탄불", "", 41.016, 28.975, "Istanbul/Sultanahmet-Old City;Istanbul/Galata"],
  ["카파도키아", "", 38.635, 34.845, "Göreme;Ürgüp;Uçhisar"],
  ["두바이", "", 25.226, 55.282, "Dubai/Deira;Dubai/Bur Dubai;Dubai/Jumeirah"],
  ["카이로", "", 30.044, 31.238, "Cairo/Giza;Cairo/Islamic Cairo;Cairo/Midan Tahrir;Cairo/Old Cairo"],
  ["시드니", "", -33.869, 151.210, "Sydney/City Centre;Sydney"],
  ["멜버른", "", -37.815, 144.966, "Melbourne/CBD;Melbourne"],
  ["골드코스트", "", -27.999, 153.428, "Gold Coast/Surfers Paradise;Gold Coast/Broadbeach;Gold Coast/Main Beach"],
  ["브리즈번", "", -27.469, 153.026, "Brisbane"],
  ["케언스", "", -16.921, 145.774, "Cairns"],
  ["오클랜드", "", -36.851, 174.763, "Auckland/Central"],
  ["퀸스타운", "", -45.031, 168.662, "Queenstown (New Zealand)"],
  ["칸쿤", "", 21.136, -86.782, "Cancún"]
];
/* ---------- Wikivoyage 안내서에서 장소 읽기 ---------- */
const WV = 'https://en.wikivoyage.org/w/api.php';
const KIND = { see: 'sight', do: 'play', eat: 'food', drink: 'food', buy: 'shop', sleep: 'stay' };
const plain = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').replace(/<[^>]+>/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+\s*([^\]]*)\]/g, '$1').replace(/\{\{[^{}]*\}\}/g, '').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/* 중괄호와 대괄호의 깊이를 세면서 한 항목을 칸별로 나눕니다 */
function listings(text) {
  const out = [], re = /\{\{\s*(see|do|eat|drink|buy|sleep|listing)\s*(?=[|\n])/gi; let m;
  while ((m = re.exec(text))) {
    let i = m.index + 2, deep = 1, sq = 0, from = -1; const cells = [], end = Math.min(text.length, i + 6000);
    for (; i < end && deep; i++) {
      const two = text.substr(i, 2);
      if (two === '{{') { deep++; i++; } else if (two === '}}') { deep--; if (!deep) break; i++; }
      else if (two === '[[') { sq++; i++; } else if (two === ']]') { sq--; i++; }
      else if (text[i] === '|' && deep === 1 && sq <= 0) { if (from >= 0) cells.push(text.slice(from, i)); from = i + 1; }
    }
    if (deep) continue; // 닫히지 않은 항목은 건너뜁니다
    if (from >= 0) cells.push(text.slice(from, i)); re.lastIndex = Math.max(re.lastIndex, i);
    const v = {}; cells.forEach(c => { const e = c.indexOf('='); if (e > 0) v[c.slice(0, e).trim().toLowerCase()] = plain(c.slice(e + 1)); });
    const type = m[1].toLowerCase() === 'listing' ? (v.type || '').toLowerCase() : m[1].toLowerCase();
    const lat = parseFloat(v.lat), lon = parseFloat(v.long);
    if (!KIND[type] || !v.name || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || /permanently closed|closed permanently|closed down|has closed/i.test(v.content || '')) continue;
    const about = v.name + ' ' + (v.content || '');
    out.push({ en: v.name.slice(0, 100), alt: local(v.alt || '') || local(v.name), cat: ['eat', 'drink'].includes(type) && /caf[eé]|coffee|tea ?house|bakery|dessert|patisserie/i.test(type === 'drink' ? about : v.name) ? 'cafe' : KIND[type], bar: type === 'drink', lat, lon, wd: /^Q\d+$/.test(v.wikidata || '') ? v.wikidata : '', full: (v.content || '').length });
  }
  return out;
}
/* 현지 글자로 적힌 이름만 남깁니다 */
function local(s) { const p = s.split(/[,;/()（）]|\bRR\b|\bMR\b/).map(x => x.trim()).find(x => /[฀-๿぀-ヿ㐀-鿿가-힯]/.test(x)); return (p || '').slice(0, 100); }
async function pagesText(titles) {
  const u = WV + '?' + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: titles.join('|'), redirects: '1', format: 'json', formatversion: '2', origin: '*' });
  const got = new Map(); let more = {};
  for (let n = 0; n < 6; n++) {
    const j = await getJson(u + '&' + new URLSearchParams(more)); if (j.error) throw new Error(j.error.code);
    (j.query?.pages || []).forEach(p => { const t = p.revisions?.[0]?.slots?.main?.content; if (t) got.set(p.title, t); });
    if (!j.continue) break; more = j.continue;
  }
  return got;
}

/* ---------- 여행 이름에서 지역 찾기 ---------- */
const regionBy = n => { const r = REGIONS.find(x => x[0].split(',')[0] === n); return r && { name: n, cc: r[1], lat: r[2], lon: r[3], pages: r[4].split(';') }; };
const LOOSE = /^(나라|사파|니스|로마|괌|세부|발리|대구|광주|공주|남해)$/; // 다른 낱말의 앞부분과 겹치기 쉬운 이름
function regionIn(text) {
  let best = null; const s = String(text || '');
  for (const r of REGIONS) for (const k of r[0].split(',')) {
    for (let i = s.indexOf(k); i >= 0; i = s.indexOf(k, i + 1)) {
      const before = s[i - 1] || ' ', rest = s.slice(i + k.length), latin = /^[A-Z]/.test(k);
      if (/[가-힣A-Za-z]/.test(before) || (latin && /^[A-Za-z]/.test(rest))) continue;
      if (LOOSE.test(k) && /^[가-힣]/.test(rest) && !/^(여행|에|로|시|가족|맛집|은|는|가자|가기|한달|신혼|자유|효도|우정)/.test(rest)) continue;
      if (!best || i < best.i || (i === best.i && k.length > best.k.length)) best = { i, k, r };
    }
  }
  return best && regionBy(best.r[0].split(',')[0]);
}
const nearRegion = d => { const r = REGIONS.map(x => [x, dist(d, { lat: x[2], lon: x[3] })]).sort((a, b) => a[1] - b[1])[0]; return r && r[1] < 35 ? regionBy(r[0][0].split(',')[0]) : null; };
/* 적힌 이름, 여행지 좌표 순으로 찾고, 목록에 없는 곳은 안내서에서 가까운 글을 찾습니다 */
async function findRegion(name, at) {
  const r = regionIn(name) || (has(at) ? nearRegion(at) : null); if (r) return r;
  if (!has(at)) { const x = name && (await search(name, null))[0]; if (!x) return null; at = x; const n = nearRegion(at); if (n) return n; }
  const j = await getJson(WV + '?' + new URLSearchParams({ action: 'query', list: 'geosearch', gscoord: at.lat + '|' + at.lon, gsradius: '10000', gslimit: '4', format: 'json', origin: '*' })).catch(() => null);
  return { name: name || '이 근처', cc: '', lat: at.lat, lon: at.lon, pages: (j?.query?.geosearch || []).map(x => x.title) };
}
const inKorea = p => p.lat > 33 && p.lat < 38.7 && p.lon > 124.5 && (p.lon < 129.2 || (p.lat > 34.9 && p.lon < 131.9));
const lookUp = p => { const q = encodeURIComponent(p.loc || p.name); return inKorea(p) ? `https://map.kakao.com/link/search/${q}` : land() === 'cn' ? `https://uri.amap.com/marker?position=${p.lon},${p.lat}&name=${q}&coordinate=wgs84` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((p.loc || p.name) + ' ' + (p.near || ''))}`; };

const spotCache = new Map();
async function spotsOf(r) {
  const key = r.pages.join('|') || r.name; if (spotCache.has(key)) return spotCache.get(key);
  const text = r.pages.length ? await pagesText(r.pages) : new Map(), seen = new Set();
  let list = [...text.values()].flatMap(listings).filter(x => dist(x, r) < 70 && !seen.has(x.alt || x.en) && seen.add(x.alt || x.en));
  const score = x => (x.wd ? 3 : 0) + (x.alt ? 2 : 0) + (x.full > 80 ? 1 : 0) - (x.bar ? 2 : 0) - (dist(x, r) > 25 ? 1 : 0);
  list.sort((a, b) => score(b) - score(a));
  const ids = list.filter(x => x.wd).slice(0, 50).map(x => x.wd), ko = {};
  if (ids.length) { const j = await getJson('https://www.wikidata.org/w/api.php?' + new URLSearchParams({ action: 'wbgetentities', ids: ids.join('|'), props: 'labels|descriptions', languages: 'ko', format: 'json', origin: '*' })).catch(() => null); Object.assign(ko, j?.entities || {}); }
  list = list.map(x => { const hangul = /[가-힣]/.test(x.alt), name = hangul ? x.alt : ko[x.wd]?.labels?.ko?.value || x.en; return { name, loc: hangul ? '' : x.alt, cat: x.cat, lat: x.lat, lon: x.lon, memo: '', note: [x.bar && x.cat === 'food' ? '술 한잔' : '', ko[x.wd]?.descriptions?.ko?.value || '', name !== x.en && !hangul ? '' : hangul ? '' : x.alt].filter(Boolean).join(' · '), near: r.name, rank: score(x) + (/[가-힣]/.test(name) ? 2 : inKorea(x) ? -3 : 0) }; }).sort((a, b) => b.rank - a.rank);
  if (list.length) spotCache.set(key, list); return list;
}
/* 안내서에 적은 종류는 지도에서 더 찾습니다. 버튼을 눌렀을 때만 물어봅니다 */
const ASK = { sight: 'attraction', food: 'restaurant', cafe: 'cafe', stay: 'hotel', shop: 'marketplace', play: 'theme park' };
async function moreOnMap(r, cat) {
  const d = inKorea(r) ? .13 : .07;
  const got = await nominatim(`[${ASK[cat]}]`, r, true, { limit: 30, box: d });
  return got.filter(x => x.name && x.name !== x.addr).map(x => ({ name: x.name, loc: x.loc !== x.name ? x.loc : '', cat, lat: x.lat, lon: x.lon, memo: '', note: '지도에서 찾은 곳', near: r.name }));
}

/* ---------- 추천 장소 창 ---------- */
const TYPES = { all: '전체', sight: '볼거리', play: '놀거리', food: '맛집', cafe: '카페', shop: '쇼핑', stay: '숙소' };
function recsDlg(fresh) {
  const to = day === 'all' || tab !== 'plan' ? -1 : day;
  const f = openDlg('추천 장소', `<p class="small mute">${to < 0 ? '마음에 드는 곳을 담으면 찜한 곳에 모여요.' : `담으면 ${to + 1}일차에 들어가요.`}</p><div class="chips kinds" role="group" aria-label="종류"></div><div class="spots" aria-live="polite"></div><p class="err" role="alert"></p>
  <details class="other"><summary>다른 지역 보기</summary><div class="row" style="flex-wrap:nowrap"><input name="where" placeholder="예: 속초, 다낭" aria-label="지역 이름" autocomplete="off"><button type="button" class="goto">보기</button></div></details>
  <p class="small mute">운영 시간과 휴무일은 가기 전에 지도에서 확인하세요. 자료 <a class="src" href="https://en.wikivoyage.org/" target="_blank" rel="noopener">Wikivoyage</a> (CC BY-SA), OpenStreetMap</p><div class="acts"><button type="button" class="sun share-out" data-a="arrange" hidden>담은 곳 날짜에 나누기</button><button type="button" class="main" data-a="close">다 골랐어요</button></div>`);
  const box = $('.spots', f), bar = $('.kinds', f), err = $('.err', f), gone = new Map(), asked = new Set(); let region = null, all = [], kind = 'all', room = 12, turn = 0;
  afterClose = () => { if (gone.size) toast(`추천 장소 ${gone.size}곳을 뺐어요.`, () => { commit(() => gone.forEach(([x, i]) => trip.places.splice(i, 0, x))); render(); }); else if (fresh) setTimeout(firstTour, 300); };
  const same = p => trip.places.find(x => x.name === p.name || (p.loc && x.loc === p.loc));
  const pick = () => { if (kind !== 'all') return all.filter(p => p.cat === kind); const by = Object.keys(TYPES).slice(1).map(k => all.filter(p => p.cat === k)), out = []; for (let i = 0; out.length < all.length && i < 400; i++) by.forEach(b => { if (b[i]) out.push(b[i]); }); return out; };
  const draw = () => {
    $('.share-out', f).hidden = !canArrange();
    const n = k => k === 'all' ? all.length : all.filter(p => p.cat === k).length, list = pick(), few = kind !== 'all' && !asked.has(kind) && region;
    bar.innerHTML = Object.entries(TYPES).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${v}${n(k) ? `<small class="num">${n(k)}</small>` : ''}</button>`).join('');
    box.innerHTML = (list.length ? `<ul class="list recs">${list.slice(0, room).map(p => { const h = same(p); return `<li>${ico(p.cat)}<span class="grow"><b>${esc(p.name)}</b><small>${[h ? (h.day < 0 ? '찜한 곳에 있음' : h.day + 1 + '일차에 있음') : '', esc(p.memo || p.note)].filter(Boolean).join(' · ') || CATS[p.cat]}</small><a class="peek" target="_blank" rel="noopener" href="${esc(lookUp(p))}">사진과 후기</a></span><button type="button" class="${h ? '' : 'sun'}" data-i="${all.indexOf(p)}" aria-label="${esc(p.name)} ${h ? '빼기' : '담기'}">${h ? '빼기' : '담기'}</button></li>`; }).join('')}</ul>` : region ? `<p class="mute none">${kind === 'all' ? '이 지역은 안내서에 자료가 없어요. 위에서 종류를 고르면 지도에서 찾아드려요.' : '아직 찾은 곳이 없어요.'}</p>` : '')
      + `<div class="row">${list.length > room ? `<button type="button" class="more">더 보기 (${list.length - room}곳)</button>` : ''}${few ? `<button type="button" class="ask">지도에서 ${TYPES[kind]} 더 찾기</button>` : ''}</div>`;
  };
  const show = async (name, at) => {
    const me = ++turn; region = null; all = []; kind = 'all'; room = 12; asked.clear(); err.textContent = ''; bar.innerHTML = ''; const live = () => me === turn && f.isConnected;
    box.innerHTML = `<div class="finding"><svg viewBox="0 0 334 46" aria-hidden="true">${TRAIN}</svg><p>${esc(name || '이 지역')} 추천 장소를 찾고 있어요</p></div>`;
    try {
      const r = await findRegion(name, at); if (!live()) return;
      if (!r) { box.innerHTML = '<p class="mute none">어느 지역인지 못 찾았어요. 아래에서 도시 이름을 적어보세요.</p>'; $('.other', f).open = true; return; }
      $('h2', f).textContent = r.name + ' 추천 장소'; $('.src', f).href = 'https://en.wikivoyage.org/wiki/' + encodeURIComponent((r.pages[0] || 'Main Page').replace(/ /g, '_'));
      const g = GUIDES.find(x => Math.min(...x.places.map(p => dist(r, { lat: p[4], lon: p[5] }))) < 12), mine = g ? g.places.map(p => ({ name: p[1], loc: p[2], cat: p[3], lat: p[4], lon: p[5], memo: p[7], near: r.name })).filter(p => dist(r, p) < 38) : [];
      region = r; all = mine; if (mine.length) draw();
      let more = []; try { more = await spotsOf(r); } catch (e) { if (!mine.length) throw e; }
      if (!live()) return; const used = new Set(mine.flatMap(p => [p.name, p.loc]));
      all = [...mine, ...more.filter(p => !used.has(p.name) && !(p.loc && used.has(p.loc)) && !mine.some(m => m.cat === p.cat && dist(m, p) < .06))]; draw();
    } catch { if (live()) box.innerHTML = '<p class="mute none">지금은 추천 장소를 불러오지 못했어요. 인터넷을 확인하고 다시 해보세요.</p><button type="button" class="again">다시 불러오기</button>'; }
  };
  let ask = [trip.dest.name || trip.title, trip.dest];
  if (!has(trip.dest) && !regionIn(ask[0])) { const r = regionIn(trip.title), p = trip.places.find(has); if (r) ask = [r.name, r]; else if (p) ask = [trip.dest.name, p]; }
  f.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { kind = b.dataset.k; room = 12; draw(); $(`[data-k="${kind}"]`, bar).focus(); if (kind !== 'all' && all.filter(p => p.cat === kind).length < 4) $('.ask', box)?.click(); return; }
    if (b.matches('.more')) { room += 20; return draw(); } if (b.matches('.again')) return show(...ask);
    if (b.matches('.goto')) { const v = f.elements.where.value.trim(); if (v) { ask = [v, { lat: null, lon: null }]; show(...ask); } return; }
    if (b.matches('.ask')) {
      const k = kind, me = turn; b.disabled = true; b.textContent = '찾는 중'; err.textContent = '';
      try { const got = await moreOnMap(region, k); if (me !== turn || !f.isConnected) return; asked.add(k); const have = new Set(all.map(p => p.name)); all.push(...got.filter(p => !have.has(p.name) && have.add(p.name))); room = Math.max(room, 20); draw(); if (!got.length) err.textContent = '지도에서도 더 찾지 못했어요.'; }
      catch { if (me === turn) { err.textContent = '지도에서 찾지 못했어요. 잠시 뒤에 다시 해보세요.'; draw(); } } return;
    }
    if (!b.dataset.i) return; const p = all[b.dataset.i], h = same(p);
    const ok = commit(() => { if (h) { gone.set(p, [h, trip.places.indexOf(h)]); trip.places = trip.places.filter(x => x.id !== h.id); } else if (gone.has(p)) { const [x, i] = gone.get(p); trip.places.splice(i, 0, x); gone.delete(p); } else trip.places.push({ id: uid(), day: to, name: p.name.slice(0, 100), cat: p.cat, lat: p.lat, lon: p.lon, time: '', memo: p.memo, addr: '', loc: p.loc, done: '' }); });
    err.textContent = ok ? '' : FULL; render(); draw(); $(`[data-i="${b.dataset.i}"]`, box)?.focus();
  };
  f.elements.where.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('.goto', f).click(); } };
  show(...ask);
}
const canRec = () => !!(trip.dest.name || has(trip.dest) || regionIn(trip.title) || trip.places.some(has));
