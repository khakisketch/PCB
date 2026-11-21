/**
 * CircuitEye 백엔드 설계서의 표 데이터(단일 출처).
 * build_backend_spec.mjs 가 이 데이터로 ① 설계서 .md 의 표 ② 명세목록 .csv 를 함께 만든다 (문서와 CSV가 어긋나지 않게).
 * 필드 순서는 각 표의 열 순서와 같다.
 */

/** 기능 목록: [ID, 이름, 설명, 세부(핵심 규칙), 권한, 관련 화면·기능, 우선순위] */
export const FUNCS = [
  ['BE-01', '인증·세션', '계정 로그인 · 로그아웃 · 내 정보, 로그인 쿠키(세션) 발급·만료', '비밀번호 argon2id 해시, 로그인 성공 시 세션 쿠키(httpOnly) 발급 · 유효 2시간(토큰 없음), 요청 횟수 제한·계정 잠금 없음(실패는 감사 로그에 기록)', '공개/전체', '로그인 · 헤더', 'P0'],
  ['BE-02', '권한 검증(RBAC)', '모든 쓰기·관리자 API에서 역할(admin/inspector) 서버 검증', 'FastAPI 의존성 require_role(), UI 숨김에 의존하지 않음', '전체', '전 화면', 'P0'],
  ['BE-03', '저장소 경로 파싱·검증', '입력 경로를 정규화하고 루트 밖 · `..` · 금지 문자 · 예약어를 거부', 'NFC 정규화, 역슬래시→`/`, 널 문자·Windows 금지 문자·예약어 검사, resolve 후 루트 하위 확인', '전체', 'SC-02 · FN-24', 'P0'],
  ['BE-04', '저장소 폴더 목록', '저장소 루트 하위 폴더의 하위 폴더·파일 목록을 페이지로 제공', 'os.scandir, 심볼릭 링크·숨김 파일 제외, 폴더 우선 정렬, 커서 페이지(최대 1,000), 이름 검색, 이미지만 보기', '전체', 'SC-02 · FN-24', 'P0'],
  ['BE-05', '저장소 썸네일', '목록용 축소 이미지(160/320px WebP)를 생성·캐시', '원본 MIME 확인(매직 바이트), 픽셀 수 상한(기본 2억 화소), `storage/.cache/thumbs`에 해시 키로 캐시', '전체', 'SC-02 · FN-24', 'P1'],
  ['BE-06', '저장소 정보', '서버 OS · 저장소 루트 표시 경로 · 쓰기 가능 여부 · 여유 용량(10% 이하 주의, 5% 이하 경고)', '관리자에게만 절대 경로 표시, 검사원에게는 상대 경로만', '전체', 'SC-06 · FN-24', 'P1'],
  ['BE-07', '단건 검사 생성', '이미지(업로드 또는 저장소 경로) → 어댑터 호출 → 판정 → 저장', 'API 실패는 저장하지 않음(NORMAL 금지), 점수≥임계값이면 ANOMALY, ANOMALY는 검토 대기', '전체', 'SC-02 · FN-05~07', 'P0'],
  ['BE-08', '일괄 검사(잡)', '경로 최대 500개를 비동기 잡으로 처리, 진행률·건별 결과 조회', 'PatchCore API 동시 호출 100건 제한(PatchCore API가 받아 주는 만큼 환경변수로 조정), 건별 상태(대기/진행/완료/실패), 실패 건만 재시도, 서버 재시작 시 미완료 잡 복구', '전체', 'SC-02 · FN-22', 'P0'],
  ['BE-09', 'InferenceAdapter', '외부 PatchCore API 호출·응답 정규화·헬스체크', '타임아웃 60초 · 5xx 2회 재시도 · 헬스체크 10초 · MockAdapter 전환(환경변수)', '내부', 'FN-05 · FN-19', 'P0'],
  ['BE-10', '판정 규칙', '임계값 스냅샷으로 AI 판정을 확정하고 불변 보존', 'anomaly_score · ai_judgment · threshold_used · model_version_id 수정 금지(DB 트리거로도 차단)', '내부', 'FN-06', 'P0'],
  ['BE-11', '검토 확정', '검사원 최종 판정·사유 저장', '재판정 가능, ai_judgment 불변, 낙관적 잠금(updated_at 비교)으로 동시 수정 충돌 방지', '전체', 'SC-03 · FN-08~09', 'P0'],
  ['BE-12', '이력 조회·CSV', '기간·PCB·결과·검색어 필터, 페이지, UTF-8 BOM CSV 스트리밍', '인덱스 사용 · CSV는 스트리밍 응답(메모리 일괄 적재 금지), 수식 인젝션 방지(`=`·`+`·`-`·`@` 시작 셀 앞에 `\'`)', '전체', 'SC-04 · FN-11~13', 'P0'],
  ['BE-13', '통계 집계', '일별 건수 · 불량 유형 분포 · TOP 5 · KPI', '확정 이력 기준 SQL 집계, 결과 60초 캐시', '전체', 'SC-01 · SC-07 · FN-20', 'P1'],
  ['BE-14', 'PCB·모델 관리', 'PCB 등록 · 모델/버전 조회 · 활성 버전 전환 · 임계값 변경', '변경은 이후 검사에만 적용(스냅샷 격리), 변경 감사 기록', '조회 전체/변경 admin', 'SC-05 · FN-14~16', 'P0'],
  ['BE-15', '설정 관리·검증', '카메라 · 보관 기간 · 서버 OS · 저장소 경로 · DB 종류 저장', '경로는 OS 규칙으로 검증(존재·쓰기 권한 확인), 보관 기간 0=무제한, 저장소 경로 변경은 신규 검사에만 적용하고 기존 상대 경로는 유지', '조회 전체/변경 admin', 'SC-06 · FN-24', 'P0'],
  ['BE-16', '데이터뱅크 파일 관리', 'PCB 종류별 정상 이미지·Memory Bank 파일 업로드·목록·삭제', '확장자 허용 목록, 크기 상한(이미지 100MB · 뱅크 파일 20GB), 청크 업로드(API #32~34), SHA-256 중복 감지, 같은 이름은 BE-23 규칙으로 처리', '조회 전체/변경 admin', 'SC-08 · FN-23', 'P1'],
  ['BE-17', '보관 기간 정리 배치', '보관 기간 초과 원본 이미지를 삭제(이력 유지)', '매일 03:00 실행, 보관 기간 0이면 건너뜀, dry_run 지원, 삭제 후 images_deleted_at 기록, 미완료 업로드 임시 파일은 보관 기간과 무관하게 30일 뒤 삭제', 'admin/내부', 'SC-08 · FN-21', 'P1'],
  ['BE-18', '감사 로그', '로그인 · 판정 변경 · 설정 변경 · 정리 · 경로 거부 이벤트 기록', '추가 전용 테이블, 사용자 · IP · 요청 ID 포함, 관리자만 조회', 'admin', '(신규)', 'P1'],
  ['BE-19', '헬스체크·메트릭', '서버 생존·준비 상태, 외부 API·DB·저장소 점검, 요청 지표', '/healthz(프로세스) · /readyz(DB·저장소·어댑터), Prometheus 호환 /metrics(내부망)', '공개/내부', 'FN-19', 'P1'],
  ['BE-20', '오류 처리·요청 ID', '표준 오류 응답 · 요청 ID 부여 · 구조화 로그', '`{code, message, request_id}` 형식, 스택 트레이스는 로그에만, 한글 메시지', '내부', '전 화면', 'P0'],
  ['BE-21', '마이그레이션·시드', 'Alembic 마이그레이션, 개발·시연용 시드 120건', '시안과 동일한 시드(정상 108 · 불량 7 · 대기 5), SQLite/PostgreSQL 공통', '내부', '운영', 'P0'],
  ['BE-22', '백업·복구', 'DB 덤프와 저장소 스냅샷 절차', 'SQLite는 `.backup`, PostgreSQL은 `pg_dump`, 저장소는 rsync(Linux)/robocopy(Windows)', '내부', '운영', 'P2'],
  ['BE-23', '업로드·이름 충돌 처리', '큰 파일 청크 업로드, 같은 이름 파일은 덮어쓰기·이름 바꿔 저장 중 선택', '충돌 시 저장 전에 `409 NAME_CONFLICT`로 알리고 `on_conflict=overwrite` 또는 `rename`으로 재요청, 이름 바꾸기는 `이름 (1).확장자` · `(2)`… 번호를 붙여 원자적으로 생성, 덮어쓰기는 임시 파일 후 교체(검사 이력이 쓰는 파일은 거부), 청크 64MB · 이어받기 · SHA-256 검증', '전체(뱅크는 admin)', 'SC-02 · SC-08 · FN-23', 'P1']
];

