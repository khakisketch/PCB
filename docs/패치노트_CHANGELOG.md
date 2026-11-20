# CircuitEye 패치 노트 (CHANGELOG)

> **카키스케치(KhakiSketch)** · 충청권 ICT 현장적용 프로젝트 [과제 2] 웹 MVP 시안 및 문서 변경 이력  
> 최신 버전이 위에 오도록 정리했습니다. 커밋 해시는 GitHub `main` 브랜치 기준입니다.

---

## v1.1.1 — 코드 품질 점검 · 문서 정합성 보강 (2026-11-20)

2차 전수 점검 결과입니다. 1차 점검(v1.1.0)에서 빠졌거나 잘못 처리된 항목을 바로잡았습니다.

### 코드 (`프로토타입_PCB_품질검사_웹MVP.html`)

| 구분 | 내용 |
|---|---|
| **JSDoc 형식 오류 수정** | 1차 자동 삽입 JSDoc 30건이 ` *  * @param` 형태로 깨져 있던 문제 수정. 표준 다중행 JSDoc(`/** … @param … @returns … */`)으로 재작성 |
| **JSDoc 누락 보완** | 섹션 헤더 주석(`/* ── [S-xx] … ── */`) 바로 아래 함수 17개가 누락돼 있던 문제 수정 + 핵심 비즈니스 로직(`renderPcbSvg`, `submitInspectorFeedback`, `recalculateElectrical`, `applyCsvMapping`, `runNewRoiInspection`, `exportExcelCsv`) 내부 한국어 인라인 주석 보강 → **전체 51개 함수 100% 한국어 JSDoc** (매개변수 실제 허용값까지 명시: 예) `'CONFIRM_NORMAL' \| 'CONFIRM_DEFECT'`) |
| **중복 코드 통합** | 판정 배지 분기 3곳 → `judgmentBadge(r, labels, style)`, 판정 필터 분기 3곳 → `matchesJudgmentFilter(r, filter)`, 곳곳에 반복되던 재검토 판별식(`status === 'REVIEW_NEEDED' \|\| final_judgment === 'REVIEW'`) → `isReviewPending(r)` 공통 헬퍼로 통합 (판별식은 헬퍼 내부 1곳만 남음), 레이저 스캔 타이머 5곳 → `triggerLaserScan(durationMs)`(연속 클릭 디바운싱 포함) 통합 |
| **잠재 버그 · 정합성 수정** | ① `renderPcbSvg()` 다중 렌더링 시 `<pattern>`·`<radialGradient>` DOM ID 충돌 방지(`_pcbSvgSeq` 고유 접미사) ② `runNewRoiInspection()`에서 `VISA_NORMAL` 프리셋이 스크래치 가불량으로 분류되던 버그 수정 ③ `submitInspectorFeedback()` 상태 전이 시 KPI 합계(`total = normal + defect + review`) 정합성 유지 ④ `exportExcelCsv()` 전체 셀 RFC 4180 이스케이프(`csvCell`) 적용 |
| **부팅 로직 문서화** | URL 파라미터·해시 기반 초기 화면 결정 로직(`initBoot`)에 `8. BOOTSTRAP` 섹션 헤더와 지원 해시 목록 JSDoc 추가 |
| **접근성** | `Esc` 키 모달 닫기(스냅샷·골든 케이스), 상단바 아이콘 버튼 `title` · `aria-label` 추가 |
| **반응형 버그 수정** | 1400px 폭에서 상단바 우측 버튼(엑셀 출력·초기화)이 잘리던 문제 → `≤1560px` 아이콘 전용, `≤1320px` 동기화 표시 숨김 |
| **레이아웃 수정** | 모바일 뷰 우측 패널 제목이 두 줄로 끊기던 문제(`…디바이스 제/어`) → `현장 모바일 앱 · 5대 화면 제어`로 정리 |

### 검증

| 항목 | 방법 | 결과 |
|---|---|---|
| 스크립트 구문 | `node --check` (인라인 스크립트 추출) | 통과 |
| 런타임 동작 | 헤드리스 Edge 스모크 테스트 — 12개 화면, 갤러리·이력·모바일 필터 12종, 모바일 5탭, SVG 고유 ID, ROI 프리셋 3종(`VISA_NORMAL`·`DEEPPCB_OPEN`·`BLUR_FAIL`), CSV 매핑, 정상/불량 확정 KPI 합계 불변, 전기 재계산, 레이저 디바운싱, 골든 케이스 4종, `Esc` 모달 닫기, 테마 토글 등 전수 시나리오 | **ALL_OK** |
| 이모지 | 정규식 `[\uD800-\uDBFF][\uDC00-\uDFFF]\|[\u2600-\u27BF]` | 0건 |
| 시각 점검 | 라이트/다크 콘솔 · 작업대 · 로그인 · 모바일 4탭 캡처 (`docs/assets/screenshots/`) | 이상 없음 |

> [!NOTE]
> 중복 코드를 통합하던 중 `isReviewPending()`이 자기 자신을 호출하는 무한 재귀 버그가 생겼고, 이 때문에 화면이 스플래시에서 멈췄습니다. 런타임 스모크 테스트에서 이를 발견해 즉시 수정했습니다. 구문 검사만으로는 잡히지 않는 오류여서, 이후에는 렌더링 검증을 필수로 수행합니다.

