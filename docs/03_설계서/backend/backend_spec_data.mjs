/**
 * CircuitEye 백엔드 설계서의 표 데이터(단일 출처).
 * build_backend_spec.mjs 가 이 데이터로 ① 설계서 .md 의 표 ② 명세목록 .csv 를 함께 만든다 (문서와 CSV가 어긋나지 않게).
 * 필드 순서는 각 표의 열 순서와 같다.
 */

/** 기능 목록: [ID, 이름, 설명, 세부(핵심 규칙), 권한, 관련 화면·기능, 우선순위] */
export const FUNCS = [
  ["BE-01","인증·세션","계정 로그인 · 로그아웃 · 내 정보, 로그인 쿠키(세션) 발급·만료","비밀번호 argon2id 해시, 로그인 성공 시 세션 쿠키(httpOnly) 발급 · 유효 2시간(토큰 없음) · 세션은 DB에 저장(서버를 다시 시작해도 유지), 본인 비밀번호 변경·관리자 재설정 시 그 계정의 세션 즉시 폐기, 오류 응답은 계정 존재 여부를 알리지 않음, 요청 횟수 제한·계정 잠금 없음(실패는 감사 로그에 기록)","공개/전체","로그인 · 헤더","P0"],
  ["BE-02","권한 검증(RBAC)","모든 쓰기·관리자 API에서 역할(ADMIN/USER) 서버 검증","FastAPI 의존성 require_role(), UI 숨김에 의존하지 않음","전체","전 화면","P0"],
  ["BE-03","검사 접수(큐 등록)","업로드한 이미지를 SeaweedFS에 원본으로 저장하고 검사를 `WAITING`으로 대기열에 등록","이미지 10MB·형식·매직 바이트 검사 후 SeaweedFS `originals/`에 저장, PCB↔모델 연결·모델 상태(ACTIVE) 확인, 한 검사에 사진 1장, 접수하면 대기열에서 순서대로 자동 실행, 재검사는 `previous_inspection_id`로 이전 검사와 연결","전체","SC-02 · FN-05~07","P0"],
  ["BE-04","검사 대기열(큐)","대기 중인 검사를 **1건씩 순서대로** 실행(동시 AI 검사 1건), 대기 순번·진행률 조회","DB의 검사 상태가 곧 대기열(`WAITING`→`ING`→`COMPLETED`/`FAILED`/`CANCELLED`), 등록 순서(FIFO)로 한 건씩 엔진 호출(`MAX_CONCURRENT_INSPECTIONS`=1), 별도 Redis·Worker 없이 FastAPI 내부 작업 관리자 사용, 엔진 호출이 끝나기 전에는 슬롯을 놓지 않음, 서버 재시작 시 남은 `ING`는 `FAILED`로 조정(재검사로 다시 등록)하고 `WAITING`은 이어서 처리, 취소된 검사에 늦게 도착한 결과는 반영하지 않음","전체","SC-02 · FN-22","P0"],
  ["BE-05","InferenceAdapter","외부 PatchCore 엔진 REST(`/health` · `POST /predict/anomaly`) 호출, 응답을 공통 형식(image_anomaly_score · ai_judgment · threshold · heatmap · anomaly_map · preprocessed_image)으로 정규화, 헬스체크","타임아웃 60초 · 5xx 2회 재시도 · 헬스체크 10초 · MockAdapter 전환(환경변수), 엔진 응답 스키마는 개발 0단계에서 먼저 검증","내부","FN-05 · FN-19","P0"],
  ["BE-06","판정 규칙","엔진이 돌려준 점수·판정·임계값을 그대로 기록하고 불변 보존","image_anomaly_score · ai_judgment · threshold_used · model_version_id 수정 금지(DB 트리거로도 차단), 서버가 임계값을 바꾸거나 점수로 판정을 다시 계산하지 않음(임계값 조정은 추후), 필수 결과 파일이 저장되지 않으면 `COMPLETED`로 처리하지 않음, 점수를 확률이나 0~1 값으로 가정하지 않음","내부","FN-06","P0"],
  ["BE-07","검토 확정","사용자 최종 판정·사유 저장","재판정 가능, **확정한 판정을 검토 대기로 되돌릴 수 있음**(`final_judgment`를 NULL로 보내면 `final_judgment` · `reviewed_by` · `reviewed_at`을 비우고 사유(`inspector_note`)는 남김, 완료(`COMPLETED`)한 검사만, AI 정상 자동 확정 건도 가능, 이미 대기인 건은 409 `REVIEW_NOT_CONFIRMED`, 감사 로그에 이전 판정 기록), ai_judgment 불변, 낙관적 잠금(updated_at 비교)으로 동시 수정 충돌 방지","전체","SC-03 · FN-08~09","P0"],
  ["BE-08","이력 조회","기간·PCB·모델·상태·결과·검색어 필터, `limit`/`offset` 목록","인덱스 사용, 최신 생성 순 기본 50건, 전체 건수는 `X-Total-Count` 헤더","전체","SC-04 · FN-11~13","P0"],
  ["BE-09","대시보드·통계 집계","검사 상태별 건수 · AI 판정 건수 · 검토 완료·대기 건수 · 일별 PASS/FAIL · 모델별 성능(일치율·오경보율·검출률·평균 AI 소요시간)을 `GET /api/dashboard` 한 곳에서 제공","`DashboardService`가 DB View의 집계용 건수를 받아 비율을 계산(View는 건수·시간 합계만 제공, 원본 데이터 중복 저장 없음). 기간은 KST이며 검사 **생성일** 기준 코호트(자정 이후 완료돼도 생성일에 반영, 지금 상태로 집계). 일치율 = (AI PASS·사용자 PASS + AI FAIL·사용자 FAIL) ÷ 검토 완료, 오경보율 = AI FAIL·사용자 PASS ÷ 사용자 PASS 전체, 검출률 = AI FAIL·사용자 FAIL ÷ 사용자 FAIL 전체, 평균 AI 소요시간 = `inference_ms` 평균(초). 검토 완료 = `COMPLETED` 중 `final_judgment`가 있는 건(AI 정상 자동 확정 건 포함), 검토 대기 = `COMPLETED` 중 `final_judgment`가 NULL. 분모가 0이면 null. 모든 조회에 날짜·PCB·모델 필터를 적용. 사용자 판정 기반 운영 지표이며 독립 정답이 보장된 검출 성능이 아님. 결과 캐시는 선택(적용하면 60초)","전체","SC-01 · SC-07 · FN-20","P1"],
  ["BE-10","PCB·모델·연결 관리","PCB 등록 · 모델 조회·상태 변경(ACTIVE/DEVELOPING/INACTIVE) · PCB↔모델 연결(다대다)","검사 가능 여부 = 연결 활성 + 모델 ACTIVE, 같은 쌍 중복 등록은 409, 비활성 연결은 PATCH로 재활성화, 실행 어댑터 매핑이 없는 모델은 활성화하지 않음, 변경은 이후 검사에만 적용, 변경 감사 기록","조회 전체/변경 ADMIN","SC-05 · FN-14~16","P0"],
  ["BE-11","감사 로그","로그인 · 판정 변경 · PCB·모델·연결 변경 · 사용자 삭제·삭제 취소 · 취소 이벤트 기록","추가 전용 테이블, 사용자 · IP · 요청 ID 포함, 관리자만 조회","ADMIN","(신규)","P1"],
  ["BE-12","헬스체크·메트릭","서버 생존·준비 상태, 외부 API·DB·SeaweedFS 점검, 요청 지표","/healthz(프로세스) · /readyz(DB·SeaweedFS·어댑터), Prometheus 호환 /metrics(내부망), 대기열 길이 포함","공개/내부","FN-19","P1"],
  ["BE-13","오류 처리·요청 ID","표준 오류 응답 · 요청 ID 부여 · 구조화 로그","`{code, message, request_id}` 형식, 스택 트레이스는 로그에만, 한글 메시지","내부","전 화면","P0"],
  ["BE-14","마이그레이션·시드","Alembic 마이그레이션, 개발·시연용 시드 120건","시안과 동일한 시드(PASS 108 · FAIL 7 · 검토 대기 5), 시드 이미지는 SeaweedFS에 적재, PostgreSQL 전용(개발 PC도 같은 DB 사용)","내부","운영","P0"],
  ["BE-15","백업·복구","DB 덤프와 SeaweedFS 스냅샷 절차","PostgreSQL `pg_dump`와 SeaweedFS bucket(S3 동기화 도구, 예: `rclone sync`)을 같은 기준 시점으로 받고 복원 시 Object Key와 파일의 일치를 확인, 전처리 이미지 폴더도 함께 복사","내부","운영","P2"],
  ["BE-16","검사 취소·재검사","대기·진행 중 검사 취소, 끝난 검사의 재검사 등록","정해진 상태 전이만 허용(그 외 `409 INSPECTION_NOT_CANCELLABLE`), 취소와 완료가 동시에 와도 종결 상태는 하나만 확정, 재검사는 `previous_inspection_id`로 이전 검사와 연결하고 원본을 재사용할 수 있음","전체(타인 검사는 ADMIN)","SC-02 · SC-03","P1"],
  ["BE-17","객체 저장소(SeaweedFS)","검사 원본·Heatmap PNG·Anomaly Map(NPY)을 SeaweedFS에 저장·조회·삭제","bucket `pcb-inspections`, 날짜 접두사와 이미지 ID로 Object Key 구성(`originals/YYYY/MM/DD/{id}.jpg`, `results/…`), DB에는 Object Key만 저장, 브라우저에는 직접 공개하지 않고 백엔드가 권한 확인 후 전달, `ObjectStorage` 인터페이스 뒤에 두고 S3 API만 사용해 다른 S3 호환 저장소로 교체 가능","내부","전 화면","P0"],
  ["BE-18","통계 분석 주기 알림","정한 주기(7·14·30일)마다 통계 화면 확인을 알리는 상단 알림의 기준 데이터를 제공","주기는 `app_settings`(`stats_reminder_days`, 없으면 알림 끔)에 두고 관리자만 변경, 확인 시각은 사용자별 `users.stats_seen_at`에 저장(통계 화면을 열면 웹이 `POST /api/stats-reminder/seen` 호출, 읽기 `GET`은 값을 바꾸지 않음), 알림 대상 여부(`due`)와 경과 일수는 서버가 KST 날짜 기준으로 계산해 `GET /api/stats-reminder`로 응답, 확인 기록이 없으면 대상으로 봄, 푸시 없이 웹이 알림 창을 열 때 조회, 주기 변경은 감사 로그에 기록","조회·확인 전체/주기 변경 ADMIN","SC-01 · SC-06","P2"]
];