/** API 목록: [번호, 메서드·경로, 설명, 요청(주요 파라미터), 성공 응답, 주요 오류, 권한, 화면, 구분(기존/신규)] */
export const APIS = [
  ['1', 'GET /api/dashboard/summary', 'KPI · 일치율 · 시간대별 · 검토 대기 5건 · 최근 5건 · 불량 유형 분포', '—', '200 {kpi, hourly[], pending[], recent[], defect_dist[]}', '401', '전체', 'SC-01', '기존'],
  ['2', 'POST /api/inspections', '검사 1건 생성: 이미지 업로드(multipart) 또는 저장소 경로(JSON)', 'multipart: image, pcb_id, on_conflict(선택) / JSON: {pcb_id, storage_path}', '201 {id, anomaly_score, ai_judgment, threshold_used, inference_ms}', '400 NOT_AN_IMAGE · 404 PCB_NOT_FOUND · 409 PCB_DISABLED · 409 NAME_CONFLICT · 409 FILE_IN_USE · 413 FILE_TOO_LARGE · 502 INFERENCE_UNAVAILABLE', '전체', 'SC-02', '기존(경로 입력 확장)'],
  ['3', 'GET /api/inspections', '이력 조회', 'period, pcb, result, q, page, size', '200 {items[], total, page}', '401 · 422', '전체', 'SC-04', '기존'],
  ['4', 'GET /api/inspections/{id}', '상세(스냅샷 포함)', 'id', '200 {…, threshold_used, model_version, final_judgment}', '404', '전체', 'M-01', '기존'],
  ['5', 'GET /api/inspections/{id}/image', '원본 이미지 다운로드', 'id', '200 image/*(Content-Disposition: INS-######.확장자)', '404 · 410 IMAGE_DELETED', '전체', 'M-01', '기존'],
  ['6', 'GET /api/reviews', '검사 관리 목록(검색·필터)', 'filter(all/pending/done/normal/defect), q, page, size', '200 {items[], counts{}, total}', '401 · 422', '전체', 'SC-03', '기존'],
  ['7', 'PUT /api/reviews/{id}', '최종 판정·사유 저장', '{final_judgment, note, updated_at}', '200 {id, final_judgment, reviewed_at}', '404 · 409 REVIEW_CONFLICT · 422', '전체', 'SC-03', '기존'],
  ['8', 'GET /api/inspections/{id}/evidence', 'AI 판단 근거(Heatmap/Mask/Overlay)', 'id, kind', '200 image/png', '403 · 404 · 501 EVIDENCE_NOT_SUPPORTED', 'admin', 'SC-03', '기존'],
  ['9', 'GET /api/export/csv', '필터 결과 CSV 내려받기(스트리밍)', '이력 조회와 같은 필터', '200 text/csv; charset=utf-8 (BOM)', '401 · 422', '전체', 'SC-04', '기존'],
  ['10', 'GET·POST /api/pcbs', 'PCB 목록·등록', 'POST {name(≤30자), model_id}', '200 / 201', '403 · 409 PCB_DUPLICATE · 422', '조회 전체/등록 admin', 'SC-05', '기존'],
  ['11', 'GET /api/models · PUT /api/models/active', '모델·버전 조회 · 활성 버전 전환', 'PUT {version}', '200', '403 · 404 · 409', '조회 전체/전환 admin', 'SC-05', '기존'],
  ['12', 'PUT /api/settings/threshold', '기본 임계값 변경(이후 검사에만 적용)', '{threshold(0~1)}', '200', '403 · 422', 'admin', 'SC-05', '기존'],
  ['13', 'GET·PUT /api/settings', '카메라 · 보관 기간 · 서버 OS · 저장소 경로 · DB 종류', 'PUT {camera?, resolution?, retention_days?, server_os?, storage_root?, db_kind?}', '200 {…}', '403 · 422 SETTING_INVALID(경로 규칙 위반·존재하지 않음·쓰기 불가)', '조회 전체/변경 admin', 'SC-06', '기존(항목 확장)'],
  ['14', 'GET·POST·PATCH /api/users', '사용자 조회·추가·활성 전환', 'POST {name, company, role, password}', '200 / 201', '403 · 409 · 422', '조회 전체/변경 admin', 'SC-06', '기존'],
  ['15', 'GET /api/health/inference', '외부 PatchCore API 헬스체크', '—', '200 {online, latency_ms, checked_at}', '—(실패도 200 online=false)', '전체', '헤더 · M-04', '기존'],
  ['16', 'GET /api/stats/summary', '기간별 일별 건수 · 불량 유형 분포 · TOP 5 · KPI', 'days(7 또는 14)', '200 {daily[], defect_dist[], top5[], kpi{}}', '422', '전체', 'SC-07', '기존'],
  ['17', 'POST /api/maintenance/purge', '보관 기간 초과 이미지 정리(이력 유지)', '{dry_run}', '200 {targets, freed_bytes, deleted}', '403 · 409 RETENTION_UNLIMITED', 'admin', 'SC-08', '기존'],
  ['18', 'GET /api/pcbs/{id}/bank', '데이터뱅크 파일 목록·건수', 'id', '200 {items[], counts{}}', '404', '전체', 'SC-08', '기존'],
  ['19', 'POST /api/pcbs/{id}/bank', '데이터뱅크 파일 업로드(작은 파일 여러 개 — 큰 파일은 청크 API #32~34)', 'multipart: files[], on_conflict(선택)', '201 {saved[{name, final_name, renamed}], rejected[]}', '403 · 409 NAME_CONFLICT · 409 FILE_IN_USE · 413 · 415', 'admin', 'SC-08', '기존'],
  ['20', 'DELETE /api/pcbs/{id}/bank/{file_id}', '데이터뱅크 파일 삭제', 'id, file_id', '204', '403 · 404', 'admin', 'SC-08', '기존'],
  ['21', 'GET /api/storage/list', '저장소 폴더 목록(실제 서버 폴더)', 'path(기본 `/`), cursor, limit(1~1000, 기본 200), q(≤200자), images_only, count_images', '200 {path, parent, entries[], next_cursor, truncated, skipped}', '400 PATH_INVALID · 400 PATH_TRAVERSAL · 403 PATH_OUTSIDE_ROOT · 404 PATH_NOT_FOUND · 400 NOT_A_DIRECTORY · 503 STORAGE_UNAVAILABLE', '전체', 'SC-02', '기존(본 문서에서 상세화)'],
  ['22', 'GET /api/storage/info', '서버 OS · 저장소 표시 경로 · 쓰기 가능 · 여유 용량', '—', '200 {os, root_display, writable, free_bytes, total_bytes, free_level(ok·caution·warning), retention_days}', '401 · 503', '전체(경로 표시는 admin)', 'SC-02 · SC-06', '신규'],
  ['23', 'GET /api/storage/thumb', '목록용 썸네일(WebP, 캐시)', 'path, w(160 또는 320)', '200 image/webp (ETag · Cache-Control)', '403 · 404 · 415 NOT_AN_IMAGE', '전체', 'SC-02', '신규'],
  ['24', 'POST /api/inspections/batch', '선택한 경로 최대 500개를 비동기 일괄 검사로 등록', '{pcb_id, paths[≤500]}', '202 {job_id, accepted, skipped[]}', '413 BATCH_TOO_LARGE · 404 · 409 PCB_DISABLED · 503', '전체', 'SC-02 · FN-22', '신규'],
  ['25', 'GET /api/jobs/{id}', '일괄 검사 진행률·건별 결과', 'id', '200 {status, done, total, items[{path, status, inspection_id, error}]}', '404 JOB_NOT_FOUND', '전체(본인 잡 · admin은 전체)', 'SC-02', '신규'],
  ['26', 'GET /api/jobs/{id}/events', '진행 이벤트 SSE(재접속 시 Last-Event-ID로 이어받기)', 'Last-Event-ID', '200 text/event-stream', '404', '전체', 'SC-02', '신규(선택)'],
  ['27', 'POST /api/auth/login', '로그인', '{name, password}', '200 {user} + 세션 쿠키(Set-Cookie, 2시간)', '401 AUTH_FAILED', '공개', '로그인', '신규'],
  ['28', 'POST /api/auth/logout', '로그아웃(서버의 세션 폐기 + 쿠키 삭제)', '—', '204', '—', '전체', '헤더', '신규'],
  ['29', 'GET /api/auth/me', '내 정보·역할', '—', '200 {id, name, role}', '401', '전체', '헤더', '신규'],
  ['30', 'GET /api/audit-logs', '감사 로그 조회', 'from, to, actor, action, page', '200 {items[], total}', '403', 'admin', 'SC-06', '신규'],
  ['31', 'GET /healthz · /readyz', '프로세스 생존 · 준비 상태(DB·저장소·어댑터)', '—', '200 {status, checks{}}', '503', '공개(내부망)', '운영', '신규'],
  ['32', 'POST /api/uploads', '큰 파일 업로드 시작(이름 충돌 확인 포함)', '{target(bank·upload), pcb_id, filename, size, sha256(선택), on_conflict(선택)}', '201 {upload_id, chunk_size, offset}', '409 NAME_CONFLICT · 413 FILE_TOO_LARGE · 415 · 507 INSUFFICIENT_STORAGE', '전체(bank는 admin)', 'SC-02 · SC-08', '신규'],
  ['33', 'PUT /api/uploads/{id}', '조각 전송(Content-Range, 본문은 원본 바이트, 이어받기)', 'Content-Range: bytes 시작-끝/전체, 본문 ≤256MB', '200 {offset}', '404 · 409 OFFSET_MISMATCH · 413', '본인', 'SC-02 · SC-08', '신규'],
  ['34', 'POST /api/uploads/{id}/complete', '크기·SHA-256 검증 후 최종 위치로 이동(이름 충돌 규칙 적용)', '—', '201 {saved{name, final_name, renamed, size, sha256}}', '404 · 409 NAME_CONFLICT · 409 FILE_IN_USE · 422 CHECKSUM_MISMATCH', '본인', 'SC-02 · SC-08', '신규']
];

