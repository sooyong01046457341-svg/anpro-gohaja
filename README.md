# 안프로 런GO — 공개 안전판 PWA

`안프로 런GO` 러닝 기록 앱의 **공개(GitHub Pages) 안전판**입니다.

- 기록: 2026년 러닝 3,984.41km · 524회, 달력, 기록 카드 (`+ 새 기록 추가`, 브라우저 localStorage 저장)
- 인증: 인증 카드 캔버스(코스 지점 기반), 캡션 복사
- 지도: 러닝·여행 코스 목록, 코스 차트(공공 지점 직선 연결), 구글 지도 링크
- GPX / TCX 파일 불러오기

## 공개판에서 뺀 것 (개인정보)

- 첨부 사진 10장(영수증·사진) — 전부 제외
- GPS 실측 궤적 좌표(12월 34세션 · 1,468점, 코스 track 4개) — 전부 제외
- Strava 활동 링크, 개인 메모 문구, SNS 개인 핸들 — 제외

## 구성

- `index.html` — 안프로 런GO (PWA 메타·Service Worker 등록 포함)
- `manifest.json` — 앱 이름 `안프로 런GO`, `short_name` `안프로 런GO`, `display: standalone`
- `icon-192.png`, `icon-512.png` — 오프화이트 + 로열 블루 `GO` 모노그램(앰버 레인)
- `sw.js` — 오프라인 캐시 Service Worker
