# SERVER · BACKEND DEV SPEC
# CircuitEye — 백엔드 상세 설계 및 저장소(폴더 목록) API 기획서

* **서비스명:** **CircuitEye (써킷아이)** — PCB 외관검사 웹 MVP의 서버(백엔드)
* **버전:** **1.0** · 2026-11-21 (웹 MVP 시안 설계서 v2.2의 `FN-24` 서버 저장소 파일 관리자와 시스템 설정을 **실제 서버 API로 전환**하고, 서버 전체를 설계)
* **구성 범위:** 서버 기능 `BE-01` ~ `BE-23` · REST API 34(시안 설계서 21 + 신규 13) · DB 테이블 12(기존 7 + 신규 5) · 보안 규칙 11 · 경로 테스트 벡터 18
* **기준 문서:** `PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서`(v2.2), 웹 MVP 시안 `demo.html`(서버 저장소 파일 관리자 `FN-24`), 문서 형식은 「VoteLab AI 민원 상세 기획안」(화면·기능 정의 + 개발 상세 설계 구조)을 참고
* **수행 팀:** **KHAKISKETCH (카키스케치 — 송재찬 · 정희태 · 연승현)**
* **자료 구분:** 설계 문서입니다. 아래의 **기간 · 성능 수치 · 임계값은 설계 목표(제안값)** 이며 측정 결과가 아닙니다. 참조 코드는 서버 환경에서 테스트하기 전의 **참조 구현**입니다.
* **시연 환경:** 실제 시연은 **PostgreSQL**을 사용합니다. 일괄 검사의 **PatchCore API 동시 호출 수는 기본 100건**입니다.
* **한도 정책:** 파일 크기·일괄 장수·시간 제한·페이지·스캔 같은 모든 한도는 **넉넉하게 잡은 기본값**이며, 서버를 보호하는 최후의 안전망으로만 둡니다. 전부 환경변수·설정으로 조정할 수 있고, 실제 사용량을 측정한 뒤 조입니다. (예외: 경로 길이 200자는 OS 한계 때문에 유지)

---

# PART 01. 개요와 설계 원칙

## 1. 문서 사용 안내와 범위

이 문서는 시안(UI 데모)에서 **브라우저 메모리와 가상 폴더로 흉내 낸 부분을 실제 서버로 옮기기 위한 구현 명세**입니다. 화면·기능 정의는 시안 설계서를 따르고, 여기서는 서버가 책임지는 규칙(경로 검증, 저장, 판정 불변, 일괄 처리, 보관 정리, 인증·권한, 배포)을 정의합니다.

| 구분 | 이 문서가 정의하는 범위 |
|---|---|
| **핵심 요청** | ① 실제 서버 폴더 목록 API(`GET /api/storage/list`)와 연계 API ② 서버 전체(백엔드) 설계 |
| **서버 기능** | 인증·권한, 저장소 경로·폴더 목록·썸네일·정보, 단건·일괄 검사, 외부 API 어댑터, 검토 확정, 이력·CSV·통계, PCB·모델·설정·데이터뱅크, 보관 정리, 감사, 헬스체크 |
| **운영 환경** | **Linux 서버(권장·운영)** 와 **Windows 서버(개발·소규모 운영)** 를 모두 지원 — 내부 데이터베이스(SQLite/PostgreSQL)와 파일 저장소 양쪽 |
| **제외** | 자체 PatchCore 학습·추론(후속 확장), 전기적 결함 검사, 모바일 전용 앱 |
| **시안과의 관계** | 시안의 화면·문구·상태 규칙은 그대로 두고, 서버가 같은 규칙을 강제합니다(시안의 클라이언트 측 규칙은 서버 규칙의 사본일 뿐) |

> **핵심 한 문장:** 서버는 **저장소 루트 하나(`STORAGE_ROOT`)** 안에서만 파일을 읽고 쓰며, 경로는 어디서나 **루트 기준 상대 경로 + `/`** 로 주고받습니다. 그래서 Linux ↔ Windows, 개발 ↔ 운영 서버가 바뀌어도 DB와 API 계약은 그대로입니다.

## 2. 문제와 설계 목표

### 시안에서 서버로 넘어갈 때 달라지는 것

| 항목 | 시안(현재) | 서버(이 문서) |
|---|---|---|
| 폴더 목록 | 샘플 이미지로 만든 가상 트리 | 실제 `STORAGE_ROOT` 아래 폴더를 읽는 API (`GET /api/storage/list`) |
| 경로 검증 | 화면에서 OS 규칙 흉내 | 서버가 **모든 요청에서** 검증 (루트 밖 · `..` · 링크 · 금지 문자) |
| 이미지 선택 후 검사 | 대기열에 샘플 이미지 추가 | 선택한 **경로**를 서버에 보내 서버가 직접 읽어 검사 (브라우저로 재업로드 없음) |
| 일괄 검사 | 브라우저 타이머가 한 장씩 처리 | 서버 **잡(job)** 이 처리, 진행률 조회·재개 가능 |
| 설정(OS·경로·보관 기간) | 메모리 저장 | DB 저장 + **존재·쓰기 권한까지 검증** |
| 권한 | 화면에서 버튼 비활성화 | 서버가 매 요청마다 역할 검증 |
| 보관 기간 정리 | 안내 토스트 | 매일 배치가 실제 삭제(무제한은 건너뜀) |

### 설계 원칙

1. **루트 안에서만:** 저장소 루트 밖의 어떤 경로도 읽거나 쓰지 않는다. 검증은 문자열 비교가 아니라 `resolve()` 결과의 경로 비교로 한다.
2. **상대 경로가 표준:** 내부 · DB · API는 루트 기준 상대 경로(`/입고/2026-11-21/a.jpg`)만 쓰고, 절대 경로는 서버 OS와 설정에서만 조합한다.
3. **OS와 무관한 이름 규칙:** Windows 금지 문자·예약어·끝 점/공백은 Linux에서도 거부해, 나중에 서버를 옮겨도 열리지 않는 파일이 생기지 않게 한다. 대소문자 구분만 OS 규칙을 따른다.
4. **UI에 의존하지 않는 권한:** 모든 쓰기·관리자 API는 서버가 역할을 다시 검증한다.
5. **AI 최초 판정 불변:** `anomaly_score` · `ai_judgment` · `threshold_used` · `model_version_id`는 생성 후 바꾸지 않는다(DB 트리거로도 차단).
6. **불완전 검사는 정상이 아님:** 외부 API 실패·타임아웃은 저장하지 않고, 어떤 경우에도 `NORMAL`로 만들지 않는다.
7. **외부 의존 격리:** 외부 API 호출은 `InferenceAdapter` 한 곳에서만 하고, 장애 시에도 조회·검토·설정은 동작한다.
8. **무거운 일은 비동기로:** 일괄 검사·썸네일·정리는 요청 스레드를 막지 않고, 상한(페이지·스캔·PatchCore API 동시 호출 수)으로 서버를 보호한다.
9. **재현 가능한 운영:** 설정은 환경변수·DB, 변경은 마이그레이션, 모든 중요한 행위는 감사 로그로 남긴다.

## 3. 용어

| 용어 | 뜻 |
|---|---|
| **저장소 루트 (`STORAGE_ROOT`)** | 서버가 검사 이미지를 두는 최상위 폴더. 환경변수/설정으로 지정하는 절대 경로 |
| **상대 경로 (`rel`)** | 루트를 `/`로 보는 경로. 예: `/입고/2026-11-21/a.jpg`. 구분자는 항상 `/` |
| **표시 경로** | 사람이 보는 전체 경로. Linux `/srv/circuiteye/storage/입고`, Windows `D:\circuiteye\storage\입고` |
| **이식성(portable) 이름** | Windows 금지 문자·예약어·끝 점/공백이 없는 이름. 이식성이 없는 이름은 목록에서 건너뛰고 `skipped`로 센다 |
| **잡(job)** | 일괄 검사처럼 오래 걸리는 작업. 건별 상태(`job_items`)를 DB에 저장해 재개할 수 있다 |
| **InferenceAdapter** | 외부 PatchCore API 호출·응답 정규화·헬스체크를 맡는 교체 가능한 어댑터 |
| **스냅샷** | 검사 당시의 임계값·모델 버전. 이후 설정이 바뀌어도 기존 검사에는 영향이 없다 |

## 4. 사용자와 권한

| 기능 | 검사원 (`inspector`) | 관리자 (`admin`) |
|---|:---:|:---:|
| 저장소 폴더 탐색 · 썸네일 · 경로로 검사 · 일괄 검사 | ● | ● |
| 저장소 **절대 경로(표시 경로)** 확인 | — (상대 경로만) | ● |
| 서버 OS · 저장소 경로 · 보관 기간 · DB 종류 변경 | 조회 | ● |
| 검토 확정(최종 판정) | ● | ● |
| 데이터뱅크 업로드·삭제 · PCB 등록 · 모델/임계값 변경 | 조회 | ● |
| 만료 이미지 정리 실행 · 감사 로그 조회 · 사용자 관리 | — | ● |
| 잡 조회 | 본인 잡 | 전체 |

---

## 5. 시스템 구조

### 논리 구성

```
[웹 콘솔 Next.js] --HTTP--> [리버스 프록시 nginx(Linux) / IIS·Caddy(Windows)]
                                    |
                            [FastAPI 서버 (uvicorn)]
        +---------------+-----------+------------+----------------+
        |               |           |            |                |
   [인증·RBAC]   [저장소 서비스]  [검사 서비스]  [잡 워커]     [배치 스케줄러]
        |          (경로 검증·       |         (일괄 검사,    (보관 정리·백업)
        |           목록·썸네일)     |          PatchCore API 동시 100건)
        |               |           v            |
        |               |   [InferenceAdapter] --HTTPS--> [외부 PatchCore API]
        v               v
   [DB: SQLite/PostgreSQL]   [파일 저장소 STORAGE_ROOT (로컬 디스크 · NAS 마운트)]
```

### 권고 기술 스택

| 계층 | 기술 | 비고 |
|---|---|---|
| 웹 서버 | `Python 3.11+` · `FastAPI` · `uvicorn` | Linux는 `gunicorn -k uvicorn.workers.UvicornWorker`, Windows는 단일 `uvicorn` 서비스 |
| 데이터 접근 | `SQLAlchemy 2.x` · `Alembic` · `Pydantic v2` | 개발 `SQLite`, 운영 `PostgreSQL 15+` — DDL 호환 유지 |
| 파일 처리 | `pathlib` · `os.scandir` · `anyio.to_thread` · `Pillow` | 블로킹 파일 작업은 스레드 풀에서 실행 |
| 외부 호출 | `httpx` (async) | 타임아웃 60초 · 5xx 2회 재시도 |
| 인증 | `argon2-cffi` · 서버 세션(DB) | 토큰 없이 **세션 쿠키 2시간** |
| 백그라운드 | 프로세스 내 워커 + DB 기반 잡 테이블(후속: `arq`/`RQ`) | MVP는 단일 서버 전제 |
| 관측성 | JSON 로그 · `/healthz` · `/readyz` · Prometheus 호환 `/metrics` | 요청 ID로 추적 |
| 테스트 | `pytest` · `httpx.AsyncClient` · 경로 테스트 벡터 표 | Linux·Windows CI 매트릭스 |

### 폴더 구조

```
server/
├─ app/
│  ├─ main.py                 # FastAPI 앱 · 미들웨어(요청 ID, 오류 처리) · 라우터 등록
│  ├─ config.py               # 환경변수(pydantic-settings)
│  ├─ deps.py                 # current_user · require_role · DB 세션
│  ├─ routers/                # auth · storage · inspections · jobs · reviews · history · stats
│  │                          # · pcbs · models · settings · users · maintenance · audit · health
│  ├─ services/
│  │  ├─ storage.py           # ★ 경로 검증 · 폴더 목록 · 썸네일 (이 문서 PART 03)
│  │  ├─ inspection.py        # 검사 생성 · 판정 · 불변 규칙
│  │  ├─ jobs.py              # 일괄 검사 잡 · 워커
│  │  ├─ inference_adapter.py # 외부 API 어댑터 + MockAdapter
│  │  ├─ retention.py         # 보관 기간 정리
│  │  └─ audit.py
│  ├─ models.py · schemas.py · db.py
│  └─ migrations/             # Alembic
├─ tests/                     # test_storage_paths.py (경로 벡터) · test_inspections.py · test_jobs.py …
├─ .env.example
└─ pyproject.toml
```

### 배포 구성 — Linux(권장) · Windows