/** API 목록: [번호, 메서드·경로, 설명, 요청(주요 파라미터), 성공 응답, 주요 오류, 권한, 화면, 구분(기존/신규)] */
export const APIS = [
  ["1","GET /api/dashboard","대시보드·통계 집계 한 곳(팀 하위 기획안 9.9절). 기본 범위는 KST 오늘이고, 기간을 주면 그 기간에 **생성된** 검사를 집계. 비율은 %(소수 1자리), 분모가 0이면 null","pcb_id, model_id, start_date, end_date(모두 선택, 날짜는 KST)","200 {inspection_counts{total, waiting, ing, completed, failed, cancelled}, ai_counts{pass, fail}, review_counts{completed, pending}, daily[{date, pass, fail}], model_performance[{model_id, model_name, review_count, agreement_rate, false_alarm_rate, defect_detection_rate, avg_ai_seconds}]}","401 · 422(날짜 형식·범위 오류)","전체","SC-01 · SC-07","기존(응답 형식을 팀 기획안에 맞춰 변경, 통계 API와 통합)"],
  ["2","POST /api/inspections","검사 접수: 업로드한 이미지를 SeaweedFS에 저장하고 대기열에 등록","multipart: image(≤10MB), pcb_id, model_id(선택), previous_inspection_id(재검사 시)","202 {id, status:\"WAITING\", queue_position}","404 PCB_NOT_FOUND · 409 PCB_MODEL_NOT_LINKED · 409 PCB_DISABLED · 413 FILE_TOO_LARGE · 415 NOT_AN_IMAGE · 503 OBJECT_STORAGE_UNAVAILABLE","전체","SC-02","기존(대기열 방식으로 변경)"],
  ["3","GET /api/inspections","이력 조회","period, pcb, model, status, result, q, limit(기본 50, 최대 500), offset","200 [검사 배열, 최신 생성 순] + 헤더 X-Total-Count","401 · 422","전체","SC-04","기존"],
  ["4","GET /api/inspections/{id}","상세(스냅샷 포함)","id","200 {…, threshold_used, model_version, final_judgment}","404","전체","M-01","기존"],
  ["5","GET /api/inspections/{id}/image","원본 이미지 다운로드(SeaweedFS 객체를 백엔드가 전달)","id","200 image/*(Content-Disposition: INS-######.확장자)","404","전체","M-01","기존"],
  ["6","GET /api/reviews","검사 관리 목록(검색·필터)","filter(all/pending/done/pass/fail), q, limit(기본 50), offset","200 {items[], counts{}, total}","401 · 422","전체","SC-03","기존"],
  ["7","PUT /api/reviews/{id}","최종 판정·사유 저장","{final_judgment(PASS·FAIL·null), note, updated_at} — null이면 검토 대기로 되돌림","200 {id, final_judgment, reviewed_at}(되돌리면 둘 다 null)","404 · 409 REVIEW_CONFLICT · 409 REVIEW_NOT_CONFIRMED · 422","전체","SC-03","기존(null로 검토 대기 되돌리기 추가)"],
  ["8","GET /api/inspections/{id}/evidence","AI 판단 근거(Heatmap PNG · Anomaly Map NPY)","id, kind(heatmap·anomaly_map)","200 image/png 또는 application/octet-stream(NPY)","403 · 404 · 501 EVIDENCE_NOT_SUPPORTED","ADMIN","SC-03","기존"],
  ["9","GET·POST /api/pcbs","PCB 목록·등록","POST {name(≤30자), model_id}","200 / 201","403 · 409 PCB_DUPLICATE · 422","조회 전체/등록 ADMIN","SC-05","기존"],
  ["10","GET /api/models · PATCH /api/models/{id}/status","모델 조회 · 상태 변경(ACTIVE · DEVELOPING · INACTIVE)","PATCH {status}","200","403 · 404 · 409 ADAPTER_NOT_MAPPED","조회 전체/전환 ADMIN","SC-05","기존(항목 변경)"],
  ["11","GET·POST·PATCH·DELETE /api/users","사용자 조회·추가·활성 전환·비밀번호 변경·재설정(그 계정의 세션 즉시 폐기)·삭제·삭제 취소. 삭제는 소프트 삭제(`deleted_at` 기록): 목록·로그인에서 빠지고 그 계정의 세션을 즉시 폐기하지만, 그 계정이 만든 검사·판정·감사 기록과 표시 이름은 남음. 삭제된 계정의 이름은 다시 쓸 수 없음(409). 본인 계정과 마지막 활성 관리자는 삭제 불가","POST {name, company, role(USER·ADMIN), password} · PATCH {is_active?, password?, restore?(삭제 취소)} · DELETE /api/users/{id}(본문 없음)","200 / 201 / 204(DELETE)","403 · 404 · 409 · 409 CANNOT_DELETE_SELF · 409 LAST_ADMIN · 422","조회 전체/변경·삭제 ADMIN(본인 비밀번호 변경은 본인)","SC-06","기존(v1.6 삭제·삭제 취소 추가)"],
  ["12","GET /api/health/inference","외부 PatchCore API 헬스체크","—","200 {online, latency_ms, checked_at}","—(실패도 200 online=false)","전체","헤더 · M-04","기존"],
  ["13","GET /api/queue","검사 대기열 현황: 진행 중 1건 · 대기 목록(순번) · 완료·실패 수","limit, offset","200 {running, waiting[{id, position}], done, failed, total}","401","전체(본인 검사 · ADMIN은 전체)","SC-02","신규"],
  ["14","GET /api/inspections/{id}/events","검사 진행 이벤트 SSE(대기 순번·ING·완료·실패·취소, 재접속하면 DB 상태로 복구)","Last-Event-ID","200 text/event-stream","404","전체","SC-02","신규(선택)"],
  ["15","POST /api/auth/login","로그인","{name, password}","200 {user} + 세션 쿠키(Set-Cookie, 2시간)","401 AUTH_FAILED","공개","로그인","신규"],
  ["16","POST /api/auth/logout","로그아웃(서버의 세션 폐기 + 쿠키 삭제)","—","204","—","전체","헤더","신규"],
  ["17","GET /api/auth/me","내 정보·역할","—","200 {id, name, role}","401","전체","헤더","신규"],
  ["18","GET /api/audit-logs","감사 로그 조회","from, to, actor, action, limit(기본 50), offset","200 [로그 배열] + 헤더 X-Total-Count","403","ADMIN","SC-06","신규"],
  ["19","GET /healthz · /readyz","프로세스 생존 · 준비 상태(DB·SeaweedFS·어댑터)","—","200 {status, checks{}}","503","공개(내부망)","운영","신규"],
  ["20","POST /api/inspections/{id}/cancel","대기·진행 중 검사 취소","id","200 {id, status:\"CANCELLED\"}","403 · 404 · 409 INSPECTION_NOT_CANCELLABLE","전체(본인 · ADMIN은 전체)","SC-02","신규"],
  ["21","POST /api/inspections/{id}/retest","끝난 검사(완료·실패·취소)를 새 검사로 다시 등록(이전 검사와 연결, 원본 재사용 가능)","id, reuse_original(기본 true)","202 {id, previous_inspection_id, status:\"WAITING\"}","404 · 409 PCB_MODEL_NOT_LINKED","전체","SC-03","신규"],
  ["22","GET·POST·PATCH /api/pcb-models","PCB↔모델 연결 조회·등록·활성 전환","POST {pcb_id, model_id} · PATCH {is_active}","200 / 201","403 · 409 LINK_DUPLICATE · 422","조회 전체/변경 ADMIN","SC-05","신규"],
  ["23","GET·PUT /api/stats-reminder · POST /api/stats-reminder/seen","통계 분석 주기 알림: 현재 설정·대상 여부 조회, 주기 변경, 통계 화면 확인 기록","PUT {every_days(7·14·30·null=끔)} · POST는 본문 없음","200 {every_days, last_seen_at, days_since, due} · POST 204","403 · 422","조회·확인 전체/PUT ADMIN","SC-01 · SC-06","신규"]
];

