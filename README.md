# 갈래

로그인 없이 쓰는 여행 일정표입니다. 날짜별로 장소를 놓으면 지도에 동선이 그려지고, 링크로 친구에게 일정을 보낼 수 있습니다.

- 여행은 각자의 브라우저에만 저장됩니다. 서버가 없습니다.
- 공유 링크에는 일정 사본이 들어 있습니다. 링크를 가진 사람은 누구나 볼 수 있습니다.

## 사용하는 외부 서비스

- 지도: [OpenStreetMap](https://www.openstreetmap.org/copyright) ([타일 이용 정책](https://operations.osmfoundation.org/policies/tiles/))
- 장소 검색: [Nominatim](https://operations.osmfoundation.org/policies/nominatim/), [Photon](https://photon.komoot.io/)
- 날씨: [Open-Meteo](https://open-meteo.com/)
- 환율: [ExchangeRate-API](https://www.exchangerate-api.com)

Nominatim은 전체 사용자를 합쳐 초당 1회까지만 쓸 수 있고 자동완성 검색은 금지됩니다. 그래서 검색 버튼을 눌렀을 때만 찾습니다. 소규모로만 사용하고, 이용자가 늘면 다른 검색 서비스로 바꿔야 합니다.

라이브러리: Leaflet, SortableJS, lz-string (`vendor/`에 라이선스 포함)

예시 여행(`guides.js`)의 장소 위치는 OpenStreetMap 데이터이며 [ODbL](https://opendatacommons.org/licenses/odbl/)을 따릅니다.

## 파일
- `app.js` 화면과 저장, `ai.js` AI에게 부탁하는 화면, `api/ai.js` AI 키를 숨겨두는 서버 (버셀), `today.js` 여행 당일 화면, `picks.js` 취향별 나라와 지역 추천, `plan.js` 날짜 자동 배치와 현지 시각·환율, `show.js` 움직이는 풍경과 효과, `guides.js` 예시 여행, `spots.js` 지역별 추천 장소 (자료: Wikivoyage CC BY-SA, Wikidata, OpenStreetMap)

## AI 켜기
AI 기능은 버셀에 올린 서버(`api/ai.js`)를 거칩니다. 화면은 계속 GitHub Pages가 보여줍니다.
1. 버셀에서 이 저장소를 가져옵니다.
2. 환경 변수에 `ANTHROPIC_API_KEY`(Claude 콘솔에서 만든 키)와 `GALLAE_CODE`(친구에게 나눠줄 초대 암호)를 넣습니다. 키는 저장소에 올리지 않습니다.
3. 배포된 주소 뒤에 `/api/ai`를 붙여 `ai.js`의 `AI_URL`에 적습니다. 비어 있으면 AI 버튼이 나오지 않습니다.

더 정할 수 있는 값: `GALLAE_MODEL`(기본 `claude-opus-5-5`), `GALLAE_DAILY`(한 사람이 하루에 쓰는 횟수, 기본 30).
