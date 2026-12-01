# 여행 플래너 — 작업 메모

- 여행(프로젝트) 단위로 관리해요. `saved.trips[id] = { name, regions, status, courses?, plans, planId, seeded, created, updated }`, 지금 여는 여행은 `saved.tripId` → 코드에서는 `trip`, 그 안의 플랜이 `plan`이에요. 플랜을 다루는 코드는 `trip.plans`/`trip.planId`를 써요(예전 `saved.plans`는 처음 열 때 "오만 로드트립" 여행으로 옮겨요).
- 플랜은 지도 어디에서나 짜요. 지역 팩은 관광지 자료일 뿐이라 여행에 없어도 돼요(`trip.regions = []`이면 관광지 버튼을 숨기고, 지도는 두바이(`HOME`)에서 시작). 장소 검색은 범위 제한 없이 지금 지도 쪽으로만 치우쳐요. 내장 도로망은 오만·UAE뿐이라 40km 넘게 떨어진 곳은 직선 거리로 어림해요.
- 지역 팩: `src/data/regions/<id>/{meta,pois}.json` → 빌드하면 `DATA.packs`. 국경을 따로 넘는 곳은 팩을 나눠요(무산담은 오만 본토와 다른 팩). 관광지 레이어는 `tripPois()`/`inTrip()`로 여행 지역 것만 보여요. 기본 코스·도로망(`gdata.json`)은 `courses: true` 팩(오만 본토)에 딸려 있고, 그 팩이 없는 여행에서는 `hasCourses()`가 false라 코스 칩을 숨기고 늘 직접 짜기 모드예요. 기본 코스가 플랜으로 복사되는 건 `courses: true`인 여행뿐이에요.

- 화면과 로직은 전부 `src/template.html` 한 파일에 있어요. 고친 뒤 `npm run build`로 `index.html`을 다시 만들어요. `index.html`을 직접 고치지 마세요.
- 결과물은 외부 의존 없이 혼자 도는 HTML 한 파일이어야 해요. 바깥에서 불러오는 건 Google Maps JS API와 Google Fonts뿐이에요.
- API 키는 절대 커밋하지 않아요. 키는 사용자가 화면에서 넣고 `localStorage`의 `omanGmaps.key`에만 저장돼요. `tools/assemble.py`가 데이터에 키가 섞였는지 검사해요.
- 화면 문구는 한국어 해요체, 시각은 24시간제(날짜가 바뀌면 `10/16(금) 08:00`처럼 날짜를 붙여요).
- 플랜에 지점이 들어가는 건 사용자가 분명히 고른 경우뿐이에요: 오른쪽 클릭 메뉴, 카드의 버튼, 검색 결과의 "플랜에 추가", "+ 이 사이에 넣기"를 누른 뒤의 클릭. 그냥 왼쪽 클릭으로 추가되게 만들지 마세요.
- 보기 모드(`ui.view`)에서는 플랜과 시간이 바뀌면 안 돼요. 플랜이나 시간을 바꾸는 버튼을 새로 넣으면 `eo` 클래스를 붙여서 보기 모드에서 숨기고, 값을 보여 주는 고르기 칸은 `disabled`로 잠가요(`renderSheet`, `renderWhen`). 지도 메뉴(`openCtx`)는 보기 모드에서 추가 항목을 빼고, `extra` 중 `view: true`인 것만 남겨요.
- 지도 위 글자는 "표시" 패널(`DISP`)에서 종류별로 켜고 꺼요. 숨긴 종류는 `ui.hide`에 저장되고 `.mapbox`에 `no-<키>` 클래스가 붙어요. 지도에 글자를 새로 넣으면 `DISP`에 항목과 숨기는 CSS도 같이 넣어 주세요.
- 내 위치는 "내 위치" 버튼을 눌렀을 때만 켜요. 페이지를 열자마자 권한을 묻지 않고, 위치는 어디에도 저장하지 않아요.
- 저장소 키: `omanGmaps.v1`(여행 `trips`/`tripId`, 화면 설정 `ui`, 코스 설정 — 키 이름은 예전 데이터 때문에 그대로 둬요), `omanGmaps.routes`(구글 경로 캐시), `omanGmaps.places`(장소 이름 캐시), `omanGmaps.sheetW`(패널 폭). 형식을 바꾸면 예전 데이터를 옮기는 코드도 넣어 주세요.
- 플랜 파일 형식: `{ format: "oman-roadtrip-plan", version: 1, trip: { name, regions }, plans: [...], routes: {...} }`. `trip`은 참고용이고, 불러온 플랜은 지금 여는 여행에 들어가요. 불러올 때는 모든 값을 검사해서 다시 만들어요(`cleanPt`).
- 테스트: `npm test`. 실제 구글 대신 `tests/gmock.js`를 끼워서 돌아요. UI를 바꾸면 테스트도 같이 고쳐 주세요.
- 배포: `main`에 `index.html`이 바뀌면 `.github/workflows/pages.yml`이 그 파일 하나만 GitHub Pages(https://jinwoojang.github.io/travel-planner/)에 올려요. 그래서 `npm run build` 결과를 꼭 같이 커밋해요.
