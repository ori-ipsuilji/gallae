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

## 이어서 작업하는 사람(AI)에게

> 2026-12-17 기준. 사용자는 개발자가 아니므로 쉬운 한국어로 설명하고, 명령어는 직접 실행해 주세요.

- 사이트: https://ori-ipsuilji.github.io/gallae/
- 갈래 AI 페이지: https://claude.ai/artifact/68m6fd3EYT3mbmKsKczggX (원본은 `claude/index.html`)

**실행:** 설치할 것이 없습니다. 이 폴더에서 `npx serve .`를 실행하고 나온 주소를 엽니다.

**올리기:** `main`에 올리면 GitHub Pages가 자동으로 반영합니다. 파일을 고치면 `sw.js`의 `gallae-v13` 숫자를 하나 올리고, 새 파일은 그 목록에도 넣습니다. 갈래 AI는 따로 Claude 아티팩트로 다시 올려야 합니다.

**로그인:** 갈래는 로그인이 없습니다. 갈래 AI는 쓰는 사람의 Claude 계정이 필요합니다. 코드를 고치려면 이 저장소 주인의 GitHub 로그인이 필요합니다.

**지금 상태:** 일정 짜기, 지도, 공유 링크, 말로 부탁하기, 갈래 AI가 작동합니다. 여행은 브라우저에만 저장되므로 기기를 바꾸기 전에 공유 링크나 백업 파일로 옮겨야 합니다.

**다음에 할 일(선택):** 갈래 AI는 닫으면 결과가 사라집니다. 사용자는 "지금 이대로" 두기로 했으니, 요청할 때만 마지막 결과 저장을 시험해 보세요.
