# 문서 보관함 (`docs/`)

**충청권 특화산업연계 수요기반 ICT 현장적용 프로젝트 — 카키스케치(KhakiSketch)** 팀의 공고 · 평가 원본, 기획서, 설계서, 검증 보고서, 웹 MVP 시안(CircuitEye) 관련 에셋을 모아 둔 폴더입니다.  
버전별 변경 내역은 [패치노트_CHANGELOG.md](./패치노트_CHANGELOG.md)에 있습니다.

---

## 문서 목록 (추천 읽기 순서)

| 순서 | 문서 | 설명 |
|:---:|---|---|
| **00** | [00_[필독]_PCB_프로젝트_완전정복.pdf](./00_필독_가이드/00_%5B필독%5D_PCB_프로젝트_완전정복.pdf) | 진행 상황, 핵심 용어, 과업 요구사항, 구현 방법을 그림과 비유로 정리한 입문 가이드 ([MD](./00_필독_가이드/00_%5B필독%5D_PCB_프로젝트_완전정복.md)) |
| **설계서 1** | [03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf](./03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf) | **v2.6** — 8메뉴(`SC-01`~`SC-08`), 24기능, `FastAPI` 21 API, 상위 기획안 v1.1 대응표 · 잠재적 결함 확장 요약(팀 v1.4 · v1.5 기준), 서버 상태·권한 차이, DB DDL, 외관 검사 엔진(DINOv2-Reg · YOLO26) 어댑터 · MVP 범위 v1.5 기준, 후속 확장 로드맵 ([MD](./03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.md)) |
| **설계서 2** | [03_설계서/CircuitEye_백엔드_상세설계기획서.pdf](./03_설계서/CircuitEye_백엔드_상세설계기획서.pdf) | **v1.8** — 서버 기능 18 · REST API 23 · DB 테이블 9 · 보안 규칙 7. SeaweedFS(S3 API) 저장, 검사 대기열(1건씩), 인증(argon2id · DB 세션 2시간), 개발 일정·인수 기준 ([MD](./03_설계서/CircuitEye_백엔드_상세설계기획서.md) · [명세목록 CSV](./03_설계서/CircuitEye_백엔드_명세목록.csv)) |
| **기획안** | [02_기획/PCB_MVP_Detailed_Plan_v1.0.html](./02_기획/PCB_MVP_Detailed_Plan_v1.0.html) | 백엔드 설계의 기준이 된 하위 기획안 v1.0 — DB 8테이블 · REST API · 검사 상태 규칙 · 테스트 27개 · GB10 배포 |
| **제안 1** | [02_기획/데이터_없는_상황의_실전_개발전략_및_진행추천안.pdf](./02_기획/데이터_없는_상황의_실전_개발전략_및_진행추천안.pdf) | 4p — 4대 골든 시연 케이스, Mock-First 병렬 개발, 만능 CSV 매퍼 ([MD](./02_기획/데이터_없는_상황의_실전_개발전략_및_진행추천안.md)) |
| **제안 2** | [02_기획/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf](./02_기획/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf) | 8p — 과업 요구사항 해부, 용어 그림 사전(`AOI` · `ICT` · `가불량` · `냉납` · `ROI` · `PatchCore`), 공개 데이터셋 · 선도기업 사례, 듀얼 데이터뱅크 ([MD](./02_기획/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.md)) |
| **제안 3** | [02_기획/UI_디자인_개선_제안서.pdf](./02_기획/UI_디자인_개선_제안서.pdf) | 8~9p — 웹 시안 디자인 개선점 18건(P1 시각 결함 5 · P2 사용성 7 · P3 완성도 6), 화면 캡처 근거 · 권장 진행 순서. 18건 모두 시안에 반영(반영 현황 표 수록) |
| **제안 4** | [02_기획/검수_피드백_개선안_2026-11-29.md](./02_기획/검수_피드백_개선안_2026-11-29.md) | 검수자 대화 · 사진 · 영상 · 검수 아티팩트를 지금 코드와 대조한 개선안 — 이미 반영 6 · 남은 개선안 9(결정 필요 4) · 로드맵 후보 3, 아티팩트 활용 방안. 남은 9건은 11-29 반영(CASE-004 31절) |
| **패치 노트** | [패치노트_CHANGELOG.md](./패치노트_CHANGELOG.md) | 웹 시안 · 문서 버전별 변경 및 검증 이력 |
| 01 | [01_공고문_및_과업지시서(원본).pdf](./01_공모_서류/01_공고문_및_과업지시서%28원본%29.pdf) | 충북과학기술혁신원 모집 공고 및 과업지시서 (우리 팀: **p.9~10 [과제 2]**) |
| 02 | [02_참가신청서_카키스케치(10월13일).pdf](./01_공모_서류/02_참가신청서_카키스케치%2810월13일%29.pdf) | 10월 13일 제출 참가신청서 · 수행계획서 |
| 03 | [03_위원회_평가결과_안내_카키스케치(11월02일).pdf](./01_공모_서류/03_위원회_평가결과_안내_카키스케치%2811월02일%29.pdf) | 심사위원 4인 서면평가 결과 (종합 80점) |
| 04 | [04_PCB_상위기획안_v1.0(11월15일).md](./02_기획/04_PCB_상위기획안_v1.0%2811월15일%29.md) | 서면평가 · 1차 멘토링 이후 상위 기획안 **v1.0(구판)**. 현행 v1.1은 아래 `팀_기획문서/` |
| 행정 | [사전조사표.xlsx](./01_공모_서류/%28충청ICT%20현장적용%20프로젝트%29%20참가팀%20기타%20유료%20AI%20및%20개발도구%20이용현황%20사전조사표.xlsx) | 유료 AI 및 개발도구 이용현황 사전조사표 |
| 참고 | [04_레퍼런스/](./04_레퍼런스/) | UI 개편 시 참고한 화면 캡처 |
| 팀 문서 | [02_기획/팀_기획문서/](./02_기획/팀_기획문서/README.md) | 팀 저장소 기획 문서 원본 보관본(상위 기획안 v1.1 · MVP 하위 기획안 md · 잠재적 결함 하위 설계서 v1.2)과 차이점 분석 |
| 기록 | [cases/](./cases/README.md) | 코드 패치·디버깅·운영 이슈 사례 기록 (작업마다 한 건) |
| 점검 | [../DESIGN_AUDIT.md](../DESIGN_AUDIT.md) | 두 시안 디자인 점검 보고서(66개 규칙 · 이슈 · 제안 적용 기록) |
| 검사 | [../tests/](../tests/) | 화면 검사 스크립트(`npm test`, Edge · Firefox · WebKit) — 데모 실행과 무관 |