### 문서

| 문서 | 변경 |
|---|---|
| `docs/제안안/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.md` | v1.1 — 서비스명, PART 01 · 8장 「v1.1 UI·UX 개편 반영 사항」(브랜드·테마·`S-00`·모바일 5탭), 인수 기준 ⑧~⑩, 문서 변경 이력 추가, UI 라벨 이모지 제거(실제 화면과 일치) |
| 동일 `.pdf` (`dev_spec_print.html`) | 부록 1페이지 추가 → **12p → 13p**, 버전 표기 1.1 |
| `docs/제안안/데이터_없는_상황의_실전_개발전략_및_진행추천안.pdf` | JSON 코드 박스의 한글이 굴림체로 대체되던 문제 수정(`Consolas` → 한글 `Malgun Gothic` 폴백 지정), 재렌더링(4p 유지) |
| `README.md` | 전면 재디자인 — CircuitEye 브랜드 헤더, 실제 화면 캡처 갤러리, 패치 요약, 문서 표 정리 |
| `docs/README.md` | 문서 목록 갱신(13p), 스크린샷 · 브랜드 에셋 · 패치 노트 항목 추가 |
| `docs/패치노트_CHANGELOG.md` | 본 문서 신설 |

---

## v1.1.0 — CircuitEye UI·UX 전면 개편 (2026-11-20 · `757b97e`)

### 브랜드 · 아이덴티티
- 서비스명 **CircuitEye (써킷아이)** 확정 — PCB 회로(Circuit) + 비전 AI의 눈(Eye).
- 플랫 기하 벡터 심볼(스캔 프레임 + 회로 노드) 로고 `docs/assets/circuiteye_icon_256.png`, 파비콘 `docs/assets/favicon.png`.
- 1차 시안(래스터) `circuiteye_hero_logo.jpg` · `circuiteye_favicon.jpg` · `pcb_ai_logo_mark.jpg` 보관.

### "AI가 만든 티" 제거 (B2B SaaS 리서치 반영)
- 웹 시안 이모지 **전량 제거** → SVG 선형 아이콘 `ic()` / 상태 점 `dot()`.
- 파티클 캔버스, 무지개 테두리 빔, KPI 모서리 파스텔 아이콘 박스 등 장식 요소 삭제.
- `1px` 구조선, 데이터 밀도 우선 레이아웃(Linear · Vercel · Stripe 대시보드 참고).

### 타이포그래피
- 웹·문서 전체 **`Pretendard` + `tabular-nums`** 단일화.
- 원인 분석: `Consolas` 지정 요소의 한글이 Windows에서 `굴림체`로 대체 → 상단바 `CircuitEye 써킷아이`, `어보브반도체 · 정상 뱅크 142건` 문구의 크기·서체 이질감 해소.

### 로그인 · 스플래시 · 전환
- `S-00` **396px 단일 카드 로그인** (Linear · Vercel · Clerk 참고) + 수요기업 4곳 시연 계정 프리셋.
- 단색 배경 미니멀 스플래시, 상단 진행바 화면 전환 효과.

### 라이트 / 다크 테마
- 시맨틱 토큰 기반 `data-theme="light|dark"` 이중 테마.
- 화면별 라이트·다크 캡처로 대비·정렬 점검 후 사이드바(248px), KPI 카드, `S-02` 전기 측정 표 줄바꿈 3건 수정.

### 현장 모바일 앱 (CircuitEye Mobile)
- 5대 하단 탭: `M-HOME` · `M-INSPECT` · `M-CAMERA` · `M-BANK` · `M-HISTORY`.
- 스마트폰(424px) / 산업용 태블릿(580px) 전환, 우측 실시간 동기화 모니터.

### 문서
- 상세 설계서(당시 12p) · 타당성 보고서(8p): `Pretendard` 통일, 도판 전폭 확대, 화면 열람용(1080px) / 인쇄용 레이아웃 분리, 빈 페이지 없는 페이지 분할.
- 1차 한국어 JSDoc 삽입 (→ v1.1.1에서 형식 오류·누락 보완).

---

## v1.0 — 기획 · 타당성 검증 · 웹 MVP 시안 (2026-11-16 ~ 11-19)

| 일자 | 커밋 | 내용 |
|:---:|:---:|---|
| 11-19 | (757b97e에 포함) | 화면·기능 정의서 및 개발 상세 기획서 v1.0 (12화면 · 32기능 · 28 API), 인터랙티브 웹 MVP 시안 최초 구축 |
| 11-18 | `b9b7de3` | 듀얼 데이터뱅크(정상·불량) 자동 진화 구조 인포그래픽 및 기업 사례 추가 |
| 11-18 | `48f3ecb` | 분석보고서에 과업지시서 해부 및 용어 그림 사전 3종 추가 |
| 11-18 | `3ab5c0a` | 아이디어 타당성 및 기업사례 검증 보고서 추가, README 개편 |
| 11-17 | `7a3e0ec` · `621e1c7` · `d838791` | 데이터 미제공 상황 대응 실전 개발 전략 및 진행 추천안 |
| 11-16 | `d27e352` · `df194a5` | 문서 정리, 초보자용 완전정복 가이드북, README 최초 작성 |