/** DB 테이블: [테이블, 설명, 주요 컬럼, 구분] */
export const TABLES = [
  ["pcbs","등록된 PCB 종류","id, name(UNIQUE, ≤30자), model_id, status, thumb_path","기존"],
  ["models","추론 모델","id, name, kind(INDUSTRIAL/CUSTOM), enabled, feature_extractor, input_size","기존"],
  ["model_versions","모델 버전","id, model_id, version, note, is_active, created_at","기존"],
  ["inspections","검사 결과(핵심, 대기열 겸용)","id, pcb_id, model_id, status(WAITING/ING/COMPLETED/FAILED/CANCELLED), previous_inspection_id, original_key, original_filename, heatmap_key, anomaly_map_key, image_anomaly_score, threshold_used, model_version_id, ai_judgment(PASS/FAIL), final_judgment, inspector_note, reviewed_by, reviewed_at, inference_ms, queued_at, started_at, finished_at, error_code, image_sha256, image_w, image_h, created_at, updated_at","기존+확장"],
  ["users","사용자","id, name, company, role(USER/ADMIN), is_active + 신규: password_hash, last_login_at, stats_seen_at, deleted_at(소프트 삭제 시각, NULL이면 사용 중)","기존+확장"],
  ["pcb_models","PCB↔모델 연결(다대다)","id, pcb_id, model_id, is_active, created_at, UNIQUE(pcb_id, model_id)","신규"],
  ["audit_logs","감사 로그(추가 전용)","id, at, actor_id, action, target, detail(JSON), ip, request_id","신규"],
  ["app_settings","서버 설정 값(키-값, 통계 알림 주기 등)","key(PK), value, updated_by, updated_at","신규"],
  ["sessions","로그인 세션(쿠키)","id, user_id, session_hash(쿠키 값의 해시), expires_at(로그인 후 2시간), revoked_at, created_at, ip, user_agent","신규"]
];