/** DB 테이블: [테이블, 설명, 주요 컬럼, 구분] */
export const TABLES = [
  ['pcbs', '등록된 PCB 종류', 'id, name(UNIQUE, ≤30자), model_id, status, thumb_path', '기존'],
  ['models', '추론 모델', 'id, name, kind(INDUSTRIAL/CUSTOM), enabled, feature_extractor, input_size', '기존'],
  ['model_versions', '모델 버전', 'id, model_id, version, note, is_active, created_at', '기존'],
  ['inspections', '검사 결과(핵심)', 'id, pcb_id, image_path(상대 경로), anomaly_score, threshold_used, model_version_id, ai_judgment, final_judgment, inspector_note, reviewed_by, reviewed_at, inference_ms, created_at + 신규: source(UPLOAD/STORAGE), image_sha256, image_w, image_h, images_deleted_at, updated_at', '기존+확장'],
  ['users', '사용자', 'id, name, company, role, is_active + 신규: password_hash, last_login_at', '기존+확장'],
  ['pcb_banks', 'PCB 종류별 데이터뱅크 파일', 'id, pcb_id, filename, kind, size_bytes, storage_path(상대), sha256, uploaded_by, uploaded_at', '기존+확장'],
  ['settings', '키-값 설정', 'key, value (camera, resolution, retention_days, default_threshold, server_os, storage_root, db_kind)', '기존'],
  ['jobs', '일괄 검사 잡', 'id(UUID), kind, pcb_id, status(QUEUED/RUNNING/DONE/FAILED/CANCELED), total, done, failed, created_by, created_at, started_at, finished_at', '신규'],
  ['job_items', '잡의 건별 작업', 'id, job_id, seq, storage_path, status, inspection_id, error_code, attempts, updated_at', '신규'],
  ['audit_logs', '감사 로그(추가 전용)', 'id, at, actor_id, action, target, detail(JSON), ip, request_id', '신규'],
  ['sessions', '로그인 세션(쿠키)', 'id, user_id, session_hash(쿠키 값의 해시), expires_at(로그인 후 2시간), revoked_at, created_at, ip, user_agent', '신규'],
  ['uploads', '큰 파일 업로드 세션', 'id, user_id, target, pcb_id, filename, size_bytes, received_bytes, sha256, on_conflict, tmp_path, expires_at(30일), created_at', '신규']
];