---

## 에셋 (`docs/assets/`)

### 폴더 구성

| 폴더·파일 | 내용 |
|---|---|
| `circuiteye_icon_256.png` · `favicon.png` · `demo_images/` | **웹 시안(demo.html · demo2.html)이 직접 읽는 파일** — 위치를 바꾸면 시안과 공개 데모가 깨집니다 |
| `brand/` | 1차 래스터 로고 시안(보관용) |
| `illustrations/` | 문서·README용 도판(`analysis_*` 타당성 보고서 · `illust_*` 완전정복 · `strategy_*` 개발전략) |
| `screenshots/` | 웹 시안 화면 캡처 |
| `design_review/` | UI 디자인 개선 제안서의 근거 캡처 |
| `ref/` | 과업지시서 구현결과 예시 이미지 |
| `print/` | PDF 렌더링 원본 html과 변환기(`build_spec_print.mjs`) |
| `samples/` | 공개 데이터셋 원본(용량이 커서 Git 제외, 출처·라이선스 문서만 추적) |

### 브랜드 (CircuitEye)

| 파일 | 용도 |
|---|---|
| `circuiteye_icon_256.png` | 기본 로고 — 플랫 기하 벡터 심볼 (상단바 · 로그인 · 스플래시 · 모바일 헤더) |
| `favicon.png` | 64×64 파비콘 |
| `brand/circuiteye_hero_logo.jpg` · `brand/circuiteye_favicon.jpg` · `brand/pcb_ai_logo_mark.jpg` | 1차 래스터 시안 (보관용) |

### 웹 시안 화면 캡처 (`screenshots/`)

| 파일 | 화면 |
|---|---|
| `01_login_light.png` | `SC-00` 단일 카드 로그인 (라이트) |
| `02_dashboard_light.png` | `SC-01` 대시보드 (라이트) |
| `03_inspect_light.png` | `SC-02` PCB 검사 — API 호출 결과 (라이트) |
| `04_review_overlay_dark.png` | `SC-03` 검사 관리 + 관리자 AI 판단 근거 Overlay (다크) |
| `10_stats_light.png` · `11_data_light.png` | `SC-07` 통계 분석 · `SC-08` 데이터 관리 (라이트 · 관리자) |
| `05_history_light.png` · `06_models_light.png` | `SC-04` 검사 이력 / `SC-05` PCB·모델 관리 (라이트) |
| `07_mobile_inspect.png` · `08_mobile_review_dark.png` | 모바일(420px) 하단 탭바(4탭 + 더보기) — PCB 검사 / 검사 관리 (다크) |
| `09_demo_viewer.png` | 환경별 UI 데모 뷰어 — 기본 데스크톱 프레임(태블릿 · 스마트폰 · 나란히 보기로 전환 가능) |
| `12_filemanager_light.png` | `SC-02` 서버 저장소 파일 고르기 창 (라이트 · 관리자) |