/** 환경변수: [이름, 예시값, 설명, 필수] */
export const ENVS = [
  ["APP_ENV","production","development / production — 오류 상세·CORS·시드 동작 구분","예"],
  ["DATABASE_URL","postgresql+psycopg://circuiteye:***@localhost/circuiteye","SQLAlchemy 접속 문자열(PostgreSQL 전용)","예"],
  ["INFERENCE_API_URL","https://…/predict","외부 PatchCore API 주소(어댑터 전용)","예(Mock이면 아니오)"],
  ["INFERENCE_API_KEY","***","외부 API 인증키(로그·응답에 노출 금지)","예(Mock이면 아니오)"],
  ["INFERENCE_MODE","external","external / mock — 장애·시연 시 즉시 전환","아니오"],
  ["SESSION_HOURS","2","로그인 쿠키 유효 시간(시간, 기본 2)","아니오"],
  ["CORS_ORIGINS","http://192.168.0.10","허용 웹 주소(쉼표 구분, `*` 금지, 변경 요청의 Origin 검사에도 사용). 웹과 API를 같은 주소로 두면 CORS 자체가 필요 없음","예"],
  ["MAX_IMAGE_MB","10","검사 이미지 한 장 크기 상한(엔진 문서의 10MB 한도에 맞춤)","아니오"],
  ["MAX_CONCURRENT_INSPECTIONS","1","동시에 실행하는 AI 검사 수(초기 1, 나머지는 대기열에서 순서대로 대기). 엔진 부하를 측정한 뒤 올릴 수 있음","아니오"],
  ["QUEUE_MAX_WAITING","5000","대기열에 쌓을 수 있는 최대 검사 수(넉넉하게 잡은 안전망)","아니오"],
  ["S3_ENDPOINT","http://seaweedfs:8333","SeaweedFS S3 주소(내부망 전용, 브라우저에 공개하지 않음)","예"],
  ["S3_ACCESS_KEY","***","SeaweedFS S3 접근 키(로그·응답에 노출 금지)","예"],
  ["S3_SECRET_KEY","***","SeaweedFS S3 비밀 키(로그·응답에 노출 금지)","예"],
  ["S3_BUCKET","pcb-inspections","검사 원본·결과 bucket 이름","아니오"],
  ["PREPROCESSED_DIR","./data/preprocessed","관리자용 전처리 이미지를 두는 서버 로컬 폴더(SeaweedFS에 넣지 않음, DB 컬럼 없음)","아니오"],
  ["COOKIE_SECURE","false","로그인 쿠키의 Secure 속성. HTTP 환경은 false(브라우저가 Secure 쿠키를 저장하지 않음), HTTPS 전환 시 true","아니오"],
  ["INFER_TIMEOUT_SEC","60","외부 API 호출 제한 시간(초)","아니오"],
  ["LOG_LEVEL","INFO","JSON 구조화 로그 수준","아니오"]
];