/** 환경변수: [이름, 예시값, 설명, 필수] */
export const ENVS = [
  ['APP_ENV', 'production', 'development / production — 오류 상세·CORS·시드 동작 구분', '예'],
  ['DATABASE_URL', 'postgresql+psycopg://circuiteye:***@localhost/circuiteye · sqlite:///./data/app.db', 'SQLAlchemy 접속 문자열(OS 공통)', '예'],
  ['STORAGE_ROOT', '/srv/circuiteye/storage · D:\\circuiteye\\storage', '검사 이미지 저장소 루트(절대 경로, 존재하고 쓰기 가능해야 시작)', '예'],
  ['SERVER_OS_HINT', 'auto', 'auto(자동 감지) / linux / windows — 표시 경로 규칙, 보통 auto', '아니오'],
  ['INFERENCE_API_URL', 'https://…/predict', '외부 PatchCore API 주소(어댑터 전용)', '예(Mock이면 아니오)'],
  ['INFERENCE_API_KEY', '***', '외부 API 인증키(로그·응답에 노출 금지)', '예(Mock이면 아니오)'],
  ['INFERENCE_MODE', 'external', 'external / mock — 장애·시연 시 즉시 전환', '아니오'],
  ['SESSION_HOURS', '2', '로그인 쿠키 유효 시간(시간, 기본 2)', '아니오'],
  ['CORS_ORIGINS', 'http://192.168.0.10', '허용 웹 주소(쉼표 구분, `*` 금지, 변경 요청의 Origin 검사에도 사용). 웹과 API를 같은 주소로 두면 CORS 자체가 필요 없음', '예'],
  ['MAX_IMAGE_MB', '100', '이미지 한 장 크기 상한', '아니오'],
  ['MAX_BATCH', '500', '일괄 검사 한 번에 최대 장수', '아니오'],
  ['PATCHCORE_CONCURRENCY', '100', 'PatchCore API 동시 호출 수(기본 100 — PatchCore API가 받아 주는 수 이하로 맞춤)', '아니오'],
  ['MAX_BANK_GB', '20', '데이터뱅크 파일 한 개 크기 상한', '아니오'],
  ['UPLOAD_CHUNK_MB', '64', '청크 업로드 조각 크기(MB, 최대 256)', '아니오'],
  ['UPLOAD_KEEP_DAYS', '30', '미완료 업로드 이어받기 유효·임시 파일 보관(일)', '아니오'],
  ['COOKIE_SECURE', 'false', '로그인 쿠키의 Secure 속성. HTTP 환경은 false(브라우저가 Secure 쿠키를 저장하지 않음), HTTPS 전환 시 true', '아니오'],
  ['INFER_TIMEOUT_SEC', '60', '외부 API 호출 제한 시간(초)', '아니오'],
  ['LOG_LEVEL', 'INFO', 'JSON 구조화 로그 수준', '아니오']
];

