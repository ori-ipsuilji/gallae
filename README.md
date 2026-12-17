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
- `app.js` 화면과 저장, `ask.js` 말로 부탁하기(서버나 AI 없이 낱말을 읽고 장소 자료에서 고름), `ai.js` 갈래 AI와 주고받기, `claude/index.html` claude.ai에 올린 갈래 AI 페이지(쓰는 사람의 Claude 계정으로 동작), `today.js` 여행 당일 화면, `picks.js` 취향별 나라와 지역 추천, `plan.js` 날짜 자동 배치와 현지 시각·환율, `show.js` 움직이는 풍경과 효과, `guides.js` 예시 여행, `spots.js` 지역별 추천 장소 (자료: Wikivoyage CC BY-SA, Wikidata, OpenStreetMap)