/** 오류 코드: [코드, HTTP, 의미, 조치] */
export const ERRORS = [
  ["CSRF_REJECTED","403","허용되지 않은 출처의 변경 요청","허용된 웹 주소에서 요청"],
  ["AUTH_REQUIRED","401","로그인이 필요하거나 로그인 쿠키가 만료됨(2시간)","다시 로그인"],
  ["AUTH_FAILED","401","이름 또는 비밀번호 불일치","재입력(횟수 제한 없음, 실패는 감사 로그에 기록)"],
  ["FORBIDDEN","403","역할 권한 부족(서버 검증)","관리자 문의"],
  ["VALIDATION_ERROR","422","요청 값 형식 오류","메시지의 필드 수정"],
  ["NOT_AN_IMAGE","415","허용 이미지(PNG·JPG·BMP·WebP)가 아니거나 내용이 위조됨","이미지 파일 사용"],
  ["FILE_TOO_LARGE","413","이미지가 상한(기본 10MB)을 넘음","파일 축소"],
  ["PCB_NOT_FOUND","404","등록되지 않은 PCB 종류","PCB 종류 선택 확인"],
  ["PCB_DISABLED","409","검사 불가 상태의 PCB 종류","관리자가 상태 변경"],
  ["INSPECTION_NOT_FOUND","404","없는 검사 번호","—"],
  ["REVIEW_CONFLICT","409","다른 사용자가 먼저 수정함(updated_at 불일치)","새로고침 후 재판정"],
  ["REVIEW_NOT_CONFIRMED","409","확정하지 않은(검토 대기) 건을 검토 대기로 되돌리려 함","새로고침 후 상태 확인"],
  ["INFERENCE_UNAVAILABLE","502","외부 PatchCore API 장애·타임아웃(대기열 검사는 `FAILED`로 표시하고 판정을 만들지 않음)","재검사로 다시 등록"],
  ["PCB_MODEL_NOT_LINKED","409","PCB와 모델이 연결되지 않았거나 연결·모델이 비활성","관리자가 PCB↔모델 연결 확인"],
  ["INSPECTION_NOT_CANCELLABLE","409","이미 끝났거나 허용되지 않는 상태 전이","새로고침 후 상태 확인"],
  ["LINK_DUPLICATE","409","같은 PCB↔모델 연결이 이미 있음","기존 연결을 PATCH로 재활성화"],
  ["OBJECT_STORAGE_UNAVAILABLE","503","SeaweedFS에 접근할 수 없거나 저장 실패","운영자 점검(헬스체크 실패)"],
  ["CANNOT_DELETE_SELF","409","관리자가 자기 계정을 삭제하려 함","다른 관리자에게 요청"],
  ["LAST_ADMIN","409","남은 활성 관리자가 한 명뿐인데 그 계정을 삭제하려 함","다른 관리자를 먼저 추가"],
  ["ADAPTER_NOT_MAPPED","409","실행 어댑터 매핑이 없는 모델을 ACTIVE로 바꾸려 함","초기 데이터 설정에서 모델과 어댑터를 연결"]
];

