<div align="center">

<img src="./docs/assets/circuiteye_icon_256.png" alt="CircuitEye 로고" width="88" />

# CircuitEye · 써킷아이

**PCB 일부(ROI) 비전 AI × 검사데이터 정형화 × 듀얼 데이터뱅크 — 중소 제조기업용 웹 품질검사 MVP**

충청권 특화산업연계 수요기반 ICT 현장적용 프로젝트 · **[과제 2] AI 기반 반도체·전자부품 외관불량 판정 및 검사데이터 정형화 MVP**  
팀 **카키스케치 (KhakiSketch)**

![과제](https://img.shields.io/badge/과제_2-외관불량_판정·데이터_정형화-0f172a?style=flat-square)
![Vision](https://img.shields.io/badge/Vision-ROI_+_PatchCore-2563eb?style=flat-square)
![Data](https://img.shields.io/badge/Data-만능_CSV_매퍼-0d9488?style=flat-square)
![Loop](https://img.shields.io/badge/Active_Learning-듀얼_데이터뱅크-16a34a?style=flat-square)
![Version](https://img.shields.io/badge/시안-v1.1.1-475569?style=flat-square)
![Status](https://img.shields.io/badge/단계-중간점검_→_MVP_통합-d97706?style=flat-square)

[**웹 MVP 시안 실행**](./프로토타입_PCB_품질검사_웹MVP.html) · [상세 설계서 (13p)](./docs/제안안/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf) · [타당성 보고서 (8p)](./docs/제안안/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf) · [패치 노트](./docs/패치노트_CHANGELOG.md)

</div>

<br/>

<p align="center">
  <img src="./docs/assets/screenshots/02_console_light.png" alt="CircuitEye 통합 관제 대시보드 (S-01, 라이트)" width="92%" />
</p>

> 수억 원대 인라인 설비(AOI + ICT) 없이, 중소 제조기업이 **PCB 일부(ROI) 사진 + 기존 검사기 CSV + 담당자 원클릭 확인**만으로 웹에서 바로 쓰고, 쓸수록 정확해지는 AI 품질검사 체계를 만듭니다.

---

## 목차

1. [화면 미리보기](#1-화면-미리보기)
2. [빠른 시작](#2-빠른-시작)
3. [최근 패치 요약](#3-최근-패치-요약)
4. [배경과 해결 과제](#4-배경과-해결-과제)
5. [아이디어 타당성 검증](#5-아이디어-타당성-검증)
6. [핵심 아키텍처](#6-핵심-아키텍처)
7. [화면 구성](#7-화면-구성)
8. [추진 일정](#8-추진-일정)
9. [기술 스택](#9-기술-스택)
10. [문서 보관함](#10-문서-보관함)
11. [팀 구성](#11-팀-구성)

---

## 1. 화면 미리보기

| 통합 관제 콘솔 · 다크 | 검사 작업대 (S-02 ~ S-04) · 다크 |
|:---:|:---:|
| <img src="./docs/assets/screenshots/03_console_dark.png" alt="S-01 다크" /> | <img src="./docs/assets/screenshots/04_workspace_dark.png" alt="S-02 작업대 다크" /> |
| **S-00 단일 카드 로그인** | **현장 모바일 앱 · M-INSPECT** |
| <img src="./docs/assets/screenshots/01_login_light.png" alt="S-00 로그인" /> | <img src="./docs/assets/screenshots/05_mobile_inspect.png" alt="모바일 현장 판정" /> |
| **현장 모바일 앱 · M-HOME (다크)** | **산업용 태블릿 · M-BANK (다크)** |
| <img src="./docs/assets/screenshots/06_mobile_home_dark.png" alt="모바일 홈 다크" /> | <img src="./docs/assets/screenshots/08_mobile_bank_tablet_dark.png" alt="태블릿 데이터뱅크 다크" /> |

---

## 2. 빠른 시작

설치 없이 단일 HTML 파일로 동작합니다. `프로토타입_PCB_품질검사_웹MVP.html` 을 브라우저(Chrome · Edge)로 열면 됩니다.

| 진입 방법 | 예시 | 동작 |
|---|---|---|
| 기본 | `…/프로토타입_PCB_품질검사_웹MVP.html` | 스플래시 → 통합 관제 콘솔 |
| 해시 지정 | `#login` · `#console` · `#workspace` · `#spec` · `#doc` | 해당 화면으로 바로 진입 (스플래시 생략) |
| 모바일 탭 | `#mobile-home` · `#mobile-inspect` · `#mobile-camera` · `#mobile-bank` · `#mobile-history` | 현장 모바일 앱 특정 탭 (`-tablet` 붙이면 태블릿 모드) |
| 다크 테마 | 해시에 `-dark` 추가 (예: `#console-dark`) 또는 `?theme=dark` | 다크 테마로 시작 |

**시연 순서 추천:** 로그인 프리셋 선택 → `S-01` 대시보드 → 상단 `시연 케이스` 4종 → `S-02`에서 **[정상 확정]** / **[불량 확정]** → 대시보드 KPI · 데이터뱅크 실시간 반영 확인 → 현장 모바일 뷰에서 동일 흐름 확인.  
모달은 `Esc` 로 닫을 수 있습니다.

---

## 3. 최근 패치 요약

전체 내역은 [**패치 노트 (CHANGELOG)**](./docs/패치노트_CHANGELOG.md)에 있습니다.

| 영역 | v1.1 ~ v1.1.1 변경 내용 |
|---|---|
| **브랜드** | 서비스명 `CircuitEye (써킷아이)`, 플랫 기하 벡터 로고 · 파비콘 |
| **UI 정리** | 이모지 0건(SVG 아이콘으로 대체), 파티클 · 무지개 테두리 등 장식 제거, 1px 구조선 중심 B2B 레이아웃 |
| **타이포** | `Pretendard` + `tabular-nums` 단일화 — Consolas 사용 시 한글이 굴림체로 대체되던 문제 해결 |
| **로그인 · 테마** | 396px 단일 카드 로그인(`S-00`) + 수요기업 4곳 프리셋, 시맨틱 토큰 기반 라이트/다크 |
| **현장 모바일 앱** | 5탭(`M-HOME` · `M-INSPECT` · `M-CAMERA` · `M-BANK` · `M-HISTORY`), 폰/태블릿 전환, 실시간 동기화 모니터 |
| **코드 품질** | 전체 51개 함수 한국어 JSDoc · 핵심 로직 인라인 주석, 배지 · 필터 · 레이저 스캔 공통 헬퍼 통합, SVG ID 충돌·`VISA_NORMAL` 분기·KPI 합계·CSV 이스케이프 수정, `Esc` 모달 닫기 · `aria-label`, 상단바 반응형 수정 |
| **검증** | 구문 검사 + 헤드리스 런타임 스모크 테스트 40개 시나리오 통과, 라이트/다크 화면 캡처 점검 |
| **문서** | 상세 설계서 v1.1 (부록 추가, 13p), 실전 개발전략 PDF 코드 박스 서체 수정, README 재구성 |

---

## 4. 배경과 해결 과제

충청권 반도체 · 전자부품 · PCB 중소 제조기업은 고가 검사장비와 전용 AI 솔루션 도입 부담 때문에 자체 AI 품질검사 체계와 제조 데이터 활용이 어렵습니다.

<p align="center"><img src="./docs/assets/illust_1_pcb_concept.jpg" alt="PCB 외관검사와 전기적 검사 비교" width="78%" /></p>

| 현장의 문제 | 해결 방법 |
|---|---|
| **불량 학습 데이터 부족, 미세 · 비정형 불량 미탐** | 수천 장의 불량 라벨이 필요한 지도학습(YOLO) 대신, **정상 PCB 일부(ROI) 사진만으로 메모리 뱅크를 만드는 `PatchCore` 이상탐지** |
| **외관검사 단독 시 가불량률 15~30%, 내부 결함 미탐** | 외관 AI 판정과 **검사 · 전기 데이터(CSV)**, 담당자 확인을 교차 대조 |
| **장비마다 다른 성적서(CSV/Excel), 데이터 축적 체계 부재** | 표준 스키마로 **칼럼 매핑(정형화)**, 담당자 피드백 시 **정상 메모리 뱅크 · 불량 도감 DB 자동 적재** 후 대시보드 · 엑셀 출력 |

---

## 5. 아이디어 타당성 검증

팀 내부 쟁점을 공개 데이터셋과 국내외 선도기업 사례로 검증했습니다. 상세 내용은 [타당성 분석보고서 (8p)](./docs/제안안/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf)에 있습니다.

<p align="center">
  <img src="./docs/assets/analysis_4_glossary_aoi_ict.jpg" alt="용어 사전 1: AOI vs ICT" width="49%" />
  <img src="./docs/assets/analysis_5_glossary_defects_patchcore.jpg" alt="용어 사전 2: PCB 불량과 PatchCore" width="49%" />
</p>

<details>
<summary><b>5-1. 왜 전체 기판 사진이 아니라 PCB 일부(ROI) 사진인가</b></summary>
<br/>
<p align="center"><img src="./docs/assets/analysis_1_roi_vs_fullboard.jpg" alt="전체 기판 vs ROI" width="86%" /></p>

- **미세불량 소실 방지:** 비전 AI는 입력을 `224×224` ~ `256×256`으로 축소합니다. 전체 기판을 넣으면 0.1mm 크랙 · 납땜 불량이 0.2픽셀 이하로 뭉개집니다.
- **공개 데이터셋 4종(`DeepPCB` · `PKU-Market-PCB` · `VisA` · `MVTec AD`)** 모두 일부 영역(ROI/패치) 사진으로 구성되며, 과업지시서 `[주요 개발기능 3: ROI 설정 및 전처리]`와 일치합니다.
</details>

<details>
<summary><b>5-2. 외관 + 전기 데이터 결합의 기업 사례와 중소기업용 경량화</b></summary>
<br/>
<p align="center"><img src="./docs/assets/analysis_2_enterprise_vs_sme.jpg" alt="대기업 설비 vs 중소기업 웹 MVP" width="86%" /></p>

- 고영테크놀러지 · 세이지리서치 · 코그넥스가 인라인 `AOI + ICT` 설비로 해결하는 **가불량 제거 · 내부 결함 교차 검증**을, **ROI 사진 업로드 + 기존 검사기 CSV 매핑 + 담당자 원클릭 피드백**만으로 웹에서 구현하도록 경량화했습니다.
</details>

<details>
<summary><b>5-3. 쓸수록 정확해지는 듀얼 데이터뱅크</b></summary>
<br/>
<p align="center"><img src="./docs/assets/analysis_7_dual_databank_evolution.jpg" alt="듀얼 데이터뱅크 자동 진화" width="86%" /></p>

- **[정상 확정 (가불량 구제)]** → 해당 패치를 `PatchCore` **정상 메모리 뱅크에 즉시 추가** (GPU 재학습 없이 다음 검사부터 동일 가불량 방지)
- **[불량 확정 (유형 선택)]** → 정상 뱅크를 오염시키지 않도록 분리된 **기업 전용 불량 도감 DB**에 라벨과 함께 축적
- 근거 사례: 뉴로클 `Neuro-T` 액티브 러닝, 고영 `KSMART` 자가학습, 세이지리서치 `SAIGE` 순환 학습
</details>

<details>
<summary><b>5-4. 수요기업 4곳과 맞춤 공략 포인트</b></summary>
<br/>
<p align="center"><img src="./docs/assets/analysis_6_demand_companies_map.jpg" alt="수요기업 지도" width="86%" /></p>

| 수요기업 | 주요 사업 | MVP 어필 포인트 |
|:---:|---|---|
| **뉴로클** | 딥러닝 비전검사 SW(`Neuro-T`, `Neuro-R`), ROI · 비지도 이상탐지 · 액티브 러닝 | ROI 전처리 + `PatchCore` 히트맵, 듀얼 데이터뱅크 진화 구조 |
| **어보브반도체** | 비메모리(MCU) 설계 · 제조, 외관 품질 + 전기 특성 신뢰성 | 외관 이상 점수와 전기 측정값(CSV)을 한 화면에서 대조해 가불량 구분 |
| **에이아이테크 / 디엘정보기술** | 머신비전 SI, 제조 데이터(MES · 품질관리) 통합 | 이기종 CSV/엑셀 표준 매핑, 불량 통계 대시보드 · 엑셀 리포트 |
</details>

---

## 6. 핵심 아키텍처

### 6-1. 왜 객체탐지(YOLO) 단독이 아니라 이상탐지(PatchCore)인가

<p align="center"><img src="./docs/assets/illust_2_patchcore.jpg" alt="YOLO vs PatchCore" width="78%" /></p>

- **불량 라벨 없이 시작:** 정상 ROI 사진의 패치 특징만으로 메모리 뱅크를 만들고, 열지도(Heatmap)와 이상 점수(Anomaly Score)를 산출합니다.
- **3종 모델 비교:** `YOLO11s` · `RT-DETR-L` · `PatchCore`를 동일 조건(정확도 · 미탐률 · 추론속도)에서 비교하고, 현장 도입성과 뱅크 즉시 확장성이 높은 `PatchCore`를 기본 탑재합니다.

### 6-2. 과업지시서 6대 기능 기준 4단계 파이프라인

```mermaid
flowchart LR
  subgraph Step1["STEP 1. 데이터 수집 · 정형화"]
    A1["PCB 일부(ROI) 이미지 업로드"]
    B1["CSV · Excel 검사데이터 업로드"]
    A1 --> M["공통항목 매핑<br/>(제품코드 · 검사일시 · 공정 · 판정 · 불량유형)"]
    B1 --> M
  end
  subgraph Step2["STEP 2. ROI 전처리 · AI 판정"]
    M --> P["전처리 · 품질 게이트<br/>(크기 조정 · ROI · 정규화)"]
    P --> C["PatchCore 이상탐지<br/>(Heatmap · 이상 점수)"]
  end
  subgraph Step3["STEP 3. 교차 대조 · 피드백 · 데이터뱅크"]
    C --> D["외관 판정 × CSV 측정값 대조"]
    D --> H["담당자 원클릭 확인 · 수정"]
    H -->|"정상 확정"| MB["정상 메모리 뱅크 추가"]
    MB -.->|"즉시 반영"| C
    H -->|"불량 확정"| DB["불량 도감 DB 축적"]
  end
  subgraph Step4["STEP 4. 통계 대시보드 · 리포트"]
    MB --> G["불량 유형별 통계 · Excel 출력"]
    DB --> G
  end
```

---

## 7. 화면 구성

<p align="center"><img src="./docs/assets/illust_4_lego_mvp.jpg" alt="모듈형 MVP 전략" width="72%" /></p>

### 통합 관제 콘솔 (12화면 + 로그인)

| 화면 ID | 화면 | 과업 기능 |
|:---:|---|:---:|
| `S-00` | 단일 카드 로그인 (수요기업 프리셋 4종) | — |
| `S-01` | 통합 품질관제 대시보드 — 5대 KPI, 최근 검사 갤러리, 불량 분포, 7일 추이, TOP 5, 최근 내역 | ⑥ |
| `S-02` ~ `S-04` | 검사 작업대 — ROI 히트맵 · 전기 측정 대조 · 담당자 피드백 · AI 원인 추론 | ④ ⑤ |
| `S-05` | 이미지 업로드 · ROI 전처리 · 품질 게이트 | ① ③ |
| `S-06` · `S-07` | 검사 이력 조회 · 엑셀 출력 · 스냅샷 성적서 | ⑥ |
| `S-08` | 불량 유형 관리 (5대 유형) | — |
| `S-09` · `S-10` | 만능 CSV 매퍼 · 듀얼 데이터뱅크 | ① ② ⑤ |
| `S-11` | 3종 모델 벤치마크 · 임계값 시뮬레이터 | 산출물 ① |
| `S-12` | 통계 분석 · 시스템 설정 | ⑥ |

### 현장 모바일 앱 (CircuitEye Mobile)

| 탭 | 구성 | 콘솔 대응 |
|:---:|---|:---:|
| `M-HOME` | 2×2 KPI, 재검토 대기 큐, 데이터뱅크 요약, 불량 분포 | `S-01` |
| `M-INSPECT` | 히트맵 투명도, TP1/TP2 실측 편집 · 재계산, 정상/불량 확정 | `S-02` ~ `S-04` |
| `M-CAMERA` | 매크로 뷰파인더(1.0×/2.5×), 링 LED, ROI 선택, 품질 게이트 | `S-05` |
| `M-BANK` | 정상 뱅크 · 불량 DB · 불량 기준 가이드 | `S-08` · `S-10` |
| `M-HISTORY` | 이력 필터 카드, 스냅샷 성적서, CSV 출력 | `S-06` |

### 단기간 완성도를 높이는 3가지 개발 기법

<p align="center">
  <img src="./docs/assets/strategy_1_four_golden_cases.jpg" alt="4대 골든 시연 케이스" width="32%" />
  <img src="./docs/assets/strategy_2_mock_first_pipeline.jpg" alt="Mock-First 병렬 개발" width="32%" />
  <img src="./docs/assets/strategy_3_csv_mapper_funnel.jpg" alt="만능 CSV 매퍼" width="32%" />
</p>

- **4대 골든 시연 케이스:** 정상 통과 / 표면 스크래치 가불량 구제 / 배선 단선 + 전압강하 복합 불량 / 외관 정상 + 내부 냉납
- **Mock-First 병렬 개발:** 프론트엔드와 AI 엔진 사이 `JSON API 계약`을 먼저 고정하고 병렬 개발
- **만능 CSV/Excel 칼럼 매퍼:** 어떤 성적서 양식도 드롭다운 매핑만으로 표준 스키마로 변환

---

## 8. 추진 일정

| 일정 | 단계 | 주요 내용 | 상태 |
|:---:|---|---|:---:|
| 10/13 | 참가신청서 제출 | [과제 2] 지원 및 초기 수행계획 | 완료 |
| 11/02 | 위원회 서면평가 | 종합 80점 (팀 역량 90 / 사용 가능성 85) | 완료 |
| 11/10 ~ 13 | 인터뷰 · 1차 멘토링 | `PatchCore` 이상탐지 · 데이터 융합 방향 설정 | 완료 |
| 11/15 ~ 16 | 상위기획 · 개발전략 | 상위기획안 v1.0, 완전정복 가이드, 실전 개발전략 | 완료 |
| 11/18 | 타당성 검증 · 사전조사 | 8p 분석보고서, 사전조사표 | 완료 |
| 11/18 ~ 20 | **중간점검** · 시안 고도화 | 상세 설계서 v1.1, CircuitEye 웹 MVP 시안 v1.1.1 | **진행 중** |
| 11/20 ~ 26 | 2 · 3차 멘토링 · MVP 통합 | FastAPI + `PatchCore` ROI 추론 + CSV 매핑 + 데이터뱅크 통합 | 예정 |
| 11/30 ~ 12/01 | **최종점검** | MVP 종합평가 · 필수 산출물 3종 제출 (우수 5팀 선발) | 예정 |
| 12/02 ~ 04 | **SoftWave 2026** | 우수팀 기업 현장적용 · 코엑스 A홀 전시 | 목표 |

---

## 9. 기술 스택

| 구분 | 기술 |
|---|---|
| **Frontend** | `Next.js (React)` · `TypeScript` · `TailwindCSS` · `Recharts` · `Pretendard` |
| **Backend** | `Python` · `FastAPI` · `Pandas` / `OpenPyXL` · `SQLite` / `PostgreSQL` · `SSE` |
| **Vision AI** | `PyTorch` · `anomalib (PatchCore)` · `Ultralytics YOLO11s` · `RT-DETR-L` · `OpenCV` |
| **확장 (능동 진단)** | `Upstage Solar API` · `Anthropic Claude API (MCP)` |
| **UI 리서치 · 도구** | `OriginKit` · `MotionSites` · `React Bits` · `Aceternity UI` · `21st.dev` · `Unicorn Studio` · shadcn MCP (`.mcp.json`, `components.json`) |
| **Infra** | `NVIDIA DGX Spark` · `Git / GitHub` |

---

## 10. 문서 보관함

모든 문서는 [`docs/`](./docs/) 폴더에 있습니다. 읽는 순서는 [docs/README.md](./docs/README.md)를 참고하세요.

| 구분 | 문서 | 내용 |
|:---:|---|---|
| **웹 시안** | [프로토타입_PCB_품질검사_웹MVP.html](./프로토타입_PCB_품질검사_웹MVP.html) | CircuitEye 인터랙티브 웹 MVP (콘솔 12화면 + 로그인 + 모바일 5탭, 라이트/다크) |
| **패치 노트** | [패치노트_CHANGELOG.md](./docs/패치노트_CHANGELOG.md) | 버전별 변경 · 검증 이력 |
| **필독** | [00_[필독]_PCB_프로젝트_완전정복.pdf](./docs/00_%5B필독%5D_PCB_프로젝트_완전정복.pdf) | 배경 · 용어 · 요구사항 입문 가이드 ([MD](./docs/00_%5B필독%5D_PCB_프로젝트_완전정복.md)) |
| **설계서** | [화면기능정의서_및_개발상세기획서.pdf](./docs/제안안/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf) | v1.1 · 13p — 12화면 · 32기능 · 28 API · DB DDL · 로드맵 + UI·UX 개편 부록 ([MD](./docs/제안안/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.md)) |
| **제안 1** | [실전_개발전략_및_진행추천안.pdf](./docs/제안안/데이터_없는_상황의_실전_개발전략_및_진행추천안.pdf) | 4대 골든 케이스 · Mock-First · 만능 CSV 매퍼 · 4p ([MD](./docs/제안안/데이터_없는_상황의_실전_개발전략_및_진행추천안.md)) |
| **제안 2** | [타당성_및_기업사례_분석보고서.pdf](./docs/제안안/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf) | 과업 해부 · 용어 그림 사전 · 기업 사례 · 듀얼 데이터뱅크 · 8p ([MD](./docs/제안안/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.md)) |
| 원본 01 | [01_공고문_및_과업지시서(원본).pdf](./docs/01_공고문_및_과업지시서%28원본%29.pdf) | 모집 공고 · 과업지시서 (p.9~10 [과제 2]) |
| 원본 02 | [02_참가신청서_카키스케치(10월13일).pdf](./docs/02_참가신청서_카키스케치%2810월13일%29.pdf) | 초기 참가신청서 |
| 원본 03 | [03_위원회_평가결과_안내_카키스케치(11월02일).pdf](./docs/03_위원회_평가결과_안내_카키스케치%2811월02일%29.pdf) | 서면평가 결과 (종합 80점) |
| 기획 04 | [04_PCB_상위기획안_v1.0(11월15일).md](./docs/04_PCB_상위기획안_v1.0%2811월15일%29.md) | 상위 기획안 v1.0 |
| 행정 | [사전조사표.xlsx](./docs/%28충청ICT%20현장적용%20프로젝트%29%20참가팀%20기타%20유료%20AI%20및%20개발도구%20이용현황%20사전조사표.xlsx) | 유료 AI · 개발도구 이용현황 사전조사표 |

---

## 11. 팀 구성

| 이름 | 소속 | 역할 | 주요 업무 |
|:---:|---|---|---|
| **송재찬** | ㈜케이에스아이 · 컴퓨터공학 | 프로젝트 총괄 · 기술 설계 | 시스템 아키텍처, 데이터 융합 · 확장 진단 설계, 대외 협력 |
| **정희태** | 서원대학교 · 컴퓨터공학 | 비전 AI 모델 · 기획 | ROI 전처리 · `PatchCore` 메모리 뱅크, 3종 모델 검증, PRD |
| **연승현** | 서원대학교 · 컴퓨터공학 | 웹 서비스 · 데이터 연동 | 판정 · 피드백 UI, 대시보드, API · CSV 매핑 · 데이터뱅크 구현 |

<br/>

<div align="center"><sub>CircuitEye · 써킷아이 — KhakiSketch · 2026</sub></div>