/** 오류 코드: [코드, HTTP, 의미, 조치] */
export const ERRORS = [
  ['NAME_CONFLICT', '409', '같은 이름의 파일이 이미 있음(저장 안 함, `conflicts[]`에 이름과 제안 이름)', '`on_conflict=overwrite` 또는 `rename`으로 다시 요청'],
  ['FILE_IN_USE', '409', '덮어쓸 파일을 검사 이력이 사용 중(이력 보호)', '이름 바꿔 저장(`rename`)'],
  ['OFFSET_MISMATCH', '409', '조각 시작 위치가 서버가 받은 위치와 다름', '응답의 `offset`부터 다시 전송'],
  ['CHECKSUM_MISMATCH', '422', '업로드 완료 후 크기 또는 SHA-256 불일치', '파일을 처음부터 다시 업로드'],
  ['INSUFFICIENT_STORAGE', '507', '저장소 여유 용량 부족', '용량 확보 후 재시도'],
  ['CSRF_REJECTED', '403', '허용되지 않은 출처의 변경 요청', '허용된 웹 주소에서 요청'],
  ['AUTH_REQUIRED', '401', '로그인이 필요하거나 로그인 쿠키가 만료됨(2시간)', '다시 로그인'],
  ['AUTH_FAILED', '401', '이름 또는 비밀번호 불일치', '재입력(횟수 제한 없음, 실패는 감사 로그에 기록)'],
  ['FORBIDDEN', '403', '역할 권한 부족(서버 검증)', '관리자 문의'],
  ['VALIDATION_ERROR', '422', '요청 값 형식 오류', '메시지의 필드 수정'],
  ['PATH_INVALID', '400', '경로에 널 문자·금지 문자·예약어·길이 초과', '경로 수정'],
  ['PATH_TRAVERSAL', '400', '`..` 상위 경로 사용', '거부(감사 로그 기록)'],
  ['PATH_OUTSIDE_ROOT', '403', '정규화 결과가 저장소 루트 밖(심볼릭 링크 포함)', '거부(감사 로그 기록)'],
  ['PATH_NOT_FOUND', '404', '폴더·파일이 없음(Linux는 대소문자 구분)', '경로·대소문자 확인'],
  ['NOT_A_DIRECTORY', '400', '폴더가 아니라 파일 경로', '상위 폴더로 이동'],
  ['NOT_AN_IMAGE', '415', '허용 이미지(PNG·JPG·BMP·WebP)가 아니거나 내용이 위조됨', '이미지 파일 사용'],
  ['FILE_TOO_LARGE', '413', '이미지가 상한(기본 100MB)을 넘음', '파일 축소'],
  ['PERMISSION_DENIED', '403', '서버 계정이 폴더·파일을 읽을 권한 없음', '서버 권한 설정'],
  ['STORAGE_UNAVAILABLE', '503', '저장소 루트가 마운트되지 않았거나 접근 불가', '운영자 점검(헬스체크 실패)'],
  ['PCB_NOT_FOUND', '404', '등록되지 않은 PCB 종류', 'PCB 종류 선택 확인'],
  ['PCB_DISABLED', '409', '검사 불가 상태의 PCB 종류', '관리자가 상태 변경'],
  ['BATCH_TOO_LARGE', '413', '일괄 검사 장수가 상한(500)을 넘음', '나누어 요청'],
  ['JOB_NOT_FOUND', '404', '없는 잡 번호', '—'],
  ['REVIEW_CONFLICT', '409', '다른 사용자가 먼저 수정함(updated_at 불일치)', '새로고침 후 재판정'],
  ['INFERENCE_UNAVAILABLE', '502', '외부 PatchCore API 장애·타임아웃', '재시도(저장하지 않음)'],
  ['IMAGE_DELETED', '410', '보관 기간 정리로 원본 이미지가 삭제됨', '이력만 조회 가능'],
  ['RETENTION_UNLIMITED', '409', '보관 기간이 무제한이라 정리 대상 없음', '—'],
  ['SETTING_INVALID', '422', '설정값 검증 실패(경로 규칙·존재·쓰기 권한)', '메시지에 따라 수정'],
];