/** 보안 규칙: [ID, 위협, 대책, 검증 방법] */
export const SECURITY = [
  ["SEC-01","가짜 확장자·이미지 위조","확장자 허용 목록 + 매직 바이트(PNG/JPEG/BMP/WebP) 검사 + Pillow 디코딩 검증, `MAX_IMAGE_PIXELS` 설정으로 압축 폭탄 방지","위조 파일 업로드 테스트, 10MB 초과 거부 테스트"],
  ["SEC-02","권한 우회","모든 쓰기·관리자 API는 서버 `require_role`, 검사·대기열은 본인 것만(ADMIN 예외), 전처리 이미지는 ADMIN만, 관리자 전용 API는 UI 숨김에 의존하지 않음","권한 매트릭스 테스트"],
  ["SEC-03","로그인 쿠키 탈취","무작위 세션 값을 httpOnly·SameSite=Lax 쿠키로만 전달(HTTP 환경은 Secure 제외, HTTPS 전환 시 Secure 추가)(스크립트·주소창에 노출 안 함), 서버에는 해시만 저장, 2시간 뒤 만료, 로그아웃·비밀번호 변경 시 서버에서 즉시 폐기","쿠키 속성(HttpOnly·SameSite)·만료·폐기 테스트"],
  ["SEC-04","비밀정보 노출","키·비밀번호는 환경변수/시크릿 저장소, 로그·오류 응답에서 마스킹, `.env`는 Git 제외","비밀정보 스캔"],
  ["SEC-05","외부 API로의 데이터 전송","이미지는 외부 API로만 전송(허용 목록 주소), 기업 실데이터는 사용 전 동의·마스킹, 전송 기록은 감사 로그","전송 대상 점검"],
  ["SEC-06","쿠키 인증의 CSRF(다른 사이트가 사용자 쿠키로 요청 위조)","SameSite=Lax + 데이터를 바꾸는 요청(POST·PUT·PATCH·DELETE)은 `Origin`/`Referer`가 허용 웹 주소(CORS_ORIGINS)가 아니면 403 `CSRF_REJECTED`","다른 출처에서의 변경 요청 테스트"],
  ["SEC-07","객체 저장소(SeaweedFS) 직접 노출·키 유출","SeaweedFS S3 포트(8333)와 관리 포트는 내부망에서만 열고 브라우저에 직접 공개하지 않음(백엔드가 권한 확인 후 전달), S3 접근 키는 환경변수·시크릿 저장소, bucket은 비공개","외부에서 SeaweedFS 포트 접근 차단 확인, 키 스캔"]
];

/** 경로 테스트 벡터: 서버 폴더 탐색 API를 이번 설계에서 뺐으므로 비어 있다(이전 판은 Git 이력 참고). */
export const PATH_TESTS = [];