`demo.html` 기준이며, 2026-11-29에 메뉴 이름 "홈" · 파일 창 정리 · 샘플 버튼 삭제 · 판정 되돌리기 버튼이 들어간 화면으로 다시 찍었습니다(같은 파일 이름 · 크기 · 조건. 로그인과 폰 검사 관리 화면은 달라진 것이 없어 그대로). `SC-01`의 화면 이름은 대시보드이고 왼쪽 메뉴에는 "홈"으로 표시됩니다.

### PDF 렌더링 원본 (`print/`)

| 파일 | 출력 PDF |
|---|---|
| `dev_spec_print.html` | 상세 설계서 v2.6 — `print/build_spec_print.mjs`가 설계서 MD에서 생성 |
| `analysis_print.html` | 타당성 분석보고서 (8p) |
| `strategy_print.html` | 실전 개발전략 (4p) — 코드 박스 한글 폴백(`Malgun Gothic`) 지정 |
| `guide_print.html` | 완전정복 가이드 |
| `design_review_print.html` | UI 디자인 개선 제안서 (8p) — 근거 캡처는 `design_review/` |

PDF 재생성: Edge `--headless --print-to-pdf --no-pdf-header-footer --virtual-time-budget=8000`. `--no-pdf-header-footer`는 머리글 · 바닥글의 날짜와 파일 경로를 없앤다. `--virtual-time-budget`은 웹 글꼴(Pretendard)을 받을 때까지 기다린다. 빼면 맑은 고딕으로 찍히고, 화면·기능 설계서는 22쪽 → 23쪽이 된다.
- `--headless=new`는 쓰지 않는다. 이 PC의 Edge 120에서는 아주 작은 페이지도 PDF · 스크린샷이 끝나지 않는다. Edge를 업데이트한 뒤에는 다시 확인한다(2026-11-28 기준 이 PC의 Edge 자동 업데이트는 다운로드 오류 `0x80040825`로 실패 중 — CASE-004 30절).
- Playwright `page.pdf`는 기본 설정이면 태그 없는 PDF를 만든다.
- 자세한 내용: CASE-004 29절.

### 설계서 생성 (`docs/03_설계서/backend/` → `docs/03_설계서/`)

백엔드 설계서는 직접 고치지 않고 아래 두 파일을 고친 뒤 다시 생성합니다. 표(기능 · API · 테이블 · 환경변수 · 오류 코드 · 보안 · 일정 · 리스크 · 인수 기준)는 한 데이터에서 만들어 md와 CSV가 어긋나지 않습니다.

| 파일 | 역할 |
|---|---|
| `backend/backend_spec_data.mjs` | 표 데이터(단일 출처) |
| `backend/backend_spec_template.md` | 본문 템플릿(`{{T:표}}` · `{{N:개수}}` 자리표시자) |
| `backend/build_backend_spec.mjs` | 위 둘로 `03_설계서/CircuitEye_백엔드_상세설계기획서.md`와 `…_명세목록.csv` 생성 |

```
node docs/03_설계서/backend/build_backend_spec.mjs
node docs/assets/print/build_spec_print.mjs "docs/03_설계서/CircuitEye_백엔드_상세설계기획서.md" "docs/03_설계서/backend/backend_spec_print.html" "CircuitEye 백엔드 상세 설계 기획서"
# 이어서 Edge 헤드리스로 backend_spec_print.html → docs/03_설계서/CircuitEye_백엔드_상세설계기획서.pdf
```

화면·기능 설계서(v2.6)는 `node docs/assets/print/build_spec_print.mjs`만 실행하면 `03_설계서/` 의 md를 읽어 `assets/print/dev_spec_print.html`을 만듭니다. CSV는 엑셀에서 열려 있으면 쓸 수 없으니 먼저 닫으세요.

### 일러스트 · 인포그래픽

* **가이드북 (`illust_1~4`)** — PCB 개념 · 외관 vs 전기 검사 / YOLO vs PatchCore / 3단계 통합 진단 / 모듈형 레고 MVP 전략
* **실전 개발전략 (`strategy_1~3`)** — 4대 골든 시연 케이스 / Mock-First 병렬 개발 / 만능 CSV 매퍼
* **타당성 검증 (`analysis_1~7`)** — 전체 기판 vs ROI / 대기업 설비 vs 중소기업 웹 MVP / 4단계 MVP 파이프라인 / 용어 사전 ①(AOI · ICT) / 용어 사전 ②(불량 · PatchCore) / 수요기업 지도 / 듀얼 데이터뱅크 진화
