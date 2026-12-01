# SERVER · BACKEND DEV SPEC
# CircuitEye — 백엔드 상세 설계 기획서

* **서비스명:** **CircuitEye (써킷아이)** — PCB 외관검사 웹 MVP의 서버(백엔드)
* **버전:** **1.8** · 2026-12-01 (**v1.8: MVP 범위와 외관 엔진을 팀 통합 기획서 v1.5에 맞춤** — 외관 검사 엔진은 팀 엔진(`DINOv2-Reg ViT-B/14` 이상탐지 + `YOLO26` 결함 7종 · DINOv2 ROI 정밀 검사), 잠재 결함 검사 · 종합 판정 · 개별 제품 ID를 MVP 범위로 옮기고 연동 자리를 MVP 기준으로 고침. 상세 테이블 · API 정의는 팀 코드 스키마 확인 뒤 추가) · 1.7 · 2026-12-01 (**v1.7: 저장소를 MinIO에서 SeaweedFS(S3 API)로 바꾸고, 팀 잠재적 결함 하위 설계서 v1.4 · 통합 품질검사 MVP 기획서 v1.5 기준으로 잠재적 결함 통합 자리를 다시 씀** — `potential_defect_jobs` 삭제, 개별 제품 ID · 종합 판정 3분리 · API 12개 · 새 Worker/큐/Polling 없음 · PDF/CSV만 출력, 환경변수 `MINIO_*` → `S3_*`, 팀과 다른 점을 "구현 전에 합의할 항목"에 추가) · 1.6 · 2026-11-30 (웹 MVP 시안 설계서의 서버를 설계. 상세 설계는 하위 기획안 `PCB_MVP_Detailed_Plan_v1.0`을 따르고, 저장소는 MinIO(v1.7에서 SeaweedFS로 변경), 검사는 **대기열 1건씩 처리**로 정함. v1.3: 상위 기획안 v1.1 · 잠재적 결함 하위 설계서 v1.2를 기준 문서에 추가. **v1.4: 대시보드·통계를 팀 하위 기획안 9.9절 기준으로 변경** — `GET /api/dashboard` 하나로 통합(API 23 → 22), 응답을 `inspection_counts` · `ai_counts` · `review_counts` · `daily` · `model_performance`로 바꾸고, 시간대별·불량 유형·TOP 5처럼 서버에 근거 데이터가 없는 항목은 제외, 조회용 View 4개와 `DashboardService` 구조를 추가. **v1.5: 시안의 '검토 대기로 되돌리기'와 '통계 분석 주기 알림'을 서버 설계에 반영** — `PUT /api/reviews/{id}`에 `final_judgment: null`(검토 대기로 되돌리기)과 `REVIEW_NOT_CONFIRMED` 오류를 추가하고, 통계 알림용 `GET·PUT /api/stats-reminder` · `POST /api/stats-reminder/seen`(API 22 → 23), `BE-18`, `app_settings` 테이블, `users.stats_seen_at`을 추가, '뺀 시안 기능' 표에서 두 기능을 삭제. **v1.6 · 2026-11-30: 시안(demo2)의 '사용자 삭제'를 반영** — API #11에 `DELETE /api/users/{id}`(소프트 삭제: `users.deleted_at`, 기록 보존, 세션 폐기, 본인·마지막 관리자 거부)와 삭제 취소(`PATCH {restore}`)를 추가하고 오류 `CANNOT_DELETE_SELF` · `LAST_ADMIN`을 신설. API 개수는 23 그대로)
* **구성 범위:** 서버 기능 `BE-01` ~ `BE-18` · REST API 23(시안 설계서 13개 중 대시보드·통계 2개를 하나로 합친 12 + 신규 11) · DB 테이블 9(기존 5 + 신규 4) · 보안 규칙 7
* **기준 문서:** 팀 기획 문서(GitHub `khakisketch/PCB` `main` `8031f2c`, 보관본 `docs/02_기획/팀_기획문서/`) — 하위 기획안 `PCB_MVP_Detailed_Plan_v1.0`, 상위 기획안 `PCB_상위기획안_v1.1`, 잠재적 결함 하위 설계서 `PCB_Potential_Defect_Low_Level_Design_v1.4`(11-28 ARCH-01~21 합의 반영), 통합 품질검사 MVP 기획서 `PCB_Integrated_Inspection_MVP_Plan_v1.5`(12-01, 팀 코드와 대조한 검토본). 그 밖에 `PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서`(v2.5), 웹 MVP 시안 `demo.html`. MVP 범위와 외관 엔진은 통합 기획서 v1.5(12-01 팀 결정), 그 밖에 팀 문서끼리 다르면 외관 검사의 DB · API는 하위 기획안, 잠재적 결함 · 종합 판정은 통합 기획서 v1.5(v1.5가 바꾼 v1.4 결정 포함)와 하위 설계서 v1.4, 개념 · 원칙 · 확장 방향은 상위 기획안을 따릅니다.
* **수행 팀:** **KHAKISKETCH (카키스케치 — 송재찬 · 정희태 · 연승현)**
* **자료 구분:** 설계 문서입니다. 아래의 **기간 · 성능 수치는 설계 목표(제안값)** 이며 측정 결과가 아닙니다. 참조 코드는 서버 환경에서 테스트하기 전의 참조 구현입니다.
* **시연 환경:** **PostgreSQL**과 **SeaweedFS**(S3 API 객체 저장소)를 사용하고, 검사는 **대기열에서 1건씩** 처리합니다(동시 AI 검사 1건).
* **병합 기준과 결정:** 저장소는 **SeaweedFS**(v1.6까지 MinIO — 커뮤니티판 유지보수 중단으로 12-01 변경), 그 외 상세 설계는 **기획안을 따릅니다.** 기획안과 다른 점은 하나뿐입니다 — 기획안은 "자동 작업 대기열 없음, 두 번째 요청은 409"이지만 이 문서는 **접수한 검사를 대기열에 쌓아 1건씩 처리**합니다(사용자 결정). 인증은 혼합안(argon2id 해시 · DB 세션 2시간 · 비밀번호 변경 시 세션 폐기)입니다.

---

# PART 01. 개요와 설계 원칙

## 1. 문서 사용 안내와 범위

이 문서는 시안(UI 데모)에서 **브라우저 메모리로 흉내 낸 부분을 실제 서버로 옮기기 위한 구현 명세**입니다. 화면·기능 정의는 시안 설계서를 따르고, 여기서는 서버가 책임지는 규칙(검사 접수·대기열, 판정 불변, 파일 저장, 인증·권한, 배포)을 정의합니다.

| 구분 | 이 문서가 정의하는 범위 |
|---|---|
| **서버 기능** | 인증·권한, 검사 접수·대기열(1건씩)·취소·재검사, SeaweedFS 객체 저장, 외관 검사 엔진 어댑터(DINOv2-Reg + YOLO26 · ROI 정밀 검사), 잠재 결함 엔진 연동 · 종합 판정(아래 연동 자리), 검토 확정, 이력·통계, PCB·모델·연결 관리, 감사, 헬스체크 |
| **운영 환경** | GB10 서버 한 대의 Docker Compose(FastAPI · PostgreSQL · SeaweedFS · Nginx · 외관 검사 엔진 · 잠재 결함 엔진). 개발 PC는 같은 구성을 Docker로 실행 |
| **MVP에 포함되나 상세는 다음 판** | **잠재적 결함 검사**(상위 기획안 v1.1 F08 · F09 · E01~E08)와 **종합 판정 · 개별 제품 ID · PDF/CSV 보고서** — 통합 기획서 v1.5에 따라 MVP 범위. 지금은 [연동 자리](#잠재적-결함--종합-판정-연동-자리-mvp--팀-v15)만 정하고, 테이블 · API 상세는 팀 코드 스키마를 확인한 뒤 추가. Claude 호출은 잠재 결함 엔진과 메인 서버의 종합 추천에서만 |
| **제외** | 외관 모델 자체 학습(팀 엔진 사용), 기업 품번 관리, Redis·별도 Worker, 모바일 전용 앱, 품질데이터(CSV/엑셀) 업로드(v1.5: 요구 확인 후) |
| **시안과의 관계** | 시안의 화면·문구·상태 규칙은 그대로 두고, 서버가 같은 규칙을 강제합니다(시안의 클라이언트 측 규칙은 서버 규칙의 사본일 뿐) |

> **핵심 한 문장:** 검사 이미지와 결과 파일은 **SeaweedFS**에 두고 DB에는 Object Key만 기록하며, 사진을 접수하면 **대기열에서 1건씩** 검사합니다.

### 기획안에 없어서 이번 설계에서 뺀 시안 기능 (후속 후보)

기획안을 따르면서 아래 기능은 서버 설계에서 제외했습니다. 이전 판(커밋 `f7cac26` 시점의 설계서)에 상세 설계가 남아 있어 필요할 때 되살릴 수 있습니다. 시안의 해당 화면은 서버 연동이 필요해질 때 다시 정합니다.

| 뺀 기능 | 시안 위치 | 비고 |
|---|---|---|
| 서버 폴더 파일 관리자(폴더 탐색·썸네일·경로 입력), 폴더 일괄 검사 | SC-02 · FN-24 · FN-22 | 입력은 이미지 업로드 1장씩으로 단순화 |
| 데이터뱅크 파일 관리(PCB별 정상 이미지·Memory Bank 업로드) | SC-08 · FN-23 | 기획안에 없음 |
| 큰 파일 청크 업로드·같은 이름 파일의 덮어쓰기/이름 바꾸기 | FN-23 | 검사 이미지는 10MB 이하, SeaweedFS에 ID로 저장해 이름 충돌 없음 |
| 보관 기간 정리·저장소 설정(경로·OS·DB 종류) | SC-06 · FN-21 | 기획안은 보관 정책을 추후 검토로 둠 |
| 임계값 변경 | SC-05 · FN-16 | 기획안은 엔진 임계값 사용, 자동 보정은 추후 |
| 이력 CSV 내보내기 | SC-04 · FN-13 | 기획안에 없음 |
| Linux/Windows 겸용 경로 규칙 | — | 서버 폴더 탐색을 뺐으므로 불필요 |

### 잠재적 결함 · 종합 판정 연동 자리 (MVP · 팀 v1.5)

팀의 잠재적 결함 하위 설계서 v1.4(2026-11-28 ARCH-01~21 합의 반영)와 통합 품질검사 MVP 기획서 v1.5(2026-12-01, 팀 코드와 대조)는 외관 검사 · 잠재적 결함(DC 전압 실측과 ngspice 정상값 비교) · 종합 판정을 한 플랫폼에서 다룹니다. 잠재적 결함 엔진은 메인 서버와 REST로 분리된 별도 서비스이고(ARCH-17, v1.5 기준 포트 8100), 웹은 메인 FastAPI만 부릅니다. 12-01 팀 결정으로 MVP 범위입니다. 아래는 이 설계와 맞물리는 지점이며, 테이블 · API의 상세 정의(DDL · 요청/응답)는 팀 코드의 실제 스키마를 확인한 뒤 이 문서에 추가합니다.

| 통합 지점 | 이 설계에서의 자리 |
|---|---|
| 기준 연결 | v1.4의 기존 `registrations`(PCB 모델 · 리비전) 자리는 이 설계의 `pcbs`입니다. 리비전 컬럼은 통합 때 `pcbs`에 추가할지 결정합니다. 정상 기준은 `potential_defect_registrations`에 버전으로 두고, v1.5에 따라 **기준 승인 때 정상값 · 허용 범위(부품 공차를 넣은 최악 조건 계산)를 계산 · 승인해 검사 때 재사용**합니다. |
| 개별 제품 ID | ARCH-13: 실물 PCB마다 제품 ID를 발급합니다(QR은 확장). 이 설계의 `inspections`에는 제품 ID가 없으므로 통합 때 개별 제품 테이블(제품 ID · `pcb_id` · 리비전 · 생성 시각)을 추가하고 `inspections`에 제품 ID 열(NULL 허용)을 더합니다. |
| 검사 연결 | `potential_defect_test_points` · `_measurements` · `_results`는 검사 ID와 기준 버전에 연결합니다. 외관 판정(`ai_judgment` · `final_judgment`)은 그대로 둡니다. |
| 종합 판정 | 규칙 판정 후보 · Claude 종합 추천 · 검사원 최종 판정을 **따로 저장**하고 변경 이력을 남깁니다(ARCH-14). 필수 근거가 부족하면 자동 PASS 금지, 다른 제품 ID의 결과는 결합하지 않습니다. |
| 신규 테이블 | `potential_defect_registrations` · `_test_points` · `_measurements` · `_results`와 개별 제품 · 종합 판정 영역(v1.4 8.2절). **`potential_defect_jobs`는 만들지 않습니다**(v1.4: 신규 작업 큐 테이블 구현 안 함). 핵심 ID · 수치 · 단위 · 판정 · 시각은 일반 컬럼, 가변 부가 데이터만 JSONB(ARCH-20). 기존 테이블은 제품 ID 열 추가 외에는 바꾸지 않습니다. |
| API | `/api/potential-defects/...` 아래 12개(v1.4 8.3절 — `registrations` 6 · `inspections` 6, 보고서는 `result?format=pdf` · `csv`). 별도 `simulate` · `/jobs` 없음. 공통 규약(오류 형식 · 인증 쿠키 · CSRF · 감사 로그)은 이 설계를 따릅니다. |
| 실행 방식 | 새 Worker · 큐 · Redis · Polling · Callback을 두지 않습니다(ARCH-19). 진행 표시는 기존 SSE를 씁니다(ARCH-21). GPU 작업(외관 엔진 · PRISM · 배선 모델)은 한 번에 하나(ARCH-18)이므로 이 설계의 검사 대기열(동시 1건)과 같은 제한을 쓸지 통합 때 확인합니다. ngspice · Claude 호출 · DB 저장 같은 비GPU 작업은 따로 진행할 수 있고, 사용자가 실측하는 동안 GPU를 잡지 않습니다. |
| 파일 | SeaweedFS 같은 bucket에 별도 접두사(예: `potential-defects/`)로 원본 · 마스크 · 오버레이 · 설계 파일 · Netlist · 시뮬레이션 원본 · 보고서를 둡니다. 덮어쓰지 않고 버전을 남깁니다. 잠재적 결함 엔진의 `PD_DATA_DIR` JSON 저장은 유지하고, 메인 서버가 승인된 결과를 영구 저장합니다(v1.5 7.2절, 동기화 실패 정책은 구현 전 확인). |
| 출력 | 사용자에게 주는 파일은 **PDF · CSV만**입니다. JSON 다운로드는 제공하지 않습니다(ARCH-15). |
| 권한 | 기존 관리자 · 일반 사용자 구분을 재사용합니다(v1.4 11.2절). 회로 정보 · 정상 기준의 승인 · 변경은 `ADMIN`이 합니다. |
| 외부 전송 | 상위 기획안 v1.1: 회로 이미지와 Netlist는 기밀이며 허가 없이 외부 AI(Claude 포함)로 보내지 않습니다. Claude는 확인 방법 · 측정점 · 결함 설명만 돕고 연결 정보 · 허용 범위 · 판정을 바꾸지 않습니다(v1.5 6.3절). |

## 2. 문제와 설계 목표

### 시안에서 서버로 넘어갈 때 달라지는 것

| 항목 | 시안(현재) | 서버(이 문서) |
|---|---|---|
| 검사 | 브라우저 타이머가 점수를 만들어 대기열에서 한 장씩 처리 | 업로드를 SeaweedFS에 저장하고 서버 **대기열**이 엔진을 호출해 1건씩 처리 |
| 파일 | 브라우저 메모리의 샘플 이미지 | SeaweedFS의 원본·결과 파일(Object Key) |
| 권한 | 화면에서 버튼 비활성화 | 서버가 매 요청마다 역할 검증 |
| 판정·검토 | 클라이언트 규칙 | AI 판정 불변, 사용자 검토는 별도 보존 |

### 설계 원칙

1. **AI 최초 판정 불변:** `image_anomaly_score` · `ai_judgment` · `threshold_used` · `model_version_id`는 생성 후 바꾸지 않는다(DB 트리거로도 차단). 사람이 AI 결과를 덮어쓰지 않는다.
2. **불완전 검사는 정상이 아님:** 엔진 실패·타임아웃은 검사를 `FAILED`로 표시하고 판정을 만들지 않으며, 어떤 경우에도 `PASS`로 만들지 않는다. 필수 결과 파일이 저장되지 않으면 `COMPLETED`로 처리하지 않는다.
3. **UI에 의존하지 않는 권한:** 모든 쓰기·관리자 API는 서버가 역할을 다시 검증한다.
4. **외부 의존 격리:** 엔진 호출은 `InferenceAdapter`, 파일 저장은 `ObjectStorage` 한 곳에서만 하고, 장애 시에도 이력 조회·검토는 동작한다.
5. **무거운 일은 비동기로:** 검사는 요청 스레드를 막지 않고 대기열에서 **동시 1건**으로 처리해 엔진과 GPU를 보호한다.
6. **파일은 ID로 저장:** Object Key는 PCB·모델 이름이 아니라 이미지 ID로 만들어 이름이 바뀌어도 영향이 없다. 원본은 덮어쓰지 않는다.
7. **재현 가능한 운영:** 설정은 환경변수, 변경은 마이그레이션, 중요한 행위는 감사 로그로 남긴다.

## 3. 용어

| 용어 | 뜻 |
|---|---|
| **검사 대기열(큐)** | 검사 상태(`WAITING`·`ING`…)를 DB에 저장한 순서 대기 목록. 서버가 1건씩 꺼내 실행한다 |
| **SeaweedFS · Object Key** | S3 API를 제공하는 오픈소스 객체 저장소와 그 안의 파일 주소(예: `originals/2026/11/21/201.jpg`). DB에는 이 주소만 적는다 |
| **InferenceAdapter** | 외관 검사 엔진(DINOv2-Reg + YOLO26) 호출·응답 정규화·헬스체크를 맡는 교체 가능한 어댑터 |
| **AI 판정 / 사용자 판정** | AI 판정(`ai_judgment`)은 엔진 결과, 사용자 판정(`final_judgment`)은 사람이 검토한 결과. 둘 다 `PASS`/`FAIL`이며 각각 보존한다 |
| **`FAIL`과 `FAILED`** | `FAIL`은 검사 **판정**(이상 의심), `FAILED`는 검사 **실행 자체의 실패** |
| **전처리 이미지** | 엔진 입력 형태로 바뀐 사진. 관리자가 확인하는 용도이며 서버 로컬 폴더에 둔다(DB 컬럼 없음) |
| **스냅샷** | 검사 당시의 임계값·모델 버전. 이후 설정이 바뀌어도 기존 검사에는 영향이 없다 |

## 4. 사용자와 권한

| 기능 | 사용자 (`USER`) | 관리자 (`ADMIN`) |
|---|:---:|:---:|
| 이미지 업로드·검사 접수 · 본인 검사 조회·취소·재검사 | ● | ● |
| 검토 확정(최종 판정) | 본인 검토 | ● (다른 사용자의 검토 수정 포함) |
| 이력·대시보드·통계 조회 | ● | ● |
| PCB·모델·PCB↔모델 연결 등록·변경 | 조회 | ● |
| 사용자 관리 · 감사 로그 조회 · 전처리 이미지 열람 | — | ● |
| 대기열 조회 | 본인 검사 | 전체 |

---

## 5. 시스템 구조

### 논리 구성

```
[웹 콘솔(React+Vite 정적 파일)] --HTTP--> [Nginx]
                                            |
                                    [FastAPI 서버 (uvicorn)]
        +------------------+----------------+-----------------+
        |                  |                |                 |
   [인증·RBAC]       [검사 접수]      [검사 대기열]       [검토·이력·통계]
        |                  |          (1건씩 순차 실행)           |
        |                  v                 v                   |
        |          [ObjectStorage]   [InferenceAdapter] --HTTP--> [외관 검사 엔진 REST :7870]
        v                  |                                     (GB10, 내부망)
   [PostgreSQL]      [SeaweedFS: 검사 원본·결과 (내부망 전용)]   [전처리 이미지 폴더(로컬)]
```

### 권고 기술 스택

| 계층 | 기술 | 비고 |
|---|---|---|
| 웹 서버 | `Python 3.11+` · `FastAPI` · `uvicorn` | Docker 컨테이너 |
| 데이터 접근 | `SQLAlchemy 2.x` · `Alembic` · `Pydantic v2` | `PostgreSQL 15+` 전용(개발 PC도 같은 DB) |
| 객체 저장소 | `SeaweedFS`(Apache-2.0, S3 API) · `boto3` 클라이언트 | 검사 원본·Heatmap·Anomaly Map, S3 포트 8333은 내부망 전용. S3 API만 쓰므로 다른 S3 호환 저장소로 바꿀 수 있음 |
| 이미지 검증 | `Pillow` | 매직 바이트 확인, 디코딩 검증, 해상도 기록 |
| 외부 호출 | `httpx` (async) | 타임아웃 60초 · 5xx 2회 재시도 |
| 인증 | `argon2-cffi` · 서버 세션(DB) | 토큰 없이 **세션 쿠키 2시간** |
| 백그라운드 | 프로세스 내 작업 관리자(`InspectionTaskManager`) + DB 검사 상태 대기열 | Redis·별도 Worker 없음, 단일 서버 전제 |
| 관측성 | JSON 로그 · `/healthz` · `/readyz` · Prometheus 호환 `/metrics` | 요청 ID로 추적 |
| 테스트 | `pytest` · `httpx.AsyncClient` · 테스트 전용 PostgreSQL·SeaweedFS | 기획안 T01~T27 기준을 따름 |

### 폴더 구조

```
server/
├─ app/
│  ├─ main.py                 # FastAPI 앱 · 미들웨어(요청 ID, 오류 처리) · 라우터 등록
│  ├─ config.py               # 환경변수(pydantic-settings)
│  ├─ deps.py                 # current_user · require_role · DB 세션
│  ├─ routers/                # auth · inspections · queue · reviews · history · dashboard
│  │                          # · pcbs · models · users · audit · health
│  ├─ services/
│  │  ├─ inspection.py        # 검사 접수 · 판정 · 불변 규칙 · 취소 · 재검사
│  │  ├─ queue.py             # 검사 대기열 · InspectionTaskManager(1건씩)
│  │  ├─ object_storage.py    # SeaweedFS 업로드·다운로드(ObjectStorage 인터페이스)
│  │  ├─ dashboard.py         # DashboardService · View 집계 + 비율 계산(일치율·오경보율·검출률)
│  │  ├─ inference_adapter.py # AppearanceEngineAdapter + MockAdapter
│  │  └─ audit.py
│  ├─ models.py · schemas.py · db.py
│  └─ migrations/             # Alembic
├─ data/preprocessed/         # 관리자용 전처리 이미지(Git 제외)
├─ tests/                     # test_inspections.py · test_queue.py · test_auth.py · test_dashboard.py …
├─ .env.example
└─ pyproject.toml
```

### 배포 구성 — GB10 Docker Compose

| 서비스 | 역할 | 비고 |
|---|---|---|
| `nginx` | 정적 웹 + `/api` 프록시 | 80번 포트(HTTP). 웹과 API를 같은 주소로 두어 CORS 불필요. HTTPS는 후속 |
| `backend` | FastAPI | 내부 8000 |
| `postgres` | PostgreSQL | 내부 5432, 볼륨 분리 |
| `seaweedfs` | 객체 저장소(`weed server -s3` — master · volume · filer · S3를 한 컨테이너로) | 내부 8333(S3), 관리 화면(9333 등)은 관리자용 내부 접근만, ARM64 이미지 사용 |
| `engine` | 외관 검사 엔진 REST(DINOv2-Reg + YOLO26 · ROI 정밀) | 내부 7870, 내부망 전용, Swagger는 관리자 접근만 |
| `pd-engine` | 잠재 결함 엔진 REST(PRISM · 배선 모델 · ngspice · Claude) | 내부 8100(PRISM 8010), API 토큰, 내부망 전용. 컨테이너 구성은 팀 Compose 확인 후 확정 |

운영과 테스트는 Compose 프로젝트 이름과 볼륨을 분리해 테스트가 운영 DB·SeaweedFS·GPU에 영향을 주지 않게 합니다. GB10은 ARM64이므로 엔진·라이브러리 호환을 0단계에서 확인합니다(R-11).

### 프록시 설정 (HTTP 기준)

이미지는 10MB 이하라 업로드 제한은 작게 두되 넉넉한 여유를 줍니다. 검사 진행 SSE가 끊기지 않도록 응답 버퍼링을 끕니다.

```
server {
  listen 80;
  server_name _;
  client_max_body_size 20m;           # 이미지 10MB 상한(앱이 강제)에 여유를 둠
  client_body_timeout 300s;  send_timeout 300s;  keepalive_timeout 300s;
  location /api/ {
    proxy_pass http://backend:8000;
    proxy_http_version 1.1;
    proxy_buffering off;              # SSE 즉시 전달
    proxy_read_timeout 3600s;  proxy_send_timeout 300s;  proxy_connect_timeout 60s;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header Connection "";
  }
  location / { root /usr/share/nginx/html; try_files $uri /index.html; }
}
```

SeaweedFS와 엔진 포트는 프록시로 공개하지 않습니다(SEC-07).

---

# PART 02. 서버 기능 정의

## 1. 기능 목록 (`BE-01` ~ `BE-18`)

| ID | 기능 | 설명 | 핵심 규칙 | 권한 | 관련 화면·기능 | 우선순위 |
|---|---|---|---|---|---|---|
| BE-01 | 인증·세션 | 계정 로그인 · 로그아웃 · 내 정보, 로그인 쿠키(세션) 발급·만료 | 비밀번호 argon2id 해시, 로그인 성공 시 세션 쿠키(httpOnly) 발급 · 유효 2시간(토큰 없음) · 세션은 DB에 저장(서버를 다시 시작해도 유지), 본인 비밀번호 변경·관리자 재설정 시 그 계정의 세션 즉시 폐기, 오류 응답은 계정 존재 여부를 알리지 않음, 요청 횟수 제한·계정 잠금 없음(실패는 감사 로그에 기록) | 공개/전체 | 로그인 · 헤더 | P0 |
| BE-02 | 권한 검증(RBAC) | 모든 쓰기·관리자 API에서 역할(ADMIN/USER) 서버 검증 | FastAPI 의존성 require_role(), UI 숨김에 의존하지 않음 | 전체 | 전 화면 | P0 |
| BE-03 | 검사 접수(큐 등록) | 업로드한 이미지를 SeaweedFS에 원본으로 저장하고 검사를 `WAITING`으로 대기열에 등록 | 이미지 10MB·형식·매직 바이트 검사 후 SeaweedFS `originals/`에 저장, PCB↔모델 연결·모델 상태(ACTIVE) 확인, 한 검사에 사진 1장, 접수하면 대기열에서 순서대로 자동 실행, 재검사는 `previous_inspection_id`로 이전 검사와 연결 | 전체 | SC-02 · FN-05~07 | P0 |
| BE-04 | 검사 대기열(큐) | 대기 중인 검사를 **1건씩 순서대로** 실행(동시 AI 검사 1건), 대기 순번·진행률 조회 | DB의 검사 상태가 곧 대기열(`WAITING`→`ING`→`COMPLETED`/`FAILED`/`CANCELLED`), 등록 순서(FIFO)로 한 건씩 엔진 호출(`MAX_CONCURRENT_INSPECTIONS`=1), 별도 Redis·Worker 없이 FastAPI 내부 작업 관리자 사용, 엔진 호출이 끝나기 전에는 슬롯을 놓지 않음, 서버 재시작 시 남은 `ING`는 `FAILED`로 조정(재검사로 다시 등록)하고 `WAITING`은 이어서 처리, 취소된 검사에 늦게 도착한 결과는 반영하지 않음 | 전체 | SC-02 · FN-22 | P0 |
| BE-05 | InferenceAdapter | 팀 외관 검사 엔진 REST(DINOv2-Reg 이상탐지 + YOLO26 결함 7종, 의심 시 DINOv2 ROI 정밀 검사) 호출, 응답을 공통 형식(image_anomaly_score · ai_judgment · threshold · heatmap · anomaly_map · 결함 박스·유형 · preprocessed_image)으로 정규화, 헬스체크 | 타임아웃 60초 · 5xx 2회 재시도 · 헬스체크 10초 · MockAdapter 전환(환경변수), 엔진 응답 스키마는 개발 0단계에서 먼저 검증 | 내부 | FN-05 · FN-19 | P0 |
| BE-06 | 판정 규칙 | 엔진이 돌려준 점수·판정·임계값을 그대로 기록하고 불변 보존 | image_anomaly_score · ai_judgment · threshold_used · model_version_id 수정 금지(DB 트리거로도 차단), 서버가 임계값을 바꾸거나 점수로 판정을 다시 계산하지 않음(임계값 조정은 추후), 필수 결과 파일이 저장되지 않으면 `COMPLETED`로 처리하지 않음, 점수를 확률이나 0~1 값으로 가정하지 않음 | 내부 | FN-06 | P0 |
| BE-07 | 검토 확정 | 사용자 최종 판정·사유 저장 | 재판정 가능, **확정한 판정을 검토 대기로 되돌릴 수 있음**(`final_judgment`를 NULL로 보내면 `final_judgment` · `reviewed_by` · `reviewed_at`을 비우고 사유(`inspector_note`)는 남김, 완료(`COMPLETED`)한 검사만, AI 정상 자동 확정 건도 가능, 이미 대기인 건은 409 `REVIEW_NOT_CONFIRMED`, 감사 로그에 이전 판정 기록), ai_judgment 불변, 낙관적 잠금(updated_at 비교)으로 동시 수정 충돌 방지 | 전체 | SC-03 · FN-08~09 | P0 |
| BE-08 | 이력 조회 | 기간·PCB·모델·상태·결과·검색어 필터, `limit`/`offset` 목록 | 인덱스 사용, 최신 생성 순 기본 50건, 전체 건수는 `X-Total-Count` 헤더 | 전체 | SC-04 · FN-11~13 | P0 |
| BE-09 | 대시보드·통계 집계 | 검사 상태별 건수 · AI 판정 건수 · 검토 완료·대기 건수 · 일별 PASS/FAIL · 모델별 성능(일치율·오경보율·검출률·평균 AI 소요시간)을 `GET /api/dashboard` 한 곳에서 제공 | `DashboardService`가 DB View의 집계용 건수를 받아 비율을 계산(View는 건수·시간 합계만 제공, 원본 데이터 중복 저장 없음). 기간은 KST이며 검사 **생성일** 기준 코호트(자정 이후 완료돼도 생성일에 반영, 지금 상태로 집계). 일치율 = (AI PASS·사용자 PASS + AI FAIL·사용자 FAIL) ÷ 검토 완료, 오경보율 = AI FAIL·사용자 PASS ÷ 사용자 PASS 전체, 검출률 = AI FAIL·사용자 FAIL ÷ 사용자 FAIL 전체, 평균 AI 소요시간 = `inference_ms` 평균(초). 검토 완료 = `COMPLETED` 중 `final_judgment`가 있는 건(AI 정상 자동 확정 건 포함), 검토 대기 = `COMPLETED` 중 `final_judgment`가 NULL. 분모가 0이면 null. 모든 조회에 날짜·PCB·모델 필터를 적용. 사용자 판정 기반 운영 지표이며 독립 정답이 보장된 검출 성능이 아님. 결과 캐시는 선택(적용하면 60초) | 전체 | SC-01 · SC-07 · FN-20 | P1 |
| BE-10 | PCB·모델·연결 관리 | PCB 등록 · 모델 조회·상태 변경(ACTIVE/DEVELOPING/INACTIVE) · PCB↔모델 연결(다대다) | 검사 가능 여부 = 연결 활성 + 모델 ACTIVE, 같은 쌍 중복 등록은 409, 비활성 연결은 PATCH로 재활성화, 실행 어댑터 매핑이 없는 모델은 활성화하지 않음, 변경은 이후 검사에만 적용, 변경 감사 기록 | 조회 전체/변경 ADMIN | SC-05 · FN-14~16 | P0 |
| BE-11 | 감사 로그 | 로그인 · 판정 변경 · PCB·모델·연결 변경 · 사용자 삭제·삭제 취소 · 취소 이벤트 기록 | 추가 전용 테이블, 사용자 · IP · 요청 ID 포함, 관리자만 조회 | ADMIN | (신규) | P1 |
| BE-12 | 헬스체크·메트릭 | 서버 생존·준비 상태, 외부 API·DB·SeaweedFS 점검, 요청 지표 | /healthz(프로세스) · /readyz(DB·SeaweedFS·어댑터), Prometheus 호환 /metrics(내부망), 대기열 길이 포함 | 공개/내부 | FN-19 | P1 |
| BE-13 | 오류 처리·요청 ID | 표준 오류 응답 · 요청 ID 부여 · 구조화 로그 | `{code, message, request_id}` 형식, 스택 트레이스는 로그에만, 한글 메시지 | 내부 | 전 화면 | P0 |
| BE-14 | 마이그레이션·시드 | Alembic 마이그레이션, 개발·시연용 시드 120건 | 시안과 동일한 시드(PASS 108 · FAIL 7 · 검토 대기 5), 시드 이미지는 SeaweedFS에 적재, PostgreSQL 전용(개발 PC도 같은 DB 사용) | 내부 | 운영 | P0 |
| BE-15 | 백업·복구 | DB 덤프와 SeaweedFS 스냅샷 절차 | PostgreSQL `pg_dump`와 SeaweedFS bucket(S3 동기화 도구, 예: `rclone sync`)을 같은 기준 시점으로 받고 복원 시 Object Key와 파일의 일치를 확인, 전처리 이미지 폴더도 함께 복사 | 내부 | 운영 | P2 |
| BE-16 | 검사 취소·재검사 | 대기·진행 중 검사 취소, 끝난 검사의 재검사 등록 | 정해진 상태 전이만 허용(그 외 `409 INSPECTION_NOT_CANCELLABLE`), 취소와 완료가 동시에 와도 종결 상태는 하나만 확정, 재검사는 `previous_inspection_id`로 이전 검사와 연결하고 원본을 재사용할 수 있음 | 전체(타인 검사는 ADMIN) | SC-02 · SC-03 | P1 |
| BE-17 | 객체 저장소(SeaweedFS) | 검사 원본·Heatmap PNG·Anomaly Map(NPY)을 SeaweedFS에 저장·조회·삭제 | bucket `pcb-inspections`, 날짜 접두사와 이미지 ID로 Object Key 구성(`originals/YYYY/MM/DD/{id}.jpg`, `results/…`), DB에는 Object Key만 저장, 브라우저에는 직접 공개하지 않고 백엔드가 권한 확인 후 전달, `ObjectStorage` 인터페이스 뒤에 두고 S3 API만 사용해 다른 S3 호환 저장소로 교체 가능 | 내부 | 전 화면 | P0 |
| BE-18 | 통계 분석 주기 알림 | 정한 주기(7·14·30일)마다 통계 화면 확인을 알리는 상단 알림의 기준 데이터를 제공 | 주기는 `app_settings`(`stats_reminder_days`, 없으면 알림 끔)에 두고 관리자만 변경, 확인 시각은 사용자별 `users.stats_seen_at`에 저장(통계 화면을 열면 웹이 `POST /api/stats-reminder/seen` 호출, 읽기 `GET`은 값을 바꾸지 않음), 알림 대상 여부(`due`)와 경과 일수는 서버가 KST 날짜 기준으로 계산해 `GET /api/stats-reminder`로 응답, 확인 기록이 없으면 대상으로 봄, 푸시 없이 웹이 알림 창을 열 때 조회, 주기 변경은 감사 로그에 기록 | 조회·확인 전체/주기 변경 ADMIN | SC-01 · SC-06 | P2 |

## 2. 상태와 불변 규칙

### 검사 판정 (PASS / FAIL)

| 상황 | `ai_judgment` | `final_judgment` | 설명 |
|---|---|---|---|
| AI 정상 | `PASS` | `PASS` (자동 확정, `reviewed_by` NULL) | 엔진 판정이 정상 |
| AI 이상 의심 | `FAIL` | NULL (검토 대기) | 엔진 판정이 이상 |
| 사용자 확정 | 불변 | `PASS` 또는 `FAIL` | `PUT /api/reviews/{id}`, 재판정 가능. AI `FAIL`에 사용자 `PASS`는 오경보 후보로 기록 |
| 검토 대기로 되돌림 | 불변 | NULL (`reviewed_by` · `reviewed_at`도 NULL, 사유는 유지) | 같은 `PUT`에 `final_judgment: null`. 완료(`COMPLETED`)한 검사만 되돌릴 수 있고, 이미 대기인 건은 `409 REVIEW_NOT_CONFIRMED`. 되돌리면 대시보드의 검토 완료 · 모델 성능 집계에서 빠지고 검토 대기에 다시 잡힘 |
| 검사 실행 실패 | — | — | 검사 상태가 `FAILED`, 판정 없음(`FAIL` 판정과 다름) |

### 검사 상태와 대기열

| 상태 | 뜻 | 다음 상태 |
|---|---|---|
| `WAITING` | 대기열에서 순서를 기다림 | `ING` · `CANCELLED` |
| `ING` | 지금 엔진으로 검사 중(동시에 1건) | `COMPLETED` · `FAILED` · `CANCELLED` |
| `COMPLETED` | 결과(점수·판정·Heatmap·Anomaly Map)를 모두 저장함. `FAIL` 판정도 `COMPLETED` | 종결(재검사로 새 검사 등록 가능) |
| `FAILED` | 엔진 오류·타임아웃·필수 결과 파일 저장 실패 | 종결(재검사 가능) |
| `CANCELLED` | 사용자가 취소 | 종결 |

| 규칙 | 내용 |
|---|---|
| 순서 | 접수 순서(FIFO), `queued_at` 기준. 한 번에 `ING`는 1건 |
| 허용 외 전이 | 위 표에 없는 변경은 `409 INSPECTION_NOT_CANCELLABLE` |
| 취소·완료 동시 발생 | 상태 전이 검증으로 종결 상태 하나만 확정, 취소된 검사에 늦게 도착한 결과는 버림 |
| 슬롯 | 엔진 호출이 끝나기 전에는 `ING` 슬롯을 놓지 않음 |
| 재시작 | `WAITING`은 DB에 남아 이어서 처리, 남은 `ING`는 `FAILED`로 조정(재검사로 다시 등록) |
| 재검사 | `previous_inspection_id`로 이전 검사와 연결, 원본 이미지를 재사용할 수 있음 |
| 부분 파일 | 필수 결과 파일이 모두 저장된 뒤 한 트랜잭션으로 결과와 `COMPLETED`를 확정, 미완료 부분 파일은 정상 결과로 제공하지 않음 |

### 불변 규칙

1. **AI 최초 판정 불변** — API와 DB(트리거) 양쪽에서 수정 차단.
2. **불완전 검사 정상 처리 금지.**
3. **스냅샷 격리** — 임계값·모델 버전·연결 변경은 이후 검사에만 적용.
4. **외부 의존 격리** — 엔진·SeaweedFS 장애 시 이력·검토·사용자 관리는 계속 동작(`/readyz`만 `503`).
5. **권한 분리** — 관리자 전용 기능은 서버에서도 `ADMIN`만 허용.

---

# PART 03. 성능 설계 (목표 · 측정 후 확정)

| 항목 | 설계 목표 | 수단 |
|---|---|---|
| 이력 조회(50건) | p95 1초 이하 | 인덱스, `limit`/`offset` |
| 검사 접수 응답(10MB 이하 업로드 → SeaweedFS 저장 → `202`) | p95 3초 이하 | 스트리밍 업로드, 검증 후 즉시 응답 |
| 대기열 현황 조회 | p95 500ms 이하 | `WAITING`·`ING` 부분 인덱스 |
| 원본 이미지 보기(10MB 이하) | p95 1초 이하 | SeaweedFS에서 스트리밍 전달, ETag |
| 대기열 50장 | 모의 어댑터 3분 이하. 실제 엔진은 건당 응답 시간 × 50 | 대기열 1건씩 순차 실행 |

기획안은 처리 시간을 p50/p95로 **측정**하고 목표 수치는 측정 뒤에 정한다고 적었습니다. 위 수치는 그 전까지 쓰는 넉넉한 제안값입니다.

### 용어 풀이 — p50 · p95 · p99

이 세 값은 **응답 시간을 재서 합격 여부를 가르는 기준**입니다. `p`는 퍼센타일(백분위수, percentile)의 첫 글자이고, 뒤의 숫자는 "빠른 순서로 줄 세웠을 때 몇 % 지점의 값인가"입니다.

**비유:** 손님 100명이 주문하고 음식을 받기까지 걸린 시간을 빠른 순서로 줄 세웁니다. 50번째 손님의 시간이 p50, 95번째가 p95, 99번째가 p99입니다.

| 값 | 읽는 법 | 의미 | 이 문서에서의 쓰임 |
|---|---|---|---|
| p50 | 중앙값 | 요청의 절반이 이 시간 안에 끝남. 보통 요청의 속도 | 설명용(목표로 쓰지 않음) |
| p95 | 95번째 백분위수 | 100건 중 95건이 이 시간 안에 끝남. 가장 느린 5%는 제외 | **목표값으로 사용** — 위 표의 응답 목표, 인수 기준 AC-05 |
| p99 | 99번째 백분위수 | 100건 중 99건이 이 시간 안에 끝남. 거의 최악의 경우까지 포함 | 설명용(목표로 쓰지 않음). 더 엄격한 기준이 필요할 때 후속으로 사용 |

**왜 평균이 아니라 p값을 쓰나:** 99명이 1분 만에 받고 1명이 1시간을 기다리면 평균은 약 1분 36초라 괜찮아 보이지만, 그 한 명은 크게 불편합니다. 평균은 이런 느린 요청을 숨기고, p95·p99는 느린 쪽 사용자까지 포함해 "대부분의 사용자가 실제로 겪는 속도"를 보여 줍니다. p50은 너무 느슨하고 p99는 가끔 생기는 한 건 때문에 계속 불합격할 수 있어서, 가장 흔히 쓰는 p95를 목표로 골랐습니다.

**p값은 한도가 아닙니다:**
* 환경변수(`.env`)나 서버 설정 값이 **아니며**, 서버 코드가 이 값을 읽어 동작하지도 않습니다.
* 요청을 막거나 속도를 제한하지 않습니다. "이 정도 속도면 쾌적하다"는 **성능 목표**일 뿐입니다.
* 쓰임은 하나입니다. 서버를 만든 뒤 부하 시험으로 실제 응답 시간을 재서 **목표를 달성했는지 판정**하는 합격 기준선입니다. 못 미치면 서버를 개선합니다.

**예 — 이 문서의 목표가 가리키는 것:**
* *이력 조회 p95 1초 이하:* 이력 화면을 100번 열면 95번은 1초 안에 목록이 뜬다.
* *검사 접수 응답 p95 3초 이하:* 사진을 100번 올리면 95번은 3초 안에 "접수되었습니다(대기 순번 N)"라는 응답이 온다. 검사 결과가 나오는 시간이 아니라 **접수 응답의 속도**이며, 속도를 제한하는 값이 아니다.

> 위 수치는 모두 **넉넉하게 잡은 설계 목표(제안값)** 입니다. 측정 조건(서버 사양·동시 접속 수)은 협의 후 확정하고, 측정 뒤에 조입니다.

---

# PART 04. 백엔드 전체 설계

## 1. 계층 구조

* **라우터**(HTTP 입출력·권한 의존성) → **서비스**(업무 규칙·트랜잭션) → **리포지토리/모델**(SQLAlchemy) · **어댑터**(엔진 · SeaweedFS).
* 모든 쓰기는 서비스 계층을 거치며, 한 요청은 한 트랜잭션입니다(검사 저장 + 감사 로그는 같은 트랜잭션).
* 라우터는 얇게 유지하고(검증·직렬화), 판정·상태 전이·권한 같은 규칙은 서비스에만 둡니다.

## 2. 데이터 모델

### 테이블

| 테이블 | 설명 | 주요 컬럼 | 구분 |
|---|---|---|---|
| pcbs | 등록된 PCB 종류 | id, name(UNIQUE, ≤30자), model_id, status, thumb_path | 기존 |
| models | 추론 모델 | id, name, kind(INDUSTRIAL/CUSTOM), enabled, feature_extractor, input_size | 기존 |
| model_versions | 모델 버전 | id, model_id, version, note, is_active, created_at | 기존 |
| inspections | 검사 결과(핵심, 대기열 겸용) | id, pcb_id, model_id, status(WAITING/ING/COMPLETED/FAILED/CANCELLED), previous_inspection_id, original_key, original_filename, heatmap_key, anomaly_map_key, image_anomaly_score, threshold_used, model_version_id, ai_judgment(PASS/FAIL), final_judgment, inspector_note, reviewed_by, reviewed_at, inference_ms, queued_at, started_at, finished_at, error_code, image_sha256, image_w, image_h, created_at, updated_at | 기존+확장 |
| users | 사용자 | id, name, company, role(USER/ADMIN), is_active + 신규: password_hash, last_login_at, stats_seen_at, deleted_at(소프트 삭제 시각, NULL이면 사용 중) | 기존+확장 |
| pcb_models | PCB↔모델 연결(다대다) | id, pcb_id, model_id, is_active, created_at, UNIQUE(pcb_id, model_id) | 신규 |
| audit_logs | 감사 로그(추가 전용) | id, at, actor_id, action, target, detail(JSON), ip, request_id | 신규 |
| app_settings | 서버 설정 값(키-값, 통계 알림 주기 등) | key(PK), value, updated_by, updated_at | 신규 |
| sessions | 로그인 세션(쿠키) | id, user_id, session_hash(쿠키 값의 해시), expires_at(로그인 후 2시간), revoked_at, created_at, ip, user_agent | 신규 |

### 신규·확장 DDL (PostgreSQL 기준 설계용 요약)

```sql
-- PostgreSQL에서는 INTEGER PRIMARY KEY를 GENERATED ALWAYS AS IDENTITY로 바꿔 만든다
-- 검사 결과 확장 (검사 상태가 곧 대기열)
ALTER TABLE inspections ADD COLUMN status TEXT NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('WAITING','ING','COMPLETED','FAILED','CANCELLED'));
ALTER TABLE inspections ADD COLUMN model_id INTEGER REFERENCES models(id);
ALTER TABLE inspections ADD COLUMN previous_inspection_id INTEGER REFERENCES inspections(id);   -- 재검사 연결
ALTER TABLE inspections ADD COLUMN original_key TEXT;                -- SeaweedFS Object Key (originals/…)
ALTER TABLE inspections ADD COLUMN original_filename TEXT;           -- 원래 파일 이름(표시용)
ALTER TABLE inspections ADD COLUMN heatmap_key TEXT;                 -- results/… Heatmap PNG
ALTER TABLE inspections ADD COLUMN anomaly_map_key TEXT;             -- results/… Anomaly Map NPY
ALTER TABLE inspections ADD COLUMN queued_at TIMESTAMP;
ALTER TABLE inspections ADD COLUMN started_at TIMESTAMP;
ALTER TABLE inspections ADD COLUMN finished_at TIMESTAMP;
ALTER TABLE inspections ADD COLUMN error_code TEXT;
ALTER TABLE inspections ADD COLUMN image_sha256 TEXT;
ALTER TABLE inspections ADD COLUMN image_w INTEGER;
ALTER TABLE inspections ADD COLUMN image_h INTEGER;
ALTER TABLE inspections ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;  -- 낙관적 잠금

CREATE TABLE pcb_models (                                           -- PCB↔모델 연결(다대다)
  id INTEGER PRIMARY KEY, pcb_id INTEGER NOT NULL REFERENCES pcbs(id), model_id INTEGER NOT NULL REFERENCES models(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (pcb_id, model_id)
);
CREATE TABLE audit_logs (
  id INTEGER PRIMARY KEY, at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actor_id INTEGER REFERENCES users(id), action TEXT NOT NULL, target TEXT,
  detail TEXT, ip TEXT, request_id TEXT
);
CREATE TABLE app_settings (                                        -- 서버 설정 값(키-값). 예: stats_reminder_days = '7' (행이 없으면 알림 끔)
  key TEXT PRIMARY KEY, value TEXT NOT NULL,
  updated_by INTEGER REFERENCES users(id), updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE users ADD COLUMN stats_seen_at TIMESTAMP;                -- 통계 화면을 마지막으로 연 시각(사용자별)
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
  session_hash TEXT NOT NULL UNIQUE, expires_at TIMESTAMP NOT NULL, revoked_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, ip TEXT, user_agent TEXT
);
CREATE INDEX idx_insp_queue ON inspections(queued_at) WHERE status IN ('WAITING','ING');   -- 대기열 조회
CREATE INDEX idx_audit_at ON audit_logs(at DESC);

-- AI 최초 판정 불변 (PostgreSQL). 값이 한 번 채워진 뒤에는 바꿀 수 없다(검사 중 NULL → 결과 기록은 허용)
CREATE FUNCTION forbid_ai_fields_update() RETURNS trigger AS $$
BEGIN
  IF (OLD.image_anomaly_score IS NOT NULL AND NEW.image_anomaly_score IS DISTINCT FROM OLD.image_anomaly_score)
  OR (OLD.ai_judgment IS NOT NULL AND NEW.ai_judgment IS DISTINCT FROM OLD.ai_judgment)
  OR (OLD.threshold_used IS NOT NULL AND NEW.threshold_used IS DISTINCT FROM OLD.threshold_used)
  OR (OLD.model_version_id IS NOT NULL AND NEW.model_version_id IS DISTINCT FROM OLD.model_version_id) THEN
    RAISE EXCEPTION 'IMMUTABLE_FIELD';
  END IF;
  RETURN NEW;
END $$ LANGUAGE plpgsql;
CREATE TRIGGER trg_insp_immutable BEFORE UPDATE ON inspections
  FOR EACH ROW EXECUTE FUNCTION forbid_ai_fields_update();
```

### 조회용 View와 `DashboardService` (팀 하위 기획안 6.10 · 9.9절 기준)

팀 기획안은 조회와 집계의 기초 자료를 View로 만들고, 비율 계산은 서비스 코드(`DashboardService`)가 맡도록 정합니다. 이 설계도 같은 구조를 따르며, 팀 기획안은 사용자 검토를 별도 테이블로 두지만 여기서는 `inspections`의 `final_judgment` · `reviewed_by` · `reviewed_at`이 같은 역할이라 View를 `inspections` 기준으로 만듭니다. View는 테이블 수에 포함하지 않으며, 원본 데이터를 중복 저장하지 않습니다.

| View | 데이터와 역할 | 쓰는 곳 |
|---|---|---|
| `v_integrated_inspection_lookup` | 검사 ID · PCB · 모델 · 상태 · AI 결과 · 사용자 판정 · 시간 · 이전 검사 · 실패 코드를 한 번에 조회 | `GET /api/inspections` · `GET /api/reviews` |
| `v_daily_inspection_statistics` | KST 생성일 · PCB · 모델별 상태 건수, AI 판정(PASS/FAIL) 건수, 검토 완료·대기 건수 | `GET /api/dashboard`의 `inspection_counts` · `ai_counts` · `review_counts` · `daily` |
| `v_model_performance_statistics` | 모델 · PCB · 날짜별 판정 조합 4종 건수(AI×사용자)와 AI 호출 소요시간 합계·건수 | `model_performance` |
| `v_pending_inspection_reviews` | `COMPLETED`이면서 `final_judgment`가 NULL인 검사 | 검사 관리 `pending` 필터 · 대시보드 검토 대기 카드 |

```sql
-- 날짜는 KST 생성일. 상태·판정·검토 건수만 센다(비율은 DashboardService가 계산)
CREATE VIEW v_daily_inspection_statistics AS
SELECT (i.created_at AT TIME ZONE 'Asia/Seoul')::date AS day, i.pcb_id, i.model_id,
       COUNT(*)                                          AS total,
       COUNT(*) FILTER (WHERE i.status = 'WAITING')      AS waiting,
       COUNT(*) FILTER (WHERE i.status = 'ING')          AS ing,
       COUNT(*) FILTER (WHERE i.status = 'COMPLETED')    AS completed,
       COUNT(*) FILTER (WHERE i.status = 'FAILED')       AS failed,
       COUNT(*) FILTER (WHERE i.status = 'CANCELLED')    AS cancelled,
       COUNT(*) FILTER (WHERE i.status = 'COMPLETED' AND i.ai_judgment = 'PASS') AS ai_pass,
       COUNT(*) FILTER (WHERE i.status = 'COMPLETED' AND i.ai_judgment = 'FAIL') AS ai_fail,
       COUNT(*) FILTER (WHERE i.status = 'COMPLETED' AND i.final_judgment IS NOT NULL) AS reviewed,
       COUNT(*) FILTER (WHERE i.status = 'COMPLETED' AND i.final_judgment IS NULL)     AS pending
FROM inspections i GROUP BY 1, 2, 3;

CREATE VIEW v_model_performance_statistics AS
SELECT (i.created_at AT TIME ZONE 'Asia/Seoul')::date AS day, i.pcb_id, i.model_id,
       COUNT(*) FILTER (WHERE i.ai_judgment = 'PASS' AND i.final_judgment = 'PASS') AS pass_pass,
       COUNT(*) FILTER (WHERE i.ai_judgment = 'FAIL' AND i.final_judgment = 'PASS') AS fail_pass,
       COUNT(*) FILTER (WHERE i.ai_judgment = 'PASS' AND i.final_judgment = 'FAIL') AS pass_fail,
       COUNT(*) FILTER (WHERE i.ai_judgment = 'FAIL' AND i.final_judgment = 'FAIL') AS fail_fail,
       COALESCE(SUM(i.inference_ms), 0) AS inference_ms_sum, COUNT(i.inference_ms) AS inference_cnt
FROM inspections i WHERE i.status = 'COMPLETED' GROUP BY 1, 2, 3;

CREATE VIEW v_pending_inspection_reviews AS
SELECT * FROM inspections WHERE status = 'COMPLETED' AND final_judgment IS NULL;
-- v_integrated_inspection_lookup: inspections + pcbs + models + users(reviewed_by) JOIN (열 목록은 구현 때 확정)
```

`DashboardService`의 함수는 팀 기획안과 같게 `get_dashboard(filters) → DashboardData`, `calculate_statistics(counts)`, `calculate_model_performance(review_counts, times)`로 둡니다. 날짜가 비어 있으면 KST 오늘, `start_date` > `end_date`이면 `422`, 기간 길이 상한은 구현 때 정합니다. 검사 이력 조회(`GET /api/inspections`)와 같은 필터 조건을 쓰므로 대시보드 숫자와 이력 건수가 서로 맞아야 합니다(AC-10).

**집계 예시(가상 데이터):** 검토 완료 112건의 판정 조합이 AI PASS·사용자 PASS 99, AI FAIL·사용자 PASS 3, AI PASS·사용자 FAIL 1, AI FAIL·사용자 FAIL 9이면 일치율 `(99+9)/112`=96.4%, 오경보율 `3/(99+3)`=2.9%, 검출률 `9/(1+9)`=90.0%입니다(팀 하위 기획안 9.9절의 예시와 같은 값).

### 파일 저장 규칙 (SeaweedFS)

| 대상 | 저장 위치 | DB에 적는 것 |
|---|---|---|
| 검사 원본 | SeaweedFS bucket `pcb-inspections` · `originals/YYYY/MM/DD/{이미지 ID}.{확장자}` | `inspections.original_key`, 원래 이름은 `original_filename` |
| 결과 파일 | SeaweedFS `results/…` — Heatmap PNG, Anomaly Map NPY | `heatmap_key`, `anomaly_map_key` |
| 전처리 이미지(관리자용) | 서버 로컬 `data/preprocessed/` | 없음(DB 컬럼을 두지 않음) |

* Object Key는 PCB·모델 이름이 아니라 **이미지 ID**로 만들어 이름이 바뀌어도 영향이 없습니다. 날짜는 KST 기준입니다.
* 원본은 덮어쓰지 않고, 다른 검사가 함께 쓰는 Object Key는 삭제하지 않습니다.
* 필수 결과 파일이 모두 저장된 뒤 DB 트랜잭션으로 결과와 완료 상태를 확정합니다. 운영 중 생긴 고아 파일은 기록하고 관리자 확인 뒤 별도로 정리합니다.
* SeaweedFS는 `ObjectStorage` 인터페이스 뒤에 두어 필요하면 다른 저장소로 바꿀 수 있고, 브라우저에는 직접 공개하지 않습니다(SEC-07). 이미지는 백엔드가 권한 확인 뒤 전달합니다.

## 3. REST API 전체 목록 (23개)

시안 설계서의 API 13개 중 대시보드(`/api/dashboard/summary`)와 통계(`/api/stats/summary`) 2개는 팀 기획안(9.9절)처럼 `GET /api/dashboard` 하나로 합쳐 12개로 하고, 백엔드 운영에 필요한 신규 11개(대기열·SSE·인증 3개·감사·헬스체크·취소·재검사·PCB↔모델 연결·통계 알림 주기)를 더했습니다. 경로는 `/api/...`이며 `/v1` 접두사는 쓰지 않습니다. 팀 기획안은 필터 이름을 `pcb_registration_id` · `ai_model_id`로 쓰는데, 이 설계의 테이블 이름에 맞춰 `pcb_id` · `model_id`로 적었습니다(의미 동일).

| # | 메서드·경로 | 설명 | 요청(주요 파라미터) | 성공 응답 | 주요 오류 | 권한 | 화면 | 구분 |
|---|---|---|---|---|---|---|---|---|
| 1 | GET /api/dashboard | 대시보드·통계 집계 한 곳(팀 하위 기획안 9.9절). 기본 범위는 KST 오늘이고, 기간을 주면 그 기간에 **생성된** 검사를 집계. 비율은 %(소수 1자리), 분모가 0이면 null | pcb_id, model_id, start_date, end_date(모두 선택, 날짜는 KST) | 200 {inspection_counts{total, waiting, ing, completed, failed, cancelled}, ai_counts{pass, fail}, review_counts{completed, pending}, daily[{date, pass, fail}], model_performance[{model_id, model_name, review_count, agreement_rate, false_alarm_rate, defect_detection_rate, avg_ai_seconds}]} | 401 · 422(날짜 형식·범위 오류) | 전체 | SC-01 · SC-07 | 기존(응답 형식을 팀 기획안에 맞춰 변경, 통계 API와 통합) |
| 2 | POST /api/inspections | 검사 접수: 업로드한 이미지를 SeaweedFS에 저장하고 대기열에 등록 | multipart: image(≤10MB), pcb_id, model_id(선택), previous_inspection_id(재검사 시) | 202 {id, status:"WAITING", queue_position} | 404 PCB_NOT_FOUND · 409 PCB_MODEL_NOT_LINKED · 409 PCB_DISABLED · 413 FILE_TOO_LARGE · 415 NOT_AN_IMAGE · 503 OBJECT_STORAGE_UNAVAILABLE | 전체 | SC-02 | 기존(대기열 방식으로 변경) |
| 3 | GET /api/inspections | 이력 조회 | period, pcb, model, status, result, q, limit(기본 50, 최대 500), offset | 200 [검사 배열, 최신 생성 순] + 헤더 X-Total-Count | 401 · 422 | 전체 | SC-04 | 기존 |
| 4 | GET /api/inspections/{id} | 상세(스냅샷 포함) | id | 200 {…, threshold_used, model_version, final_judgment} | 404 | 전체 | M-01 | 기존 |
| 5 | GET /api/inspections/{id}/image | 원본 이미지 다운로드(SeaweedFS 객체를 백엔드가 전달) | id | 200 image/*(Content-Disposition: INS-######.확장자) | 404 | 전체 | M-01 | 기존 |
| 6 | GET /api/reviews | 검사 관리 목록(검색·필터) | filter(all/pending/done/pass/fail), q, limit(기본 50), offset | 200 {items[], counts{}, total} | 401 · 422 | 전체 | SC-03 | 기존 |
| 7 | PUT /api/reviews/{id} | 최종 판정·사유 저장 | {final_judgment(PASS·FAIL·null), note, updated_at} — null이면 검토 대기로 되돌림 | 200 {id, final_judgment, reviewed_at}(되돌리면 둘 다 null) | 404 · 409 REVIEW_CONFLICT · 409 REVIEW_NOT_CONFIRMED · 422 | 전체 | SC-03 | 기존(null로 검토 대기 되돌리기 추가) |
| 8 | GET /api/inspections/{id}/evidence | AI 판단 근거(Heatmap PNG · Anomaly Map NPY) | id, kind(heatmap·anomaly_map) | 200 image/png 또는 application/octet-stream(NPY) | 403 · 404 · 501 EVIDENCE_NOT_SUPPORTED | ADMIN | SC-03 | 기존 |
| 9 | GET·POST /api/pcbs | PCB 목록·등록 | POST {name(≤30자), model_id} | 200 / 201 | 403 · 409 PCB_DUPLICATE · 422 | 조회 전체/등록 ADMIN | SC-05 | 기존 |
| 10 | GET /api/models · PATCH /api/models/{id}/status | 모델 조회 · 상태 변경(ACTIVE · DEVELOPING · INACTIVE) | PATCH {status} | 200 | 403 · 404 · 409 ADAPTER_NOT_MAPPED | 조회 전체/전환 ADMIN | SC-05 | 기존(항목 변경) |
| 11 | GET·POST·PATCH·DELETE /api/users | 사용자 조회·추가·활성 전환·비밀번호 변경·재설정(그 계정의 세션 즉시 폐기)·삭제·삭제 취소. 삭제는 소프트 삭제(`deleted_at` 기록): 목록·로그인에서 빠지고 그 계정의 세션을 즉시 폐기하지만, 그 계정이 만든 검사·판정·감사 기록과 표시 이름은 남음. 삭제된 계정의 이름은 다시 쓸 수 없음(409). 본인 계정과 마지막 활성 관리자는 삭제 불가 | POST {name, company, role(USER·ADMIN), password} · PATCH {is_active?, password?, restore?(삭제 취소)} · DELETE /api/users/{id}(본문 없음) | 200 / 201 / 204(DELETE) | 403 · 404 · 409 · 409 CANNOT_DELETE_SELF · 409 LAST_ADMIN · 422 | 조회 전체/변경·삭제 ADMIN(본인 비밀번호 변경은 본인) | SC-06 | 기존(v1.6 삭제·삭제 취소 추가) |
| 12 | GET /api/health/inference | 외관 검사 엔진 헬스체크 | — | 200 {online, latency_ms, checked_at} | —(실패도 200 online=false) | 전체 | 헤더 · M-04 | 기존 |
| 13 | GET /api/queue | 검사 대기열 현황: 진행 중 1건 · 대기 목록(순번) · 완료·실패 수 | limit, offset | 200 {running, waiting[{id, position}], done, failed, total} | 401 | 전체(본인 검사 · ADMIN은 전체) | SC-02 | 신규 |
| 14 | GET /api/inspections/{id}/events | 검사 진행 이벤트 SSE(대기 순번·ING·완료·실패·취소, 재접속하면 DB 상태로 복구) | Last-Event-ID | 200 text/event-stream | 404 | 전체 | SC-02 | 신규(선택) |
| 15 | POST /api/auth/login | 로그인 | {name, password} | 200 {user} + 세션 쿠키(Set-Cookie, 2시간) | 401 AUTH_FAILED | 공개 | 로그인 | 신규 |
| 16 | POST /api/auth/logout | 로그아웃(서버의 세션 폐기 + 쿠키 삭제) | — | 204 | — | 전체 | 헤더 | 신규 |
| 17 | GET /api/auth/me | 내 정보·역할 | — | 200 {id, name, role} | 401 | 전체 | 헤더 | 신규 |
| 18 | GET /api/audit-logs | 감사 로그 조회 | from, to, actor, action, limit(기본 50), offset | 200 [로그 배열] + 헤더 X-Total-Count | 403 | ADMIN | SC-06 | 신규 |
| 19 | GET /healthz · /readyz | 프로세스 생존 · 준비 상태(DB·SeaweedFS·어댑터) | — | 200 {status, checks{}} | 503 | 공개(내부망) | 운영 | 신규 |
| 20 | POST /api/inspections/{id}/cancel | 대기·진행 중 검사 취소 | id | 200 {id, status:"CANCELLED"} | 403 · 404 · 409 INSPECTION_NOT_CANCELLABLE | 전체(본인 · ADMIN은 전체) | SC-02 | 신규 |
| 21 | POST /api/inspections/{id}/retest | 끝난 검사(완료·실패·취소)를 새 검사로 다시 등록(이전 검사와 연결, 원본 재사용 가능) | id, reuse_original(기본 true) | 202 {id, previous_inspection_id, status:"WAITING"} | 404 · 409 PCB_MODEL_NOT_LINKED | 전체 | SC-03 | 신규 |
| 22 | GET·POST·PATCH /api/pcb-models | PCB↔모델 연결 조회·등록·활성 전환 | POST {pcb_id, model_id} · PATCH {is_active} | 200 / 201 | 403 · 409 LINK_DUPLICATE · 422 | 조회 전체/변경 ADMIN | SC-05 | 신규 |
| 23 | GET·PUT /api/stats-reminder · POST /api/stats-reminder/seen | 통계 분석 주기 알림: 현재 설정·대상 여부 조회, 주기 변경, 통계 화면 확인 기록 | PUT {every_days(7·14·30·null=끔)} · POST는 본문 없음 | 200 {every_days, last_seen_at, days_since, due} · POST 204 | 403 · 422 | 조회·확인 전체/PUT ADMIN | SC-01 · SC-06 | 신규 |

## 4. API 공통 규약

| 항목 | 규약 |
|---|---|
| 형식 | JSON(UTF-8) · 시각은 ISO 8601(저장은 KST 기준) · 이미지 업로드는 `multipart/form-data` |
| 인증 | 로그인 때 받은 **세션 쿠키**를 브라우저가 자동으로 보냄. 웹과 API를 같은 주소로 두면 CORS 설정이 필요 없음. 토큰·`Authorization` 헤더 없음 |
| 오류 | `{code, message, request_id}` + 아래 오류 코드 표. 메시지는 한국어, 스택 트레이스는 응답에 넣지 않음. 인증 오류는 계정 존재 여부를 알리지 않음 |
| 목록 | 이력·검토·감사: `limit`(기본 50, 최대 500)/`offset`, 최신 생성 순, 응답은 JSON 배열이며 전체 건수는 헤더 `X-Total-Count` |
| 요청 ID | 모든 응답 헤더 `X-Request-ID`, 로그·감사에 같은 값 기록 |
| 상태 변경 | 검토 확정과 검토 대기로 되돌리기는 `updated_at`을 함께 보내 서로 덮어쓰지 않게 하고(낙관적 잠금), 충돌은 `409 REVIEW_CONFLICT` |
| 제한 | **요청 횟수 제한(rate limit)과 로그인 제한은 두지 않음.** 서버 보호는 이미지 10MB 상한과 **AI 검사 동시 1건**으로만 함 |

### 오류 코드

| 코드 | HTTP | 의미 | 조치 |
|---|---|---|---|
| CSRF_REJECTED | 403 | 허용되지 않은 출처의 변경 요청 | 허용된 웹 주소에서 요청 |
| AUTH_REQUIRED | 401 | 로그인이 필요하거나 로그인 쿠키가 만료됨(2시간) | 다시 로그인 |
| AUTH_FAILED | 401 | 이름 또는 비밀번호 불일치 | 재입력(횟수 제한 없음, 실패는 감사 로그에 기록) |
| FORBIDDEN | 403 | 역할 권한 부족(서버 검증) | 관리자 문의 |
| VALIDATION_ERROR | 422 | 요청 값 형식 오류 | 메시지의 필드 수정 |
| NOT_AN_IMAGE | 415 | 허용 이미지(PNG·JPG·BMP·WebP)가 아니거나 내용이 위조됨 | 이미지 파일 사용 |
| FILE_TOO_LARGE | 413 | 이미지가 상한(기본 10MB)을 넘음 | 파일 축소 |
| PCB_NOT_FOUND | 404 | 등록되지 않은 PCB 종류 | PCB 종류 선택 확인 |
| PCB_DISABLED | 409 | 검사 불가 상태의 PCB 종류 | 관리자가 상태 변경 |
| INSPECTION_NOT_FOUND | 404 | 없는 검사 번호 | — |
| REVIEW_CONFLICT | 409 | 다른 사용자가 먼저 수정함(updated_at 불일치) | 새로고침 후 재판정 |
| REVIEW_NOT_CONFIRMED | 409 | 확정하지 않은(검토 대기) 건을 검토 대기로 되돌리려 함 | 새로고침 후 상태 확인 |
| INFERENCE_UNAVAILABLE | 502 | 외관 검사 엔진 장애·타임아웃(대기열 검사는 `FAILED`로 표시하고 판정을 만들지 않음) | 재검사로 다시 등록 |
| PCB_MODEL_NOT_LINKED | 409 | PCB와 모델이 연결되지 않았거나 연결·모델이 비활성 | 관리자가 PCB↔모델 연결 확인 |
| INSPECTION_NOT_CANCELLABLE | 409 | 이미 끝났거나 허용되지 않는 상태 전이 | 새로고침 후 상태 확인 |
| LINK_DUPLICATE | 409 | 같은 PCB↔모델 연결이 이미 있음 | 기존 연결을 PATCH로 재활성화 |
| OBJECT_STORAGE_UNAVAILABLE | 503 | SeaweedFS에 접근할 수 없거나 저장 실패 | 운영자 점검(헬스체크 실패) |
| CANNOT_DELETE_SELF | 409 | 관리자가 자기 계정을 삭제하려 함 | 다른 관리자에게 요청 |
| LAST_ADMIN | 409 | 남은 활성 관리자가 한 명뿐인데 그 계정을 삭제하려 함 | 다른 관리자를 먼저 추가 |
| ADAPTER_NOT_MAPPED | 409 | 실행 어댑터 매핑이 없는 모델을 ACTIVE로 바꾸려 함 | 초기 데이터 설정에서 모델과 어댑터를 연결 |

## 5. 검사 대기열(큐) 설계

> **기획안과 다른 점:** 기획안 10장은 "자동 작업 대기열은 만들지 않고 두 번째 요청은 409"로 했지만, 이 문서는 **접수한 검사를 대기열에 쌓아 1건씩 처리**합니다(사용자 결정). 동시 AI 검사 1건, Redis·별도 Worker 없음(FastAPI 내부 `InspectionTaskManager`)은 기획안 그대로입니다.

1. **접수** — `POST /api/inspections`가 이미지 형식·10MB·매직 바이트를 확인하고, PCB↔모델 연결과 모델 상태를 확인한 뒤, SeaweedFS `originals/`에 저장하고 `inspections`에 `status=WAITING`, `queued_at`을 기록하고 `202`로 응답합니다. 접수만 하면 순서대로 자동 검사하므로 별도 실행 버튼이 없습니다(한 검사에 사진 1장).
2. **실행** — 작업 관리자가 `WAITING`을 `queued_at` 순으로 1건 가져와 `ING`로 바꾸고 엔진을 호출합니다. 여러 프로세스에서도 중복 실행되지 않도록 `SELECT … FOR UPDATE SKIP LOCKED`로 가져옵니다. 동시 실행 수는 `MAX_CONCURRENT_INSPECTIONS`(기본 **1**)입니다. 엔진 호출이 끝나기 전에는 슬롯을 놓지 않습니다.
3. **완료** — 점수·판정과 Heatmap·Anomaly Map(SeaweedFS `results/`)을 모두 저장한 뒤 **한 트랜잭션**으로 `COMPLETED`로 바꿉니다. 필수 결과 파일 저장에 실패하면 `COMPLETED`가 아니라 `FAILED`입니다. `FAIL` 판정은 `final_judgment = NULL`로 검토 대기에, `PASS`는 자동 확정됩니다.
4. **실패** — 엔진 오류·타임아웃(어댑터 안에서 5xx 2회 재시도 후)은 검사를 `FAILED`로 표시하고 **판정을 만들지 않습니다.** 사용자가 재검사(`POST /api/inspections/{id}/retest`)로 다시 등록합니다.
5. **취소** — `WAITING`은 즉시 `CANCELLED`. `ING`는 취소를 표시해 두고, 엔진 호출이 끝난 뒤 결과를 버리며 `CANCELLED`로 확정합니다(그때까지 슬롯 유지).
6. **재시작** — 서버가 다시 켜지면 남은 `ING`는 `FAILED`로 조정하고(기획안 방식, 사용자가 재검사), `WAITING`은 DB에 남아 이어서 처리합니다.
7. **진행 표시** — 화면은 `GET /api/queue`를 2초 간격으로 조회하거나 `GET /api/inspections/{id}/events`(SSE, 재접속하면 DB 상태로 복구)로 대기 순번과 상태를 갱신합니다.
8. **부하** — 엔진에는 항상 1건만 보내므로 부하가 낮습니다. 엔진 부하를 측정한 뒤 `MAX_CONCURRENT_INSPECTIONS`를 올릴 수 있습니다(올리기 전에 순서·취소 규칙을 다시 점검).
9. **접수 상한** — 대기열이 `QUEUE_MAX_WAITING`(기본 5000)을 넘으면 접수를 `503`으로 막습니다(넉넉한 안전망).

## 6. `InferenceAdapter`

```python
class InferenceAdapter(Protocol):
    async def predict(self, image: bytes, model_key: str) -> InferenceResult: ...   # image_anomaly_score · ai_judgment · threshold · heatmap · anomaly_map · preprocessed_image
    async def health(self) -> tuple[bool, int]: ...                                 # (online, latency_ms)

class AppearanceEngineAdapter:   # INFERENCE_MODE=external — httpx · 타임아웃 60초 · 5xx 2회 재시도 · 실패 시 InferenceError(판정 만들지 않음)
class MockAdapter:        # INFERENCE_MODE=mock — 시드 점수 순환(시안과 동일), 개발·시연·장애 시 즉시 전환
```

| 항목 | 내용 |
|---|---|
| 호출 | `POST {INFERENCE_API_URL}/predict/anomaly?category=pcb1`(이미지, 엔진 한도 10MB)과 `GET /health`. 응답 스키마와 Anomaly Map 확보 방법(엔진 소스 수정 필요 여부)은 개발 0단계에서 검증하고, 형식 변환은 어댑터 안에서만 수정 |
| 점수 | 점수를 확률이나 0~1 값으로 가정하지 않고 받은 값을 그대로 저장. 색상 Heatmap에서 점수를 역으로 추정하지 않음 |
| 오류 | 타임아웃·5xx·형식 오류 → `InferenceError` → 검사 `FAILED`, 판정 없음 |
| 매핑 | 모델 ID와 실제 실행 어댑터의 연결은 서버 설정에서 관리하고, 매핑이 없는 모델은 활성화하지 않음(`409 ADAPTER_NOT_MAPPED`) |
| 헬스체크 | 10초 타임아웃, 결과는 `GET /api/health/inference`와 `/readyz`에 반영(실패해도 `online=false`로 200) |
| 적용 범위 | 공개 모델(pcb1)은 학습 범위 밖의 실제 기판에서 정상도 `FAIL`로 나올 수 있어 화면에 안내(R-10) |
| 개인정보 | 이미지가 엔진으로 나가므로 기업 실데이터는 사용 전 동의·마스킹, 엔진 주소는 허용 목록으로 제한 |

## 7. 인증과 권한

* **계정:** `users`에 `password_hash`(argon2id) 추가. 기획안은 개발 중 비밀번호 원문 비교를 허용하지만, 이 문서는 구현 비용이 같아 **처음부터 해시**로 저장합니다(혼합안). 시안의 4개 시연 계정을 시드로 이관하되 운영에서는 최초 로그인 시 비밀번호 변경을 강제합니다.
* **로그인 쿠키(토큰 체계 없음):** 로그인에 성공하면 서버가 무작위 세션 값을 만들어 `sessions`에 **해시로 저장**하고, 같은 값을 `httpOnly`·`SameSite=Lax` 쿠키로 내려 줍니다(HTTP로 운영하므로 `Secure` 속성은 끔 — `COOKIE_SECURE=false`). 쿠키 유효 시간은 **로그인 후 2시간**(`SESSION_HOURS`)이며, 만료되면 다시 로그인합니다. 로그아웃하면 서버에서 세션을 폐기하고 쿠키를 지웁니다. 쿠키로 인증하므로 변경 요청의 `Origin` 검사로 CSRF를 막습니다(SEC-06). HTTP에서는 브라우저가 `Secure` 쿠키를 저장하지 않으므로 반드시 꺼야 하고, 비밀번호와 쿠키가 암호화되지 않고 오가므로 **내부망·시연망 전용**입니다(R-07). HTTPS로 바꿀 때는 `COOKIE_SECURE=true`만 켜면 됩니다.
* **로그인 제한 없음:** 실패 횟수 제한·계정 잠금은 두지 않습니다. 대신 모든 로그인 실패를 감사 로그(IP·계정·시각)에 남기고, 비밀번호는 argon2id 해시로 저장합니다.
* **비밀번호 변경·재설정:** 본인이 비밀번호를 바꾸거나 `ADMIN`이 재설정하면 **그 계정의 모든 세션을 즉시 폐기**합니다(`sessions.revoked_at`). 로그인 오류 응답(`AUTH_FAILED`)은 계정이 없어서인지 비밀번호가 틀려서인지 구분하지 않습니다. 세션은 DB에 있으므로 서버를 다시 시작해도 유지됩니다(기획안의 메모리 세션과 다른 점).
* **권한 검증:** `require_role("ADMIN")` 의존성을 모든 관리자 API에 선언하고, 검사·대기열·감사처럼 소유자가 있는 리소스는 소유자 또는 `ADMIN`만 허용합니다. 사용자는 삭제하지 않고 비활성화해 과거 이력을 유지합니다.
* **후속:** 기업 SSO(OIDC) 연동 시 `current_user`만 교체하면 되도록 의존성으로 분리합니다.

## 8. 마이그레이션 · 시드 · 백업

| 주제 | 설계 |
|---|---|
| 마이그레이션 | Alembic 리비전으로만 스키마를 바꿈. PostgreSQL 전용 |
| 시드 | 개발·시연용 120건(PASS 108 · FAIL 7 · 검토 대기 5)을 시안과 같은 규칙으로 적재하는 스크립트. 시드 이미지는 SeaweedFS에 적재(운영에서는 실행하지 않음) |
| 백업 | DB: `pg_dump`(일 1회, 1년 보관) · SeaweedFS: S3 동기화 도구(예: `rclone sync`)로 DB와 **같은 기준 시점**에 복사 · 전처리 이미지 폴더 복사 · 복원 리허설에서 Object Key와 파일의 일치까지 확인. 볼륨 삭제 명령은 일반 재배포 절차에 넣지 않음 |
| 보관 기간 | 자동 삭제·보관기간 정책은 기획안과 같이 **추후 검토**(이번 설계에서 제외) |

## 9. 환경변수

| 이름 | 예시 | 설명 | 필수 |
|---|---|---|---|
| APP_ENV | production | development / production — 오류 상세·CORS·시드 동작 구분 | 예 |
| DATABASE_URL | postgresql+psycopg://circuiteye:***@localhost/circuiteye | SQLAlchemy 접속 문자열(PostgreSQL 전용) | 예 |
| INFERENCE_API_URL | https://…/predict | 외관 검사 엔진 주소(어댑터 전용) | 예(Mock이면 아니오) |
| INFERENCE_API_KEY | *** | 외부 API 인증키(로그·응답에 노출 금지) | 예(Mock이면 아니오) |
| INFERENCE_MODE | external | external / mock — 장애·시연 시 즉시 전환 | 아니오 |
| SESSION_HOURS | 2 | 로그인 쿠키 유효 시간(시간, 기본 2) | 아니오 |
| CORS_ORIGINS | http://192.168.0.10 | 허용 웹 주소(쉼표 구분, `*` 금지, 변경 요청의 Origin 검사에도 사용). 웹과 API를 같은 주소로 두면 CORS 자체가 필요 없음 | 예 |
| MAX_IMAGE_MB | 10 | 검사 이미지 한 장 크기 상한(엔진 문서의 10MB 한도에 맞춤) | 아니오 |
| MAX_CONCURRENT_INSPECTIONS | 1 | 동시에 실행하는 AI 검사 수(초기 1, 나머지는 대기열에서 순서대로 대기). 엔진 부하를 측정한 뒤 올릴 수 있음 | 아니오 |
| QUEUE_MAX_WAITING | 5000 | 대기열에 쌓을 수 있는 최대 검사 수(넉넉하게 잡은 안전망) | 아니오 |
| S3_ENDPOINT | http://seaweedfs:8333 | SeaweedFS S3 주소(내부망 전용, 브라우저에 공개하지 않음) | 예 |
| S3_ACCESS_KEY | *** | SeaweedFS S3 접근 키(로그·응답에 노출 금지) | 예 |
| S3_SECRET_KEY | *** | SeaweedFS S3 비밀 키(로그·응답에 노출 금지) | 예 |
| S3_BUCKET | pcb-inspections | 검사 원본·결과 bucket 이름 | 아니오 |
| PREPROCESSED_DIR | ./data/preprocessed | 관리자용 전처리 이미지를 두는 서버 로컬 폴더(SeaweedFS에 넣지 않음, DB 컬럼 없음) | 아니오 |
| COOKIE_SECURE | false | 로그인 쿠키의 Secure 속성. HTTP 환경은 false(브라우저가 Secure 쿠키를 저장하지 않음), HTTPS 전환 시 true | 아니오 |
| INFER_TIMEOUT_SEC | 60 | 외부 API 호출 제한 시간(초) | 아니오 |
| LOG_LEVEL | INFO | JSON 구조화 로그 수준 | 아니오 |

## 10. 운영·관측

* **로그:** JSON 구조화(시각 · 수준 · 요청 ID · 사용자 · 경로 · 지연). 비밀정보는 마스킹.
* **헬스체크:** `/healthz`는 프로세스 생존만, `/readyz`는 DB 연결 · SeaweedFS 연결 · 어댑터 상태를 점검해 하나라도 실패하면 `503`.
* **메트릭:** 요청 수·지연·오류율, 대기열 길이(`WAITING` 수), 엔진 지연·실패율, SeaweedFS·DB 볼륨 여유 용량. 여유 용량 **10% 이하는 "주의", 5% 이하는 "경고"** 로 두 단계 알림(주의는 화면 안내, 경고는 화면 안내와 관리자 알림 로그).
* **알림(후속):** 용량·엔진 장애를 담당자에게 통지.

## 11. 보안 규칙

| ID | 위협 | 대책 | 검증 |
|---|---|---|---|
| SEC-01 | 가짜 확장자·이미지 위조 | 확장자 허용 목록 + 매직 바이트(PNG/JPEG/BMP/WebP) 검사 + Pillow 디코딩 검증, `MAX_IMAGE_PIXELS` 설정으로 압축 폭탄 방지 | 위조 파일 업로드 테스트, 10MB 초과 거부 테스트 |
| SEC-02 | 권한 우회 | 모든 쓰기·관리자 API는 서버 `require_role`, 검사·대기열은 본인 것만(ADMIN 예외), 전처리 이미지는 ADMIN만, 관리자 전용 API는 UI 숨김에 의존하지 않음 | 권한 매트릭스 테스트 |
| SEC-03 | 로그인 쿠키 탈취 | 무작위 세션 값을 httpOnly·SameSite=Lax 쿠키로만 전달(HTTP 환경은 Secure 제외, HTTPS 전환 시 Secure 추가)(스크립트·주소창에 노출 안 함), 서버에는 해시만 저장, 2시간 뒤 만료, 로그아웃·비밀번호 변경 시 서버에서 즉시 폐기 | 쿠키 속성(HttpOnly·SameSite)·만료·폐기 테스트 |
| SEC-04 | 비밀정보 노출 | 키·비밀번호는 환경변수/시크릿 저장소, 로그·오류 응답에서 마스킹, `.env`는 Git 제외 | 비밀정보 스캔 |
| SEC-05 | 외부 API로의 데이터 전송 | 이미지는 외부 API로만 전송(허용 목록 주소), 기업 실데이터는 사용 전 동의·마스킹, 전송 기록은 감사 로그 | 전송 대상 점검 |
| SEC-06 | 쿠키 인증의 CSRF(다른 사이트가 사용자 쿠키로 요청 위조) | SameSite=Lax + 데이터를 바꾸는 요청(POST·PUT·PATCH·DELETE)은 `Origin`/`Referer`가 허용 웹 주소(CORS_ORIGINS)가 아니면 403 `CSRF_REJECTED` | 다른 출처에서의 변경 요청 테스트 |
| SEC-07 | 객체 저장소(SeaweedFS) 직접 노출·키 유출 | SeaweedFS S3 포트(8333)와 관리 포트는 내부망에서만 열고 브라우저에 직접 공개하지 않음(백엔드가 권한 확인 후 전달), S3 접근 키는 환경변수·시크릿 저장소, bucket은 비공개 | 외부에서 SeaweedFS 포트 접근 차단 확인, 키 스캔 |

---

# PART 05. 비기능 요구사항 · 일정 · 인수

## 1. 비기능 요구사항

| 구분 | 요구(설계 목표) |
|---|---|
| 성능 | PART 03의 목표(측정 후 확정) |
| 가용성 | 엔진·SeaweedFS 장애가 이력 조회·검토를 막지 않음, 서버 재시작 후 대기열 재개 |
| 보안 | PART 04 · 11장 보안 규칙 전부, CORS 허용 목록, 쿠키 보안 속성, 비밀정보 환경변수 |
| 유지보수 | 라우터-서비스-어댑터 분리, 마이그레이션 필수, 판정·상태 전이 규칙은 서비스 한 곳 |
| 확장성 | 단일 서버(MVP) → 동시 검사 수 상향·별도 Worker·다중 서버로 확장 가능한 어댑터 경계(`InferenceAdapter` · `ObjectStorage`) |
| 감사 | 로그인·판정 변경(검토 대기로 되돌리기 포함, 이전 판정 기록)·통계 알림 주기 변경·PCB·모델 변경·취소를 추가 전용으로 기록 |

## 2. 개발 일정 (제안 · 3인 기준, 확정 아님)

| 단계 | 기간 | 작업 | 산출물 | 완료 기준 |
|---|---|---|---|---|
| 0단계 엔진 검증 | 0.5주 | 엔진 `/health` · `/predict/anomaly` 응답 스키마 확인, Anomaly Map·전처리 이미지 확보 방법(엔진 소스 수정 여부), 10MB 한도, GB10(ARM64) 호환 확인 | 검증 메모, 응답 샘플 | 응답 필드와 한도가 문서로 확정되고 MockAdapter 형식이 정해짐 |
| 1단계 기반 | 1주차 | 프로젝트 골격(FastAPI·SQLAlchemy·Alembic) · PostgreSQL · SeaweedFS(Docker Compose) · 환경변수 · BE-01·02·12~15·17 인증·RBAC·헬스체크·오류 처리·시드·SeaweedFS 연결 | 서버 골격, 마이그레이션, 로그인 API #15~17, #19 | /healthz·/readyz 정상, 로그인·권한 테스트 통과, SeaweedFS 저장·조회 확인 |
| 2단계 마스터 데이터 | 2주차 | BE-10 PCB·모델·PCB↔모델 연결 · 사용자 관리 | API #9~11, #22 | 연결·모델 상태 조합으로 검사 가능 여부 판정, 중복 연결 409 테스트 통과 |
| 3단계 검사 접수·대기열 | 3주차 | BE-03~06·17 검사 접수 · SeaweedFS 저장 · 대기열(1건씩) · InferenceAdapter(+Mock) · 판정 불변 | API #2, #4, #5, #12, #13, #14 | 여러 건 접수 시 동시 1건만 ING, 엔진 실패 시 FAILED(판정 없음), SeaweedFS 저장 테스트 통과 |
| 4단계 검토·이력·통계 | 4주차 | BE-07~09·11·16·18 검토 확정(되돌리기 포함) · 이력 · 통계 · 통계 알림 주기 · 감사 로그 · 취소·재검사 | API #1, #3, #6~8, #18, #20, #21, #23 | 불변 규칙·검토 대기 되돌리기·취소와 완료 동시 발생·재검사 연결·재시작 복구 시나리오 통과 |
| 5단계 통합·배포 | 5주차 | 웹 연동 · 보안 점검 · GB10 Docker Compose 배포(운영·테스트 분리) · 백업·복원 · 인수 시험 | 배포 문서, 백업 절차 | 인수 체크리스트 전 항목 통과, 비밀정보 스캔 0건 |

## 3. 인수 체크리스트

| ID | 항목 | 기준 |
|---|---|---|
| AC-01 | 검사 대기열 | 여러 장을 접수하면 동시에 1건만 ING이고 나머지는 WAITING에서 접수 순서대로 처리됨, 대기 중 취소 가능, 외부 API 실패 건은 FAILED(판정 없음)로 표시되고 재검사 가능, 서버 재시작 후 WAITING은 이어지고 남은 ING는 FAILED로 조정됨 |
| AC-02 | 불변 규칙 | image_anomaly_score · ai_judgment · threshold_used · model_version_id는 API·DB 어디서도 수정되지 않음(트리거 테스트 포함), 사용자 검토는 AI 결과를 덮어쓰지 않고 별도로 보존 |
| AC-03 | 권한 | `USER` 로그인으로 관리자 API 호출 시 모두 403, 전처리 이미지는 `ADMIN`만 열람, 타인의 검사 취소는 거부 |
| AC-04 | 장애 격리 | 외부 API 또는 SeaweedFS 장애 시에도 이력 목록·검토·사용자 관리는 정상 동작(이미지 보기만 실패) |
| AC-05 | 성능(설계 목표) | 이력 조회 50건 p95 1초 이하, 검사 접수 응답 p95 3초 이하, 대기열 50장 순차 완료(모의 어댑터) 3분 이하 — 넉넉하게 잡은 목표이며 측정 후 확정 |
| AC-06 | 보안 | 비밀정보 스캔 0건, CORS `*` 없음, 쿠키 httpOnly·SameSite=Lax(HTTP 환경은 Secure 제외), 다른 출처의 변경 요청 403 |
| AC-07 | SeaweedFS 저장 | 10MB 이하·허용 형식만 접수되고, 원본·결과 파일이 Object Key로 열리며 DB 키와 SeaweedFS 파일이 서로 맞음(불일치 0건), 브라우저에서 SeaweedFS 주소로 직접 접근할 수 없음 |
| AC-08 | 인증·역할 | 역할은 USER·ADMIN만 있고, 비밀번호 변경·재설정 시 그 계정의 기존 세션이 즉시 무효화되며, 로그인 오류 응답에 계정 존재 여부가 드러나지 않음, 사용자 삭제는 본인·마지막 활성 관리자를 거부하고 삭제된 계정은 로그인·목록에서 빠지지만 그 계정이 만든 검사·판정 기록은 남음 |
| AC-09 | 취소·재검사 | 취소와 완료가 동시에 와도 종결 상태가 하나만 확정되고 취소된 검사에 늦게 온 결과는 반영되지 않으며, 재검사는 이전 검사와 연결됨 |
| AC-10 | 대시보드·통계 | 4가지 판정 조합(AI PASS·사용자 PASS, AI FAIL·사용자 PASS, AI PASS·사용자 FAIL, AI FAIL·사용자 FAIL)과 검토 대기 건이 섞인 데이터로 일치율·오경보율·검출률의 분자·분모가 문서 공식과 같고, 분모가 0이면 null이며, `inspection_counts` 합계가 `total`과 같음. KST 자정 전후에 생성된 검사가 날짜별로 올바르게 나뉘고 날짜·PCB·모델 필터가 모든 집계에 적용되며, 대시보드 숫자가 `GET /api/inspections` 이력과 일치 |

## 4. 시안(프런트) 연동 시 변경 사항

| 시안 코드/화면 | 서버 연동 시 할 일 |
|---|---|
| 검사 대기열(`queueAdd`·타이머) | `POST /api/inspections`로 접수하고 `GET /api/queue`·SSE로 순번·진행률 표시 |
| `mockApiScore` | 서버 `MockAdapter`로 이관(`INFERENCE_MODE=mock`) |
| 시드 120건 | 서버 시드 스크립트(이미지는 SeaweedFS에 적재) |
| 이미지 표시 | `GET /api/inspections/{id}/image`(SeaweedFS 객체를 백엔드가 전달) |
| 서버 폴더 파일 관리자·데이터뱅크·저장소 설정·임계값 변경·CSV 내보내기 | 이번 서버 설계에서 제외(PART 01 · 1장 표). 화면 처리 방향은 별도로 정함 |
| 대시보드(`SC-01`) 호출 | `GET /api/dashboard/summary` → `GET /api/dashboard`. 검토 대기 5건은 `GET /api/reviews?filter=pending&limit=5`, 최근 5건은 `GET /api/inspections?limit=5`로 따로 조회 |
| 통계 분석(`SC-07`) 호출 | `GET /api/stats/summary?days=` → `GET /api/dashboard?start_date=&end_date=`(7일·14일 버튼은 화면이 기간으로 변환). KPI는 일치율·오경보율·검출률·평균 AI 소요시간(`model_performance`) |
| 시안 대시보드 · 통계에서 서버에 근거가 없어진 항목 | **시간대별 검사 차트**(팀 기획안은 일별만), **불량 유형 분포 도넛 · TOP 5 · 불량 유형 열**(`defect_type` 컬럼 없음, R-06), **평균 응답 시간 KPI 카드**(`avg_ai_seconds`로 대체). 서버 연동 때 숨기거나 `예정`으로 표시하고 시안 설계서에도 반영 |

## 5. 리스크와 실행 전 확인 사항

| ID | 리스크 | 영향 | 대응 |
|---|---|---|---|
| R-01 | 외관 검사 엔진의 제한·가용성·응답 형식 미확정 | 검사 불가·일정 지연 | 연동 스파이크 0.5일 선행, MockAdapter로 개발·시연 지속, 어댑터 내부에서만 형식 변환 |
| R-02 | SeaweedFS 장애 또는 접근 불가 | 원본·결과 이미지를 못 보고 새 검사를 접수하지 못함 | /readyz 점검, OBJECT_STORAGE_UNAVAILABLE 안내, 이력 목록·검토·사용자 관리는 계속 동작 |
| R-03 | 업로드 이미지가 외부 API로 전송됨(기업 실데이터) | 정보 유출 우려 | 사용 전 동의·마스킹, 온프레미스 모델 교체 경로(어댑터), 전송 감사 기록 |
| R-04 | 검사 대기열 처리 중 서버 재시작 | 진행 중이던 검사 실패 처리 | `WAITING`은 DB에 남아 이어서 처리, 남은 `ING`는 `FAILED`로 조정하고 재검사로 다시 등록(기획안 방식) |
| R-05 | 공개 데이터셋(PKU 등) 라이선스 미확인 | 공개 배포 시 권리 문제 | 시안 문서의 조치 유지(확인 전까지 비공개 또는 제거 절차), 운영은 자체 촬영 이미지 사용 |
| R-06 | 불량 유형 입력 체계 부재(DB에 `defect_type` 컬럼 없음) | 불량 유형 분포·TOP 5를 서버가 집계할 수 없음. 팀 기획안의 대시보드에도 불량 유형이 없어 이번 서버 설계에서 제외 | 시안의 불량 유형 도넛·TOP 5는 서버 연동 때 숨기거나 `예정`으로 표시. 검사 관리에서 유형을 선택 입력하는 `defect_type`은 후속 확장으로 정하고 그때 집계 항목을 추가 |
| R-07 | HTTP(평문) 운영 — 로그인 비밀번호와 세션 쿠키가 암호화되지 않고 전송됨, 브라우저 카메라 API는 HTTP(localhost 제외)에서 동작하지 않음 | 같은 망의 제3자가 도청하면 계정 탈취, 웹 카메라 촬영 불가 | 시연·내부망 한정, 외부 공개 금지, `COOKIE_SECURE=false`는 HTTP 전용 설정, 휴대폰 촬영은 `capture` 파일 입력(기본 카메라 앱 사용)으로 대체, 외부 접속·웹 카메라가 필요할 때 HTTPS로 전환(인증서 + `COOKIE_SECURE=true`) |
| R-08 | SeaweedFS 운영 부담(서비스 추가, 키·백업·업그레이드 관리, master·volume·filer·S3 구성 요소) | 구성·장애 원인 후보 증가 | 단일 컨테이너(`weed server -s3`)로 시작하고 버전 고정, `ObjectStorage` 인터페이스(S3 API)로 격리해 다른 S3 호환 저장소로 교체 가능, 백업·복원 절차 문서화. MinIO는 커뮤니티판 유지보수 중단(2026-04-25 저장소 보관)으로 제외(12-01 결정) |
| R-09 | DB의 Object Key와 SeaweedFS 파일의 불일치(파일 없음·고아 객체) | 이미지가 열리지 않거나 저장 공간 낭비 | DB와 SeaweedFS를 같은 기준 시점으로 백업·복원 시험, 주기적 키 존재 정합성 점검, 고아 파일은 기록하고 관리자 확인 후 정리, 삭제 전 공유 Key 확인 |
| R-10 | 엔진 한도(10MB)와 1건씩 처리로 대량 검사가 느림, 학습 범위(pcb1) 밖 기판은 정상도 FAIL로 나올 수 있음 | 대기 시간 증가, 오검출 | 대기 순번·예상 시간 표시, 엔진 측정 후 `MAX_CONCURRENT_INSPECTIONS` 조정, 모델 적용 범위를 화면에 안내 |
| R-11 | GB10(ARM64)에서 엔진·라이브러리 호환 미확인 | 엔진 구동 불가 또는 개발 지연 | 0단계에서 엔진·Pillow·GPU 라이브러리 구동 확인, 불가 시 Mock으로 계속 개발하고 대체 서버 검토 |

### 구현 전에 합의할 항목

1. **저장소 용량:** SeaweedFS 데이터 볼륨의 위치·예상 이미지 수·용량, 백업 주기.
2. **외관 엔진 계약:** 팀 외관 검사 엔진(7870)의 엔드포인트 · 응답 스키마(이상 점수 · YOLO 결함 박스 · 유형 · ROI 정밀 결과), Anomaly Map 확보(엔진 수정 여부), 10MB 한도 확인, 엔진 동시 처리 한계(현재 1건).
3. **서버 사양:** GB10(ARM64)에서 엔진·Pillow·GPU 라이브러리 호환 확인.
4. **인증 방식:** 혼합안(argon2id · DB 세션 2시간 · 변경 시 세션 폐기)으로 확정, SSO는 후속.
5. **공개 데이터셋(PKU 등) 라이선스:** 시안 문서의 미확인 조치를 유지하는지.
6. **전송 구간:** 시연·운영 모두 HTTP(평문)로 진행하는지, 웹 카메라가 필요할 때 HTTPS로 바꾸는지(R-07).
7. **저장소 제품:** **SeaweedFS로 결정(12-01).** MinIO 커뮤니티판은 AGPLv3 · 소스 전용 배포이고 GitHub 저장소가 2026-04-25 보관 처리되어 제외했습니다. 팀 v1.4 · v1.5는 아직 MinIO로 적고 있어 팀 문서에도 반영이 필요합니다. 도입 때 버전을 고정하고 ARM64 이미지를 확인합니다(R-08).
8. **대기열 정책:** 취소 권한(본인·ADMIN), 대기 건수 상한(`QUEUE_MAX_WAITING`). 기획안의 "대기열 없음"에서 바꾼 점을 팀이 확인.
9. **뺀 시안 기능의 처리:** 폴더 파일 관리자·데이터뱅크·보관 정리·임계값 변경·CSV 내보내기를 후속으로 둘지, 시안에서도 숨길지.
10. **MVP 범위(결정 12-01):** 통합 기획서 v1.5를 따라 외관 · 정밀 검사 · 잠재 결함 · 종합 판정 · 개별 제품 ID를 MVP에 넣습니다. 이 문서의 기능 · API · 테이블 표는 아직 외관 검사까지이므로, 나머지 상세는 팀 코드 스키마를 받은 뒤 추가합니다.
11. **외관 엔진(결정 12-01):** v1.5를 따라 DINOv2-Reg ViT-B/14 + YOLO26(포트 7870), 의심 시 DINOv2 ROI 정밀 검사. `InferenceAdapter`의 응답 정규화(결함 유형 · 박스 포함)는 0단계에서 실제 응답을 보고 맞춥니다.
12. **대기열과 ARCH-19:** v1.4는 새 Worker · 큐 · Polling을 두지 않는다고 정했습니다. 이 설계의 검사 대기열(사용자 결정, 프로세스 안 작업 관리자 + DB 상태, 별도 Worker 없음)이 이 원칙에 맞는지 팀이 확인해야 합니다.
13. **받지 못한 기준 자료:** v1.4가 기준으로 든 `PCB 검사 시스템 지도.html`과 2026-11-28 ARCH 합의록, v1.5가 든 구현 현황 보고서와 팀 코드 저장소는 팀 저장소에 없어 확인하지 못했습니다.

## 6. 결론

백엔드는 **"SeaweedFS에 검사 파일을 두고, 접수한 검사를 대기열에서 1건씩 처리하며, 서버가 규칙을 강제한다"** 가 중심입니다. 검사는 이미지를 접수하면 SeaweedFS에 원본을 저장하고 `WAITING`으로 쌓은 뒤 순서대로 `ING`→`COMPLETED`로 진행하며, AI 판정 불변·실패 시 판정 미생성·외부 의존 격리라는 시안의 규칙을 서버와 DB에서 한 번 더 강제합니다. 먼저 **0단계(엔진 응답 검증)** 와 **1~3단계(기반 · 마스터 데이터 · 검사 접수·대기열)** 를 SeaweedFS 저장 테스트와 함께 완성하면 시안의 핵심 흐름을 실제 서버로 전환할 수 있습니다.
