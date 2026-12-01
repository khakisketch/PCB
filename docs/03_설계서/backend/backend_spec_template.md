# SERVER · BACKEND DEV SPEC
# CircuitEye — 백엔드 상세 설계 기획서

* **서비스명:** **CircuitEye (써킷아이)** — PCB 외관검사 웹 MVP의 서버(백엔드)
* **버전:** **1.8** · 2026-12-01 (**v1.8: MVP 범위와 외관 엔진을 팀 통합 기획서 v1.5에 맞춤** — 외관 검사 엔진은 팀 엔진(`DINOv2-Reg ViT-B/14` 이상탐지 + `YOLO26` 결함 7종 · DINOv2 ROI 정밀 검사), 잠재 결함 검사 · 종합 판정 · 개별 제품 ID를 MVP 범위로 옮기고 연동 자리를 MVP 기준으로 고침. 상세 테이블 · API 정의는 팀 코드 스키마 확인 뒤 추가) · 1.7 · 2026-12-01 (**v1.7: 저장소를 MinIO에서 SeaweedFS(S3 API)로 바꾸고, 팀 잠재적 결함 하위 설계서 v1.4 · 통합 품질검사 MVP 기획서 v1.5 기준으로 잠재적 결함 통합 자리를 다시 씀** — `potential_defect_jobs` 삭제, 개별 제품 ID · 종합 판정 3분리 · API 12개 · 새 Worker/큐/Polling 없음 · PDF/CSV만 출력, 환경변수 `MINIO_*` → `S3_*`, 팀과 다른 점을 "구현 전에 합의할 항목"에 추가) · 1.6 · 2026-11-30 (웹 MVP 시안 설계서의 서버를 설계. 상세 설계는 하위 기획안 `PCB_MVP_Detailed_Plan_v1.0`을 따르고, 저장소는 MinIO(v1.7에서 SeaweedFS로 변경), 검사는 **대기열 1건씩 처리**로 정함. v1.3: 상위 기획안 v1.1 · 잠재적 결함 하위 설계서 v1.2를 기준 문서에 추가. **v1.4: 대시보드·통계를 팀 하위 기획안 9.9절 기준으로 변경** — `GET /api/dashboard` 하나로 통합(API 23 → 22), 응답을 `inspection_counts` · `ai_counts` · `review_counts` · `daily` · `model_performance`로 바꾸고, 시간대별·불량 유형·TOP 5처럼 서버에 근거 데이터가 없는 항목은 제외, 조회용 View 4개와 `DashboardService` 구조를 추가. **v1.5: 시안의 '검토 대기로 되돌리기'와 '통계 분석 주기 알림'을 서버 설계에 반영** — `PUT /api/reviews/{id}`에 `final_judgment: null`(검토 대기로 되돌리기)과 `REVIEW_NOT_CONFIRMED` 오류를 추가하고, 통계 알림용 `GET·PUT /api/stats-reminder` · `POST /api/stats-reminder/seen`(API 22 → 23), `BE-18`, `app_settings` 테이블, `users.stats_seen_at`을 추가, '뺀 시안 기능' 표에서 두 기능을 삭제. **v1.6 · 2026-11-30: 시안(demo2)의 '사용자 삭제'를 반영** — API #11에 `DELETE /api/users/{id}`(소프트 삭제: `users.deleted_at`, 기록 보존, 세션 폐기, 본인·마지막 관리자 거부)와 삭제 취소(`PATCH {restore}`)를 추가하고 오류 `CANNOT_DELETE_SELF` · `LAST_ADMIN`을 신설. API 개수는 23 그대로)
* **구성 범위:** 서버 기능 `BE-01` ~ `BE-{{N:funcs}}` · REST API {{N:apis}}(시안 설계서 13개 중 대시보드·통계 2개를 하나로 합친 12 + 신규 11) · DB 테이블 {{N:tables}}(기존 5 + 신규 4) · 보안 규칙 {{N:security}}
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

## 1. 기능 목록 (`BE-01` ~ `BE-{{N:funcs}}`)

{{T:funcs}}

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

{{T:tables}}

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

## 3. REST API 전체 목록 ({{N:apis}}개)

시안 설계서의 API 13개 중 대시보드(`/api/dashboard/summary`)와 통계(`/api/stats/summary`) 2개는 팀 기획안(9.9절)처럼 `GET /api/dashboard` 하나로 합쳐 12개로 하고, 백엔드 운영에 필요한 신규 11개(대기열·SSE·인증 3개·감사·헬스체크·취소·재검사·PCB↔모델 연결·통계 알림 주기)를 더했습니다. 경로는 `/api/...`이며 `/v1` 접두사는 쓰지 않습니다. 팀 기획안은 필터 이름을 `pcb_registration_id` · `ai_model_id`로 쓰는데, 이 설계의 테이블 이름에 맞춰 `pcb_id` · `model_id`로 적었습니다(의미 동일).

{{T:apis}}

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

{{T:errors}}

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

{{T:envs}}

## 10. 운영·관측

* **로그:** JSON 구조화(시각 · 수준 · 요청 ID · 사용자 · 경로 · 지연). 비밀정보는 마스킹.
* **헬스체크:** `/healthz`는 프로세스 생존만, `/readyz`는 DB 연결 · SeaweedFS 연결 · 어댑터 상태를 점검해 하나라도 실패하면 `503`.
* **메트릭:** 요청 수·지연·오류율, 대기열 길이(`WAITING` 수), 엔진 지연·실패율, SeaweedFS·DB 볼륨 여유 용량. 여유 용량 **10% 이하는 "주의", 5% 이하는 "경고"** 로 두 단계 알림(주의는 화면 안내, 경고는 화면 안내와 관리자 알림 로그).
* **알림(후속):** 용량·엔진 장애를 담당자에게 통지.

## 11. 보안 규칙

{{T:security}}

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

{{T:plan}}

## 3. 인수 체크리스트

{{T:accept}}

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

{{T:risks}}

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
