<div align="center">

<img src="./docs/assets/circuiteye_icon_256.png" alt="CircuitEye 로고" width="96" />

# CircuitEye · 써킷아이

### PCB 외관검사 웹 MVP — 업로드하면 대기열에서 AI가 1건씩 검사합니다

충청권 특화산업연계 수요기반 ICT 현장적용 프로젝트 · **[과제 2] AI 기반 반도체·전자부품 외관불량 판정 및 검사데이터 정형화 MVP**  
팀 **카키스케치 (KhakiSketch)**

![과제](https://img.shields.io/badge/과제_2-외관불량_판정·데이터_정형화-0f172a?style=flat-square)
![Vision](https://img.shields.io/badge/Vision-DINOv2--Reg_·_YOLO26-2563eb?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-FastAPI_·_PostgreSQL_·_SeaweedFS-0d9488?style=flat-square)
![Status](https://img.shields.io/badge/단계-웹_시안_완료_·_서버_구현_전-d97706?style=flat-square)

<table>
  <tr>
    <td align="center" width="50%"><a href="https://hy040504.github.io/pcb-demo/"><b>▶ 온라인 데모</b></a><br/><sub><code>demo.html</code> · 기기별 뷰어</sub></td>
    <td align="center" width="50%"><a href="https://hy040504.github.io/pcb-demo/demo2.html"><b>▶ 리디자인 시안</b></a><br/><sub><code>demo2.html</code> · 검수 반영</sub></td>
  </tr>
  <tr>
    <td align="center"><a href="./docs/03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf"><b>화면·기능 설계서</b></a><br/><sub>v2.6 · PDF</sub></td>
    <td align="center"><a href="./docs/03_설계서/CircuitEye_백엔드_상세설계기획서.pdf"><b>백엔드 설계서</b></a><br/><sub>v1.8 · PDF</sub></td>
  </tr>
</table>

[패치 노트](./docs/패치노트_CHANGELOG.md) &nbsp;·&nbsp; [문서 보관함](./docs/README.md) &nbsp;·&nbsp; [작업 사례 기록](./docs/cases/README.md)

</div>

<br/>

<p align="center">
  <img src="./docs/assets/screenshots/02_dashboard_light.png" alt="CircuitEye 대시보드 (SC-01, 라이트)" width="92%" />
</p>

> 수억 원대 인라인 설비(AOI + ICT) 없이, 중소 제조기업이 **PCB 사진 + 담당자 원클릭 확인**만으로 웹에서 바로 쓰고, 쓸수록 정확해지는 AI 품질검사 체계를 만듭니다.

---

## 한눈에 보기

| | |
|---|---|
| **문제** | 중소 제조기업은 고가 검사장비와 전용 AI 도입이 어렵고, 불량 학습 데이터도 부족합니다. |
| **해법** | 팀 외관 검사 엔진(`DINOv2-Reg` 이상탐지 + `YOLO26` 결함 검출, 의심 시 ROI 정밀 검사)과 잠재 결함 검사(DC 실측 전압 ↔ 승인된 정상 범위)를 API로 호출하고, 같은 제품 ID로 종합해 판정은 사람이 확정합니다(팀 통합 기획서 v1.5). |
| **지금 있는 것** | 클릭해 볼 수 있는 **웹 시안 2종**(`demo.html` · 리디자인 `demo2.html`, 8메뉴 · 샘플 이미지 54장), **설계서 2종**(화면·기능 v2.6 / 백엔드 v1.8), 세 브라우저 **화면 검사**(`npm test`)입니다. 실제 서버는 아직 구현 전입니다. |
| **다음 단계** | 엔진 응답 검증 → FastAPI 서버 · SeaweedFS 저장소 · 검사 대기열 구현 → 웹 연동 · GB10 배포 |

## 목차

**써 보기** — [1. 빠른 시작](#1-빠른-시작) · [2. 화면 미리보기](#2-화면-미리보기) · [3. 화면 구성](#3-화면-구성)  
**왜 · 어떻게** — [4. 배경과 해결 과제](#4-배경과-해결-과제) · [5. 아이디어 타당성 검증](#5-아이디어-타당성-검증) · [6. 핵심 아키텍처](#6-핵심-아키텍처)  
**구현 계획** — [7. 백엔드 설계 요약](#7-백엔드-설계-요약) · [8. 기술 스택](#8-기술-스택) · [9. 추진 일정](#9-추진-일정)  
**참고** — [10. 최근 업데이트](#10-최근-업데이트) · [11. 저장소 구조와 문서 보관함](#11-저장소-구조와-문서-보관함) · [12. 팀 구성](#12-팀-구성)

---

## 1. 빠른 시작

설치 없이 브라우저에서 바로 볼 수 있는 [온라인 데모](https://hy040504.github.io/pcb-demo/)가 있습니다 (모든 데이터는 가상). 로컬에서는 단일 HTML 파일 [`demo.html`](./demo.html)을 브라우저(Chrome · Edge)로 열면 됩니다. 리디자인 시안은 [`demo2.html`](https://hy040504.github.io/pcb-demo/demo2.html)입니다.

> [!TIP]
> **화면 검사 돌리기** — `package.json`과 `tests/`는 데모 실행과 무관한 검사 도구(Playwright)입니다.
>
> ```
> npm install
> npx playwright install firefox webkit
> npm test              # 전체(Edge · Firefox · WebKit + 잘림 점검), 하나라도 문제가 있으면 실패
> npm test -- s48       # 이름에 s48이 들어간 검사만
> ```
>
> Edge는 PC에 설치된 것을 쓰고, Edge가 없으면(맥 · 리눅스) 경고 후 Playwright Chromium으로 대신 검사합니다(`npx playwright install chromium` 필요).
>
> **한글 로그가 `?듦낵 臾몄젣 0`처럼 깨질 때(한국어 Windows PowerShell 5.1)** — 검사 로그는 UTF-8인데 PowerShell이 외부 프로그램 출력을 949로 읽어서 생깁니다. `> 파일` · `| Tee-Object` · `Start-Job`으로 로그를 받을 때만 나타납니다. 프로필에 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`를 넣거나(`notepad $PROFILE.CurrentUserAllHosts`), `Start-Job`이면 `-InitializationScript { [Console]::OutputEncoding = [Text.Encoding]::UTF8 }`를 붙이세요. 이미 깨진 로그 파일은 복구되지 않으니 다시 실행해야 합니다.

| 진입 방법 | 예시 | 동작 |
|---|---|---|
| 기본 | `…/demo.html` | **환경별 UI 데모 뷰어** — 데스크톱 · 태블릿 · 스마트폰 · 나란히 보기, 권한(관리자/검사원) · 테마 · 시작 화면 선택 |
| 앱 직접 진입 | `?app=1` | 뷰어 없이 스플래시 → 로그인 → 프리셋별 첫 화면 |
| 해시 지정 | `#login` · `#dashboard` · `#inspect` · `#review` · `#history` · `#stats` · `#data` · `#models` · `#settings` | 해당 화면으로 바로 진입 (스플래시 생략, 기본 관리자 권한) |
| 다크 테마 | 해시에 `-dark` 추가 (예: `#review-dark`) 또는 `?theme=dark` | 다크 테마로 시작 |
| 검사원 권한 | `?role=inspector` | AI 판단 근거 · 모델/PCB/사용자 편집이 잠긴 검사원 화면 |

**시연 순서 추천:** 로그인(`카키스케치 · 관리자`) → `홈`(대시보드) `120 / 108 / 7 / 5` → `PCB 검사`에서 사진 여러 장을 끌어다 놓고 `검사 시작 (N장)` → `검사 관리`에서 정상/불량 확정 → 관리자 `AI 판단 근거`(Heatmap · Mask · Overlay) → `검사 이력` 필터(`demo2.html`은 `CSV 내보내기`도) → 검사원 계정으로 권한 잠금 확인.  
모달은 `Esc` 로 닫을 수 있습니다.

> [!NOTE]
> 시안은 **UI 데모**이고 서버가 없습니다. 시안의 역할 이름은 `검사원/관리자`, 정상/불량 용어를 쓰며, 백엔드 설계서는 기획안 기준으로 `USER/ADMIN`, `PASS/FAIL`을 씁니다. 서버 연동 단계에서 화면 용어를 맞춥니다.

---

## 2. 화면 미리보기

| 대시보드 (SC-01) · 라이트 | 검사 관리 + AI 판단 근거 (SC-03) · 다크 · 관리자 |
|:---:|:---:|
| <img src="./docs/assets/screenshots/02_dashboard_light.png" alt="대시보드" /> | <img src="./docs/assets/screenshots/04_review_overlay_dark.png" alt="검사 관리 Overlay" /> |
| **PCB 검사 (SC-02)** | **PCB·모델 관리 (SC-05)** |
| <img src="./docs/assets/screenshots/03_inspect_light.png" alt="PCB 검사" /> | <img src="./docs/assets/screenshots/06_models_light.png" alt="PCB 모델 관리" /> |
| **검사 이력 (SC-04)** | **환경별 UI 데모 뷰어 (기본 진입)** |
| <img src="./docs/assets/screenshots/05_history_light.png" alt="검사 이력" /> | <img src="./docs/assets/screenshots/09_demo_viewer.png" alt="환경별 UI 데모 뷰어" /> |
| **통계 분석 (SC-07)** | **데이터 관리 (SC-08)** |
| <img src="./docs/assets/screenshots/10_stats_light.png" alt="통계 분석" /> | <img src="./docs/assets/screenshots/11_data_light.png" alt="데이터 관리" /> |

<details>
<summary><b>모바일 화면 (420px · 하단 탭바)과 서버 저장소 파일 창</b></summary>
<br/>
<p align="center">
  <img src="./docs/assets/screenshots/07_mobile_inspect.png" alt="모바일 PCB 검사" width="24%" />
  <img src="./docs/assets/screenshots/08_mobile_review_dark.png" alt="모바일 검사 관리 (다크)" width="24%" />
  <img src="./docs/assets/screenshots/12_filemanager_light.png" alt="서버 저장소 파일 고르기 창" width="48%" />
</p>
</details>

캡처는 `demo.html` 기준이며 2026-11-28 디자인 점검 반영 화면입니다. 파일 목록과 촬영 조건은 [docs/README.md](./docs/README.md#웹-시안-화면-캡처-screenshots)에 있습니다.

> [!WARNING]
> **샘플 이미지 출처**: 데모의 PCB 사진은 공개 데이터셋입니다 — 정상 기판은 **PCB-DSLR**(TU Wien, CC BY 4.0) · **Roboflow `pcb_component_detection_2`**(CC BY 4.0) · **PKU-Market-PCB 원본 기판**, 불량 시연은 **PKU-Market-PCB**(베이징대, 실제 기판 사진에 불량을 **합성**한 데이터셋). 의심 영역 박스는 PKU 정답 위치로 표시한 시연 값이며 실제 AI 결과가 아닙니다. **PKU-Market-PCB는 라이선스가 확인되지 않아 공개 배포 전 확인이 필요합니다.** 출처·라이선스는 [`docs/assets/demo_images/SOURCES.md`](./docs/assets/demo_images/SOURCES.md), 원본 데이터셋 목록은 [`docs/assets/samples/README.md`](./docs/assets/samples/README.md)를 보세요.

---

## 3. 화면 구성

<p align="center"><img src="./docs/assets/illustrations/illust_4_lego_mvp.jpg" alt="모듈형 MVP 전략" width="72%" /></p>

### 웹 콘솔 (8메뉴 + 로그인, 900px 이하는 하단 탭바, `demo.html`은 1280px 이상에서 메뉴 이름 표시)

| 화면 ID | 메뉴 | MVP 핵심 기능 |
|:---:|---|---|
| `SC-00` | 로그인 | 단일 카드, 수요기업 프리셋 4종 (검사원 / 관리자) |
| `SC-01` | 대시보드 | 검사 현황 · 정상/불량 통계 · 검토 대기 현황 |
| `SC-02` | PCB 검사 | PCB 종류 선택 · 사진 여러 장 드래그 앤 드롭/다중 선택 · 일괄 외관 검사 엔진 호출 |
| `SC-03` | 검사 관리 | 검사원 최종 판정 · 판정 사유 · 피드백 (+ 관리자 AI 판단 근거) |
| `SC-04` | 검사 이력 | 결과 조회 · 검색 · 이미지 다운로드 · CSV 내보내기(`demo2.html`만, 지금 걸린 조건 전체) |
| `SC-05` | PCB·모델 관리 | PCB 종류 등록 · 모델 연결 · 모델 버전/임계값 관리 |
| `SC-06` | 시스템 설정 | 카메라 · 저장소(보관 기간 · 저장소 위치 목록 · DB) · 사용자 관리(추가 · 활성 전환, `demo2.html`은 삭제 · 되돌리기도) |
| `SC-07` | 통계 분석 | 기간별 검사 추이(7 · 14일) · 품질 지표 · 통계 CSV (과거 일별 추이는 시연용 합성). 불량 유형 분포는 `demo2.html`에만 있고(실제 이력의 이미지 라벨 집계), `demo.html`은 서버 근거 데이터가 없어 MVP에서 제외 |
| `SC-08` | 데이터 관리 | 데이터 현황 · PCB 종류별 데이터뱅크 업로드(관리자) · CSV 가져오기(컬럼 매핑 시연) · 만료 이미지 정리(관리자) |

사이드바 좌측 하단에는 **시스템 상태**(AI 모델 · 데이터베이스 · 저장소 · 서버)와 **계정 프로필 · 로그아웃** 블록이 있습니다.

**후속 확장 예정:** 촬영 품질 자동 검사·보정, Best Frame 선정, Heatmap·Mask·Overlay 실데이터, 자체 Memory Bank 학습 연결, PCB 종류 자동 인식, 대량 배치 고도화(폴더 감시 · ZIP · 백그라운드 큐).

### 단기간 완성도를 높이는 3가지 개발 기법

<p align="center">
  <img src="./docs/assets/illustrations/strategy_1_four_golden_cases.jpg" alt="4대 골든 시연 케이스" width="32%" />
  <img src="./docs/assets/illustrations/strategy_2_mock_first_pipeline.jpg" alt="Mock-First 병렬 개발" width="32%" />
  <img src="./docs/assets/illustrations/strategy_3_csv_mapper_funnel.jpg" alt="만능 CSV 매퍼" width="32%" />
</p>

- **4대 골든 시연 케이스:** 정상 통과 / 표면 스크래치 가불량 구제 / 배선 단선 + 전압강하 복합 불량 / 외관 정상 + 내부 냉납
- **Mock-First 병렬 개발:** 프론트엔드와 AI 엔진 사이 `JSON API 계약`을 먼저 고정하고 병렬 개발 (백엔드 설계서의 `MockAdapter`)
- **만능 CSV/Excel 칼럼 매퍼:** 어떤 성적서 양식도 드롭다운 매핑만으로 표준 스키마로 변환

---

## 4. 배경과 해결 과제

충청권 반도체 · 전자부품 · PCB 중소 제조기업은 고가 검사장비와 전용 AI 솔루션 도입 부담 때문에 자체 AI 품질검사 체계와 제조 데이터 활용이 어렵습니다.

<p align="center"><img src="./docs/assets/illustrations/illust_1_pcb_concept.jpg" alt="PCB 외관검사와 전기적 검사 비교" width="78%" /></p>

| 현장의 문제 | 해결 방법 |
|---|---|
| **불량 학습 데이터 부족, 미세 · 비정형 불량 미탐** | 수천 장의 불량 라벨이 필요한 지도학습(YOLO) 대신, **정상 PCB 사진만으로 메모리 뱅크를 만드는 `PatchCore` 이상탐지** |
| **외관검사 단독 시 가불량률 15~30%, 내부 결함 미탐** | 외관 AI 판정과 **검사 · 전기 데이터(CSV)**, 담당자 확인을 교차 대조 |
| **장비마다 다른 성적서(CSV/Excel), 데이터 축적 체계 부재** | 표준 스키마로 **칼럼 매핑(정형화)**, 담당자 피드백 시 **정상 메모리 뱅크 · 불량 도감 DB 자동 적재** 후 대시보드 · 엑셀 출력 |

---

## 5. 아이디어 타당성 검증

팀 내부 쟁점을 공개 데이터셋과 국내외 선도기업 사례로 검증했습니다. 상세 내용은 [타당성 분석보고서 (8p)](./docs/02_기획/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf)에 있습니다.

<p align="center">
  <img src="./docs/assets/illustrations/analysis_4_glossary_aoi_ict.jpg" alt="용어 사전 1: AOI vs ICT" width="49%" />
  <img src="./docs/assets/illustrations/analysis_5_glossary_defects_patchcore.jpg" alt="용어 사전 2: PCB 불량과 PatchCore" width="49%" />
</p>

<details>
<summary><b>5-1. 왜 전체 기판 사진이 아니라 PCB 일부(ROI) 사진인가</b></summary>
<br/>
<p align="center"><img src="./docs/assets/illustrations/analysis_1_roi_vs_fullboard.jpg" alt="전체 기판 vs ROI" width="86%" /></p>

- **미세불량 소실 방지:** 비전 AI는 입력을 `224×224` ~ `256×256`으로 축소합니다. 전체 기판을 넣으면 0.1mm 크랙 · 납땜 불량이 0.2픽셀 이하로 뭉개집니다.
- **공개 데이터셋 4종(`DeepPCB` · `PKU-Market-PCB` · `VisA` · `MVTec AD`)** 모두 일부 영역(ROI/패치) 사진으로 구성되며, 과업지시서 `[주요 개발기능 3: ROI 설정 및 전처리]`와 일치합니다.
</details>

<details>
<summary><b>5-2. 외관 + 전기 데이터 결합의 기업 사례와 중소기업용 경량화</b></summary>
<br/>
<p align="center"><img src="./docs/assets/illustrations/analysis_2_enterprise_vs_sme.jpg" alt="대기업 설비 vs 중소기업 웹 MVP" width="86%" /></p>

- 고영테크놀러지 · 세이지리서치 · 코그넥스가 인라인 `AOI + ICT` 설비로 해결하는 **가불량 제거 · 내부 결함 교차 검증**을, **ROI 사진 업로드 + 기존 검사기 CSV 매핑 + 담당자 원클릭 피드백**만으로 웹에서 구현하도록 경량화했습니다.
</details>

<details>
<summary><b>5-3. 쓸수록 정확해지는 듀얼 데이터뱅크</b></summary>
<br/>
<p align="center"><img src="./docs/assets/illustrations/analysis_7_dual_databank_evolution.jpg" alt="듀얼 데이터뱅크 자동 진화" width="86%" /></p>

- **[정상 확정 (가불량 구제)]** → 해당 패치를 `PatchCore` **정상 메모리 뱅크에 즉시 추가** (GPU 재학습 없이 다음 검사부터 동일 가불량 방지)
- **[불량 확정 (유형 선택)]** → 정상 뱅크를 오염시키지 않도록 분리된 **기업 전용 불량 도감 DB**에 라벨과 함께 축적
- 근거 사례: 뉴로클 `Neuro-T` 액티브 러닝, 고영 `KSMART` 자가학습, 세이지리서치 `SAIGE` 순환 학습
- 이 구상은 하위 기획안의 "향후 학습 루프"(사용자 검토에서 정상 학습 후보 선별)와 이어지며, 이번 백엔드 설계 범위에는 포함하지 않았습니다.
</details>

<details>
<summary><b>5-4. 수요기업 4곳과 맞춤 공략 포인트</b></summary>
<br/>
<p align="center"><img src="./docs/assets/illustrations/analysis_6_demand_companies_map.jpg" alt="수요기업 지도" width="86%" /></p>

| 수요기업 | 주요 사업 | MVP 어필 포인트 |
|:---:|---|---|
| **뉴로클** | 딥러닝 비전검사 SW(`Neuro-T`, `Neuro-R`), ROI · 비지도 이상탐지 · 액티브 러닝 | ROI 전처리 + `PatchCore` 히트맵, 듀얼 데이터뱅크 진화 구조 |
| **어보브반도체** | 비메모리(MCU) 설계 · 제조, 외관 품질 + 전기 특성 신뢰성 | 외관 이상 점수와 전기 측정값(CSV)을 한 화면에서 대조해 가불량 구분 |
| **에이아이테크 / 디엘정보기술** | 머신비전 SI, 제조 데이터(MES · 품질관리) 통합 | 이기종 CSV/엑셀 표준 매핑, 불량 통계 대시보드 · 엑셀 리포트 |
</details>

---

## 6. 핵심 아키텍처

### 6-1. 왜 객체탐지(YOLO) 단독이 아니라 이상탐지인가

> [!NOTE]
> **12-01 팀 결정:** 외관 엔진은 팀 통합 기획서 v1.5를 따라 `DINOv2-Reg ViT-B/14` 이상탐지 + `YOLO26` 결함 7종(의심 시 DINOv2 ROI 정밀 검사)입니다. 아래는 초기 기획(PatchCore) 때의 근거로, "정상 사진으로 이상탐지 + 지도학습 검출 보완"이라는 방향은 그대로입니다.

<p align="center"><img src="./docs/assets/illustrations/illust_2_patchcore.jpg" alt="YOLO vs PatchCore" width="78%" /></p>

- **불량 라벨 없이 시작:** 정상 사진의 패치 특징만으로 메모리 뱅크를 만들고, 열지도(Heatmap)와 이상 점수(Anomaly Score)를 산출합니다.
- **3종 모델 비교:** `YOLO11s` · `RT-DETR-L` · `PatchCore`를 동일 조건(정확도 · 미탐률 · 추론속도)에서 비교하고, 현장 도입성과 뱅크 즉시 확장성이 높은 `PatchCore`를 기본 탑재합니다.
- **엔진은 호출만 합니다:** 초기 기획은 공개 PCB용 PatchCore 엔진(`5dawn/industrial-defect-inspection`, VisA `pcb1` 범위에서 학습)을 REST로 호출하는 것이었고, 12-01부터는 팀 외관 검사 엔진(DINOv2-Reg + YOLO26)을 같은 방식(`InferenceAdapter`)으로 호출합니다. 어느 쪽이든 학습한 기판 범위 밖의 실제 기판은 정상도 `FAIL`로 나올 수 있어, 엔진 응답과 정확도는 실제 엔진으로 확인하기 전까지 검증되지 않았습니다.

### 6-2. 과업지시서 6대 기능 기준 4단계 파이프라인

```mermaid
flowchart LR
  subgraph Step1["STEP 1. 데이터 수집 · 정형화"]
    A1["PCB 이미지 업로드"]
    B1["CSV · Excel 검사데이터 업로드"]
    A1 --> M["공통항목 매핑<br/>(제품코드 · 검사일시 · 공정 · 판정 · 불량유형)"]
    B1 --> M
  end
  subgraph Step2["STEP 2. 전처리 · AI 판정"]
    M --> P["전처리 · 품질 게이트<br/>(크기 조정 · 정규화)"]
    P --> C["외관 이상탐지 · 결함 검출<br/>(DINOv2-Reg · YOLO26)"]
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

## 7. 백엔드 설계 요약

상세 내용은 [**백엔드 상세 설계 기획서 v1.8**](./docs/03_설계서/CircuitEye_백엔드_상세설계기획서.pdf)([MD](./docs/03_설계서/CircuitEye_백엔드_상세설계기획서.md) · [명세목록 CSV](./docs/03_설계서/CircuitEye_백엔드_명세목록.csv))에 있습니다. 하위 기획안 `PCB_MVP_Detailed_Plan_v1.0`을 기준으로 하고, MVP 범위 · 외관 엔진은 팀 통합 기획서 v1.5, 저장소(SeaweedFS)와 검사 실행 방식은 팀 결정으로 정했습니다.

### 시스템 구성

```mermaid
flowchart LR
  W["웹 콘솔<br/>(React · Vite)"] -->|HTTP| N["Nginx"]
  N --> A["FastAPI 서버"]
  A --> PG[("PostgreSQL<br/>검사 · 사용자 · 세션")]
  A --> MO[("SeaweedFS (S3 API)<br/>원본 · Heatmap · Anomaly Map")]
  A --> Q["검사 대기열<br/>(동시 1건)"]
  Q --> AD["InferenceAdapter"]
  AD -->|REST| E["외관 검사 엔진<br/>DINOv2-Reg · YOLO26"]
  A -->|REST| PD["잠재 결함 엔진<br/>PRISM · ngspice · Claude"]
```

### 검사 상태

```mermaid
stateDiagram-v2
  [*] --> WAITING: 이미지 접수
  WAITING --> ING: 대기열 순서
  WAITING --> CANCELLED: 취소
  ING --> COMPLETED: 결과 저장(PASS·FAIL 판정)
  ING --> FAILED: 엔진·저장 실패
  ING --> CANCELLED: 취소
  COMPLETED --> [*]
  FAILED --> [*]
  CANCELLED --> [*]
```

`FAIL`은 **이상 의심 판정**이고 `FAILED`는 **검사 실행 자체의 실패**입니다. `FAIL` 판정도 검사 상태는 `COMPLETED`입니다.

### 결정 요약

| 항목 | 결정 |
|---|---|
| **저장소** | **SeaweedFS**(S3 API, 12-01 MinIO 대체) — bucket `pcb-inspections`, 이미지 ID 기반 Object Key, DB에는 Key만 저장 |
| **검사 실행** | 접수하면 대기열에 쌓여 **1건씩 순서대로** 실행(동시 AI 검사 1건). 기획안의 "대기열 없음"에서 바꾼 유일한 점 |
| **판정 · 역할** | `PASS`/`FAIL`, `USER`/`ADMIN`. AI 최초 판정은 불변이고 사용자 검토는 별도 보존 |
| **인증** | argon2id 해시 · DB 세션 쿠키 2시간 · 비밀번호 변경 시 세션 폐기 · CSRF(Origin) 검사 |
| **API** | `/api/...`(버전 접두사 없음), 목록은 `limit`/`offset` 기본 50건, 오류는 `{code, message, request_id}` |
| **입력 제한** | 이미지 10MB 이하, 한 검사에 사진 1장 |
| **전송** | 내부망 HTTP 시연(`Secure` 쿠키 끔). 외부 공개나 웹 카메라가 필요하면 HTTPS로 전환 |
| **개발 순서** | 0단계 엔진 응답 검증 → 1 기반 → 2 마스터 데이터 → 3 접수·대기열 → 4 검토·이력·통계 → 5 통합·배포 |

| 서버 기능 | REST API | DB 테이블 | 보안 규칙 | 인수 기준 |
|:---:|:---:|:---:|:---:|:---:|
| **18** | **23** | **9** | **7** | **10** |

> [!NOTE]
> **서버 설계에서 뺀 시안 기능** — 서버 폴더 파일 관리자, 데이터뱅크 파일 관리, 보관 기간 정리, 임계값 변경, 이력 CSV 내보내기. 기획안에 없어 후속 후보로 분류했으며 시안 화면은 그대로 남아 있습니다.

> [!IMPORTANT]
> **아직 확인하지 않은 것** — 엔진 응답 스키마와 Anomaly Map 확보 방법(엔진 필요), GB10(ARM64)에서 실제로 도는지(장비 필요).
>
> **조사로 확인한 것 (2026-12-01, 출처는 CASE-004 57절)**
> - **MinIO** — 커뮤니티판은 AGPLv3이고 2025-10부터 소스로만 배포, GitHub 저장소는 2026-04-25에 보관(archived) 처리되어 더 이상 유지보수되지 않습니다. **결정(12-01): MinIO 대신 SeaweedFS를 씁니다**(Apache-2.0, 단일 서버 · ARM64 배포본, 최신 4.56 · 2026-11-30, S3 API로만 접근해 교체 가능). 백엔드 설계서 v1.7에 반영. 팀 잠재적 결함 설계서 v1.4 · 통합 기획서 v1.5는 아직 MinIO로 적고 있어 팀에 알려야 합니다.
> - **PKU-Market-PCB** — 원 배포처에 라이선스 표기가 없습니다. **결정(12-01): 데모 웹(시안 화면)에서만 쓰고, 학습 · 기준 데이터 · 실서비스에는 쓰지 않습니다.**
> - **GB10** — NVIDIA는 NGC PyTorch 컨테이너 사용을 안내하며, 일반 PyTorch 설치본은 GB10(sm_121)을 지원하지 않는다는 사용자 보고가 있습니다. 장비가 오면 컨테이너로 외관 엔진(DINOv2-Reg · YOLO26) 추론을 먼저 시험합니다.

---

## 8. 기술 스택

| 구분 | 기술 |
|---|---|
| **Frontend** | 시안: 단일 HTML(`demo.html` · `demo2.html`). 서버 연동 단계: `React` · `TypeScript` · `Vite` (하위 기획안 기준) · `Pretendard` |
| **Backend** | `Python 3.11` · `FastAPI` · `SQLAlchemy 2` · `Alembic` · `Pydantic v2` · `httpx` · `argon2-cffi` |
| **Data** | `PostgreSQL`(검사 · 사용자 · 세션) · `SeaweedFS`(S3 API — 검사 원본 · 결과 파일) |
| **Vision AI** | 팀 외관 검사 엔진(`DINOv2-Reg ViT-B/14` + `YOLO26`, ROI 정밀 검사)을 `InferenceAdapter` 한 곳에서만 REST 호출(개발 중에는 `MockAdapter`), 잠재 결함 엔진(`PRISM` · `ngspice` · `Claude API`)은 메인 서버가 REST 호출 — 팀 통합 기획서 v1.5 |
| **Infra** | `NVIDIA DGX Spark`(GB10, ARM64) 한 대 · `Docker Compose` · `Nginx` · `Git / GitHub` |
| **확장 (후속)** | Heatmap·Mask·Overlay 실데이터, 자체 Memory Bank, 사용자 검토 기반 학습 루프, `Upstage Solar API` · `Anthropic Claude API (MCP)` 등 능동 진단 |
| **UI 리서치 · 도구** | `OriginKit` · `MotionSites` · `React Bits` · `Aceternity UI` · `21st.dev` · `Unicorn Studio` · shadcn MCP (`.mcp.json`, `components.json`) |
| **화면 검사** | `Playwright 1.65.0`(개발용 의존성) · Edge · Firefox · WebKit · `npm test` |

---

## 9. 추진 일정

| 일정 | 단계 | 주요 내용 | 상태 |
|:---:|---|---|:---:|
| 10/13 | 참가신청서 제출 | [과제 2] 지원 및 초기 수행계획 | 완료 |
| 11/02 | 위원회 서면평가 | 종합 80점 (팀 역량 90 / 사용 가능성 85) | 완료 |
| 11/10 ~ 13 | 인터뷰 · 1차 멘토링 | `PatchCore` 이상탐지 · 데이터 융합 방향 설정 | 완료 |
| 11/15 ~ 16 | 상위기획 · 개발전략 | 상위기획안 v1.0, 완전정복 가이드, 실전 개발전략 | 완료 |
| 11/18 | 타당성 검증 · 사전조사 | 8p 분석보고서, 사전조사표 | 완료 |
| 11/18 ~ 20 | **중간점검** · 시안 고도화 | 상세 설계서 v2.2(8메뉴), CircuitEye 웹 MVP 시안 v2.0 | 완료 |
| 11/20 ~ 26 | 2 · 3차 멘토링 · 설계 확정 | 백엔드 설계 v1.2 → v1.6(팀 기획 문서 정렬 · 대시보드·통계 정렬 · 검토 대기로 되돌리기 · 통계 알림 주기 · 사용자 삭제) | 완료 |
| 11/24 ~ 30 | 시안 검수 · 점검 | `demo2.html` 디자인 검수 23건 + 후속, 66개 규칙 디자인 점검, NVDA 낭독 점검, 화면 검사 `npm test` | 완료 |
| 11/30 ~ 12/01 | **최종점검** | MVP 종합평가 · 필수 산출물 3종 제출 (우수 5팀 선발) | 완료 |
| 12/02 ~ 04 | **SoftWave 2026** | 우수팀 기업 현장적용 · 코엑스 A홀 전시 | 목표 |
| 미정 | 서버 구현 · 연동 | 엔진 응답 검증 → FastAPI + SeaweedFS + 검사 대기열 + 외관 · 잠재 결함 엔진 연동 (구현 전) | 예정 |

---

## 10. 최근 업데이트

전체 내역은 [**패치 노트 (CHANGELOG)**](./docs/패치노트_CHANGELOG.md)에 있습니다.

### 2026-11-24 ~ 30 · 시안 디자인 검수 · 점검 · 정리

| 영역 | 내용 |
|---|---|
| **demo2 디자인 검수** | 외부 검수 지적 23건 반영(대비, 검토 화면 하단 고정 판정 바, 폰 카드형 표, 내비게이션, 장식 제거), 이후 후속으로 카드형 알림(토스트) · 알림 창 읽음 · 검사 목록 진행 모션 · 사용자 삭제 · 이력 CSV · 왼쪽 메뉴 너비 조절 · 알림 "모두 읽기" · 태블릿/폰 상단 "CircuitEye" — [CASE-004](./docs/cases/사례-04-demo2-디자인-검수-반영-2026-11-26.md) |
| **demo 작업대 · 다크 모드** | demo2의 의심 위치 작업대를 `demo.html` 검사 관리에 이식, 다크 모드에서 어둡던 글씨 · 알림 색 보정 — [CASE-001](./docs/cases/사례-01-demo-작업대-이식과-다크-모드-가독성-2026-11-24.md) |
| **디자인 점검 (두 시안)** | 66개 규칙 점검으로 280px 가로 넘침 · 대비 미달 · 44px 미만 터치 영역 · 키보드 접근 · 글자 크기와 굵기 단계 정리, 이어서 코드 리뷰 지적 13건과 미적용 제안 8건 반영(간격 4/8, `demo.html` 폰 카드형 표 · 1280px 이상 메뉴 이름 · 대시보드 '검토 시작' 하나만 주 버튼 · 상태 사각 태그와 밑줄 탭) — [DESIGN_AUDIT.md](./DESIGN_AUDIT.md) |
| **안 쓰는 코드 정리** | 화면에서 부르지 않던 함수 · CSS를 지움(`demo.html` 106줄, `demo2.html` 58줄, 화면 변화 없음) |
| **README · PDF** | README 캡처 12장을 지금 화면으로 다시 찍고 목차를 네 묶음으로 재구성. 화면·기능 설계서 · 백엔드 설계서 · 타당성 분석보고서 PDF를 웹 글꼴(Pretendard)로 다시 출력(쪽 수 그대로), PDF 출력 방법 정정 — [docs/README.md](./docs/README.md) |
| **화면 낭독기** | NVDA로 `demo.html`을 읽혀 찾은 문제를 두 시안에 고침: 창을 열면 포커스가 창 안으로 · 창 이름 · 닫으면 연 버튼으로 복귀, 표 행 조작 안내, 붙어 읽히던 숫자 · 상태 구분, 같은 이름 버튼에 건 번호 — [CASE-004 30절](./docs/cases/사례-04-demo2-디자인-검수-반영-2026-11-26.md) |
| **백엔드 설계서 v1.6** | 시안의 사용자 삭제를 서버 설계에 반영 — [CASE-004 45절](./docs/cases/사례-04-demo2-디자인-검수-반영-2026-11-26.md) |
| **설계서 v2.6 · v1.8 (12-01)** | MVP 범위 · 외관 엔진을 팀 통합 기획서 v1.5에 맞춤(외관 `DINOv2-Reg ViT-B/14` 이상탐지 + `YOLO26` 결함 7종 · 정밀 검사 · 잠재 결함 · 종합 판정 · 제품 ID · PDF/CSV) — [CASE-004 60절](./docs/cases/사례-04-demo2-디자인-검수-반영-2026-11-26.md) |
| **설계서 v2.5 · v1.7 (12-01)** | 저장소를 SeaweedFS로 확정, 팀 잠재적 결함 설계서 v1.4 · 통합 기획서 v1.5 기준으로 두 설계서의 잠재적 결함 통합 자리 정렬(`potential_defect_jobs` 삭제 · 개별 제품 ID · 종합 판정 3분리 · API 12개 · PDF/CSV만), 프런트 표기 `React` · `TypeScript` · `Vite`로 통일 — [CASE-004 59절](./docs/cases/사례-04-demo2-디자인-검수-반영-2026-11-26.md) |
| **화면 검사 `npm test`** | 검사 스크립트를 저장소 [`tests/`](./tests/)에 두고 `npm test` 한 번으로 실행(검사 16개). Edge가 없는 PC는 Playwright Chromium으로 대신 검사, 새로 복제한 저장소에서 `npm ci` → `npm test` 통과 — CASE-004 49 ~ 51절 |
| **검증** | Playwright로 두 시안 × 8화면 × 19크기 × 2계정(304화면씩) 잘림 점검 0종, Edge · Firefox · WebKit 회귀 문제 0. 화면 낭독기는 NVDA로 두 시안의 주요 화면 · 알림 확인, 실제 폰 · 태블릿으로는 확인하지 않음 |

<details>
<summary><b>이전 업데이트 — 2026-11-23 백엔드 설계 확정 · 2026-11-20 웹 시안 v2.0</b></summary>

### 2026-11-23 · 백엔드 설계 확정 · 문서 정리

| 영역 | 내용 |
|---|---|
| **백엔드 설계서 v1.5** | 하위 기획안 `PCB_MVP_Detailed_Plan_v1.0`을 기준으로 병합하고, v1.3에서 상위 기획안 v1.1 · 잠재적 결함 하위 설계서 v1.2를 기준 문서에 추가, v1.4에서 대시보드·통계를 팀 기획안 9.9절 기준 `GET /api/dashboard` 하나로 통합(응답 형식 변경, 조회용 View 4개 · `DashboardService` 추가), v1.5에서 시안의 "검토 대기로 되돌리기"(`PUT /api/reviews/{id}`에 `final_judgment: null`)와 "통계 분석 주기 알림"(`/api/stats-reminder`)을 서버 설계에 반영. 저장소는 **MinIO**, 검사는 **대기열에서 1건씩**, 판정 `PASS/FAIL` · 역할 `USER/ADMIN` · DB는 PostgreSQL만 · 이력 목록은 `limit/offset`(기본 50) · 이미지 10MB 이하. 기능 18 · API 23 · 테이블 9 · 보안 규칙 7 |
| **인증** | argon2id 해시 + DB 세션 쿠키(2시간) + 비밀번호 변경 시 세션 폐기 + CSRF(Origin) 검사 |
| **서버 설계에서 뺀 시안 기능** | 서버 폴더 파일 관리자 · 데이터뱅크 파일 관리 · 보관 기간 정리 · 임계값 변경 · 이력 CSV 내보내기 (기획안에 없어 후속 후보로 분류, 시안 화면은 그대로) |
| **문서 정리** | 설계서 5개 파일을 [`docs/03_설계서/`](./docs/03_설계서/)로 이동, 중복이던 `프로토타입_PCB_품질검사_웹MVP.html`을 삭제하고 `demo.html`로 통일 |

### 2026-11-20 · 웹 시안 v2.0

| 영역 | v2.0 변경 내용 |
|---|---|
| **환경별 데모 뷰어** | 시안 기본 화면을 데스크톱/태블릿/스마트폰 기기 프레임 뷰어로 유지 — 실제 웹은 별도 구현 예정 |
| **구조 개편** | 담당자 피드백으로 12화면 → **6메뉴**, 이후 과업지시서 구현결과(예상) 화면을 참고해 **통계 분석 · 데이터 관리를 더한 8메뉴**로 확장 (설계서 v2.2) |
| **AI 연동 방식** | PatchCore **직접 구현 대신 외부 API 호출만**(`InferenceAdapter`), 자체 모델은 `Custom PatchCore (추후 지원)` |
| **권한** | 검사원 / 관리자 분리 — Heatmap · Mask · Overlay(AI 판단 근거)는 **관리자 전용** |
| **서버 저장소 파일 관리자** | PCB 검사에서 팝업으로 서버 저장소 폴더를 탐색하며 이미지·폴더를 **다중 선택**해 대기열에 추가(시안은 가상 폴더) |
| **검증** | 헤드리스 브라우저 스모크 테스트(KPI 120=108+7+5, 판정 불변, 스냅샷, 권한 잠금, 필터·CSV, 모달·테마) 통과 |

</details>

---

## 11. 저장소 구조와 문서 보관함

```
.
├─ demo.html                 웹 MVP 시안 (단일 HTML, 서버 없이 실행)
├─ demo2.html                리디자인 시안 v7 (디자인 검수 반영 · 검토 화면 하단 고정 판정 바, 공개: …/pcb-demo/demo2.html)
├─ DESIGN_AUDIT.md           두 시안 디자인 점검 보고서 (이슈 · 지표 · 제안 적용 기록)
├─ package.json              화면 검사 도구(Playwright)만 개발용으로 고정 — 데모 실행에는 필요 없음
├─ tests/                    화면 검사(npm test): 회귀 · 기능별 · 잘림 점검
├─ README.md
├─ docs/
│  ├─ 00_필독_가이드/          완전정복 입문 가이드 (md · pdf)
│  ├─ 01_공모_서류/            공고문 · 참가신청서 · 평가결과 · 사전조사표(xlsx)
│  ├─ 02_기획/                 상위 기획안 v1.0(구판), 하위 기획안 v1.0(html), 개발전략, 타당성 보고서, UI 디자인 제안서
│  │  └─ 팀_기획문서/          팀 저장소 원본: 상위 기획안 v1.1 · MVP 하위 기획안(md) · 잠재적 결함 하위 설계서 v1.2
│  ├─ 03_설계서/               화면·기능 설계서 v2.6, 백엔드 설계서 v1.8 (md · pdf · 명세목록 csv)
│  │  └─ backend/             백엔드 설계서 생성기 (표 데이터 + 템플릿 → md · csv)
│  ├─ 04_레퍼런스/             UI 개편 시 참고한 화면 캡처
│  ├─ cases/                  코드 패치·디버깅·운영 이슈 사례 기록
│  └─ assets/                 로고 · 화면 캡처 · 일러스트 · 데모 이미지 · PDF 렌더링 원본
└─ CLAUDE_KO.md · CLAUDE_EN.md   작업 지침
```

모든 문서는 [`docs/`](./docs/)에 있고, 읽는 순서는 [docs/README.md](./docs/README.md)에 정리했습니다.

| 구분 | 문서 | 내용 |
|:---:|---|---|
| **웹 시안** | [demo.html](./demo.html) | CircuitEye 인터랙티브 웹 MVP (8메뉴 + 로그인, 검사원/관리자 권한, 라이트/다크, 모바일 반응형) |
| **설계서 1** | [화면기능정의서_및_개발상세기획서.pdf](./docs/03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.pdf) | v2.6 · 화면 8메뉴 · 24기능 · 팀 기획 문서 대응표 · 서버 상태 · 권한 차이 · DB DDL · 외부 API 어댑터 · 확장 로드맵 ([MD](./docs/03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.md)) |
| **설계서 2** | [CircuitEye_백엔드_상세설계기획서.pdf](./docs/03_설계서/CircuitEye_백엔드_상세설계기획서.pdf) | v1.8 · 기능 18 · API 23 · 테이블 9 · SeaweedFS · 검사 대기열 · 인증 · 보안 · 일정 · 인수 기준 ([MD](./docs/03_설계서/CircuitEye_백엔드_상세설계기획서.md) · [명세목록 CSV](./docs/03_설계서/CircuitEye_백엔드_명세목록.csv)) |
| **하위 기획안** | [PCB_MVP_Detailed_Plan_v1.0.html](./docs/02_기획/PCB_MVP_Detailed_Plan_v1.0.html) | 백엔드 설계의 기준이 된 상세 기획안(DB 8테이블 · API · 상태 규칙 · 테스트 27개 · 배포) |
| **패치 노트** | [패치노트_CHANGELOG.md](./docs/패치노트_CHANGELOG.md) | 버전별 변경 · 검증 이력 |
| **필독** | [00_[필독]_PCB_프로젝트_완전정복.pdf](./docs/00_필독_가이드/00_%5B필독%5D_PCB_프로젝트_완전정복.pdf) | 배경 · 용어 · 요구사항 입문 가이드 ([MD](./docs/00_필독_가이드/00_%5B필독%5D_PCB_프로젝트_완전정복.md)) |
| **제안 1** | [실전_개발전략_및_진행추천안.pdf](./docs/02_기획/데이터_없는_상황의_실전_개발전략_및_진행추천안.pdf) | 4대 골든 케이스 · Mock-First · 만능 CSV 매퍼 · 4p ([MD](./docs/02_기획/데이터_없는_상황의_실전_개발전략_및_진행추천안.md)) |
| **제안 2** | [타당성_및_기업사례_분석보고서.pdf](./docs/02_기획/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.pdf) | 과업 해부 · 용어 그림 사전 · 기업 사례 · 듀얼 데이터뱅크 · 8p ([MD](./docs/02_기획/아이디어_타당성_및_관련기업_사례_객관적_분석보고서.md)) |
| **제안 3** | [UI_디자인_개선_제안서.pdf](./docs/02_기획/UI_디자인_개선_제안서.pdf) | 웹 시안 디자인 개선점 18건과 반영 현황 |
| **점검 · 기록** | [DESIGN_AUDIT.md](./DESIGN_AUDIT.md) · [cases/](./docs/cases/README.md) | 두 시안 디자인 점검 보고서 · 작업별 패치 · 디버깅 사례 |

<details>
<summary><b>공모 원본 · 팀 기획 문서 · 행정 서류</b></summary>
<br/>

| 구분 | 문서 | 내용 |
|:---:|---|---|
| 원본 01 | [01_공고문_및_과업지시서(원본).pdf](./docs/01_공모_서류/01_공고문_및_과업지시서%28원본%29.pdf) | 모집 공고 · 과업지시서 (p.9~10 [과제 2]) |
| 원본 02 | [02_참가신청서_카키스케치(10월13일).pdf](./docs/01_공모_서류/02_참가신청서_카키스케치%2810월13일%29.pdf) | 초기 참가신청서 |
| 원본 03 | [03_위원회_평가결과_안내_카키스케치(11월02일).pdf](./docs/01_공모_서류/03_위원회_평가결과_안내_카키스케치%2811월02일%29.pdf) | 서면평가 결과 (종합 80점) |
| 기획 04 | [PCB_상위기획안_v1.1.md](./docs/02_기획/팀_기획문서/PCB_상위기획안_v1.1.md) | **상위 기획안 v1.1 (현행, 팀 저장소 원본)** · 차이점 분석은 [팀_기획문서/README](./docs/02_기획/팀_기획문서/README.md) |
| 기획 04 (구판) | [04_PCB_상위기획안_v1.0(11월15일).md](./docs/02_기획/04_PCB_상위기획안_v1.0%2811월15일%29.md) | 상위 기획안 v1.0 (기록용) |
| 하위 설계 | [PCB_Potential_Defect_Low_Level_Design_v1.2.md](./docs/02_기획/팀_기획문서/PCB_Potential_Defect_Low_Level_Design_v1.2.md) | 잠재적 결함 하위 설계서 v1.2 (팀 저장소 원본, 확장 단계)  |
| 행정 | [사전조사표.xlsx](./docs/01_공모_서류/%28충청ICT%20현장적용%20프로젝트%29%20참가팀%20기타%20유료%20AI%20및%20개발도구%20이용현황%20사전조사표.xlsx) | 유료 AI · 개발도구 이용현황 사전조사표 |

</details>

백엔드 설계서는 표 데이터([`docs/03_설계서/backend/backend_spec_data.mjs`](./docs/03_설계서/backend/backend_spec_data.mjs))와 본문 템플릿에서 생성하므로, 수정은 이 두 파일에서 하고 `node docs/03_설계서/backend/build_backend_spec.mjs`로 md · CSV를 다시 만듭니다. PDF 재생성 방법은 [docs/README.md](./docs/README.md)에 있습니다.

---

## 12. 팀 구성

| 이름 | 소속 | 역할 | 주요 업무 |
|:---:|---|---|---|
| **송재찬** | ㈜케이에스아이 · 컴퓨터공학 | 프로젝트 총괄 · 기술 설계 | 시스템 아키텍처, 데이터 융합 · 확장 진단 설계, 대외 협력 |
| **정희태** | 서원대학교 · 컴퓨터공학 | 비전 AI 모델 · 기획 | ROI 전처리 · `PatchCore` 메모리 뱅크, 3종 모델 검증, PRD |
| **연승현** | 서원대학교 · 컴퓨터공학 | 웹 서비스 · 데이터 연동 | 판정 · 피드백 UI, 대시보드, API · CSV 매핑 · 데이터뱅크 구현 |


<br/>

<div align="center"><sub>CircuitEye · 써킷아이 — KhakiSketch · 2026</sub></div>