/** 보안 규칙: [ID, 위협, 대책, 검증 방법] */
export const SECURITY = [
  ['SEC-01', '경로 조작(`../`, 절대 경로, URL 인코딩)', '입력을 NFC 정규화 → 세그먼트 분해 → `..` 거부 → resolve 후 루트 하위 확인(문자열 접두 비교 금지, `Path.parents`로 비교)', 'T-PATH 표 전체 통과'],
  ['SEC-02', '심볼릭 링크·정션을 통한 루트 탈출', 'resolve() 결과로 재검사, 목록에서 심볼릭 링크 항목은 제외, 저장소 안에 링크를 만들지 않는 운영 지침', '링크 탈출 테스트(Linux 심볼릭 링크 · Windows 정션)'],
  ['SEC-03', 'Windows 전용 우회(ADS `a.jpg:x`, 예약어 `CON`, 끝 점·공백, 8.3 짧은 이름, `\\\\?\\`)', '모든 세그먼트에 Windows 금지 문자·예약어·끝 점/공백 규칙을 **OS와 무관하게** 적용해 이식성 확보', 'Windows·Linux 양쪽에서 같은 결과'],
  ['SEC-04', '가짜 확장자·이미지 위조', '확장자 허용 목록 + 매직 바이트(PNG/JPEG/BMP/WebP) 검사 + Pillow 디코딩 검증, `MAX_IMAGE_PIXELS` 설정으로 압축 폭탄 방지', '위조 파일 업로드 테스트'],
  ['SEC-05', '대용량 폴더·요청으로 서버 마비', '목록 한 페이지 최대 1,000, 스캔 상한 100,000개(초과 시 `truncated`), 이미지 개수 계산은 깊이 5 · 50,000개 상한 + 60초 캐시(요청 횟수 제한은 두지 않음)', '부하 테스트(10만 개 폴더)'],
  ['SEC-06', '권한 우회', '모든 쓰기·관리자 API는 서버 `require_role`, 잡은 본인 것만(관리자 예외), 저장소 절대 경로는 관리자에게만 표시', '권한 매트릭스 테스트'],
  ['SEC-07', '로그인 쿠키 탈취', '무작위 세션 값을 httpOnly·SameSite=Lax 쿠키로만 전달(HTTP 환경은 Secure 제외, HTTPS 전환 시 Secure 추가)(스크립트·주소창에 노출 안 함), 서버에는 해시만 저장, 2시간 뒤 만료, 로그아웃·비밀번호 변경 시 서버에서 즉시 폐기', '쿠키 속성(HttpOnly·SameSite)·만료·폐기 테스트'],
  ['SEC-08', 'CSV 수식 인젝션', '`=` `+` `-` `@`로 시작하는 셀 앞에 `\'` 추가', 'CSV 내보내기 테스트'],
  ['SEC-09', '비밀정보 노출', '키·비밀번호는 환경변수/시크릿 저장소, 로그·오류 응답에서 마스킹, `.env`는 Git 제외', '비밀정보 스캔'],
  ['SEC-10', '외부 API로의 데이터 전송', '이미지는 외부 API로만 전송(허용 목록 주소), 기업 실데이터는 사용 전 동의·마스킹, 전송 기록은 감사 로그', '전송 대상 점검'],
  ['SEC-11', '쿠키 인증의 CSRF(다른 사이트가 사용자 쿠키로 요청 위조)', 'SameSite=Lax + 데이터를 바꾸는 요청(POST·PUT·PATCH·DELETE)은 `Origin`/`Referer`가 허용 웹 주소(CORS_ORIGINS)가 아니면 403 `CSRF_REJECTED`', '다른 출처에서의 변경 요청 테스트']
];