/** 일정(제안, 3인 기준 설계값): [단계, 기간, 작업, 산출물, 완료 기준] */
export const PLAN = [
  ["0단계 엔진 검증","0.5주","엔진 `/health` · `/predict/anomaly` 응답 스키마 확인, Anomaly Map·전처리 이미지 확보 방법(엔진 소스 수정 여부), 10MB 한도, GB10(ARM64) 호환 확인","검증 메모, 응답 샘플","응답 필드와 한도가 문서로 확정되고 MockAdapter 형식이 정해짐"],
  ["1단계 기반","1주차","프로젝트 골격(FastAPI·SQLAlchemy·Alembic) · PostgreSQL · SeaweedFS(Docker Compose) · 환경변수 · BE-01·02·12~15·17 인증·RBAC·헬스체크·오류 처리·시드·SeaweedFS 연결","서버 골격, 마이그레이션, 로그인 API #15~17, #19","/healthz·/readyz 정상, 로그인·권한 테스트 통과, SeaweedFS 저장·조회 확인"],
  ["2단계 마스터 데이터","2주차","BE-10 PCB·모델·PCB↔모델 연결 · 사용자 관리","API #9~11, #22","연결·모델 상태 조합으로 검사 가능 여부 판정, 중복 연결 409 테스트 통과"],
  ["3단계 검사 접수·대기열","3주차","BE-03~06·17 검사 접수 · SeaweedFS 저장 · 대기열(1건씩) · InferenceAdapter(+Mock) · 판정 불변","API #2, #4, #5, #12, #13, #14","여러 건 접수 시 동시 1건만 ING, 엔진 실패 시 FAILED(판정 없음), SeaweedFS 저장 테스트 통과"],
  ["4단계 검토·이력·통계","4주차","BE-07~09·11·16·18 검토 확정(되돌리기 포함) · 이력 · 통계 · 통계 알림 주기 · 감사 로그 · 취소·재검사","API #1, #3, #6~8, #18, #20, #21, #23","불변 규칙·검토 대기 되돌리기·취소와 완료 동시 발생·재검사 연결·재시작 복구 시나리오 통과"],
  ["5단계 통합·배포","5주차","웹 연동 · 보안 점검 · GB10 Docker Compose 배포(운영·테스트 분리) · 백업·복원 · 인수 시험","배포 문서, 백업 절차","인수 체크리스트 전 항목 통과, 비밀정보 스캔 0건"]
];

/** 리스크: [ID, 리스크, 영향, 대응] */
export const RISKS = [
  ["R-01","외부 PatchCore API의 제한·가용성·응답 형식 미확정","검사 불가·일정 지연","연동 스파이크 0.5일 선행, MockAdapter로 개발·시연 지속, 어댑터 내부에서만 형식 변환"],
  ["R-02","SeaweedFS 장애 또는 접근 불가","원본·결과 이미지를 못 보고 새 검사를 접수하지 못함","/readyz 점검, OBJECT_STORAGE_UNAVAILABLE 안내, 이력 목록·검토·사용자 관리는 계속 동작"],
  ["R-03","업로드 이미지가 외부 API로 전송됨(기업 실데이터)","정보 유출 우려","사용 전 동의·마스킹, 온프레미스 모델 교체 경로(어댑터), 전송 감사 기록"],
  ["R-04","검사 대기열 처리 중 서버 재시작","진행 중이던 검사 실패 처리","`WAITING`은 DB에 남아 이어서 처리, 남은 `ING`는 `FAILED`로 조정하고 재검사로 다시 등록(기획안 방식)"],
  ["R-05","공개 데이터셋(PKU 등) 라이선스 미확인","공개 배포 시 권리 문제","시안 문서의 조치 유지(확인 전까지 비공개 또는 제거 절차), 운영은 자체 촬영 이미지 사용"],
  ["R-06","불량 유형 입력 체계 부재(DB에 `defect_type` 컬럼 없음)","불량 유형 분포·TOP 5를 서버가 집계할 수 없음. 팀 기획안의 대시보드에도 불량 유형이 없어 이번 서버 설계에서 제외","시안의 불량 유형 도넛·TOP 5는 서버 연동 때 숨기거나 `예정`으로 표시. 검사 관리에서 유형을 선택 입력하는 `defect_type`은 후속 확장으로 정하고 그때 집계 항목을 추가"],
  ["R-07","HTTP(평문) 운영 — 로그인 비밀번호와 세션 쿠키가 암호화되지 않고 전송됨, 브라우저 카메라 API는 HTTP(localhost 제외)에서 동작하지 않음","같은 망의 제3자가 도청하면 계정 탈취, 웹 카메라 촬영 불가","시연·내부망 한정, 외부 공개 금지, `COOKIE_SECURE=false`는 HTTP 전용 설정, 휴대폰 촬영은 `capture` 파일 입력(기본 카메라 앱 사용)으로 대체, 외부 접속·웹 카메라가 필요할 때 HTTPS로 전환(인증서 + `COOKIE_SECURE=true`)"],
  ["R-08","SeaweedFS 운영 부담(서비스 추가, 키·백업·업그레이드 관리, master·volume·filer·S3 구성 요소)","구성·장애 원인 후보 증가","단일 컨테이너(`weed server -s3`)로 시작하고 버전 고정, `ObjectStorage` 인터페이스(S3 API)로 격리해 다른 S3 호환 저장소로 교체 가능, 백업·복원 절차 문서화. MinIO는 커뮤니티판 유지보수 중단(2026-04-25 저장소 보관)으로 제외(12-01 결정)"],
  ["R-09","DB의 Object Key와 SeaweedFS 파일의 불일치(파일 없음·고아 객체)","이미지가 열리지 않거나 저장 공간 낭비","DB와 SeaweedFS를 같은 기준 시점으로 백업·복원 시험, 주기적 키 존재 정합성 점검, 고아 파일은 기록하고 관리자 확인 후 정리, 삭제 전 공유 Key 확인"],
  ["R-10","엔진 한도(10MB)와 1건씩 처리로 대량 검사가 느림, 학습 범위(pcb1) 밖 기판은 정상도 FAIL로 나올 수 있음","대기 시간 증가, 오검출","대기 순번·예상 시간 표시, 엔진 측정 후 `MAX_CONCURRENT_INSPECTIONS` 조정, 모델 적용 범위를 화면에 안내"],
  ["R-11","GB10(ARM64)에서 엔진·라이브러리 호환 미확인","엔진 구동 불가 또는 개발 지연","0단계에서 엔진·Pillow·GPU 라이브러리 구동 확인, 불가 시 Mock으로 계속 개발하고 대체 서버 검토"]
];

