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
![Version](https://img.shields.io/badge/시안-v2.0-475569?style=flat-square)
![Status](https://img.shields.io/badge/단계-중간점검_→_MVP_통합-d97706?style=flat-square)

[**온라인 데모 (GitHub Pages)**](https://hy040504.github.io/pcb-demo/) · [웹 MVP 시안 실행](./프로토타입_PCB_품질검사_웹MVP.html) · [상세 설계서 v2.2 (19p)](./PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf) · [타당성 보고서 (8p)](./docs/제안안/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf) · [패치 노트](./docs/패치노트_CHANGELOG.md)

</div>

<br/>

<p align="center">
  <img src="./docs/assets/screenshots/02_dashboard_light.png" alt="CircuitEye 대시보드 (SC-01, 라이트)" width="92%" />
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

| 대시보드 (SC-01) · 라이트 | 검사 관리 + AI 판단 근거 (SC-03) · 다크 · 관리자 |
|:---:|:---:|
| <img src="./docs/assets/screenshots/02_dashboard_light.png" alt="대시보드" /> | <img src="./docs/assets/screenshots/04_review_overlay_dark.png" alt="검사 관리 Overlay" /> |
| **PCB 검사 (SC-02)** | **PCB·모델 관리 (SC-05)** |
| <img src="./docs/assets/screenshots/03_inspect_light.png" alt="PCB 검사" /> | <img src="./docs/assets/screenshots/06_models_light.png" alt="PCB 모델 관리" /> |
| **검사 이력 (SC-04)** | **환경별 UI 데모 뷰어 (기본 진입)** |
| <img src="./docs/assets/screenshots/05_history_light.png" alt="검사 이력" /> | <img src="./docs/assets/screenshots/09_demo_viewer.png" alt="환경별 UI 데모 뷰어" /> |
| **통계 분석 (SC-07)** | **데이터 관리 (SC-08)** |
| <img src="./docs/assets/screenshots/10_stats_light.png" alt="통계 분석" /> | <img src="./docs/assets/screenshots/11_data_light.png" alt="데이터 관리" /> |

> **샘플 이미지 출처**: 데모의 PCB 사진은 공개 데이터셋입니다 — 정상 기판은 **PCB-DSLR**(TU Wien, CC BY 4.0) · **Roboflow `pcb_component_detection_2`**(CC BY 4.0) · **PKU-Market-PCB 원본 기판**, 불량 시연은 **PKU-Market-PCB**(베이징대, 실제 기판 사진에 불량을 **합성**한 데이터셋). 의심 영역 박스는 PKU 정답 위치로 표시한 시연 값이며 실제 AI 결과가 아닙니다. **PKU-Market-PCB는 라이선스가 확인되지 않아 공개 배포 전 확인이 필요합니다.** 출처·라이선스는 [`docs/assets/demo_images/SOURCES.md`](./docs/assets/demo_images/SOURCES.md), 원본 데이터셋 목록은 [`docs/assets/samples/README.md`](./docs/assets/samples/README.md)를 보세요.


---

## 2. 빠른 시작

설치 없이 브라우저에서 바로 볼 수 있는 [온라인 데모](https://hy040504.github.io/pcb-demo/)가 있습니다 (모든 데이터는 가상). 로컬에서는 단일 HTML 파일로 동작합니다. `프로토타입_PCB_품질검사_웹MVP.html` 을 브라우저(Chrome · Edge)로 열면 됩니다.

| 진입 방법 | 예시 | 동작 |
|---|---|---|
| 기본 | `…/프로토타입_PCB_품질검사_웹MVP.html` | **환경별 UI 데모 뷰어** — 데스크톱 · 태블릿 · 스마트폰 · 나란히 보기, 권한(관리자/검사원) · 테마 · 시작 화면 선택 |
| 앱 직접 진입 | `?app=1` | 뷰어 없이 스플래시 → 로그인 → 프리셋별 첫 화면 |
| 해시 지정 | `#login` · `#dashboard` · `#inspect` · `#review` · `#history` · `#models` · `#settings` | 해당 화면으로 바로 진입 (스플래시 생략, 기본 관리자 권한) |
| 다크 테마 | 해시에 `-dark` 추가 (예: `#review-dark`) 또는 `?theme=dark` | 다크 테마로 시작 |
| 검사원 권한 | `?role=inspector` | AI 판단 근거 · 모델/PCB/사용자 편집이 잠긴 검사원 화면 |

**시연 순서 추천:** 로그인(`카키스케치 · 관리자`) → 대시보드 `120 / 108 / 7 / 5` → `PCB 검사`에서 사진 여러 장을 끌어다 놓고 `검사 시작 (N장)` → `검사 관리`에서 정상/불량 확정 → 관리자 `AI 판단 근거`(Heatmap · Mask · Overlay) → `검사 이력` 필터 · `CSV 다운로드` → 검사원 계정으로 권한 잠금 확인.  
모달은 `Esc` 로 닫을 수 있습니다.

---

## 3. 최근 패치 요약

전체 내역은 [**패치 노트 (CHANGELOG)**](./docs/패치노트_CHANGELOG.md)에 있습니다.

| 영역 | v2.0 변경 내용 (2026-11-20) |
|---|---|
| **환경별 데모 뷰어** | 시안 기본 화면을 데스크톱/태블릿/스마트폰 기기 프레임 뷰어로 유지 — 실제 웹은 별도 구현 예정 |
| **구조 개편** | 담당자 피드백으로 12화면 → **6메뉴**(대시보드 · PCB 검사 · 검사 관리 · 검사 이력 · PCB·모델 관리 · 시스템 설정), 이후 과업지시서 구현결과(예상) 화면을 참고해 **통계 분석 · 데이터 관리를 더한 8메뉴**로 확장 (설계서 v2.2) |
| **AI 연동 방식** | PatchCore **직접 구현 대신 외부 API 호출만**(`InferenceAdapter`), 자체 모델은 `Custom PatchCore (추후 지원)` |
| **권한** | 검사원 / 관리자 분리 — Heatmap · Mask · Overlay(AI 판단 근거)는 **관리자 전용** |
| **시스템 설정** | 추론 서버 항목 제외 → 카메라 · 저장소 · 사용자 관리. 저장소: 보관 기간(30일~**무제한**) · **서버 OS(Linux/Windows)** · 저장소 경로 · DB 종류(PostgreSQL/SQLite) |
| **서버 저장소 파일 관리자** | PCB 검사에서 팝업으로 서버 저장소 폴더를 탐색하며 이미지·폴더를 **다중 선택**해 대기열에 추가(시안은 가상 폴더). 경로는 Linux/Windows 표기를 모두 입력할 수 있고 저장소 밖 · `..` 는 거부. 내부·DB에는 저장소 기준 상대 경로(`/`)로만 저장해 서버 OS가 달라도 호환 |
| **검증** | 헤드리스 브라우저 스모크 테스트(KPI 120=108+7+5, 판정 불변, 스냅샷, 권한 잠금, 필터·CSV, 모달·테마) 통과 |
| **문서** | 상세 설계서 **v2.2 (19p)** 전면 개편(서버 온/오프라인·권한 차이·8메뉴·데모 vs 실제 비교 반영), 후속 확장 로드맵 8항목 분리, 과업지시서 대응 리스크 명시 |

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

### 웹 콘솔 (8메뉴 + 로그인, 900px 이하는 하단 탭바)

| 화면 ID | 메뉴 | MVP 핵심 기능 |
|:---:|---|---|
| `SC-00` | 로그인 | 단일 카드, 수요기업 프리셋 4종 (검사원 / 관리자) |
| `SC-01` | 대시보드 | 검사 현황 · 정상/불량 통계 · 검토 대기 현황 |
| `SC-02` | PCB 검사 | PCB 종류 선택 · 사진 여러 장 드래그 앤 드롭/다중 선택 · 일괄 PatchCore API 호출 |
| `SC-03` | 검사 관리 | 검사원 최종 판정 · 판정 사유 · 피드백 (+ 관리자 AI 판단 근거) |
| `SC-04` | 검사 이력 | 결과 조회 · 검색 · 이미지 및 CSV 다운로드 |
| `SC-05` | PCB·모델 관리 | PCB 종류 등록 · 모델 연결 · 모델 버전/임계값 관리 |
| `SC-06` | 시스템 설정 | 카메라 · 저장소(보관 기간 · 서버 OS · 경로 · DB) · 사용자 관리 |
| `SC-07` | 통계 분석 | 기간별 검사 추이 · 불량 유형 분포 · TOP 5 · 통계 CSV (유형 분포는 실제 이력 집계, 과거 일별 추이만 시연용 합성) |
| `SC-08` | 데이터 관리 | 데이터 현황 · PCB 종류별 데이터뱅크 업로드(관리자) · CSV 가져오기(컬럼 매핑 시연) · 내보내기 · 만료 이미지 정리(관리자) |

사이드바 좌측 하단에는 **시스템 상태**(AI 모델 · 데이터베이스 · 저장소 · 서버)와 **계정 프로필 · 로그아웃** 블록이 있습니다.

**후속 확장 예정:** 촬영 품질 자동 검사·보정, Best Frame 선정, Heatmap·Mask·Overlay 실데이터, 픽셀 직접 비교 정밀 검사, 자체 Memory Bank 학습 연결, PCB 종류 자동 인식, 전기적 결함 검사, 대량 배치 고도화(폴더 감시 · ZIP · 백그라운드 큐). (여러 장 업로드·일괄 검사와 PCB 종류별 데이터뱅크 파일 보관은 시안에 구현됨)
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
| 11/18 ~ 20 | **중간점검** · 시안 고도화 | 상세 설계서 v2.0(6메뉴 개편), CircuitEye 웹 MVP 시안 v2.0 | **진행 중** |
| 11/20 ~ 26 | 2 · 3차 멘토링 · MVP 통합 | FastAPI + `PatchCore` ROI 추론 + CSV 매핑 + 데이터뱅크 통합 | 예정 |
| 11/30 ~ 12/01 | **최종점검** | MVP 종합평가 · 필수 산출물 3종 제출 (우수 5팀 선발) | 예정 |
| 12/02 ~ 04 | **SoftWave 2026** | 우수팀 기업 현장적용 · 코엑스 A홀 전시 | 목표 |

---

## 9. 기술 스택

| 구분 | 기술 |
|---|---|
| **Frontend** | `Next.js (React)` · `TypeScript` · `TailwindCSS` · `Recharts` · `Pretendard` |
| **Backend** | `Python 3.11` · `FastAPI` · `SQLAlchemy` · `Pydantic` · `httpx` · `SQLite` → `PostgreSQL` |
| **Vision AI** | 외부 `Industrial Defect Inspection` API (`PatchCore`)를 `InferenceAdapter` 한 곳에서만 호출 (모델 직접 구현 없음) |
| **확장 (후속)** | Heatmap·Mask·Overlay 실데이터, 자체 Memory Bank, `Upstage Solar API` · `Anthropic Claude API (MCP)` 등 능동 진단 |
| **UI 리서치 · 도구** | `OriginKit` · `MotionSites` · `React Bits` · `Aceternity UI` · `21st.dev` · `Unicorn Studio` · shadcn MCP (`.mcp.json`, `components.json`) |
| **Infra** | `NVIDIA DGX Spark` · `Git / GitHub` |

---

## 10. 문서 보관함

모든 문서는 [`docs/`](./docs/) 폴더에 있습니다. 읽는 순서는 [docs/README.md](./docs/README.md)를 참고하세요.

| 구분 | 문서 | 내용 |
|:---:|---|---|
| **웹 시안** | [프로토타입_PCB_품질검사_웹MVP.html](./프로토타입_PCB_품질검사_웹MVP.html) | CircuitEye 인터랙티브 웹 MVP (8메뉴 + 로그인, 검사원/관리자 권한, 라이트/다크, 모바일 반응형) |
| **패치 노트** | [패치노트_CHANGELOG.md](./docs/패치노트_CHANGELOG.md) | 버전별 변경 · 검증 이력 |
| **필독** | [00_[필독]_PCB_프로젝트_완전정복.pdf](./docs/00_%5B필독%5D_PCB_프로젝트_완전정복.pdf) | 배경 · 용어 · 요구사항 입문 가이드 ([MD](./docs/00_%5B필독%5D_PCB_프로젝트_완전정복.md)) |
| **설계서** | [화면기능정의서_및_개발상세기획서.pdf](./PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf) | v2.2 · 19p — 8메뉴 · 23기능 · 20 API · 서버 상태 · 권한 차이 · DB DDL · 외부 API 어댑터 · 확장 로드맵 ([MD](./PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.md)) |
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