/** 경로 테스트 벡터: [입력(path 파라미터), Linux 기대, Windows 기대, 비고] */
export const PATH_TESTS = [
  ['`/` 또는 빈 값', '200 루트 목록', '200 루트 목록', '기본값'],
  ['`/입고/2026-11-21`', '200', '200', '정상'],
  ['`입고\\2026-11-21`', '200 (`/`로 변환)', '200', '역슬래시 허용 입력'],
  ['`/입고/../보관`', '400 PATH_TRAVERSAL', '400 PATH_TRAVERSAL', '상위 경로'],
  ['`..%2f..%2fetc%2fpasswd` (디코딩 후)', '400 PATH_TRAVERSAL', '400 PATH_TRAVERSAL', '인코딩 우회'],
  ['`/etc/passwd`', '404 PATH_NOT_FOUND (저장소 루트 기준 상대 경로로만 해석)', '404 PATH_NOT_FOUND', '앞의 `/`는 저장소 루트를 뜻하므로 `<루트>/etc/passwd`를 찾다가 404'],
  ['`C:\\Windows`', '400 PATH_INVALID', '400 PATH_INVALID', '드라이브 문자의 `:`는 금지 문자(양 OS 동일 거부)'],
  ['`/입고/\\x00x`', '400 PATH_INVALID', '400 PATH_INVALID', '널 문자'],
  ['`/입고/a.jpg:stream`', '400 PATH_INVALID', '400 PATH_INVALID', 'ADS · 콜론 (양 OS 동일 거부)'],
  ['`/입고/CON` · `/입고/nul.txt`', '400 PATH_INVALID', '400 PATH_INVALID', 'Windows 예약어 (양 OS 동일 거부)'],
  ['`/입고/폴더 ` (끝 공백) · `/입고/폴더.`', '400 PATH_INVALID', '400 PATH_INVALID', 'Windows가 끝 공백·점을 잘라내므로 거부'],
  ['`/Incoming` (실제 `/incoming`)', '404 PATH_NOT_FOUND', '200 (대소문자 무시)', 'OS별 차이(의도된 동작)'],
  ['`/입고/2026-11-21/a.jpg` (파일)', '400 NOT_A_DIRECTORY', '400 NOT_A_DIRECTORY', '파일 경로'],
  ['저장소 안의 심볼릭 링크 → 루트 밖', '403 PATH_OUTSIDE_ROOT', '403 PATH_OUTSIDE_ROOT', '링크 탈출(정션 포함)'],
  ['`/한글` NFD로 입력(macOS 유래)', '200 (NFC로 정규화)', '200', '유니코드 정규화'],
  ['경로 길이 > 4096(Linux) / 248(Windows 폴더 기준)', '400 PATH_INVALID', '400 PATH_INVALID', '길이 상한(앱에서 200자 이내 입력 제한 + 서버 상한 검사)'],
  ['읽기 권한 없는 폴더', '403 PERMISSION_DENIED', '403 PERMISSION_DENIED', '서버 계정 권한'],
  ['저장소 루트 미마운트', '503 STORAGE_UNAVAILABLE', '503 STORAGE_UNAVAILABLE', '/readyz 도 503']
];

/** 일정(제안, 3인 기준 설계값): [단계, 기간, 작업, 산출물, 완료 기준] */
export const PLAN = [
  ['1단계 기반', '1주차', '프로젝트 골격(FastAPI·SQLAlchemy·Alembic) · 설정/환경변수 · 인증·RBAC · 오류·로그 · 시드(120건)', '서버 골격, 마이그레이션, 로그인 API', '/healthz 정상, 로그인·권한 테스트 통과, 시안과 같은 시드 적재'],
  ['2단계 저장소 API', '2주차', 'BE-03~06 경로 검증 · 폴더 목록 · 썸네일 · 저장소 정보 · 설정 검증(BE-15)', 'API #21~23, #13', '경로 테스트 벡터 18종 Linux·Windows 모두 통과, 10만 개 폴더 응답 시간 측정'],
  ['3단계 검사 도메인', '3주차', 'BE-07·09·10·11·12 단건 검사 · InferenceAdapter(+Mock) · 판정 불변 · 검토 확정 · 이력/CSV', 'API #2~9', '불변 규칙·스냅샷 격리·API 오류 시 미저장 테스트 통과'],
  ['4단계 일괄·배치', '4주차', 'BE-08·13·16·17 일괄 검사 잡 · 통계 · 데이터뱅크 · 보관 정리 배치', 'API #16~20, #24~26, #32~34', '50장 일괄 검사 성공·실패 재시도·재시작 복구 시나리오 통과'],
  ['5단계 통합·배포', '5주차', '웹 연동 · 감사 로그 · 보안 점검 · Linux/Windows 배포 · 백업 · 인수 시험', 'API #27~31, 배포 문서', '인수 체크리스트 전 항목 통과, 비밀정보 스캔 0건']
];

