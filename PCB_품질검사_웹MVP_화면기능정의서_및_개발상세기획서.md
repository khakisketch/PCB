# SCREEN · FUNCTION · DEV SPEC
# PCB 외관검사 웹 MVP — 화면·기능 정의서 및 개발 상세 기획서

* **서비스명:** **CircuitEye (써킷아이)** — PCB 회로(Circuit)를 보는 비전 AI의 눈(Eye)
* **버전:** **2.0** · 2026-11-20 (v1.1 · 12화면 구조에서 **6메뉴 MVP 구조로 전면 개편** — 담당자 피드백 반영, [변경 이력](#8-후속-확장-로드맵-및-변경-이력) 참조)
* **구성 범위:** 역할 2 (검사원 · 관리자) · 화면 6메뉴 + 로그인 + 모달 3 · 기능 `FN-01` ~ `FN-18` · REST API 14 · DB 테이블 6
* **기준 문서:** `01_공고문_및_과업지시서(원본).pdf` (p.9~10 **[과제 2]**), 팀 내부 논의(2026-11-20 정희태 담당자 MVP 화면 구성안 · `docs/래퍼런스/`), `아이디어_타당성_및_관련기업_사례_객관적_분석보고서`
* **수행 팀:** **KHAKISKETCH (카키스케치 — 송재찬 · 정희태 · 연승현)**

---

# PART 01. 공통 설계

## 1. 개편 배경과 범위

2026-11-20 팀 논의에서 **"MVP 단계에서는 PatchCore를 직접 구현하지 말고 외부 이상탐지 API(Industrial Defect Inspection)를 호출만 하자"** 는 방향이 제시되었습니다. 이에 따라 v1.1의 12화면(만능 CSV 매퍼, 듀얼 데이터뱅크, 3종 모델 벤치마크, 전기 교차판정 등)을 **담당자 제안 6메뉴로 압축**하고, 직접 구현이 필요했던 기능은 후속 확장으로 이관했습니다.

### 피드백 → 설계 반영표

| 담당자 피드백 (원문 요지) | 설계 반영 | 반영 위치 |
|---|---|---|
| 메뉴를 **대시보드 · PCB 검사 · 검토 관리 · 검사 이력 · PCB·모델 관리 · 시스템 설정** 6개로 구성 | 사이드 메뉴 6개로 재구성, 기존 `S-01`~`S-12` 폐지 → `SC-01`~`SC-06` | PART 02 · 1장 |
| PCB 검사는 **PCB 수동 선택, 촬영·업로드, PatchCore API 호출**이 핵심 | 검사 화면: PCB 선택 → 촬영/업로드 → `검사 시작` → 점수·판정·모델·처리시간 표시 | `SC-02`, `FN-04`~`FN-07` |
| PatchCore 내부 로직은 **직접 만들지 말고 API 호출만** (MVP 단계) | `InferenceAdapter` 한 곳에서만 외부 API 호출, 응답을 내부 스키마로 정규화. 자체 모델은 `Custom PatchCore (추후 지원)` | PART 03 · 3장 |
| **시스템 설정의 추론 서버는 솔직히 필요 없다** | 시스템 설정은 **카메라 · 저장소 · 사용자 관리**만 제공. API 엔드포인트·키는 서버 환경변수로 고정 | `SC-06` |
| 검토 관리: **검사원 최종 판정, 판정 사유, 피드백** | 정상/불량 2버튼 + 메모. `ai_judgment` 불변 보존, 사유는 피드백 데이터로 누적 | `SC-03`, `FN-08`~`FN-10` |
| 검사 이력: **결과 조회, 검색, 이미지 및 CSV 다운로드** | 기간·PCB·결과 필터 + 검색 + 상세 모달(이미지 다운로드) + CSV 출력 | `SC-04`, `FN-11`~`FN-13` |
| PCB·모델 관리: **PCB 등록, 모델 연결, 모델 버전 관리** | PCB 등록 모달, `Industrial PatchCore`(활성) / `Custom PatchCore`(추후), 버전 전환·임계값 | `SC-05`, `FN-14`~`FN-16` |
| **Heatmap · Mask · Overlay는 AI가 이상 판단 근거를 보여주는 자료 → 관리자 페이지에 사용** | 검사원 화면에는 노출하지 않고, **관리자의 검토 화면에만** `AI 판단 근거` 패널 제공 (API 확장 이후 실데이터 연동) | `SC-03` · `FN-10` |
| **후속 확장:** 촬영 품질 자동 검사·이미지 보정, Best Frame 선정, Heatmap·Mask·Overlay 제공, 픽셀 직접 비교 정밀 검사, 자체 Memory Bank, PCB 종류 자동 인식, 전기적 결함 검사 | 7개 항목을 로드맵으로 분리 (본 문서 8장), 화면에는 `예정` 배지로만 표기 | PART 03 · 8장 |

### 산출물 구성

| 산출물 | 형식 | 용도 |
|---|---|---|
| **본 문서 (설계서)** | `PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf` (`.md`) | 구현 계약서 — 화면·기능·DB·API·인수 기준 |
| **웹 MVP 시안 (UI 데모)** | `프로토타입_PCB_품질검사_웹MVP.html` | 설계서와 1:1 대응하는 클릭 가능한 시안. **환경별 UI 데모 뷰어**(데스크톱·태블릿·스마트폰·나란히 보기)로 열리며, 실제 웹은 별도 구현 예정 |
| **필수 산출물 ①** | 적용모델 선정 벤치마크 보고서 | 외부 API 후보 비교 근거 (자체 3종 모델 비교는 확장) |
| **필수 산출물 ②** | 웹 기반 MVP 실행 패키지 (`Next.js` + `FastAPI` + `SQLite`) | 6메뉴 MVP |
| **필수 산출물 ③** | 현장 실무자용 시연 매뉴얼 | 시연 시나리오 + 검토·이력 운영 방법 |

### 핵심 지표

| 항목 | 수치 |
|:---:|:---:|
| 사용자 역할 | 2 (검사원 `Inspector` · 관리자 `Admin`) |
| 화면 | 6메뉴 + 로그인 + 모달 3 |
| 기능 | 18 (`FN-01` ~ `FN-18`) |
| REST API | 14 |
| DB 테이블 | 6 |

---

## 2. 설계 원칙 6가지

| 원칙 | 내용 |
|---|---|
| **① 호출만 한다 (Build less)** | PatchCore는 외부 API를 호출만 한다. 호출 코드는 `InferenceAdapter` 한 곳에 격리하여, 후속 단계에서 자체 모델로 교체해도 화면·DB가 바뀌지 않게 한다. |
| **② AI 판정은 덮어쓰지 않는다** | 검사원이 판정을 바꿔도 `anomaly_score` · `ai_judgment`는 원본 그대로 보존하고 `final_judgment` · `inspector_note`를 별도 기록한다. 두 값의 일치율이 AI 신뢰 지표다. |
| **③ 사람은 이상 의심만 본다** | AI 정상 판정은 자동 확정, **AI 이상(점수 ≥ 임계값)만 `검토 대기` 큐**로 들어가 검사원이 판정한다. 필요하면 이력·검토 화면에서 정상 건도 사후 변경 가능. |
| **④ 과거 이력은 스냅샷** | 임계값이나 모델 버전이 바뀌어도 과거 검사의 `threshold_used` · `model_version_id`와 판정은 그대로 유지한다. |
| **⑤ 판단 근거는 관리자에게** | Heatmap · Mask · Overlay는 AI 판단 근거 자료로, 관리자 화면에서만 제공한다 (MVP는 시뮬레이션, 확장 단계에서 API 실데이터 연동). |
| **⑥ 피드백은 자산** | 검사원이 확정한 판정과 사유를 누적해 후속 `Custom PatchCore` 학습 데이터로 활용한다 (자동 학습 반영은 후속 단계). |

---

## 3. 시스템 구성

```
[웹 콘솔] Next.js · TypeScript · Tailwind
   대시보드 / PCB 검사 / 검토 관리 / 검사 이력 / PCB·모델 관리 / 시스템 설정
        |  JSON · multipart
        v
[FastAPI 서버] Python 3.11
   inspections · reviews · history · pcbs/models · settings/users
        |
        v
[InferenceAdapter]  <-- 모델 교체 지점 (호출 코드는 여기에만 존재)
        |  HTTPS (호출만)
        v
[외부 PatchCore API] Industrial Defect Inspection

[FastAPI 서버] --> [DB] SQLite / PostgreSQL (6테이블)
[FastAPI 서버] --> [스토리지] /storage/inspections (원본 이미지)
```

| 구성요소 | 책임 | 비고 |
|---|---|---|
| **웹 콘솔** | 6메뉴 UI, 촬영/업로드, 판정 입력, CSV 다운로드 | 시안: 단일 HTML |
| **FastAPI 서버** | 검사 생성·저장, 임계값 판정, 검토 확정, 집계, CSV 생성 | 14개 REST |
| **InferenceAdapter** | 외부 API 호출 · 타임아웃/재시도 · 응답 정규화 (`anomaly_score`, `elapsed_ms`) | 후속: 자체 모델로 교체 |
| **DB** | 검사 · PCB · 모델/버전 · 사용자 · 설정 | 6테이블 |
| **스토리지** | 원본 이미지 파일 | 보관 기간은 시스템 설정 |

---

## 4. 사용자 · 권한 · 과업지시서 대응

### 역할별 권한

| 기능 | 검사원 (`Inspector`) | 관리자 (`Admin`) |
|---|:---:|:---:|
| 대시보드 · PCB 검사 · 검사 이력 조회/다운로드 | ● | ● |
| 검토 관리 — 최종 판정 · 사유 입력 | ● | ● |
| **AI 판단 근거 (Heatmap · Mask · Overlay)** | — | ● |
| PCB 등록 · 모델 버전 전환 · 임계값 변경 | 조회 | ● |
| 카메라 · 저장소 설정 | ● | ● |
| 사용자 추가 · 비활성화 | 조회 | ● |

### 과업지시서([과제 2] p.9~10) 대응 현황과 리스크

| 과업지시서 요구 | MVP(v2.0) 대응 | 상태 |
|---|---|:---:|
| 검사이미지 업로드 | `SC-02` 촬영·업로드 | **충족** |
| CSV·엑셀 검사결과 업로드 및 공통 항목 매핑 | v1.1의 만능 CSV 매퍼는 MVP 범위에서 제외 (CSV **다운로드**만 제공) | **미포함 — 확인 필요** |
| 이미지 크기 조정 · ROI 설정 · 정규화 | 외부 API 입력 규격(`256×256`) 변환만 어댑터에서 수행. ROI 설정은 확장 | **부분** |
| 비전 AI 정상/불량 판정 | 외부 PatchCore API 호출 (`SC-02`) | **충족** (불량유형 분류는 확장) |
| AI 판정에 대한 담당자 확인·수정·최종판정 저장 | `SC-03` 검토 관리 | **충족** |
| 불량유형별 건수 · 판정결과 · 검사이력 대시보드 | `SC-01` (정상/불량/대기 현황 · 시간대별 추이). 불량 **유형별** 집계는 유형 선택 기능 추가 시 가능 | **부분** |
| 제품·기간별 조회 및 엑셀 출력 | `SC-04` 조회 + **CSV** 출력 (`.xlsx`는 후속) | **부분** |

> **주의:** 위 `미포함 · 부분` 항목은 최종점검(11/30~12/01) 평가에 영향을 줄 수 있으므로, 팀 합의로 ① CSV 업로드·매핑 최소 버전 ② 불량유형 선택 ③ `.xlsx` 출력 중 어디까지 MVP에 포함할지 11/26 이전에 확정해야 합니다.

---

# PART 02. 화면 · 기능 정의

## 1. 화면 맵

| ID | 메뉴 | 핵심 기능 (담당자 구성안) | 역할 |
|:---:|---|---|:---:|
| `SC-00` | 로그인 | 396px 단일 카드, 수요기업 프리셋 4종 | 전체 |
| `SC-01` | **대시보드** | 검사 현황, 정상·불량 통계, 검토 대기 현황 | 전체 |
| `SC-02` | **PCB 검사** | PCB 수동 선택, 촬영·업로드, PatchCore API 호출 | 전체 |
| `SC-03` | **검토 관리** | 검사원 최종 판정, 판정 사유, 피드백 (+ 관리자: AI 판단 근거) | 전체 |
| `SC-04` | **검사 이력** | 결과 조회, 검색, 이미지 및 CSV 다운로드 | 전체 |
| `SC-05` | **PCB·모델 관리** | PCB 등록, 모델 연결, 모델 버전 관리 | 조회 / 관리자 |
| `SC-06` | **시스템 설정** | 카메라, 저장소, 사용자 관리 (**추론 서버 제외**) | 조회 / 관리자 |
| `M-01` | 검사 상세 모달 | 이미지 · 점수 · 당시 임계값/모델 버전 · 판정 · 사유, 이미지 다운로드 | 전체 |
| `M-02` | PCB 등록 모달 | PCB 이름 · 연결 모델 | 관리자 |
| `M-03` | 사용자 추가 모달 | 이름 · 소속 · 역할 | 관리자 |

* **레이아웃:** 상단 헤더(`60px`: 로고 · `PatchCore API 정상` 상태 배지 · 사용자 · 테마 · 로그아웃) + 좌측 6메뉴(`220px`) + 본문(최대 `1040px`). `900px` 이하에서는 메뉴가 **하단 탭바**로 전환되어 현장 모바일·태블릿에서 그대로 사용 가능합니다.
* **디자인:** 흰 카드 · `14px` 라운드 · 차분한 그린(`#46745f`) 주조색 · 필(pill) 배지, `Pretendard` + `tabular-nums`, 라이트/다크 시맨틱 토큰, 이모지 0건(SVG 아이콘).

---

## 2. 화면별 상세 정의

### `SC-01` 대시보드 — "오늘의 검사 현황"

<img src="./docs/assets/screenshots/02_dashboard_light.png" alt="SC-01 대시보드" width="94%">

| 영역 | 구성 | 데이터 · 동작 |
|---|---|---|
| **KPI 4종** | `전체 검사` · `정상 확정`(초록) · `불량 확정`(빨강) · `검토 대기`(갈색) | `GET /api/dashboard/summary`. 카드 클릭 → `SC-04`에 해당 결과 필터가 적용된 상태로 이동 |
| **시간대별 검사 건수** | 시간(08~19시)별 누적 막대(정상/불량/검토 대기) | 동일 API의 `hourly[]` |
| **검토 대기** | 대기 건수 배지 + 최근 5건(썸네일 · 검사 ID · 점수 · 시각) + `판정` 버튼 | `판정` → `SC-03`에서 해당 건 선택. `검토하기` → `SC-03` |
| **AI-검사원 판정 일치율** | AI 판정(이상→불량, 정상→정상)과 최종 판정이 같은 확정 건의 비율(%) | `(일치 건수 ÷ 확정 건수) × 100`. 자동 확정된 AI 정상 건은 일치로 계산 |
| **최근 검사** | 번호 · PCB · AI 점수 · AI 판정 · 최종 판정 · 시각 5행 | 행 클릭 → `M-01` |

### `SC-02` PCB 검사 — "PCB 외관 검사"

<img src="./docs/assets/screenshots/03_inspect_light.png" alt="SC-02 PCB 검사" width="94%">

| 영역 | 구성 | 동작 · 규칙 |
|---|---|---|
| **상단 선택줄** | `PCB 선택`(등록된 `검사 가능` PCB만) · `일반 검사` 배지 · `모델 준비 완료` 배지 | PCB 수동 선택 (자동 인식은 확장) |
| **촬영 이미지 카드** | 이미지 미리보기, `촬영` · `업로드` 버튼 | `촬영`: 시스템 설정의 카메라로 1컷 · `업로드`: 이미지 파일 선택. 교체 시 이전 결과 초기화 |
| **AI 검사 결과 카드** | 판정 배지(`이상 의심` / `정상`), **이상 점수**, `기본 임계값`, 점수 막대(임계값 눈금), `추론 모델`, `처리 시간` | `검사 시작` 전에는 `검사 대기` 안내. 점수 ≥ 임계값이면 `이상 의심` |
| **검사 시작 버튼** | 전폭 주조색 버튼 | `FN-05` 호출. 진행 중 `PatchCore API 호출 중…` 표시 및 중복 클릭 방지 |
| **후처리 규칙** | 결과 즉시 `inspections`에 저장 | **이상 의심 → `검토 대기` 큐 등록** + `검토 관리에서 판정하기` 링크 / **정상 → 자동 확정** |
| **API 계약 보기** | 접이식: 요청·응답 JSON 예시 | 개발자·평가위원 확인용 (PART 03 · 3장과 동일) |
| **안내 문구** | "Heatmap은 API 확장 이후 추가" | 검사원 화면에는 Heatmap을 노출하지 않음 |

### `SC-03` 검토 관리

<img src="./docs/assets/screenshots/04_review_overlay_dark.png" alt="SC-03 검토 관리 (관리자 · AI 판단 근거 Overlay)" width="94%">

| 영역 | 구성 | 동작 · 규칙 |
|---|---|---|
| **상단** | 제목 · `N건 대기` 배지 · 필터 칩 `전체` / `검토 대기` / `검토 완료` | 대기 건을 최상단에 정렬 |
| **좌측 목록** | 썸네일 · 검사 ID · PCB · 점수 · 시각 · 상태 배지 | 항목 선택 시 우측 상세 갱신 |
| **상세 정보** | 원본 이미지, 검사 ID, `PCB · 모델 버전`, `AI 이상 의심` 배지, `이상 점수`, `임계값 (검사 당시)` | 임계값은 검사 당시 값(스냅샷) 표시 |
| **검사원 최종 판정** | `정상`(초록) · `불량`(빨강) 버튼 | 클릭 즉시 저장 → 토스트, 다음 대기 건 자동 선택. `AI 이상 → 정상`은 **가불량 구제**로 표기 |
| **판정 사유 및 메모** | 텍스트 영역 ("판정 사유를 입력하는 영역") | 불량 확정 시 사유 미입력이면 경고 토스트 (저장은 허용). 확정 건은 재판정 가능, AI 원본 판정 보존 |
| **AI 판단 근거 (관리자 전용)** | 모드 `원본` / `Heatmap` / `Mask` / `Overlay` + 투명도 슬라이더 | **관리자에게만 표시**. 검사원은 잠금 안내 박스("관리자 전용")만 표시. MVP는 위치 시뮬레이션, API 확장 후 실데이터 |

### `SC-04` 검사 이력

<img src="./docs/assets/screenshots/05_history_light.png" alt="SC-04 검사 이력" width="94%">

| 영역 | 구성 | 동작 · 규칙 |
|---|---|---|
| **필터** | `기간`(전체/오전/오후/저녁) · `PCB` · `결과`(전체/정상/불량/검토 대기) · 검색 입력(검사 ID·번호) · 건수 | 변경 즉시 반영, 페이지 1로 복귀 |
| **표** | 번호 · PCB · AI 점수 · AI 판정 · 최종 판정 · 검사 시각 (10건/페이지) | 행 클릭 → `M-01` |
| **CSV 다운로드** | 현재 필터 결과를 UTF-8(BOM) CSV로 출력 | 열: 번호, 검사ID, PCB, 검사시각, AI점수, AI판정, 최종판정, 당시임계값, 모델버전, 판정사유 (RFC 4180 이스케이프) |
| **`M-01` 상세 모달** | 이미지 · 점수 · 당시 임계값 · 모델 버전 · 처리시간 · 판정 · 사유 | `이미지 다운로드`, `검토 관리에서 열기` |

### `SC-05` PCB·모델 관리 — "PCB 및 모델 관리"

<img src="./docs/assets/screenshots/06_models_light.png" alt="SC-05 PCB·모델 관리" width="94%">

| 영역 | 구성 | 동작 · 규칙 |
|---|---|---|
| **등록된 PCB** | 썸네일 · PCB 이름 · `연결 모델: Industrial PatchCore` · `검사 가능` 배지 | 관리자: `PCB 등록`(`M-02`) — 이름 중복·공백 차단 |
| **등록된 추론 모델** | `Industrial PatchCore` (`v0.3.0 · 공개 Memory Bank`, 특징 추출기 `ResNet18`, 입력 `256 × 256`, `활성화`) / `Custom PatchCore` (`자체 PCB 데이터 기반 모델`, `추후 지원`) | Custom은 비활성(선택 불가) |
| **기본 임계값** | 숫자 입력(0.30~0.90, 기본 `0.60`) + `적용` | 관리자만 변경. **이후 검사부터 적용**, 과거 이력은 당시 값 유지 |
| **모델 버전 관리** | 버전 · 날짜 · 설명 · `활성화` 배지 / `이 버전으로 전환` | 관리자만 전환. 이후 검사부터 적용 |
| **후속 확장 예정** | 7개 항목 카드(`예정` 배지) | 8장 로드맵과 동일 |

### `SC-06` 시스템 설정 (추론 서버 항목 제외)

| 영역 | 구성 | 동작 · 규칙 |
|---|---|---|
| **카메라** | 촬영 장치(USB 현미경 · 내장 카메라 · 업로드만 사용), 촬영 해상도(720p · 1080p · 4K) | 선택 즉시 저장 토스트 |
| **저장소** | 사용량 막대(GB / 100GB), 이미지 보관 기간(30일 · 90일 · 180일 · 1년), 저장 위치 | 보관 기간 경과 이미지는 배치로 정리 (판정 이력은 유지) |
| **사용자 관리** | 이름 · 소속 · 역할 · 상태 표, `사용자 추가`(`M-03`), `비활성화/활성화` | 관리자만 편집, **본인 계정은 비활성화 불가** |
| **참고 안내** | "추론 서버 설정은 MVP 범위에서 제외" | API 엔드포인트·키는 서버 환경변수 |

### `SC-00` 로그인 · 시연 계정

| 프리셋 | 역할 | 진입 화면 |
|---|:---:|---|
| 어보브반도체 · 품질 담당 | 검사원 | `SC-01` |
| 디엘정보기술 · 현장 검사원 | 검사원 | `SC-02` |
| 뉴로클 · 비전 AI 엔지니어 | 관리자 | `SC-05` |
| 카키스케치 · 시스템 관리자 | 관리자 | `SC-01` |

기본 진입은 **환경별 UI 데모 뷰어**입니다(기기 프레임 · 권한 · 테마 · 시작 화면 선택, `새 창으로 열기` 지원). 뷰어 없이 앱만 열려면 `?app=1` 또는 URL 해시를 사용합니다: `#dashboard` · `#inspect` · `#review` · `#history` · `#models` · `#settings` · `#login` (끝에 `-dark` 추가 시 다크 테마, `?role=inspector` 로 검사원 권한).

<img src="./docs/assets/screenshots/09_demo_viewer.png" alt="환경별 UI 데모 뷰어 (나란히 보기)" width="94%">

---

## 3. 기능 정의 (`FN-01` ~ `FN-18`)

| ID | 기능 | 화면 | 입력 → 처리 → 출력 |
|:---:|---|:---:|---|
| `FN-01` | 로그인 · 역할 부여 | `SC-00` | 계정 → 인증, 역할(`inspector`/`admin`) 세션 → 지정 화면 진입 |
| `FN-02` | 대시보드 집계 | `SC-01` | 당일 `inspections` → 전체·정상·불량·대기·일치율·시간대별 건수 |
| `FN-03` | KPI 드릴다운 | `SC-01` | KPI 카드 클릭 → `SC-04`에 결과 필터 적용 |
| `FN-04` | PCB 선택 · 이미지 준비 | `SC-02` | PCB 선택 + 촬영 또는 업로드 → 미리보기 (이미지 형식·용량 검증) |
| `FN-05` | **PatchCore API 호출** | `SC-02` | 이미지 → `InferenceAdapter` → 외부 API → `anomaly_score`, `elapsed_ms` |
| `FN-06` | 임계값 판정 · 저장 | `SC-02` | 점수 ≥ `threshold` → `ai_judgment = ANOMALY`, 아니면 `NORMAL`. 임계값·모델 버전 스냅샷 저장 |
| `FN-07` | 검토 큐 등록 · 자동 확정 | `SC-02` | `ANOMALY` → `final_judgment = NULL`(검토 대기) / `NORMAL` → `final_judgment = NORMAL` 자동 확정 |
| `FN-08` | 검토 목록 조회 · 필터 | `SC-03` | 전체/대기/완료 → 목록 (대기 우선, 최신순) |
| `FN-09` | **최종 판정 저장** | `SC-03` | `NORMAL`/`DEFECT` + 사유 → `final_judgment`, `inspector_note`, `reviewed_by`, `reviewed_at` 기록 (**`ai_judgment`·`anomaly_score` 불변**) |
| `FN-10` | AI 판단 근거 제공 | `SC-03` | (관리자) Heatmap/Mask/Overlay 표시, 투명도 조절. MVP: 시뮬레이션 / 확장: API 응답 사용 |
| `FN-11` | 이력 조회 · 검색 | `SC-04` | 기간·PCB·결과·검색어 → 페이지 목록 |
| `FN-12` | 검사 상세 · 이미지 다운로드 | `M-01` | 검사 ID → 상세(당시 임계값·모델 버전 포함), 원본 이미지 |
| `FN-13` | CSV 내보내기 | `SC-04` | 현재 필터 → UTF-8 BOM CSV |
| `FN-14` | PCB 등록 · 모델 연결 | `SC-05` | 이름·모델 → `pcbs` 저장 (중복·공백 차단) |
| `FN-15` | 모델 버전 전환 | `SC-05` | 버전 선택 → 활성 버전 변경 (이후 검사부터 적용, 이력 보존) |
| `FN-16` | 임계값 변경 | `SC-05` | 0.30~0.90 → 기본 임계값 변경 (이후 검사부터 적용) |
| `FN-17` | 카메라·저장소 설정 | `SC-06` | 장치·해상도·보관 기간 저장, 사용량 조회 |
| `FN-18` | 사용자 관리 | `SC-06` | 추가·활성/비활성 (본인 비활성화 금지) |

### 검사 상태 전이

| 상태 | `ai_judgment` | `final_judgment` | 진입 조건 | 이동 |
|---|:---:|:---:|---|---|
| **AI 정상 · 자동 확정** | `NORMAL` | `NORMAL` | 점수 < 임계값 | (종결) 필요 시 `SC-03`에서 사후 변경 |
| **검토 대기** | `ANOMALY` | `NULL` | 점수 ≥ 임계값 | 검사원 판정 시 확정 |
| **정상 확정 (가불량 구제 포함)** | `ANOMALY` 또는 `NORMAL` | `NORMAL` | 검사원 `정상` 클릭 | 재판정 가능 |
| **불량 확정** | `ANOMALY` 또는 `NORMAL` | `DEFECT` | 검사원 `불량` 클릭 | 재판정 가능 |
| **API 오류** | — | — | 외부 API 실패 · 타임아웃 | 정상 처리 금지, 재시도 안내 (저장하지 않음) |

### 불변 규칙

1. **AI 최초 판정 불변:** `anomaly_score` · `ai_judgment` · `threshold_used` · `model_version_id`는 생성 후 수정하지 않는다.
2. **불완전 검사 정상 처리 금지:** API 오류·타임아웃 건은 어떤 경우에도 `NORMAL`로 저장하지 않는다.
3. **스냅샷 격리:** 임계값·모델 버전 변경은 이후 검사에만 적용한다.
4. **외부 의존 격리:** 외부 API 호출은 `InferenceAdapter`에서만 수행하고, 장애 시 조회·검토·이력·설정 기능은 정상 동작한다.
5. **권한 분리:** AI 판단 근거 · 모델 변경 · PCB 등록 · 사용자 관리는 서버에서도 `admin`만 허용한다 (UI 숨김에만 의존하지 않는다).

---

# PART 03. 개발 상세 기획

## 1. 기술 스택 · 폴더 구조

| 계층 | 기술 | 비고 |
|---|---|---|
| Frontend | `Next.js` · `TypeScript` · `TailwindCSS` · `Recharts` · `Pretendard` | 시안의 토큰·컴포넌트를 그대로 이식 |
| Backend | `Python 3.11` · `FastAPI` · `SQLAlchemy` · `Pydantic` | 14개 REST |
| DB | `SQLite` (개발·시연) → `PostgreSQL` (운영) | DDL 호환 |
| 추론 | **외부 PatchCore API** (`httpx` 호출) | 자체 `PyTorch`·`anomalib` 구현은 확장 |
| 출력 | 표준 `csv` 모듈 (UTF-8 BOM) | `.xlsx`는 `OpenPyXL`로 후속 |

```
circuiteye/
├─ web/                    # Next.js
│  └─ app/ (dashboard · inspect · review · history · models · settings)
├─ server/                 # FastAPI
│  ├─ routers/             # inspections · reviews · history · pcbs · models · settings · users
│  ├─ services/inference_adapter.py   # 외부 API 호출 지점 (교체 가능)
│  ├─ models.py · schemas.py · db.py
│  └─ storage/inspections/
└─ docs/
```

---

## 2. 데이터베이스

| 테이블 | 설명 | 주요 컬럼 |
|---|---|---|
| `pcbs` | 등록된 PCB | `id`, `name`(UNIQUE), `model_id`, `status`, `thumb_path` |
| `models` | 추론 모델 | `id`, `name`, `kind`(`INDUSTRIAL`/`CUSTOM`), `enabled`, `feature_extractor`, `input_size` |
| `model_versions` | 모델 버전 | `id`, `model_id`, `version`, `note`, `is_active`, `created_at` |
| `inspections` | 검사 결과 (핵심) | 아래 DDL |
| `users` | 사용자 | `id`, `name`, `company`, `role`, `is_active` |
| `settings` | 키-값 설정 | `key`, `value` (`camera`, `resolution`, `retention_days`, `default_threshold`) |

```sql
CREATE TABLE inspections (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,      -- 화면의 '번호' (INS-000120 = 120)
  pcb_id           INTEGER NOT NULL REFERENCES pcbs(id),
  image_path       TEXT    NOT NULL,
  anomaly_score    REAL    NOT NULL CHECK (anomaly_score BETWEEN 0 AND 1),
  threshold_used   REAL    NOT NULL,                        -- 검사 당시 임계값 (스냅샷)
  model_version_id INTEGER NOT NULL REFERENCES model_versions(id),
  ai_judgment      TEXT    NOT NULL CHECK (ai_judgment IN ('NORMAL','ANOMALY')),  -- 불변
  final_judgment   TEXT    CHECK (final_judgment IN ('NORMAL','DEFECT')),          -- NULL = 검토 대기
  inspector_note   TEXT,
  reviewed_by      INTEGER REFERENCES users(id),            -- NULL = AI 정상 자동 확정
  reviewed_at      TIMESTAMP,
  inference_ms     INTEGER NOT NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_insp_created ON inspections(created_at DESC);
CREATE INDEX idx_insp_pending ON inspections(final_judgment) WHERE final_judgment IS NULL;
```

---

## 3. 외부 API 연동 — `InferenceAdapter`

공개 `Industrial Defect Inspection` API를 호출만 합니다. 아래는 **계약(안)** 이며, 실제 엔드포인트·필드명·인증 방식은 API 문서 확인 후 어댑터 내부에서만 수정합니다 (화면·DB는 변경하지 않음).

```python
# server/services/inference_adapter.py
from typing import Protocol
from pydantic import BaseModel

class InferenceResult(BaseModel):
    anomaly_score: float      # 0.00 ~ 1.00
    elapsed_ms: int           # 처리 시간
    heatmap_b64: str | None = None   # 확장: Heatmap/Mask/Overlay

class InferenceAdapter(Protocol):
    async def predict(self, image: bytes, model_version: str) -> InferenceResult: ...

class ExternalPatchCoreAdapter:      # MVP 구현체 (호출만)
    async def predict(self, image, model_version):
        # httpx 호출 · 타임아웃 10s · 1회 재시도 · 실패 시 InferenceError (저장하지 않음)
        ...
```

| 항목 | 요청 (안) | 응답 (안) |
|---|---|---|
| 호출 | `POST {INFERENCE_API_URL}` (환경변수) | `200 OK` |
| 본문 | `{ "image": "<base64>", "model": "industrial-patchcore", "version": "v0.3.0" }` | `{ "anomaly_score": 0.72, "elapsed_ms": 450 }` |
| 오류 | 타임아웃 10초 · 5xx 1회 재시도 | 실패 → `502` + `INFERENCE_UNAVAILABLE` (정상 처리 금지) |

**위험 요소:** ① 외부 API의 요청 제한·가용성·응답 형식 미확정 → 연동 스파이크(0.5일)로 선확인 ② API 장애 시 시연 불가 → `MockAdapter`(시드 점수 순환)를 환경변수로 즉시 전환 ③ 업로드 이미지가 외부로 전송되므로 **기업 실데이터는 사용 전 동의·마스킹 필요**.

---

## 4. REST API (14개)

| # | 메서드 · 경로 | 설명 | 권한 | 화면 |
|:---:|---|---|:---:|:---:|
| 1 | `GET /api/dashboard/summary` | KPI · 일치율 · 시간대별 · 대기 5건 · 최근 5건 | 전체 | `SC-01` |
| 2 | `POST /api/inspections` | 이미지(multipart)+`pcb_id` → API 호출·판정·저장 | 전체 | `SC-02` |
| 3 | `GET /api/inspections` | 이력 조회 (`period`, `pcb`, `result`, `q`, `page`) | 전체 | `SC-04` |
| 4 | `GET /api/inspections/{id}` | 상세 (스냅샷 포함) | 전체 | `M-01` |
| 5 | `GET /api/inspections/{id}/image` | 원본 이미지 다운로드 | 전체 | `M-01` |
| 6 | `GET /api/reviews` | 검토 목록 (`filter=all/pending/done`) | 전체 | `SC-03` |
| 7 | `PUT /api/reviews/{id}` | 최종 판정·사유 저장 (`ai_judgment` 불변) | 전체 | `SC-03` |
| 8 | `GET /api/inspections/{id}/evidence` | AI 판단 근거 (Heatmap/Mask/Overlay) | **admin** | `SC-03` |
| 9 | `GET /api/export/csv` | 필터 결과 CSV | 전체 | `SC-04` |
| 10 | `GET·POST /api/pcbs` | PCB 목록 · 등록 | 조회 전체 / 등록 **admin** | `SC-05` |
| 11 | `GET /api/models` · `PUT /api/models/active` | 모델·버전 조회 · 활성 버전 전환 | 조회 전체 / 전환 **admin** | `SC-05` |
| 12 | `PUT /api/settings/threshold` | 기본 임계값 변경 | **admin** | `SC-05` |
| 13 | `GET·PUT /api/settings` | 카메라 · 저장소 설정 | 전체 | `SC-06` |
| 14 | `GET·POST·PATCH /api/users` | 사용자 조회 · 추가 · 활성 전환 | 조회 전체 / 변경 **admin** | `SC-06` |

---

## 5. 개발 일정 (잔여 기간)

| 기간 | 작업 | 산출 |
|---|---|---|
| 11/20 | 6메뉴 시안 · 설계서 v2.0 확정 | 본 문서 + 시안 |
| 11/21~22 | 외부 API 연동 스파이크, FastAPI 골격 · DB · `POST /api/inspections` | 실제 점수 1건 왕복 |
| 11/23~24 | `SC-01`~`SC-04` 프론트 이식 · API 연동 | 검사 → 검토 → 이력 E2E |
| 11/25~26 | `SC-05`~`SC-06`, 권한, CSV, 2·3차 멘토링 대응 | MVP 통합 빌드 |
| 11/27~29 | 미포함 과업 항목 보강 결정(4장 주의), 시연 시나리오 · 매뉴얼 | 필수 산출물 3종 |
| 11/30~12/01 | **최종점검** | MVP 종합평가 |
| 12/02~04 | SoftWave 2026 | 우수팀 전시 |

---

## 6. 인수 · 검수 기준

| # | 검증 항목 | 합격 기준 |
|:---:|---|---|
| 1 | 6메뉴 이동 · 권한 | 6개 메뉴 전환, 검사원 계정에서 AI 판단 근거·PCB 등록·모델 전환·사용자 추가 불가 (서버 포함) |
| 2 | 이상 의심 흐름 | 점수 ≥ 임계값 검사 → `검토 대기` 등록 → `SC-03`에서 정상/불량 확정 → KPI · 이력 즉시 반영 |
| 3 | 정상 자동 확정 | 점수 < 임계값 → 검토 없이 `정상 확정`, 대기 건수 불변 |
| 4 | AI 판정 불변 | 최종 판정을 바꿔도 `ai_judgment` · `anomaly_score` 값이 변하지 않음 |
| 5 | 스냅샷 | 임계값 `0.60 → 0.80` 변경 후에도 과거 검사 `threshold_used = 0.60` 유지 |
| 6 | KPI 정합 | `전체 = 정상 + 불량 + 검토 대기` (시드 기준 `120 = 108 + 7 + 5`) |
| 7 | 이력 | 기간·PCB·결과·검색 조합 필터, 10건 페이징, CSV 건수 = 화면 건수, 한글 깨짐 없음 |
| 8 | API 장애 | 외부 API 타임아웃 시 저장되지 않고 오류 안내, 다른 메뉴는 정상 |
| 9 | 설정 | 본인 계정 비활성화 차단, 임계값 범위(0.30~0.90) 검증, PCB 이름 중복 차단 |
| 10 | 반응형 · 테마 | `1280px` 콘솔 / `420px` 하단 탭바, 라이트 · 다크 전환 시 깨짐 없음 |

> 시안(`프로토타입_PCB_품질검사_웹MVP.html`)은 위 2~7, 9, 10번 항목을 브라우저에서 시연할 수 있습니다. 1번의 서버 측 권한 검증과 8번(API 장애)은 실제 백엔드 구현 단계의 인수 항목입니다.

---

## 7. 시연 시나리오 (시안 기준)

1. **로그인** — `카키스케치 · 시스템 관리자` 선택 → 대시보드 (`120 / 108 / 7 / 5`).
2. **PCB 검사** — `PCB1` 선택 → `검사 시작` → `이상 의심 · 0.72 (임계값 0.60)` → `검토 관리에서 판정하기`.
3. **검토 관리** — 불량 확정 시 사유 입력 → 대기 건수 감소. 관리자 계정에서 `Heatmap · Mask · Overlay`로 AI 판단 근거 확인.
4. **가불량 구제** — 대기 건에서 `정상` 확정 → 일치율 변화 확인.
5. **검사 이력** — 결과 `불량` 필터 → 행 클릭 상세 → `CSV 다운로드`.
6. **권한 확인** — 검사원 계정으로 로그인 → AI 판단 근거 잠금, 모델·PCB 관리 조회 전용 확인.
7. **모바일** — 폭 `420px`로 줄여 하단 탭바 동작 확인, 다크 테마 전환.

---

## 8. 후속 확장 로드맵 및 변경 이력

### 후속 확장 로드맵 (MVP 이후 · 담당자 제안)

| # | 확장 항목 | 선행 조건 | 영향 화면 |
|:---:|---|---|---|
| 1 | 촬영 품질 자동 검사 및 이미지 보정 | 흐림·반사 기준 확정 | `SC-02` |
| 2 | Best Frame 선정 | 연속 촬영 지원 카메라 | `SC-02` |
| 3 | Heatmap · Mask · Overlay 제공 (실데이터) | 외부 API가 맵 반환 | `SC-03` (관리자) |
| 4 | 픽셀 직접 비교 기반 정밀 검사 | 기준(골든) 이미지 정렬 | `SC-02` · `SC-03` |
| 5 | 자체 Memory Bank 생성 및 관리 | 정상 이미지 확보, `Custom PatchCore` | `SC-05` |
| 6 | PCB 종류 자동 인식 | PCB별 학습 이미지 | `SC-02` · `SC-05` |
| 7 | 전기적 결함 검사 | 전기 측정 CSV · 계측 연동 | `SC-03` · `SC-04` |

### v1.1에서 이관된 기능 (본 개편에서 MVP 범위 제외)

만능 CSV/엑셀 칼럼 매퍼(`S-09`), 듀얼 데이터뱅크(`S-10`), 3종 모델 벤치마크 · 임계값 시뮬레이터(`S-11`), 불량 유형 5종 관리(`S-08`), 외관 × 전기 교차 판정, 통계 분석(`S-12`), 현장 모바일 5탭 앱 — 상세는 v1.1 문서(`git` 이력 `4bd9fc2`)에 보존되어 있으며, 담당자 확장 항목(5·7번)과 과업지시서 대응(4장 주의)에 따라 단계적으로 재도입합니다.

### 문서 변경 이력

| 버전 | 일자 | 변경 내용 |
|:---:|:---:|---|
| 1.0 | 2026-11-19 | 12화면 · 32기능 · 28 API 최초 설계 |
| 1.1 | 2026-11-20 | CircuitEye 브랜드 · 라이트/다크 · 로그인 · 모바일 5탭 부록 추가 (13p) |
| **2.0** | **2026-11-20** | **담당자 피드백 반영 전면 개편** — 6메뉴 MVP(`SC-01`~`SC-06`), PatchCore 외부 API 호출 방식(`InferenceAdapter`), 시스템 설정 추론 서버 제외, 관리자 전용 AI 판단 근거(Heatmap · Mask · Overlay), 후속 확장 로드맵 분리, 기능 18 · API 14 · 테이블 6으로 재정의 |
