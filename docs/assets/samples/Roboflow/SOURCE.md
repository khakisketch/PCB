# Roboflow Universe

| 상태 | 내용 |
|---|---|
| 받음 (2026-11-21, 사용자가 로그인해 내려받아 배치) | `Detecting the PCB object` v3, `pcb_component_detection_2` v2 — 둘 다 **YOLOv8 형식**(이미지 + 라벨 txt + `data.yaml`) |
| 미수집 | 아래 "후보" 표의 나머지 (필요하면 같은 방법으로 받아 이 폴더에 데이터셋별 하위 폴더로 추가) |

> 두 데이터셋 모두 **부품 위치 탐지용**(불량 라벨 없음)입니다. 데모에서는 **정상 기판 사진용**으로 활용합니다.

## 받은 데이터셋

### 1) `Detecting-the-PCB-object_v3_yolov8/`
| 항목 | 내용 |
|---|---|
| 페이지 | https://universe.roboflow.com/arshiasbn-4s0xh/detecting-the-pcb-object (v3, 2025-12-23) |
| 내보낸 날짜 | 2026-02-12 (Roboflow 내보내기 기록) |
| 라이선스 | **MIT** (`README.dataset.txt` · `data.yaml`의 `license` 항목) |
| 규모 | 학습 1,789 · 검증 174 · 시험 87장 (총 2,050장), 512×512, 부품 21종 |
| 성격 | 큰 기판 사진을 **512px 조각(타일)으로 자른 이미지** — 일부는 검은 배경이 크게 보이는 등 조각 사진이라 데모의 "기판 전체 사진"으로는 부적합. 파일명의 `.rf.<해시>`는 Roboflow 내보내기 표기 |
| 비고 | 같은 이름의 Hugging Face 저장소(`HuggingFace_PCB-Object-Detection/`)는 이 데이터셋의 설명만 있고 이미지가 없었음 → 이 폴더가 실제 이미지 |

### 2) `pcb_component_detection_2_v2_yolov8/`
| 항목 | 내용 |
|---|---|
| 페이지 | https://universe.roboflow.com/project2-ccajc/pcb_component_detection_2 (v2, 2025-04-17) |
| 내보낸 날짜 | 2025-04-17 |
| 라이선스 | **CC BY 4.0** (`README.dataset.txt` · `data.yaml`) — 출처 표기 필수, 상업 이용 가능 |
| 규모 | 학습 549 · 검증 81 · 시험 45장 (총 675장), 640×640, 부품 16종 |
| 성격 | **FPGA·모듈 기판 전체를 정면에서 찍은 깨끗한 컬러 사진**(예: ACM-109 보드) — 데모 정상 샘플로 적합 |

## 받지 않은 후보 (필요 시 같은 방법으로)

| 데이터셋 | URL | 내용 · 라이선스 |
|---|---|---|
| PCB defect detection (roboflow5) | https://universe.roboflow.com/roboflow5/pcb-defect-detection-qi3zb | **이미지 0장(비어 있음)** — 받을 수 없음(2026-11-21 확인), CC BY 4.0 표기 |
| PCB_defect (txrasakwt) | https://universe.roboflow.com/txrasakwt/pcb_defect-9cisw-m1jwe | HRIPCB 계열 재게시 |
| PCB Dataset Defect (edai4) | https://universe.roboflow.com/edai4-e0tkc/pcb-dataset-defect-lkx6j | Short · Spur · Missing_hole |
| PCB_Defects (andgramoi) | https://universe.roboflow.com/andgramoi/pcb_defects-xckfi | 납땜·조립 불량 |
| FICS-PCB (manel) | https://universe.roboflow.com/manel-0keik/fics-pcb | FICS-PCB 재게시, 라이선스 미확인 |
| PCB_FICS_FPIC_1 | https://universe.roboflow.com/pcb-tvd0k/pcb_fics_fpic_1 | FPIC 재게시, 라이선스 미확인 |

## 받는 방법 (참고)
로그인 → 데이터셋 페이지에서 이미지 수가 0보다 큰지 확인 → `Download Dataset` → 형식 `YOLOv8`(또는 `COCO`) → `Download zip to computer` → 이 폴더에 하위 폴더로 풀기. 받은 뒤 페이지의 License 표시를 위 표에 기록할 것.