/** 리스크: [ID, 리스크, 영향, 대응] */
export const RISKS = [
  ['R-01', '외부 PatchCore API의 제한·가용성·응답 형식 미확정', '검사 불가·일정 지연', '연동 스파이크 0.5일 선행, MockAdapter로 개발·시연 지속, 어댑터 내부에서만 형식 변환'],
  ['R-02', 'Windows 개발 환경과 Linux 운영 환경의 경로·대소문자·권한 차이', '운영 이관 후 파일을 못 찾는 장애', '상대 경로 저장 · 양 OS 경로 테스트 벡터 CI 실행 · 이름 규칙을 OS 무관하게 적용'],
  ['R-03', '대용량 이미지·폴더로 목록·썸네일 지연', '화면 지연·서버 부하', '페이지·스캔 상한·썸네일 캐시, 이미지 개수는 선택 계산'],
  ['R-04', '저장소 마운트(NAS 등) 장애', '목록·검사 불가', '/readyz 점검, STORAGE_UNAVAILABLE 안내, 조회·검토 기능은 계속 동작'],
  ['R-05', '업로드 이미지가 외부 API로 전송됨(기업 실데이터)', '정보 유출 우려', '사용 전 동의·마스킹, 온프레미스 모델 교체 경로(어댑터), 전송 감사 기록'],
  ['R-06', '일괄 검사 중 서버 재시작', '작업 유실·중복 저장', 'DB 기반 잡·건별 상태·멱등 키(job_id+seq)로 재개'],
  ['R-07', '공개 데이터셋(PKU 등) 라이선스 미확인', '공개 배포 시 권리 문제', '시안 문서의 조치 유지(확인 전까지 비공개 또는 제거 절차), 운영은 자체 촬영 이미지 사용'],
  ['R-08', '실제 불량 유형 입력 체계 부재', '통계의 불량 유형 신뢰도 낮음', '검사 관리에서 유형 선택 입력(`defect_type`)을 후속 확장으로 추가'],
  ['R-09', 'HTTP(평문) 운영 — 로그인 비밀번호와 세션 쿠키가 암호화되지 않고 전송됨', '같은 망의 제3자가 도청하면 계정 탈취', '시연·내부망 한정, 외부 공개 금지, `COOKIE_SECURE=false`는 HTTP 전용 설정, 외부 접속 전에는 HTTPS로 전환(인증서 + `COOKIE_SECURE=true`)'],
  ['R-10', '업로드 중 연결 끊김·20GB 대용량 전송 실패', '처음부터 재전송, 임시 파일이 쌓임', '64MB 청크 이어받기, 미완료 임시 파일 30일 뒤 자동 삭제, 완료 시 SHA-256 검증']
];

/** CSV 전용 요약 행에 쓰는 인수 체크리스트: [ID, 항목, 기준] */
export const ACCEPT = [
  ['AC-01', '저장소 목록 API', '경로 테스트 벡터 18종이 Linux와 Windows 양쪽에서 기대 결과와 일치'],
  ['AC-02', '루트 탈출 방지', '`..`·절대 경로·심볼릭 링크·정션·ADS·예약어 시도가 모두 거부되고 감사 로그에 남음'],
  ['AC-03', '상대 경로 호환', 'Linux에서 만든 DB를 Windows 서버로 옮겨(저장소 루트만 변경) 이력 이미지가 그대로 열림'],
  ['AC-04', '일괄 검사', '일괄 검사(예: 50장·500장)에서 외부 API 실패 건은 미저장·재시도 가능, 서버 재시작 후 미완료 건이 이어짐'],
  ['AC-05', '불변 규칙', 'ai_judgment 등 4개 필드는 API·DB 어디서도 수정되지 않음(트리거 테스트 포함)'],
  ['AC-06', '권한', '검사원 로그인으로 관리자 API 호출 시 모두 403, 절대 저장소 경로는 검사원 응답에 없음'],
  ['AC-07', '보관 기간', '무제한(0)이면 정리 배치가 아무것도 삭제하지 않고, 기간 설정 시 초과 이미지만 삭제되며 이력은 유지'],
  ['AC-08', '장애 격리', '외부 API 또는 저장소 장애 시에도 이력 조회·검토·설정 화면은 정상 동작'],
  ['AC-09', '성능(설계 목표)', '폴더 목록 200건 p95 1초 이하, 썸네일 캐시 적중 p95 300ms 이하, 일괄 50장 완료(모의 어댑터) 3분 이하 — 넉넉하게 잡은 목표이며 측정 후 확정'],
  ['AC-10', '보안', '비밀정보 스캔 0건, CORS `*` 없음, 쿠키 httpOnly·SameSite=Lax(HTTP 환경은 Secure 제외), 같은 이름 업로드가 덮어쓰기·이름 바꾸기(`(1)`) 모두 정상 동작']
];