/** 인수 체크리스트: [ID, 항목, 기준] */
export const ACCEPT = [
  ["AC-01","검사 대기열","여러 장을 접수하면 동시에 1건만 ING이고 나머지는 WAITING에서 접수 순서대로 처리됨, 대기 중 취소 가능, 외부 API 실패 건은 FAILED(판정 없음)로 표시되고 재검사 가능, 서버 재시작 후 WAITING은 이어지고 남은 ING는 FAILED로 조정됨"],
  ["AC-02","불변 규칙","image_anomaly_score · ai_judgment · threshold_used · model_version_id는 API·DB 어디서도 수정되지 않음(트리거 테스트 포함), 사용자 검토는 AI 결과를 덮어쓰지 않고 별도로 보존"],
  ["AC-03","권한","`USER` 로그인으로 관리자 API 호출 시 모두 403, 전처리 이미지는 `ADMIN`만 열람, 타인의 검사 취소는 거부"],
  ["AC-04","장애 격리","외부 API 또는 SeaweedFS 장애 시에도 이력 목록·검토·사용자 관리는 정상 동작(이미지 보기만 실패)"],
  ["AC-05","성능(설계 목표)","이력 조회 50건 p95 1초 이하, 검사 접수 응답 p95 3초 이하, 대기열 50장 순차 완료(모의 어댑터) 3분 이하 — 넉넉하게 잡은 목표이며 측정 후 확정"],
  ["AC-06","보안","비밀정보 스캔 0건, CORS `*` 없음, 쿠키 httpOnly·SameSite=Lax(HTTP 환경은 Secure 제외), 다른 출처의 변경 요청 403"],
  ["AC-07","SeaweedFS 저장","10MB 이하·허용 형식만 접수되고, 원본·결과 파일이 Object Key로 열리며 DB 키와 SeaweedFS 파일이 서로 맞음(불일치 0건), 브라우저에서 SeaweedFS 주소로 직접 접근할 수 없음"],
  ["AC-08","인증·역할","역할은 USER·ADMIN만 있고, 비밀번호 변경·재설정 시 그 계정의 기존 세션이 즉시 무효화되며, 로그인 오류 응답에 계정 존재 여부가 드러나지 않음, 사용자 삭제는 본인·마지막 활성 관리자를 거부하고 삭제된 계정은 로그인·목록에서 빠지지만 그 계정이 만든 검사·판정 기록은 남음"],
  ["AC-09","취소·재검사","취소와 완료가 동시에 와도 종결 상태가 하나만 확정되고 취소된 검사에 늦게 온 결과는 반영되지 않으며, 재검사는 이전 검사와 연결됨"],
  ["AC-10","대시보드·통계","4가지 판정 조합(AI PASS·사용자 PASS, AI FAIL·사용자 PASS, AI PASS·사용자 FAIL, AI FAIL·사용자 FAIL)과 검토 대기 건이 섞인 데이터로 일치율·오경보율·검출률의 분자·분모가 문서 공식과 같고, 분모가 0이면 null이며, `inspection_counts` 합계가 `total`과 같음. KST 자정 전후에 생성된 검사가 날짜별로 올바르게 나뉘고 날짜·PCB·모델 필터가 모든 집계에 적용되며, 대시보드 숫자가 `GET /api/inspections` 이력과 일치"]
];