| 항목 | Linux 서버 | Windows 서버 |
|---|---|---|
| 실행 | `systemd` 서비스 + `gunicorn`(워커 2~4) 또는 Docker | `NSSM` 등으로 Windows 서비스 등록 + `uvicorn`(단일 프로세스) |
| 프록시(HTTP) | `nginx`(80번 포트). 업로드 크기·시간 제한은 아래 "프록시·업로드·시간 제한 설정". HTTPS는 후속 | `IIS`(ARR) 또는 `Caddy`. 요청 크기·시간 제한은 아래 설정 |
| 저장소 루트 | `/srv/circuiteye/storage` (전용 계정 `circuiteye`, 권한 750) | `D:\circuiteye\storage` 또는 `\\NAS\공유` (서비스 계정에 읽기·쓰기 권한) |
| DB | `PostgreSQL`(운영) 또는 `SQLite`(소규모, `data/app.db`) | 동일 (`PostgreSQL` Windows 설치판 또는 `SQLite`) |
| 파일 잠금·삭제 | 열려 있는 파일도 삭제 가능(링크 해제) | 열려 있는 파일은 삭제 실패 → 정리 배치가 재시도 후 다음 실행으로 이월 |
| 백업 | `pg_dump` / `sqlite3 .backup` + `rsync` | `pg_dump` / `.backup` + `robocopy /MIR` |
| 줄바꿈·경로 | 로그·CSV는 UTF-8, 경로는 `/` 내부 표현 | 동일(표시만 `\`) |

### 프록시·업로드·시간 제한 설정 (HTTP 기준, 최대한 느슨하게)

원칙: **프록시는 크기·시간을 막지 않고, 실제 상한(이미지 100MB · 뱅크 파일 20GB · 장수)은 서버 앱이 강제**합니다. 큰 파일은 64MB 조각으로 나눠 보내므로(청크 업로드) 한 요청이 작고, 프록시·IIS의 요청 크기 한계(IIS는 최대 약 4GB)와 무관합니다.

| 항목 | 값 | 이유 |
|---|---|---|
| `client_max_body_size` | `0` (검사 끔) | 업로드가 프록시에서 413으로 끊기지 않게 함. 100MB·20GB 상한은 앱이 스트리밍 중 바이트를 세어 초과 시 중단 |
| `proxy_request_buffering` | `off` | 업로드를 프록시 임시 디스크에 한 번 더 쌓지 않고 바로 전달(디스크·시간 절약) |
| `proxy_buffering` | `off` | 진행률 SSE와 큰 다운로드를 즉시 전달 |
| `client_body_timeout` · `send_timeout` | `3600s` | 느린 회선의 대용량 전송 허용 |
| `proxy_send_timeout` · `proxy_read_timeout` | `3600s` | 오래 걸리는 응답(CSV·일괄 검사 SSE) 유지 |
| `proxy_connect_timeout` | `60s` | 앱 연결 대기 |
| `keepalive_timeout` | `300s` | 연결 재사용 |
| gunicorn | `--timeout 3600 --graceful-timeout 120 --keep-alive 75` | 워커가 긴 업로드 중 강제 종료되지 않게 함 |
| uvicorn(Windows) | `--timeout-keep-alive 75` | 단일 프로세스 서비스 |
| IIS/ARR(Windows) | `maxAllowedContentLength=4294967295`, ARR 시간 제한 `3600`초 | IIS 최대치. 조각(≤256MB) 단위라 문제없음 |

```
# /etc/nginx/conf.d/circuiteye.conf (HTTP, 80번 포트)
server {
  listen 80;
  server_name _;                      # 시연: 서버 IP 또는 내부 이름
  client_max_body_size 0;             # 크기 검사는 앱이 한다
  client_body_timeout 3600s;  client_header_timeout 120s;  send_timeout 3600s;
  keepalive_timeout 300s;
  proxy_request_buffering off;  proxy_buffering off;
  proxy_connect_timeout 60s;  proxy_send_timeout 3600s;  proxy_read_timeout 3600s;
  location /api/ {
    proxy_pass http://127.0.0.1:8000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Connection "";
  }
  location / { proxy_pass http://127.0.0.1:3000; }   # 웹 콘솔(Next.js)
}
```

웹 콘솔과 API를 **같은 주소**로 두는 위 구성이 기본입니다(같은 출처라 CORS 불필요). 업로드 전에는 저장소 여유 용량이 파일 크기의 1.1배 이상인지 확인합니다.

---

# PART 02. 서버 기능 정의

## 1. 기능 목록 (`BE-01` ~ `BE-23`)

| ID | 기능 | 설명 | 핵심 규칙 | 권한 | 관련 화면·기능 | 우선순위 |
|---|---|---|---|---|---|---|
| BE-01 | 인증·세션 | 계정 로그인 · 로그아웃 · 내 정보, 로그인 쿠키(세션) 발급·만료 | 비밀번호 argon2id 해시, 로그인 성공 시 세션 쿠키(httpOnly) 발급 · 유효 2시간(토큰 없음), 요청 횟수 제한·계정 잠금 없음(실패는 감사 로그에 기록) | 공개/전체 | 로그인 · 헤더 | P0 |
| BE-02 | 권한 검증(RBAC) | 모든 쓰기·관리자 API에서 역할(admin/inspector) 서버 검증 | FastAPI 의존성 require_role(), UI 숨김에 의존하지 않음 | 전체 | 전 화면 | P0 |
| BE-03 | 저장소 경로 파싱·검증 | 입력 경로를 정규화하고 루트 밖 · `..` · 금지 문자 · 예약어를 거부 | NFC 정규화, 역슬래시→`/`, 널 문자·Windows 금지 문자·예약어 검사, resolve 후 루트 하위 확인 | 전체 | SC-02 · FN-24 | P0 |
| BE-04 | 저장소 폴더 목록 | 저장소 루트 하위 폴더의 하위 폴더·파일 목록을 페이지로 제공 | os.scandir, 심볼릭 링크·숨김 파일 제외, 폴더 우선 정렬, 커서 페이지(최대 1,000), 이름 검색, 이미지만 보기 | 전체 | SC-02 · FN-24 | P0 |
| BE-05 | 저장소 썸네일 | 목록용 축소 이미지(160/320px WebP)를 생성·캐시 | 원본 MIME 확인(매직 바이트), 픽셀 수 상한(기본 2억 화소), `storage/.cache/thumbs`에 해시 키로 캐시 | 전체 | SC-02 · FN-24 | P1 |
| BE-06 | 저장소 정보 | 서버 OS · 저장소 루트 표시 경로 · 쓰기 가능 여부 · 여유 용량(10% 이하 주의, 5% 이하 경고) | 관리자에게만 절대 경로 표시, 검사원에게는 상대 경로만 | 전체 | SC-06 · FN-24 | P1 |
| BE-07 | 단건 검사 생성 | 이미지(업로드 또는 저장소 경로) → 어댑터 호출 → 판정 → 저장 | API 실패는 저장하지 않음(NORMAL 금지), 점수≥임계값이면 ANOMALY, ANOMALY는 검토 대기 | 전체 | SC-02 · FN-05~07 | P0 |
| BE-08 | 일괄 검사(잡) | 경로 최대 500개를 비동기 잡으로 처리, 진행률·건별 결과 조회 | PatchCore API 동시 호출 100건 제한(PatchCore API가 받아 주는 만큼 환경변수로 조정), 건별 상태(대기/진행/완료/실패), 실패 건만 재시도, 서버 재시작 시 미완료 잡 복구 | 전체 | SC-02 · FN-22 | P0 |
| BE-09 | InferenceAdapter | 외부 PatchCore API 호출·응답 정규화·헬스체크 | 타임아웃 60초 · 5xx 2회 재시도 · 헬스체크 10초 · MockAdapter 전환(환경변수) | 내부 | FN-05 · FN-19 | P0 |
| BE-10 | 판정 규칙 | 임계값 스냅샷으로 AI 판정을 확정하고 불변 보존 | anomaly_score · ai_judgment · threshold_used · model_version_id 수정 금지(DB 트리거로도 차단) | 내부 | FN-06 | P0 |
| BE-11 | 검토 확정 | 검사원 최종 판정·사유 저장 | 재판정 가능, ai_judgment 불변, 낙관적 잠금(updated_at 비교)으로 동시 수정 충돌 방지 | 전체 | SC-03 · FN-08~09 | P0 |
| BE-12 | 이력 조회·CSV | 기간·PCB·결과·검색어 필터, 페이지, UTF-8 BOM CSV 스트리밍 | 인덱스 사용 · CSV는 스트리밍 응답(메모리 일괄 적재 금지), 수식 인젝션 방지(`=`·`+`·`-`·`@` 시작 셀 앞에 `'`) | 전체 | SC-04 · FN-11~13 | P0 |
| BE-13 | 통계 집계 | 일별 건수 · 불량 유형 분포 · TOP 5 · KPI | 확정 이력 기준 SQL 집계, 결과 60초 캐시 | 전체 | SC-01 · SC-07 · FN-20 | P1 |
| BE-14 | PCB·모델 관리 | PCB 등록 · 모델/버전 조회 · 활성 버전 전환 · 임계값 변경 | 변경은 이후 검사에만 적용(스냅샷 격리), 변경 감사 기록 | 조회 전체/변경 admin | SC-05 · FN-14~16 | P0 |
| BE-15 | 설정 관리·검증 | 카메라 · 보관 기간 · 서버 OS · 저장소 경로 · DB 종류 저장 | 경로는 OS 규칙으로 검증(존재·쓰기 권한 확인), 보관 기간 0=무제한, 저장소 경로 변경은 신규 검사에만 적용하고 기존 상대 경로는 유지 | 조회 전체/변경 admin | SC-06 · FN-24 | P0 |
| BE-16 | 데이터뱅크 파일 관리 | PCB 종류별 정상 이미지·Memory Bank 파일 업로드·목록·삭제 | 확장자 허용 목록, 크기 상한(이미지 100MB · 뱅크 파일 20GB), 청크 업로드(API #32~34), SHA-256 중복 감지, 같은 이름은 BE-23 규칙으로 처리 | 조회 전체/변경 admin | SC-08 · FN-23 | P1 |
| BE-17 | 보관 기간 정리 배치 | 보관 기간 초과 원본 이미지를 삭제(이력 유지) | 매일 03:00 실행, 보관 기간 0이면 건너뜀, dry_run 지원, 삭제 후 images_deleted_at 기록, 미완료 업로드 임시 파일은 보관 기간과 무관하게 30일 뒤 삭제 | admin/내부 | SC-08 · FN-21 | P1 |
| BE-18 | 감사 로그 | 로그인 · 판정 변경 · 설정 변경 · 정리 · 경로 거부 이벤트 기록 | 추가 전용 테이블, 사용자 · IP · 요청 ID 포함, 관리자만 조회 | admin | (신규) | P1 |
| BE-19 | 헬스체크·메트릭 | 서버 생존·준비 상태, 외부 API·DB·저장소 점검, 요청 지표 | /healthz(프로세스) · /readyz(DB·저장소·어댑터), Prometheus 호환 /metrics(내부망) | 공개/내부 | FN-19 | P1 |
| BE-20 | 오류 처리·요청 ID | 표준 오류 응답 · 요청 ID 부여 · 구조화 로그 | `{code, message, request_id}` 형식, 스택 트레이스는 로그에만, 한글 메시지 | 내부 | 전 화면 | P0 |
| BE-21 | 마이그레이션·시드 | Alembic 마이그레이션, 개발·시연용 시드 120건 | 시안과 동일한 시드(정상 108 · 불량 7 · 대기 5), SQLite/PostgreSQL 공통 | 내부 | 운영 | P0 |
| BE-22 | 백업·복구 | DB 덤프와 저장소 스냅샷 절차 | SQLite는 `.backup`, PostgreSQL은 `pg_dump`, 저장소는 rsync(Linux)/robocopy(Windows) | 내부 | 운영 | P2 |
| BE-23 | 업로드·이름 충돌 처리 | 큰 파일 청크 업로드, 같은 이름 파일은 덮어쓰기·이름 바꿔 저장 중 선택 | 충돌 시 저장 전에 `409 NAME_CONFLICT`로 알리고 `on_conflict=overwrite` 또는 `rename`으로 재요청, 이름 바꾸기는 `이름 (1).확장자` · `(2)`… 번호를 붙여 원자적으로 생성, 덮어쓰기는 임시 파일 후 교체(검사 이력이 쓰는 파일은 거부), 청크 64MB · 이어받기 · SHA-256 검증 | 전체(뱅크는 admin) | SC-02 · SC-08 · FN-23 | P1 |

## 2. 상태와 불변 규칙

### 검사 판정 상태 (시안 설계서와 동일)

| 상황 | `ai_judgment` | `final_judgment` | 설명 |
|---|---|---|---|
| AI 정상 | `NORMAL` | `NORMAL` (자동 확정, `reviewed_by` NULL) | 점수 < 임계값 |
| AI 이상 의심 | `ANOMALY` | NULL (검토 대기) | 점수 ≥ 임계값 |
| 검사원 확정 | 불변 | `NORMAL` 또는 `DEFECT` | `PUT /api/reviews/{id}`, 재판정 가능 |
| API 오류 | — | — | **저장하지 않음**, `502 INFERENCE_UNAVAILABLE` |

### 일괄 검사 잡 상태

| 대상 | 상태 흐름 | 규칙 |
|---|---|---|
| 잡 `jobs.status` | `QUEUED` → `RUNNING` → `DONE` / `FAILED` / `CANCELED` | 건별 실패가 있어도 잡은 `DONE`(실패 수 표시). 외부 API가 계속 불가하면 `FAILED` |
| 건 `job_items.status` | `PENDING` → `RUNNING` → `DONE` / `FAILED` | `INFERENCE_UNAVAILABLE`은 최대 3회 재시도. 서버 재시작 시 `RUNNING`은 `PENDING`으로 되돌려 재개 |
| 멱등 | `(job_id, seq)` UNIQUE | 같은 건을 두 번 저장하지 않는다(재개 시 `inspection_id`가 있으면 건너뜀) |
| 재요청 | 실패한 경로만 새 잡으로 다시 요청 | 같은 경로를 다시 검사하는 것은 허용(재검사) |

### 불변 규칙

1. **AI 최초 판정 불변** — API와 DB(트리거) 양쪽에서 수정 차단.
2. **불완전 검사 정상 처리 금지.**
3. **스냅샷 격리** — 임계값·모델 버전·저장소 경로 변경은 이후 검사에만 적용(기존 레코드의 상대 경로는 유지).
4. **외부 의존 격리** — 외부 API·저장소 장애 시 이력·검토·설정은 계속 동작(`/readyz`만 `503`).
5. **권한 분리** — 관리자 전용 기능은 서버에서도 `admin`만 허용.
6. **루트 밖 접근 금지** — 어떤 API도 `STORAGE_ROOT` 밖의 파일을 읽거나 쓰지 않는다.

---

# PART 03. 저장소(폴더 목록) API 상세

이 장이 **"실제 서버 폴더 목록 API 구현"** 의 구현 명세입니다.

## 1. 요구와 설계 결정

| 요구 (시안 `FN-24`) | 서버 설계 결정 |
|---|---|
| 팝업에서 폴더를 둘러보며 이미지·폴더를 다중 선택 | `GET /api/storage/list`로 **한 폴더씩** 목록을 받고, 폴더 선택(하위 전체)은 서버가 아니라 화면에서 하위 폴더를 재귀 조회해 처리하거나 `POST /api/inspections/batch`에 폴더 경로를 보내 서버가 풀어서 처리(후속) |
| 경로 입력칸(Linux·Windows 표기) | 입력 해석은 **화면이 상대 경로로 변환**해 API에 `path`로 전달. 서버도 `\`를 `/`로 받아들이되 절대 경로(드라이브·UNC)는 허용하지 않음 |
| 저장소 밖 · `..` · 없는 폴더 거부 | `PATH_TRAVERSAL` · `PATH_OUTSIDE_ROOT` · `PATH_NOT_FOUND` |
| 이미지가 아닌 파일 흐리게 | 응답의 `is_image`로 표시 결정 |
| 목록/격자 보기 · 썸네일 | `GET /api/storage/thumb` (160/320px, 캐시) |
| 이미 담긴 경로 제외 · 50장 상한 | 화면이 처리하고, 서버도 일괄 검사에서 상한(`MAX_BATCH`, 기본 500)과 중복 경로 제거를 재검증 |
| 서버 OS 표기 | `GET /api/storage/info`가 OS·표시 경로를 제공 (표시 경로는 관리자에게만) |

## 2. 경로 규칙과 정규화 순서

1. 입력 문자열의 **널 문자·길이**(200자 상한 — OS 경로 길이 한계 때문에 늘리지 않음) 검사 → `PATH_INVALID`.
2. **유니코드 NFC 정규화**(macOS 유래 NFD 파일명 대응).
3. `\`를 `/`로 바꾸고 `/`로 분해, 빈 조각과 `.` 제거.
4. 각 조각 검사: `..` → `PATH_TRAVERSAL` / Windows 금지 문자(`< > : " | ? *`)·제어 문자·예약어(`CON` `PRN` `AUX` `NUL` `COM1~9` `LPT1~9`, 확장자 포함)·끝 점·끝 공백 → `PATH_INVALID` (**Linux에서도 동일 적용**).
5. 상대 경로 `"/" + "/".join(조각)` 생성 → `STORAGE_ROOT`에 이어붙여 **`resolve()`** (심볼릭 링크를 따라간 실제 위치).
6. 실제 위치가 루트와 같거나 루트의 하위(`root in real.parents`)가 아니면 `PATH_OUTSIDE_ROOT`.
7. 존재·폴더 여부·읽기 권한 확인 → `PATH_NOT_FOUND` / `NOT_A_DIRECTORY` / `PERMISSION_DENIED`.

> 접두 문자열 비교(`startswith`)는 `/srv/storage`와 `/srv/storage-evil`을 구분하지 못하므로 사용하지 않습니다. 경로 객체의 `parents` 비교를 사용하고, Windows에서는 `WindowsPath`가 대소문자를 구분하지 않고 비교합니다.

## 3. `GET /api/storage/list` 명세

| 항목 | 내용 |
|---|---|
| 권한 | 로그인한 모든 사용자 (`inspector` · `admin`) |
| 쿼리 | `path`(기본 `/`) · `cursor`(이전 응답의 `next_cursor`) · `limit`(1~1000, 기본 200) · `q`(이름 검색, 대소문자 무시, ≤200자) · `images_only`(기본 false) · `count_images`(기본 false: 폴더별 하위 이미지 수 계산, 깊이 5·50,000개 상한·60초 캐시) |
| 정렬 | 폴더 먼저, 이름(대소문자 무시) 오름차순. 커서는 마지막 항목의 정렬 키(키셋 방식 — 중간에 파일이 추가돼도 중복·누락이 적음) |
| 제외 | 이름이 `.`으로 시작하는 숨김 항목 · 심볼릭 링크 · 이식성 없는 이름(`skipped`로 개수만 알림) |
| 상한 | 폴더 한 곳의 스캔 100,000개 초과 시 `truncated: true` (이름 검색으로 좁히도록 안내) |
| 감사 | `PATH_TRAVERSAL` · `PATH_OUTSIDE_ROOT` 거부는 감사 로그에 기록 |

**응답 예시 (200)**

```json
{
  "path": "/입고/2026-11-21",
  "parent": "/입고",
  "entries": [
    { "name": "라인B", "type": "dir", "is_image": false, "size": null,
      "modified": "2026-11-19T06:05:00+00:00", "image_count": 12, "count_capped": false },
    { "name": "normal_01_dslr_pcb100.jpg", "type": "file", "is_image": true, "size": 90120,
      "modified": "2026-11-21T00:12:00+00:00" },
    { "name": "촬영기록.csv", "type": "file", "is_image": false, "size": 2140,
      "modified": "2026-11-21T00:12:00+00:00" }
  ],
  "next_cursor": null,
  "truncated": false,
  "skipped": 0
}
```

**오류 응답 형식 (모든 API 공통)**

```json
{ "code": "PATH_OUTSIDE_ROOT", "message": "저장소 밖의 경로입니다", "request_id": "01JD8…" }
```

## 4. 구현 참조 코드 (파이썬 · 서버 환경에서 테스트 필요)

```python
# server/app/services/storage.py  — 참조 구현 (설계 확인용, 서버 환경에서 pytest로 검증할 것)
from __future__ import annotations
import base64, json, os, unicodedata
from datetime import datetime, timezone
from pathlib import Path

IMAGE_EXT = {".png", ".jpg", ".jpeg", ".bmp", ".webp"}
WIN_BAD = set('<>:"|?*')
WIN_RESERVED = {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(1, 10)), *(f"LPT{i}" for i in range(1, 10))}
MAX_REL_LEN, MAX_SCAN = 200, 100_000


class StorageError(Exception):
    def __init__(self, code: str, status: int, message: str):
        super().__init__(message)
        self.code, self.status, self.message = code, status, message


def _portable(name: str) -> bool:
    """Windows에서도 열 수 있는 이름인가 (OS와 무관하게 같은 규칙을 적용)."""
    return not (any(c in WIN_BAD or ord(c) < 32 for c in name) or name[-1:] in (" ", ".")
                or name.split(".")[0].upper() in WIN_RESERVED)


def parse_rel(raw: str) -> str:
    """사용자 입력 -> 정규화된 상대 경로('/a/b', 루트는 '/')."""
    if "\x00" in raw or len(raw) > MAX_REL_LEN * 2:
        raise StorageError("PATH_INVALID", 400, "경로에 쓸 수 없는 문자가 있거나 너무 깁니다")
    text = unicodedata.normalize("NFC", raw).replace("\\", "/")
    segs = [s for s in text.split("/") if s not in ("", ".")]
    for s in segs:
        if s == "..":
            raise StorageError("PATH_TRAVERSAL", 400, "상위 경로(..)는 사용할 수 없습니다")
        if not _portable(s):
            raise StorageError("PATH_INVALID", 400, f"사용할 수 없는 이름입니다: {s}")
    rel = "/" + "/".join(segs)
    if len(rel) > MAX_REL_LEN:
        raise StorageError("PATH_INVALID", 400, "경로가 너무 깁니다")
    return rel


def _key(r: dict) -> tuple:
    return (r["type"] != "dir", r["name"].casefold(), r["name"])


class Storage:
    def __init__(self, root: str):
        self.root = Path(root).resolve(strict=True)      # 루트가 없으면 서버 시작 실패

    def to_abs(self, rel: str) -> Path:
        cand = self.root.joinpath(*[s for s in rel.split("/") if s])
        real = cand.resolve(strict=False)                # 심볼릭 링크를 따라간 실제 위치
        if real != self.root and self.root not in real.parents:
            raise StorageError("PATH_OUTSIDE_ROOT", 403, "저장소 밖의 경로입니다")
        return real

    def list_dir(self, rel: str, *, cursor: str | None = None, limit: int = 200,
                 q: str | None = None, images_only: bool = False) -> dict:
        d = self.to_abs(rel)
        rows, skipped, truncated = [], 0, False
        try:
            if not d.exists():
                raise StorageError("PATH_NOT_FOUND", 404, "폴더를 찾을 수 없습니다")
            if not d.is_dir():
                raise StorageError("NOT_A_DIRECTORY", 400, "폴더가 아닙니다")
            with os.scandir(d) as it:
                for n, e in enumerate(it):
                    if n >= MAX_SCAN:
                        truncated = True
                        break
                    name = unicodedata.normalize("NFC", e.name)
                    if name.startswith(".") or e.is_symlink():
                        continue
                    if not _portable(name):
                        skipped += 1
                        continue
                    is_dir = e.is_dir(follow_symlinks=False)
                    ext = os.path.splitext(name)[1].lower()
                    if (not is_dir and images_only and ext not in IMAGE_EXT) or \
                       (q and q.casefold() not in name.casefold()):
                        continue
                    st = e.stat(follow_symlinks=False)
                    rows.append({
                        "name": name, "type": "dir" if is_dir else "file",
                        "is_image": (not is_dir) and ext in IMAGE_EXT,
                        "size": None if is_dir else st.st_size,
                        "modified": datetime.fromtimestamp(st.st_mtime, tz=timezone.utc).isoformat(),
                    })
        except PermissionError:
            raise StorageError("PERMISSION_DENIED", 403, "폴더를 읽을 권한이 없습니다")
        except OSError as ex:
            raise StorageError("STORAGE_UNAVAILABLE", 503, "저장소에 접근할 수 없습니다") from ex
        rows.sort(key=_key)
        if cursor:
            last = tuple(json.loads(base64.urlsafe_b64decode(cursor)))
            rows = [r for r in rows if _key(r) > last]
        page = rows[:limit]
        nxt = base64.urlsafe_b64encode(json.dumps(_key(page[-1])).encode()).decode() if len(rows) > limit else None
        return {"entries": page, "next_cursor": nxt, "truncated": truncated, "skipped": skipped}
```

```python
# server/app/routers/storage.py  — 라우터 참조 구현
import anyio
from fastapi import APIRouter, Depends, HTTPException, Query, Request

router = APIRouter()

@router.get("/api/storage/list")
async def storage_list(request: Request, path: str = "/", cursor: str | None = None,
                       limit: int = Query(200, ge=1, le=1000), q: str | None = Query(None, max_length=200),
                       images_only: bool = False, user=Depends(current_user)):
    try:
        rel = parse_rel(path)
        data = await anyio.to_thread.run_sync(          # 블로킹 디스크 접근은 스레드 풀에서
            lambda: storage.list_dir(rel, cursor=cursor, limit=limit, q=q, images_only=images_only))
    except StorageError as e:
        if e.code in ("PATH_TRAVERSAL", "PATH_OUTSIDE_ROOT"):
            audit.log(user, "storage.denied", target=path, request=request)
        raise HTTPException(e.status, detail={"code": e.code, "message": e.message})
    parent = None if rel == "/" else (rel.rsplit("/", 1)[0] or "/")
    return {"path": rel, "parent": parent, **data}
```

> 위 코드에 포함되지 않은 부분(`count_images` 계산·캐시, 감사 로그 구현, `current_user` 의존성)은 PART 04 설계에 따라 구현합니다. 개발 PC에는 파이썬이 설치되어 있지 않아 **이 코드는 아직 실행·테스트하지 않았습니다.** 8장 테스트 벡터를 `pytest`로 옮겨 Linux와 Windows에서 통과시키는 것이 1차 완료 기준입니다.

## 5. Linux · Windows 호환 매트릭스

| 주제 | Linux | Windows | 서버의 처리 |
|---|---|---|---|
| 구분자 | `/` | `\` (`/`도 허용) | 내부·API·DB는 항상 `/`, 표시 때만 OS 표기로 변환 |
| 대소문자 | 구분 | 구분 안 함 | 경로 탐색은 OS 규칙을 따르고, 목록 정렬·검색은 `casefold`로 통일 |
| 절대 경로 형태 | `/srv/…` | `D:\…` · `\\서버\공유` | API는 절대 경로를 받지 않음(상대 경로만). 루트 설정(`storage_root`)만 OS 규칙으로 검증 |
| 금지 이름 | 거의 없음 | `< > : " ? *` · 세로선 문자 · 예약어 · 끝 점/공백 | **양 OS 동일하게 거부**해 이식성 확보 |
| 심볼릭 링크 | 일반적 | 관리자 권한·정션 | `resolve()`로 탈출 검사 + 목록에서 링크 제외 |
| 경로 길이 | 4096(PATH_MAX) | 260(기본, 긴 경로 설정 시 확장) | 앱에서 200자로 제한(OS 한계 때문에 늘리지 않는 유일한 한도) |
| 열린 파일 삭제 | 가능 | 실패 가능 | 정리 배치가 실패 시 다음 실행으로 이월 |
| 권한 | 사용자·그룹·모드 | ACL | 서비스 계정에 루트 읽기·쓰기만 부여(최소 권한) |
| 파일명 인코딩 | UTF-8 바이트 | UTF-16 | NFC 정규화로 통일, 깨진 이름은 `skipped` |
| 파일 시각 | mtime | mtime | UTC ISO 8601로 응답 |
| DB | PostgreSQL · SQLite | PostgreSQL · SQLite | `DATABASE_URL`만 바꾸면 동일 동작 |

## 6. 연계 API

* **`GET /api/storage/info`** — `{os, root_display, writable, free_bytes, total_bytes, free_level, retention_days}`. `free_level`은 여유 비율이 10% 초과면 `ok`, 10% 이하면 `caution`(주의), 5% 이하면 `warning`(경고)입니다. `root_display`(절대 경로)는 관리자에게만 포함하고 검사원에게는 생략합니다. 화면은 이 값으로 경로 입력칸·`서버 OS` 표시를 그립니다.
* **`GET /api/storage/thumb?path=&w=160|320`** — 원본의 매직 바이트와 디코딩을 확인하고 `WebP`로 축소해 `STORAGE_ROOT/.cache/thumbs/{sha1(rel+mtime+w)}.webp`에 캐시, `ETag`·`Cache-Control: private, max-age=3600`을 붙입니다. 캐시 폴더는 목록에서 숨김(점으로 시작)입니다.
* **`POST /api/inspections`** — JSON `{pcb_id, storage_path}`를 받으면 서버가 `to_abs()`로 파일을 열어 검사합니다(브라우저로 재업로드 없음). 파일은 허용 확장자·크기(100MB)·매직 바이트 검사를 통과해야 합니다. `inspections.source`는 `STORAGE`, `image_path`는 상대 경로입니다.
* **`POST /api/inspections/batch`** — `{pcb_id, paths[≤500]}` → 중복 경로 제거·검증 후 `202 {job_id}`. 진행은 `GET /api/jobs/{id}`(주기 조회) 또는 SSE로 받습니다.
* **설정 저장(`PUT /api/settings`)** — `storage_root` 변경 시 OS 규칙 검증, **존재·폴더·쓰기 가능 여부** 확인(임시 파일 생성 후 삭제), 실패하면 `422 SETTING_INVALID`. 변경은 새 검사부터 적용되며 기존 레코드의 상대 경로는 유지되므로, 루트를 옮길 때는 폴더 내용도 함께 옮겨야 한다는 안내를 응답과 감사 로그에 남깁니다.

## 7. 보안 규칙

| ID | 위협 | 대책 | 검증 |
|---|---|---|---|
| SEC-01 | 경로 조작(`../`, 절대 경로, URL 인코딩) | 입력을 NFC 정규화 → 세그먼트 분해 → `..` 거부 → resolve 후 루트 하위 확인(문자열 접두 비교 금지, `Path.parents`로 비교) | T-PATH 표 전체 통과 |
| SEC-02 | 심볼릭 링크·정션을 통한 루트 탈출 | resolve() 결과로 재검사, 목록에서 심볼릭 링크 항목은 제외, 저장소 안에 링크를 만들지 않는 운영 지침 | 링크 탈출 테스트(Linux 심볼릭 링크 · Windows 정션) |
| SEC-03 | Windows 전용 우회(ADS `a.jpg:x`, 예약어 `CON`, 끝 점·공백, 8.3 짧은 이름, `\\?\`) | 모든 세그먼트에 Windows 금지 문자·예약어·끝 점/공백 규칙을 **OS와 무관하게** 적용해 이식성 확보 | Windows·Linux 양쪽에서 같은 결과 |
| SEC-04 | 가짜 확장자·이미지 위조 | 확장자 허용 목록 + 매직 바이트(PNG/JPEG/BMP/WebP) 검사 + Pillow 디코딩 검증, `MAX_IMAGE_PIXELS` 설정으로 압축 폭탄 방지 | 위조 파일 업로드 테스트 |
| SEC-05 | 대용량 폴더·요청으로 서버 마비 | 목록 한 페이지 최대 1,000, 스캔 상한 100,000개(초과 시 `truncated`), 이미지 개수 계산은 깊이 5 · 50,000개 상한 + 60초 캐시(요청 횟수 제한은 두지 않음) | 부하 테스트(10만 개 폴더) |
| SEC-06 | 권한 우회 | 모든 쓰기·관리자 API는 서버 `require_role`, 잡은 본인 것만(관리자 예외), 저장소 절대 경로는 관리자에게만 표시 | 권한 매트릭스 테스트 |
| SEC-07 | 로그인 쿠키 탈취 | 무작위 세션 값을 httpOnly·SameSite=Lax 쿠키로만 전달(HTTP 환경은 Secure 제외, HTTPS 전환 시 Secure 추가)(스크립트·주소창에 노출 안 함), 서버에는 해시만 저장, 2시간 뒤 만료, 로그아웃·비밀번호 변경 시 서버에서 즉시 폐기 | 쿠키 속성(HttpOnly·SameSite)·만료·폐기 테스트 |
| SEC-08 | CSV 수식 인젝션 | `=` `+` `-` `@`로 시작하는 셀 앞에 `'` 추가 | CSV 내보내기 테스트 |
| SEC-09 | 비밀정보 노출 | 키·비밀번호는 환경변수/시크릿 저장소, 로그·오류 응답에서 마스킹, `.env`는 Git 제외 | 비밀정보 스캔 |
| SEC-10 | 외부 API로의 데이터 전송 | 이미지는 외부 API로만 전송(허용 목록 주소), 기업 실데이터는 사용 전 동의·마스킹, 전송 기록은 감사 로그 | 전송 대상 점검 |
| SEC-11 | 쿠키 인증의 CSRF(다른 사이트가 사용자 쿠키로 요청 위조) | SameSite=Lax + 데이터를 바꾸는 요청(POST·PUT·PATCH·DELETE)은 `Origin`/`Referer`가 허용 웹 주소(CORS_ORIGINS)가 아니면 403 `CSRF_REJECTED` | 다른 출처에서의 변경 요청 테스트 |

## 8. 경로 테스트 벡터 (`tests/test_storage_paths.py`)

아래 표를 그대로 `pytest.mark.parametrize` 로 옮겨 **Linux와 Windows CI에서 모두** 실행합니다. 기대 결과가 OS별로 다른 것은 대소문자 규칙뿐이며, 나머지는 같아야 합니다.

| 입력(path) | Linux 기대 | Windows 기대 | 비고 |
|---|---|---|---|
| `/` 또는 빈 값 | 200 루트 목록 | 200 루트 목록 | 기본값 |
| `/입고/2026-11-21` | 200 | 200 | 정상 |
| `입고\2026-11-21` | 200 (`/`로 변환) | 200 | 역슬래시 허용 입력 |
| `/입고/../보관` | 400 PATH_TRAVERSAL | 400 PATH_TRAVERSAL | 상위 경로 |
| `..%2f..%2fetc%2fpasswd` (디코딩 후) | 400 PATH_TRAVERSAL | 400 PATH_TRAVERSAL | 인코딩 우회 |
| `/etc/passwd` | 404 PATH_NOT_FOUND (저장소 루트 기준 상대 경로로만 해석) | 404 PATH_NOT_FOUND | 앞의 `/`는 저장소 루트를 뜻하므로 `<루트>/etc/passwd`를 찾다가 404 |
| `C:\Windows` | 400 PATH_INVALID | 400 PATH_INVALID | 드라이브 문자의 `:`는 금지 문자(양 OS 동일 거부) |
| `/입고/\x00x` | 400 PATH_INVALID | 400 PATH_INVALID | 널 문자 |
| `/입고/a.jpg:stream` | 400 PATH_INVALID | 400 PATH_INVALID | ADS · 콜론 (양 OS 동일 거부) |
| `/입고/CON` · `/입고/nul.txt` | 400 PATH_INVALID | 400 PATH_INVALID | Windows 예약어 (양 OS 동일 거부) |
| `/입고/폴더 ` (끝 공백) · `/입고/폴더.` | 400 PATH_INVALID | 400 PATH_INVALID | Windows가 끝 공백·점을 잘라내므로 거부 |
| `/Incoming` (실제 `/incoming`) | 404 PATH_NOT_FOUND | 200 (대소문자 무시) | OS별 차이(의도된 동작) |
| `/입고/2026-11-21/a.jpg` (파일) | 400 NOT_A_DIRECTORY | 400 NOT_A_DIRECTORY | 파일 경로 |
| 저장소 안의 심볼릭 링크 → 루트 밖 | 403 PATH_OUTSIDE_ROOT | 403 PATH_OUTSIDE_ROOT | 링크 탈출(정션 포함) |
| `/한글` NFD로 입력(macOS 유래) | 200 (NFC로 정규화) | 200 | 유니코드 정규화 |
| 경로 길이 > 4096(Linux) / 248(Windows 폴더 기준) | 400 PATH_INVALID | 400 PATH_INVALID | 길이 상한(앱에서 200자 이내 입력 제한 + 서버 상한 검사) |
| 읽기 권한 없는 폴더 | 403 PERMISSION_DENIED | 403 PERMISSION_DENIED | 서버 계정 권한 |
| 저장소 루트 미마운트 | 503 STORAGE_UNAVAILABLE | 503 STORAGE_UNAVAILABLE | /readyz 도 503 |

## 9. 성능 설계 (목표 · 측정 후 확정)

| 항목 | 설계 목표 | 수단 |
|---|---|---|
| 폴더 목록(200건) | p95 1초 이하 | `os.scandir`(항목당 stat 한 번), 페이지·상한, 스레드 풀 |
| 10만 개 폴더 첫 응답 | 10초 이하(상한에서 `truncated`) | 스캔 상한, 이름 검색으로 좁히기 |
| 썸네일(캐시 적중) | p95 300ms 이하 | 해시 키 파일 캐시 + ETag |
| 썸네일(최초 생성) | 1초 이하/장 | Pillow `draft` 모드로 JPEG 축소 디코딩 |
| 일괄 검사 50장 | 모의 어댑터 3분 이하, 실제 API는 어댑터 응답 시간 × ⌈50 ÷ 100⌉(50장이 한 번에 처리됨) | PatchCore API 동시 호출 100건, 건별 저장 |
| 이미지 개수 계산 | 폴더당 1초 이하(상한 도달 시 `count_capped`) | 깊이 5 · 50,000개 상한 · 60초 캐시, 기본 꺼짐 |

### 용어 풀이 — p50 · p95 · p99

이 세 값은 **응답 시간을 재서 합격 여부를 가르는 기준**입니다. `p`는 퍼센타일(백분위수, percentile)의 첫 글자이고, 뒤의 숫자는 "빠른 순서로 줄 세웠을 때 몇 % 지점의 값인가"입니다.

**비유:** 손님 100명이 주문하고 음식을 받기까지 걸린 시간을 빠른 순서로 줄 세웁니다. 50번째 손님의 시간이 p50, 95번째가 p95, 99번째가 p99입니다.

| 값 | 읽는 법 | 의미 | 이 문서에서의 쓰임 |
|---|---|---|---|
| p50 | 중앙값 | 요청의 절반이 이 시간 안에 끝남. 보통 요청의 속도 | 설명용(목표로 쓰지 않음) |
| p95 | 95번째 백분위수 | 100건 중 95건이 이 시간 안에 끝남. 가장 느린 5%는 제외 | **목표값으로 사용** — 폴더 목록 p95 1초 이하, 썸네일(캐시 적중) p95 300ms 이하, 인수 기준 AC-09 |
| p99 | 99번째 백분위수 | 100건 중 99건이 이 시간 안에 끝남. 거의 최악의 경우까지 포함 | 설명용(목표로 쓰지 않음). 더 엄격한 기준이 필요할 때 후속으로 사용 |

**왜 평균이 아니라 p값을 쓰나:** 99명이 1분 만에 받고 1명이 1시간을 기다리면 평균은 약 1분 36초라 괜찮아 보이지만, 그 한 명은 크게 불편합니다. 평균은 이런 느린 요청을 숨기고, p95·p99는 느린 쪽 사용자까지 포함해 "대부분의 사용자가 실제로 겪는 속도"를 보여 줍니다. p50은 너무 느슨하고 p99는 가끔 생기는 한 건 때문에 계속 불합격할 수 있어서, 가장 흔히 쓰는 p95를 목표로 골랐습니다.

**p값은 한도가 아닙니다:**
* 환경변수(`.env`)나 서버 설정 값이 **아니며**, 서버 코드가 이 값을 읽어 동작하지도 않습니다.
* 요청을 막거나 속도를 제한하지 않습니다. "이 정도 속도면 쾌적하다"는 **성능 목표**일 뿐입니다.
* 쓰임은 하나입니다. 서버를 만든 뒤 부하 시험으로 실제 응답 시간을 재서 **목표를 달성했는지 판정**하는 합격 기준선입니다. 못 미치면 서버를 개선합니다.

**예 — 이 문서의 두 목표가 가리키는 것:**
* *폴더 목록 p95 1초 이하:* 파일 관리자 팝업에서 폴더를 100번 열면 95번은 1초 안에 목록이 뜬다.
* *썸네일(캐시 적중) p95 300ms 이하:* 한 번 만들어 저장해 둔 미리보기 그림을 다시 요청하면 100번 중 95번은 0.3초 안에 도착한다. 원본 회로 사진이 아니라 팝업 안의 작은 미리보기 그림의 속도이며, 속도를 제한하는 값이 아니다.

> 위 수치는 모두 **넉넉하게 잡은 설계 목표(제안값)** 입니다. 측정 조건(서버 사양·동시 접속 수·저장소 종류)은 협의 후 확정하고, 측정 뒤에 조입니다.

---

# PART 04. 백엔드 전체 설계

## 1. 계층 구조

* **라우터**(HTTP 입출력·권한 의존성) → **서비스**(업무 규칙·트랜잭션) → **리포지토리/모델**(SQLAlchemy) · **어댑터**(외부 API·파일 시스템).
* 모든 쓰기는 서비스 계층을 거치며, 한 요청은 한 트랜잭션입니다(검사 저장 + 감사 로그는 같은 트랜잭션).
* 라우터는 얇게 유지하고(검증·직렬화), 판정·경로·권한 같은 규칙은 서비스에만 둡니다 — 일괄 검사와 단건 검사가 같은 서비스를 호출해 규칙이 갈라지지 않게 합니다.

## 2. 데이터 모델

### 테이블

| 테이블 | 설명 | 주요 컬럼 | 구분 |
|---|---|---|---|
| pcbs | 등록된 PCB 종류 | id, name(UNIQUE, ≤30자), model_id, status, thumb_path | 기존 |
| models | 추론 모델 | id, name, kind(INDUSTRIAL/CUSTOM), enabled, feature_extractor, input_size | 기존 |
| model_versions | 모델 버전 | id, model_id, version, note, is_active, created_at | 기존 |
| inspections | 검사 결과(핵심) | id, pcb_id, image_path(상대 경로), anomaly_score, threshold_used, model_version_id, ai_judgment, final_judgment, inspector_note, reviewed_by, reviewed_at, inference_ms, created_at + 신규: source(UPLOAD/STORAGE), image_sha256, image_w, image_h, images_deleted_at, updated_at | 기존+확장 |
| users | 사용자 | id, name, company, role, is_active + 신규: password_hash, last_login_at | 기존+확장 |
| pcb_banks | PCB 종류별 데이터뱅크 파일 | id, pcb_id, filename, kind, size_bytes, storage_path(상대), sha256, uploaded_by, uploaded_at | 기존+확장 |
| settings | 키-값 설정 | key, value (camera, resolution, retention_days, default_threshold, server_os, storage_root, db_kind) | 기존 |
| jobs | 일괄 검사 잡 | id(UUID), kind, pcb_id, status(QUEUED/RUNNING/DONE/FAILED/CANCELED), total, done, failed, created_by, created_at, started_at, finished_at | 신규 |
| job_items | 잡의 건별 작업 | id, job_id, seq, storage_path, status, inspection_id, error_code, attempts, updated_at | 신규 |
| audit_logs | 감사 로그(추가 전용) | id, at, actor_id, action, target, detail(JSON), ip, request_id | 신규 |
| sessions | 로그인 세션(쿠키) | id, user_id, session_hash(쿠키 값의 해시), expires_at(로그인 후 2시간), revoked_at, created_at, ip, user_agent | 신규 |
| uploads | 큰 파일 업로드 세션 | id, user_id, target, pcb_id, filename, size_bytes, received_bytes, sha256, on_conflict, tmp_path, expires_at(30일), created_at | 신규 |

### 신규·확장 DDL (SQLite/PostgreSQL 공통 문법 기준)

```sql
-- 검사 결과 확장
ALTER TABLE inspections ADD COLUMN source TEXT NOT NULL DEFAULT 'UPLOAD' CHECK (source IN ('UPLOAD','STORAGE'));
ALTER TABLE inspections ADD COLUMN image_sha256 TEXT;
ALTER TABLE inspections ADD COLUMN image_w INTEGER;
ALTER TABLE inspections ADD COLUMN image_h INTEGER;
ALTER TABLE inspections ADD COLUMN images_deleted_at TIMESTAMP;      -- 보관 기간 정리 시각
ALTER TABLE inspections ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;  -- 낙관적 잠금

CREATE TABLE jobs (
  id          TEXT PRIMARY KEY,                                   -- UUID
  kind        TEXT NOT NULL CHECK (kind IN ('BATCH_INSPECT')),
  pcb_id      INTEGER NOT NULL REFERENCES pcbs(id),
  status      TEXT NOT NULL CHECK (status IN ('QUEUED','RUNNING','DONE','FAILED','CANCELED')),
  total       INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0,
  created_by  INTEGER NOT NULL REFERENCES users(id),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  started_at  TIMESTAMP, finished_at TIMESTAMP
);
CREATE TABLE job_items (
  id            INTEGER PRIMARY KEY,
  job_id        TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  seq           INTEGER NOT NULL,
  storage_path  TEXT NOT NULL,                                    -- 루트 기준 상대 경로
  status        TEXT NOT NULL CHECK (status IN ('PENDING','RUNNING','DONE','FAILED')),
  inspection_id INTEGER REFERENCES inspections(id),
  error_code    TEXT, attempts INTEGER NOT NULL DEFAULT 0,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (job_id, seq)
);
CREATE TABLE audit_logs (
  id INTEGER PRIMARY KEY, at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actor_id INTEGER REFERENCES users(id), action TEXT NOT NULL, target TEXT,
  detail TEXT, ip TEXT, request_id TEXT
);
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
  session_hash TEXT NOT NULL UNIQUE, expires_at TIMESTAMP NOT NULL, revoked_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, ip TEXT, user_agent TEXT
);
CREATE INDEX idx_job_items_job ON job_items(job_id, status);
CREATE INDEX idx_audit_at ON audit_logs(at DESC);

-- AI 최초 판정 불변 (SQLite 예 — PostgreSQL은 같은 조건의 BEFORE UPDATE 트리거 함수로 구현)
CREATE TRIGGER trg_insp_immutable
BEFORE UPDATE OF anomaly_score, ai_judgment, threshold_used, model_version_id ON inspections
BEGIN SELECT RAISE(ABORT, 'IMMUTABLE_FIELD'); END;
```

### 경로 저장 규칙

`inspections.image_path` · `pcb_banks.storage_path` · `job_items.storage_path`는 모두 **저장소 루트 기준 상대 경로(`/`)** 입니다. 서버를 옮기면 `settings.storage_root`(또는 `STORAGE_ROOT`)만 바꾸고 저장소 폴더를 통째로 이동하면 됩니다. 업로드 파일은 **원래 이름을 유지**해 `/uploads/{YYYY}/{MM}/{이름}`(검사 이미지) 또는 `/banks/{pcb_id}/{이름}`(데이터뱅크)에 저장하고, 같은 이름은 아래 규칙으로 처리합니다. 내용이 같은 파일은 SHA-256으로 감지해 알려 주기만 하고 저장은 허용합니다.

### 업로드 이름 충돌 규칙 (덮어쓰기 · 이름 바꿔 저장)

| 단계 | 설계 |
|---|---|
| 이름 정리 | 경로 조각 제거, 유니코드 NFC, Windows 금지 문자는 `_`로 바꿈, 끝 점·공백 제거, 이름 200자 이내(확장자 보존) |
| 충돌 판정 | 같은 폴더에서 이름이 같으면 충돌. 대소문자는 구분하지 않고 비교(Linux·Windows 동작 통일) |
| 1. 확인 | 요청에 `on_conflict`가 없으면 충돌 시 **아무것도 저장하지 않고** `409 NAME_CONFLICT` + `conflicts[{name, suggested_name}]`을 돌려줌 |
| 2. 질문 | 화면이 "덮어쓰기 / 이름 바꿔 저장" 선택창을 띄움(여러 파일이면 한 번에 묻고 선택을 충돌 파일 전체에 적용) |
| 3. 재요청 | 같은 요청을 `on_conflict=overwrite` 또는 `rename`으로 다시 보냄 |
| 이름 바꾸기 | `사진.jpg` → `사진 (1).jpg` → `사진 (2).jpg` … 확장자 앞에 번호를 붙임(확장자가 없으면 `메모 (1)`). 이미 `(숫자)`로 끝나면 그 부분을 뺀 이름 기준으로 **비어 있는 가장 작은 번호**를 사용. 같은 요청 안의 같은 이름끼리도 순서대로 번호 |
| 번호 경쟁 방지 | 파일은 `open(경로, "xb")`(이미 있으면 실패)로 **원자적으로 생성**하고, 동시 업로드로 같은 번호를 잡으면 다음 번호로 재시도 |
| 덮어쓰기 | 임시 파일에 다 쓴 뒤 `os.replace`로 교체(중간에 실패해도 기존 파일 유지). 그 파일을 쓰는 검사 이력이 있으면 `409 FILE_IN_USE`(이력 이미지 보호) — 이름 바꿔 저장만 허용 |
| 기록 | 응답 `saved[{name, final_name, renamed, size, sha256}]`, 덮어쓰기·이름 바꾸기는 감사 로그에 남김 |

### 큰 파일 청크 업로드 (데이터뱅크 20GB)

1. `POST /api/uploads` — 파일 이름·크기·(선택) SHA-256을 보내 업로드를 시작합니다. 이때 이름 충돌 확인과 여유 용량 확인(`507`)을 먼저 하고, `upload_id`와 조각 크기(기본 64MB)를 받습니다.
2. `PUT /api/uploads/{id}` — `Content-Range`와 함께 조각을 차례로 보냅니다. 조각은 `STORAGE_ROOT/.cache/uploads/{id}.part`(점으로 시작해 목록에서 숨김)에 이어 씁니다. 위치가 어긋나면 `409 OFFSET_MISMATCH`와 서버가 받은 `offset`을 돌려주므로, 연결이 끊겨도 그 위치부터 **이어받기**합니다(30일간 유효).
3. `POST /api/uploads/{id}/complete` — 크기와 SHA-256을 검증(`422 CHECKSUM_MISMATCH`)하고, 최종 폴더에서 위 이름 충돌 규칙을 적용한 뒤 이동합니다.

완료되지 않은 임시 파일은 정리 배치가 30일 뒤 삭제합니다. 작은 이미지(100MB 이하)는 `multipart`로 한 번에 보내도 됩니다.

## 3. REST API 전체 목록 (34개)

시안 설계서의 API #1~#21에 백엔드 운영에 필요한 신규 13개(#22~#34)를 더했습니다.

| # | 메서드·경로 | 설명 | 요청(주요 파라미터) | 성공 응답 | 주요 오류 | 권한 | 화면 | 구분 |
|---|---|---|---|---|---|---|---|---|
| 1 | GET /api/dashboard/summary | KPI · 일치율 · 시간대별 · 검토 대기 5건 · 최근 5건 · 불량 유형 분포 | — | 200 {kpi, hourly[], pending[], recent[], defect_dist[]} | 401 | 전체 | SC-01 | 기존 |
| 2 | POST /api/inspections | 검사 1건 생성: 이미지 업로드(multipart) 또는 저장소 경로(JSON) | multipart: image, pcb_id, on_conflict(선택) / JSON: {pcb_id, storage_path} | 201 {id, anomaly_score, ai_judgment, threshold_used, inference_ms} | 400 NOT_AN_IMAGE · 404 PCB_NOT_FOUND · 409 PCB_DISABLED · 409 NAME_CONFLICT · 409 FILE_IN_USE · 413 FILE_TOO_LARGE · 502 INFERENCE_UNAVAILABLE | 전체 | SC-02 | 기존(경로 입력 확장) |
| 3 | GET /api/inspections | 이력 조회 | period, pcb, result, q, page, size | 200 {items[], total, page} | 401 · 422 | 전체 | SC-04 | 기존 |
| 4 | GET /api/inspections/{id} | 상세(스냅샷 포함) | id | 200 {…, threshold_used, model_version, final_judgment} | 404 | 전체 | M-01 | 기존 |
| 5 | GET /api/inspections/{id}/image | 원본 이미지 다운로드 | id | 200 image/*(Content-Disposition: INS-######.확장자) | 404 · 410 IMAGE_DELETED | 전체 | M-01 | 기존 |
| 6 | GET /api/reviews | 검사 관리 목록(검색·필터) | filter(all/pending/done/normal/defect), q, page, size | 200 {items[], counts{}, total} | 401 · 422 | 전체 | SC-03 | 기존 |
| 7 | PUT /api/reviews/{id} | 최종 판정·사유 저장 | {final_judgment, note, updated_at} | 200 {id, final_judgment, reviewed_at} | 404 · 409 REVIEW_CONFLICT · 422 | 전체 | SC-03 | 기존 |
| 8 | GET /api/inspections/{id}/evidence | AI 판단 근거(Heatmap/Mask/Overlay) | id, kind | 200 image/png | 403 · 404 · 501 EVIDENCE_NOT_SUPPORTED | admin | SC-03 | 기존 |
| 9 | GET /api/export/csv | 필터 결과 CSV 내려받기(스트리밍) | 이력 조회와 같은 필터 | 200 text/csv; charset=utf-8 (BOM) | 401 · 422 | 전체 | SC-04 | 기존 |
| 10 | GET·POST /api/pcbs | PCB 목록·등록 | POST {name(≤30자), model_id} | 200 / 201 | 403 · 409 PCB_DUPLICATE · 422 | 조회 전체/등록 admin | SC-05 | 기존 |
| 11 | GET /api/models · PUT /api/models/active | 모델·버전 조회 · 활성 버전 전환 | PUT {version} | 200 | 403 · 404 · 409 | 조회 전체/전환 admin | SC-05 | 기존 |
| 12 | PUT /api/settings/threshold | 기본 임계값 변경(이후 검사에만 적용) | {threshold(0~1)} | 200 | 403 · 422 | admin | SC-05 | 기존 |
| 13 | GET·PUT /api/settings | 카메라 · 보관 기간 · 서버 OS · 저장소 경로 · DB 종류 | PUT {camera?, resolution?, retention_days?, server_os?, storage_root?, db_kind?} | 200 {…} | 403 · 422 SETTING_INVALID(경로 규칙 위반·존재하지 않음·쓰기 불가) | 조회 전체/변경 admin | SC-06 | 기존(항목 확장) |
| 14 | GET·POST·PATCH /api/users | 사용자 조회·추가·활성 전환 | POST {name, company, role, password} | 200 / 201 | 403 · 409 · 422 | 조회 전체/변경 admin | SC-06 | 기존 |
| 15 | GET /api/health/inference | 외부 PatchCore API 헬스체크 | — | 200 {online, latency_ms, checked_at} | —(실패도 200 online=false) | 전체 | 헤더 · M-04 | 기존 |
| 16 | GET /api/stats/summary | 기간별 일별 건수 · 불량 유형 분포 · TOP 5 · KPI | days(7 또는 14) | 200 {daily[], defect_dist[], top5[], kpi{}} | 422 | 전체 | SC-07 | 기존 |
| 17 | POST /api/maintenance/purge | 보관 기간 초과 이미지 정리(이력 유지) | {dry_run} | 200 {targets, freed_bytes, deleted} | 403 · 409 RETENTION_UNLIMITED | admin | SC-08 | 기존 |
| 18 | GET /api/pcbs/{id}/bank | 데이터뱅크 파일 목록·건수 | id | 200 {items[], counts{}} | 404 | 전체 | SC-08 | 기존 |
| 19 | POST /api/pcbs/{id}/bank | 데이터뱅크 파일 업로드(작은 파일 여러 개 — 큰 파일은 청크 API #32~34) | multipart: files[], on_conflict(선택) | 201 {saved[{name, final_name, renamed}], rejected[]} | 403 · 409 NAME_CONFLICT · 409 FILE_IN_USE · 413 · 415 | admin | SC-08 | 기존 |
| 20 | DELETE /api/pcbs/{id}/bank/{file_id} | 데이터뱅크 파일 삭제 | id, file_id | 204 | 403 · 404 | admin | SC-08 | 기존 |
| 21 | GET /api/storage/list | 저장소 폴더 목록(실제 서버 폴더) | path(기본 `/`), cursor, limit(1~1000, 기본 200), q(≤200자), images_only, count_images | 200 {path, parent, entries[], next_cursor, truncated, skipped} | 400 PATH_INVALID · 400 PATH_TRAVERSAL · 403 PATH_OUTSIDE_ROOT · 404 PATH_NOT_FOUND · 400 NOT_A_DIRECTORY · 503 STORAGE_UNAVAILABLE | 전체 | SC-02 | 기존(본 문서에서 상세화) |
| 22 | GET /api/storage/info | 서버 OS · 저장소 표시 경로 · 쓰기 가능 · 여유 용량 | — | 200 {os, root_display, writable, free_bytes, total_bytes, free_level(ok·caution·warning), retention_days} | 401 · 503 | 전체(경로 표시는 admin) | SC-02 · SC-06 | 신규 |
| 23 | GET /api/storage/thumb | 목록용 썸네일(WebP, 캐시) | path, w(160 또는 320) | 200 image/webp (ETag · Cache-Control) | 403 · 404 · 415 NOT_AN_IMAGE | 전체 | SC-02 | 신규 |
| 24 | POST /api/inspections/batch | 선택한 경로 최대 500개를 비동기 일괄 검사로 등록 | {pcb_id, paths[≤500]} | 202 {job_id, accepted, skipped[]} | 413 BATCH_TOO_LARGE · 404 · 409 PCB_DISABLED · 503 | 전체 | SC-02 · FN-22 | 신규 |
| 25 | GET /api/jobs/{id} | 일괄 검사 진행률·건별 결과 | id | 200 {status, done, total, items[{path, status, inspection_id, error}]} | 404 JOB_NOT_FOUND | 전체(본인 잡 · admin은 전체) | SC-02 | 신규 |
| 26 | GET /api/jobs/{id}/events | 진행 이벤트 SSE(재접속 시 Last-Event-ID로 이어받기) | Last-Event-ID | 200 text/event-stream | 404 | 전체 | SC-02 | 신규(선택) |
| 27 | POST /api/auth/login | 로그인 | {name, password} | 200 {user} + 세션 쿠키(Set-Cookie, 2시간) | 401 AUTH_FAILED | 공개 | 로그인 | 신규 |
| 28 | POST /api/auth/logout | 로그아웃(서버의 세션 폐기 + 쿠키 삭제) | — | 204 | — | 전체 | 헤더 | 신규 |
| 29 | GET /api/auth/me | 내 정보·역할 | — | 200 {id, name, role} | 401 | 전체 | 헤더 | 신규 |
| 30 | GET /api/audit-logs | 감사 로그 조회 | from, to, actor, action, page | 200 {items[], total} | 403 | admin | SC-06 | 신규 |
| 31 | GET /healthz · /readyz | 프로세스 생존 · 준비 상태(DB·저장소·어댑터) | — | 200 {status, checks{}} | 503 | 공개(내부망) | 운영 | 신규 |
| 32 | POST /api/uploads | 큰 파일 업로드 시작(이름 충돌 확인 포함) | {target(bank·upload), pcb_id, filename, size, sha256(선택), on_conflict(선택)} | 201 {upload_id, chunk_size, offset} | 409 NAME_CONFLICT · 413 FILE_TOO_LARGE · 415 · 507 INSUFFICIENT_STORAGE | 전체(bank는 admin) | SC-02 · SC-08 | 신규 |
| 33 | PUT /api/uploads/{id} | 조각 전송(Content-Range, 본문은 원본 바이트, 이어받기) | Content-Range: bytes 시작-끝/전체, 본문 ≤256MB | 200 {offset} | 404 · 409 OFFSET_MISMATCH · 413 | 본인 | SC-02 · SC-08 | 신규 |
| 34 | POST /api/uploads/{id}/complete | 크기·SHA-256 검증 후 최종 위치로 이동(이름 충돌 규칙 적용) | — | 201 {saved{name, final_name, renamed, size, sha256}} | 404 · 409 NAME_CONFLICT · 409 FILE_IN_USE · 422 CHECKSUM_MISMATCH | 본인 | SC-02 · SC-08 | 신규 |

## 4. API 공통 규약

| 항목 | 규약 |
|---|---|
| 형식 | JSON(UTF-8) · 시각은 UTC ISO 8601 · 파일 업로드는 `multipart/form-data` · CSV는 UTF-8 BOM |
| 인증 | 로그인 때 받은 **세션 쿠키**를 브라우저가 자동으로 보냄. 웹과 API를 같은 주소로 두면(nginx가 `/api`를 전달) CORS 설정이 필요 없고 `fetch` 기본값으로 충분함. 주소가 다르면(포트만 달라도) `credentials: include`와 `CORS_ORIGINS` 지정이 필요. 토큰·`Authorization` 헤더 없음 |
| 오류 | `{code, message, request_id}` + 아래 오류 코드 표. 메시지는 한국어, 스택 트레이스는 응답에 넣지 않음 |
| 페이지 | 이력·검토: `page`/`size`(최대 500). 폴더 목록: 커서(`cursor`/`limit`≤1000) |
| 요청 ID | 모든 응답 헤더 `X-Request-ID`, 로그·감사에 같은 값 기록 |
| 상태 변경 | 검토 확정은 `updated_at`을 함께 보내 서로 덮어쓰지 않게 하고(낙관적 잠금), 충돌은 `409 REVIEW_CONFLICT` |
| 멱등 | 잡 건별 `(job_id, seq)`; 설정 저장은 같은 값 재전송도 성공 |
| 제한 | **요청 횟수 제한(rate limit)과 로그인 제한은 두지 않음.** 서버 보호는 페이지·스캔 상한과 PatchCore API 동시 호출 수로만 하고, 필요해지면 nginx(`limit_req`) 같은 앞단에서 추가 |
| 캐시 | 목록·통계는 캐시하지 않음(통계 60초 서버 캐시), 썸네일은 ETag |

### 오류 코드

| 코드 | HTTP | 의미 | 조치 |
|---|---|---|---|
| NAME_CONFLICT | 409 | 같은 이름의 파일이 이미 있음(저장 안 함, `conflicts[]`에 이름과 제안 이름) | `on_conflict=overwrite` 또는 `rename`으로 다시 요청 |
| FILE_IN_USE | 409 | 덮어쓸 파일을 검사 이력이 사용 중(이력 보호) | 이름 바꿔 저장(`rename`) |
| OFFSET_MISMATCH | 409 | 조각 시작 위치가 서버가 받은 위치와 다름 | 응답의 `offset`부터 다시 전송 |
| CHECKSUM_MISMATCH | 422 | 업로드 완료 후 크기 또는 SHA-256 불일치 | 파일을 처음부터 다시 업로드 |
| INSUFFICIENT_STORAGE | 507 | 저장소 여유 용량 부족 | 용량 확보 후 재시도 |
| CSRF_REJECTED | 403 | 허용되지 않은 출처의 변경 요청 | 허용된 웹 주소에서 요청 |
| AUTH_REQUIRED | 401 | 로그인이 필요하거나 로그인 쿠키가 만료됨(2시간) | 다시 로그인 |
| AUTH_FAILED | 401 | 이름 또는 비밀번호 불일치 | 재입력(횟수 제한 없음, 실패는 감사 로그에 기록) |
| FORBIDDEN | 403 | 역할 권한 부족(서버 검증) | 관리자 문의 |
| VALIDATION_ERROR | 422 | 요청 값 형식 오류 | 메시지의 필드 수정 |
| PATH_INVALID | 400 | 경로에 널 문자·금지 문자·예약어·길이 초과 | 경로 수정 |
| PATH_TRAVERSAL | 400 | `..` 상위 경로 사용 | 거부(감사 로그 기록) |
| PATH_OUTSIDE_ROOT | 403 | 정규화 결과가 저장소 루트 밖(심볼릭 링크 포함) | 거부(감사 로그 기록) |
| PATH_NOT_FOUND | 404 | 폴더·파일이 없음(Linux는 대소문자 구분) | 경로·대소문자 확인 |
| NOT_A_DIRECTORY | 400 | 폴더가 아니라 파일 경로 | 상위 폴더로 이동 |
| NOT_AN_IMAGE | 415 | 허용 이미지(PNG·JPG·BMP·WebP)가 아니거나 내용이 위조됨 | 이미지 파일 사용 |
| FILE_TOO_LARGE | 413 | 이미지가 상한(기본 100MB)을 넘음 | 파일 축소 |
| PERMISSION_DENIED | 403 | 서버 계정이 폴더·파일을 읽을 권한 없음 | 서버 권한 설정 |
| STORAGE_UNAVAILABLE | 503 | 저장소 루트가 마운트되지 않았거나 접근 불가 | 운영자 점검(헬스체크 실패) |
| PCB_NOT_FOUND | 404 | 등록되지 않은 PCB 종류 | PCB 종류 선택 확인 |
| PCB_DISABLED | 409 | 검사 불가 상태의 PCB 종류 | 관리자가 상태 변경 |
| BATCH_TOO_LARGE | 413 | 일괄 검사 장수가 상한(500)을 넘음 | 나누어 요청 |
| JOB_NOT_FOUND | 404 | 없는 잡 번호 | — |
| REVIEW_CONFLICT | 409 | 다른 사용자가 먼저 수정함(updated_at 불일치) | 새로고침 후 재판정 |
| INFERENCE_UNAVAILABLE | 502 | 외부 PatchCore API 장애·타임아웃 | 재시도(저장하지 않음) |
| IMAGE_DELETED | 410 | 보관 기간 정리로 원본 이미지가 삭제됨 | 이력만 조회 가능 |
| RETENTION_UNLIMITED | 409 | 보관 기간이 무제한이라 정리 대상 없음 | — |
| SETTING_INVALID | 422 | 설정값 검증 실패(경로 규칙·존재·쓰기 권한) | 메시지에 따라 수정 |

## 5. 일괄 검사 잡 설계

1. `POST /api/inspections/batch` — 경로를 `parse_rel`로 검증하고 중복 제거, 파일 존재·이미지 여부를 **미리 확인**해 불가능한 경로는 `skipped[]`로 알립니다. 상한 초과는 `413`.
2. `jobs`/`job_items`를 한 트랜잭션으로 저장하고 `202`로 즉시 응답합니다.
3. 워커가 `QUEUED` 잡을 가져와 `PATCHCORE_CONCURRENCY`(기본 **100**)만큼 **PatchCore API를 동시에 호출**합니다(비동기 `httpx`라 100건이 스레드를 100개 쓰지는 않습니다). 이미지는 호출 직전에 파일에서 읽어 메모리에 오래 두지 않고, PatchCore API가 `429`·`503`으로 거절하면 PatchCore API 동시 호출 수를 절반으로 줄였다가 서서히 되돌립니다. 실제 시연은 **PostgreSQL**로 진행하므로 100건의 결과 저장이 병렬로 처리됩니다(SQLite는 개발 PC 전용이며 쓰기가 한 줄씩 처리됨). 남은 전제는 **PatchCore API가 동시 100건을 받아 주는지** 연동 스파이크에서 확인하는 것입니다. 건마다 결과(`inspections` 저장)와 `job_items` 상태를 **같은 트랜잭션**으로 갱신합니다.
4. 외부 API 실패(`INFERENCE_UNAVAILABLE`)는 건을 `FAILED`로 두고 최대 3회 재시도하며 **검사 레코드를 만들지 않습니다.**
5. 서버 재시작 시 `RUNNING` 건을 `PENDING`으로 되돌려 이어서 처리합니다(이미 `inspection_id`가 있으면 건너뜀).
6. 화면은 `GET /api/jobs/{id}`를 2초 간격으로 조회하거나 SSE(`Last-Event-ID`로 이어받기)로 진행률을 갱신합니다. 시안의 진행 막대·건별 점수 표시와 같은 데이터를 제공합니다.
7. 이상 의심 건은 `final_judgment = NULL`로 검토 대기에 들어가고, 정상은 자동 확정됩니다.

## 6. `InferenceAdapter`

```python
class InferenceAdapter(Protocol):
    async def predict(self, image: bytes, model_version: str) -> InferenceResult: ...   # {anomaly_score, elapsed_ms}
    async def health(self) -> tuple[bool, int]: ...                                     # (online, latency_ms)

class ExternalPatchCoreAdapter:   # INFERENCE_MODE=external — httpx · 타임아웃 60초 · 5xx 2회 재시도 · 실패 시 InferenceError(저장 안 함)
class MockAdapter:                # INFERENCE_MODE=mock — 시드 점수 순환(시안과 동일), 개발·시연·장애 시 즉시 전환
```

| 항목 | 내용 |
|---|---|
| 호출 | `POST {INFERENCE_API_URL}` — `{image: base64, model, version}` → `{anomaly_score, elapsed_ms}` (실제 형식은 연동 스파이크 후 어댑터 안에서만 수정) |
| 오류 | 타임아웃·5xx·형식 오류 → `InferenceError` → API는 `502 INFERENCE_UNAVAILABLE`, 저장하지 않음 |
| 헬스체크 | 10초 타임아웃, 결과는 `GET /api/health/inference`와 `/readyz`에 반영(실패해도 `online=false`로 200) |
| 개인정보 | 이미지가 외부로 나가므로 기업 실데이터는 사용 전 동의·마스킹, 전송 대상 주소는 환경변수의 허용 목록으로 제한, 전송 사실은 감사 로그 |

## 7. 인증과 권한

* **계정:** `users`에 `password_hash`(argon2id) 추가. 시안의 4개 시연 계정을 시드로 이관하되 운영에서는 최초 로그인 시 비밀번호 변경을 강제합니다.
* **로그인 쿠키(토큰 체계 없음):** 로그인에 성공하면 서버가 무작위 세션 값을 만들어 `sessions`에 **해시로 저장**하고, 같은 값을 `httpOnly`·`SameSite=Lax` 쿠키로 내려 줍니다(HTTP로 운영하므로 `Secure` 속성은 끔 — `COOKIE_SECURE=false`). 쿠키 유효 시간은 **로그인 후 2시간**(`SESSION_HOURS`)이며, 만료되면 다시 로그인합니다. 로그아웃하면 서버에서 세션을 폐기하고 쿠키를 지웁니다. 쿠키로 인증하므로 변경 요청의 `Origin` 검사로 CSRF를 막습니다(SEC-11). HTTP에서는 브라우저가 `Secure` 쿠키를 저장하지 않으므로 반드시 꺼야 하고, 비밀번호와 쿠키가 암호화되지 않고 오가므로 **내부망·시연망 전용**입니다(R-09). HTTPS로 바꿀 때는 `COOKIE_SECURE=true`만 켜면 됩니다.
* **로그인 제한 없음:** 실패 횟수 제한·계정 잠금은 두지 않습니다. 대신 모든 로그인 실패를 감사 로그(IP·계정·시각)에 남기고, 비밀번호는 argon2id 해시로 저장합니다. 외부에 공개하는 운영 환경에서는 앞단(nginx·방화벽)의 제한을 권장합니다.
* **권한 검증:** `require_role("admin")` 의존성을 모든 관리자 API에 선언하고, 잡·감사처럼 소유자가 있는 리소스는 소유자 또는 `admin`만 허용합니다.
* **후속:** 기업 SSO(OIDC) 연동 시 `current_user`만 교체하면 되도록 의존성으로 분리합니다.

## 8. 보관 기간 정리 · 마이그레이션 · 백업

| 주제 | 설계 |
|---|---|
| 보관 기간 | `settings.retention_days`: 30 · 90 · 180 · 365 · **0 = 무제한**. 무제한이면 정리 배치와 `POST /api/maintenance/purge`는 아무것도 삭제하지 않음(`409 RETENTION_UNLIMITED`) |
| 정리 배치 | 매일 03:00. 미완료 업로드 임시 파일(30일 초과)도 함께 삭제. `created_at < now - retention_days`이고 `images_deleted_at IS NULL`인 건의 **원본 파일만** 삭제, 레코드·판정·점수는 유지, `images_deleted_at` 기록, 이후 이미지 요청은 `410 IMAGE_DELETED`. `dry_run`으로 대상·확보 용량을 먼저 확인. 삭제 실패(Windows 열린 파일 등)는 다음 실행으로 이월 |
| 마이그레이션 | Alembic 리비전으로만 스키마를 바꿈. SQLite는 `batch_alter_table`을 사용해 두 DB에서 같은 리비전이 동작하게 함 |
| 시드 | 개발·시연용 120건(정상 108 · 불량 7 · 대기 5)을 시안과 같은 규칙으로 적재하는 스크립트(운영에서는 실행하지 않음) |
| 백업 | DB: SQLite `.backup` / PostgreSQL `pg_dump`(일 1회, 1년 보관) · 저장소: `rsync`(Linux) / `robocopy`(Windows) 증분 · 복구 리허설을 인수 시험에 포함 |

## 9. 환경변수

| 이름 | 예시 | 설명 | 필수 |
|---|---|---|---|
| APP_ENV | production | development / production — 오류 상세·CORS·시드 동작 구분 | 예 |
| DATABASE_URL | postgresql+psycopg://circuiteye:***@localhost/circuiteye · sqlite:///./data/app.db | SQLAlchemy 접속 문자열(OS 공통) | 예 |
| STORAGE_ROOT | /srv/circuiteye/storage · D:\circuiteye\storage | 검사 이미지 저장소 루트(절대 경로, 존재하고 쓰기 가능해야 시작) | 예 |
| SERVER_OS_HINT | auto | auto(자동 감지) / linux / windows — 표시 경로 규칙, 보통 auto | 아니오 |
| INFERENCE_API_URL | https://…/predict | 외부 PatchCore API 주소(어댑터 전용) | 예(Mock이면 아니오) |
| INFERENCE_API_KEY | *** | 외부 API 인증키(로그·응답에 노출 금지) | 예(Mock이면 아니오) |
| INFERENCE_MODE | external | external / mock — 장애·시연 시 즉시 전환 | 아니오 |
| SESSION_HOURS | 2 | 로그인 쿠키 유효 시간(시간, 기본 2) | 아니오 |
| CORS_ORIGINS | http://192.168.0.10 | 허용 웹 주소(쉼표 구분, `*` 금지, 변경 요청의 Origin 검사에도 사용). 웹과 API를 같은 주소로 두면 CORS 자체가 필요 없음 | 예 |
| MAX_IMAGE_MB | 100 | 이미지 한 장 크기 상한 | 아니오 |
| MAX_BATCH | 500 | 일괄 검사 한 번에 최대 장수 | 아니오 |
| PATCHCORE_CONCURRENCY | 100 | PatchCore API 동시 호출 수(기본 100 — PatchCore API가 받아 주는 수 이하로 맞춤) | 아니오 |
| MAX_BANK_GB | 20 | 데이터뱅크 파일 한 개 크기 상한 | 아니오 |
| UPLOAD_CHUNK_MB | 64 | 청크 업로드 조각 크기(MB, 최대 256) | 아니오 |
| UPLOAD_KEEP_DAYS | 30 | 미완료 업로드 이어받기 유효·임시 파일 보관(일) | 아니오 |
| COOKIE_SECURE | false | 로그인 쿠키의 Secure 속성. HTTP 환경은 false(브라우저가 Secure 쿠키를 저장하지 않음), HTTPS 전환 시 true | 아니오 |
| INFER_TIMEOUT_SEC | 60 | 외부 API 호출 제한 시간(초) | 아니오 |
| LOG_LEVEL | INFO | JSON 구조화 로그 수준 | 아니오 |

## 10. 운영·관측

* **로그:** JSON 구조화(시각 · 수준 · 요청 ID · 사용자 · 경로 · 지연). 비밀정보는 마스킹.
* **헬스체크:** `/healthz`는 프로세스 생존만, `/readyz`는 DB 연결 · `STORAGE_ROOT` 접근/쓰기 · 어댑터 상태를 점검해 하나라도 실패하면 `503`.
* **메트릭:** 요청 수·지연·오류율, 잡 큐 길이, 외부 API 지연·실패율, 저장소 여유 용량. 여유 용량 **10% 이하는 "주의", 5% 이하는 "경고"** 로 두 단계 알림(주의는 화면 안내, 경고는 화면 안내와 관리자 알림 로그).
* **알림(후속):** 저장소 용량·외부 API 장애·정리 배치 실패를 담당자에게 통지.

---

# PART 05. 비기능 요구사항 · 일정 · 인수

## 1. 비기능 요구사항

| 구분 | 요구(설계 목표) |
|---|---|
| 성능 | PART 03 · 9장 표의 목표(측정 후 확정) |
| 가용성 | 외부 API·저장소 장애가 이력·검토·설정을 막지 않음, 서버 재시작 후 잡 재개 |
| 보안 | PART 03 · 7장 보안 규칙 전부, CORS 허용 목록, 쿠키 보안 속성, 비밀정보 환경변수 |
| 이식성 | Linux·Windows 동일 코드·동일 DB 스키마·동일 API, CI 매트릭스로 양 OS 테스트 |
| 유지보수 | 라우터-서비스-어댑터 분리, 마이그레이션 필수, 경로·판정 규칙은 서비스 한 곳 |
| 확장성 | 단일 서버(MVP) → 잡 큐(`arq`/`RQ`)·다중 워커·객체 저장소(S3 호환)로 확장 가능한 어댑터 경계 |
| 감사 | 로그인·판정 변경·설정 변경·정리·경로 거부를 추가 전용으로 기록 |

## 2. 개발 일정 (제안 · 3인 기준, 확정 아님)

| 단계 | 기간 | 작업 | 산출물 | 완료 기준 |
|---|---|---|---|---|
| 1단계 기반 | 1주차 | 프로젝트 골격(FastAPI·SQLAlchemy·Alembic) · 설정/환경변수 · 인증·RBAC · 오류·로그 · 시드(120건) | 서버 골격, 마이그레이션, 로그인 API | /healthz 정상, 로그인·권한 테스트 통과, 시안과 같은 시드 적재 |
| 2단계 저장소 API | 2주차 | BE-03~06 경로 검증 · 폴더 목록 · 썸네일 · 저장소 정보 · 설정 검증(BE-15) | API #21~23, #13 | 경로 테스트 벡터 18종 Linux·Windows 모두 통과, 10만 개 폴더 응답 시간 측정 |
| 3단계 검사 도메인 | 3주차 | BE-07·09·10·11·12 단건 검사 · InferenceAdapter(+Mock) · 판정 불변 · 검토 확정 · 이력/CSV | API #2~9 | 불변 규칙·스냅샷 격리·API 오류 시 미저장 테스트 통과 |
| 4단계 일괄·배치 | 4주차 | BE-08·13·16·17 일괄 검사 잡 · 통계 · 데이터뱅크 · 보관 정리 배치 | API #16~20, #24~26, #32~34 | 50장 일괄 검사 성공·실패 재시도·재시작 복구 시나리오 통과 |
| 5단계 통합·배포 | 5주차 | 웹 연동 · 감사 로그 · 보안 점검 · Linux/Windows 배포 · 백업 · 인수 시험 | API #27~31, 배포 문서 | 인수 체크리스트 전 항목 통과, 비밀정보 스캔 0건 |

## 3. 인수 체크리스트

| ID | 항목 | 기준 |
|---|---|---|
| AC-01 | 저장소 목록 API | 경로 테스트 벡터 18종이 Linux와 Windows 양쪽에서 기대 결과와 일치 |
| AC-02 | 루트 탈출 방지 | `..`·절대 경로·심볼릭 링크·정션·ADS·예약어 시도가 모두 거부되고 감사 로그에 남음 |
| AC-03 | 상대 경로 호환 | Linux에서 만든 DB를 Windows 서버로 옮겨(저장소 루트만 변경) 이력 이미지가 그대로 열림 |
| AC-04 | 일괄 검사 | 일괄 검사(예: 50장·500장)에서 외부 API 실패 건은 미저장·재시도 가능, 서버 재시작 후 미완료 건이 이어짐 |
| AC-05 | 불변 규칙 | ai_judgment 등 4개 필드는 API·DB 어디서도 수정되지 않음(트리거 테스트 포함) |
| AC-06 | 권한 | 검사원 로그인으로 관리자 API 호출 시 모두 403, 절대 저장소 경로는 검사원 응답에 없음 |
| AC-07 | 보관 기간 | 무제한(0)이면 정리 배치가 아무것도 삭제하지 않고, 기간 설정 시 초과 이미지만 삭제되며 이력은 유지 |
| AC-08 | 장애 격리 | 외부 API 또는 저장소 장애 시에도 이력 조회·검토·설정 화면은 정상 동작 |
| AC-09 | 성능(설계 목표) | 폴더 목록 200건 p95 1초 이하, 썸네일 캐시 적중 p95 300ms 이하, 일괄 50장 완료(모의 어댑터) 3분 이하 — 넉넉하게 잡은 목표이며 측정 후 확정 |
| AC-10 | 보안 | 비밀정보 스캔 0건, CORS `*` 없음, 쿠키 httpOnly·SameSite=Lax(HTTP 환경은 Secure 제외), 같은 이름 업로드가 덮어쓰기·이름 바꾸기(`(1)`) 모두 정상 동작 |

## 4. 시안(프런트) 연동 시 변경 사항

| 시안 코드/화면 | 서버 연동 시 할 일 |
|---|---|
| `fsTree()` 가상 폴더 | `GET /api/storage/list` 호출로 교체(`fmGo`가 폴더 이동 시마다 호출, 커서로 더 보기) |
| `fsParse()` 경로 입력 해석 | 화면은 입력을 상대 경로로 변환해 `path`로 전달하고, 최종 판단은 서버의 오류 코드를 그대로 표시 |
| `fsImages()` 폴더 하위 이미지 수집 | 폴더 체크 시 하위 폴더를 재귀 조회(상한 있음)하거나 서버의 폴더 확장 기능(후속) 사용 |
| `fmAdd()` → `queueAdd` | 선택 경로를 `POST /api/inspections/batch`로 전송, `job_id`로 진행률 표시 |
| `sampleSrc()` 썸네일 | `GET /api/storage/thumb?path=&w=160` |
| `setStoragePath`·`setServerOs` | `PUT /api/settings` 호출, 서버의 `SETTING_INVALID` 메시지를 그대로 표시 |
| 시드 120건·`mockApiScore` | 서버 시드 스크립트·`MockAdapter`로 이관(`INFERENCE_MODE=mock`) |
| 브라우저 메모리 데이터뱅크 | API #18~#20과 서버 저장소 `/banks/{pcb_id}/…`로 교체 |

## 5. 리스크와 실행 전 확인 사항

| ID | 리스크 | 영향 | 대응 |
|---|---|---|---|
| R-01 | 외부 PatchCore API의 제한·가용성·응답 형식 미확정 | 검사 불가·일정 지연 | 연동 스파이크 0.5일 선행, MockAdapter로 개발·시연 지속, 어댑터 내부에서만 형식 변환 |
| R-02 | Windows 개발 환경과 Linux 운영 환경의 경로·대소문자·권한 차이 | 운영 이관 후 파일을 못 찾는 장애 | 상대 경로 저장 · 양 OS 경로 테스트 벡터 CI 실행 · 이름 규칙을 OS 무관하게 적용 |
| R-03 | 대용량 이미지·폴더로 목록·썸네일 지연 | 화면 지연·서버 부하 | 페이지·스캔 상한·썸네일 캐시, 이미지 개수는 선택 계산 |
| R-04 | 저장소 마운트(NAS 등) 장애 | 목록·검사 불가 | /readyz 점검, STORAGE_UNAVAILABLE 안내, 조회·검토 기능은 계속 동작 |
| R-05 | 업로드 이미지가 외부 API로 전송됨(기업 실데이터) | 정보 유출 우려 | 사용 전 동의·마스킹, 온프레미스 모델 교체 경로(어댑터), 전송 감사 기록 |
| R-06 | 일괄 검사 중 서버 재시작 | 작업 유실·중복 저장 | DB 기반 잡·건별 상태·멱등 키(job_id+seq)로 재개 |
| R-07 | 공개 데이터셋(PKU 등) 라이선스 미확인 | 공개 배포 시 권리 문제 | 시안 문서의 조치 유지(확인 전까지 비공개 또는 제거 절차), 운영은 자체 촬영 이미지 사용 |
| R-08 | 실제 불량 유형 입력 체계 부재 | 통계의 불량 유형 신뢰도 낮음 | 검사 관리에서 유형 선택 입력(`defect_type`)을 후속 확장으로 추가 |
| R-09 | HTTP(평문) 운영 — 로그인 비밀번호와 세션 쿠키가 암호화되지 않고 전송됨 | 같은 망의 제3자가 도청하면 계정 탈취 | 시연·내부망 한정, 외부 공개 금지, `COOKIE_SECURE=false`는 HTTP 전용 설정, 외부 접속 전에는 HTTPS로 전환(인증서 + `COOKIE_SECURE=true`) |
| R-10 | 업로드 중 연결 끊김·20GB 대용량 전송 실패 | 처음부터 재전송, 임시 파일이 쌓임 | 64MB 청크 이어받기, 미완료 임시 파일 30일 뒤 자동 삭제, 완료 시 SHA-256 검증 |

### 구현 전에 합의할 항목

1. **저장소 위치와 용량:** 운영 서버의 `STORAGE_ROOT`(로컬 디스크 vs NAS), 예상 이미지 수·용량, 백업 주기.
2. **외부 API 계약:** 엔드포인트·인증 방식·요청 제한·응답 필드(연동 스파이크 결과).
3. **서버 OS:** 운영은 Linux, 개발은 Windows인지(양쪽 CI가 필요한지).
4. **보관 기간 정책:** 기본값(90일)과 `무제한` 허용 범위, 삭제 전 승인 필요 여부.
5. **폴더 선택 시 하위 폴더 처리:** 화면 재귀 조회로 충분한지, 서버의 폴더 확장 API가 필요한지.
6. **인증 방식:** 로컬 계정으로 시작하고 SSO는 후속인지.
7. **공개 데이터셋(PKU 등) 라이선스:** 시안 문서의 미확인 조치를 유지하는지.
8. **전송 구간:** 시연·운영 모두 HTTP(평문)로 진행하는지, 외부 접속이 생기는 시점에 HTTPS로 바꾸는지(R-09).
9. **덮어쓰기 허용 범위:** 데이터뱅크 파일은 덮어쓰기를 허용하되, 검사 이력이 쓰는 이미지는 막는 정책(`FILE_IN_USE`)으로 충분한지.

## 6. 결론

백엔드는 **"루트 하나, 상대 경로, 서버가 강제하는 규칙"** 이 중심입니다. 폴더 목록 API는 경로 검증(양 OS 공통 이름 규칙 + 루트 하위 확인)과 상한·페이지로 안전하게 만들고, 검사는 **경로를 받아 서버가 직접 읽는 방식**으로 연결합니다. 일괄 검사는 DB 기반 잡으로 재개 가능하게 하고, 판정 불변·불완전 검사 미저장·외부 의존 격리라는 시안의 규칙을 서버와 DB에서 한 번 더 강제합니다. 먼저 **저장소 API(2단계)** 를 경로 테스트 벡터와 함께 완성하면, 시안의 파일 관리자를 가상 폴더에서 실제 서버로 바로 전환할 수 있습니다.
