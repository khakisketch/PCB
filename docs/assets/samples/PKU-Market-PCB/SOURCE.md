# PKU-Market-PCB (Peking University)

| 항목 | 내용 |
|---|---|
| 받은 날짜 | 2026-11-21 (사용자가 직접 내려받아 이 폴더로 배치) |
| 받은 경로 | **hyper.ai 미러**의 `PCB_DATASET.zip` (1.87GB) — https://orion.hyper.ai/datasets/33973 (안내문 `hyper.ai_안내문/README*.md|txt`) |
| 원 배포처 | 베이징대 선전 대학원 로보틱스 연구실 https://robotics.pkusz.edu.cn/resources/dataset/ (Baidu Pan 링크는 `https://robotics.pkusz.edu.cn/resources/datasetENG` 페이지에 있음) |
| 논문 | PKU-Market-PCB의 근거 논문(arXiv 1901.08204 *A PCB Dataset for Defects Detection and Classification*, 저자 표기는 **확인 필요**) |
| 라이선스 | **미확인** — 받은 안내문(README 3종)에는 라이선스 문구가 없고, 원 배포처 페이지에도 표기가 확인되지 않음. 연구용 조건일 가능성이 높으므로 **라이선스를 확인하기 전에는 공개 저장소·상업 배포에 넣지 말 것** |
| 보관 | `PCB_DATASET.zip`(원본 보관) + 압축 해제본 `PCB_DATASET/` (약 3.9GB 합계) |

## 구성 (안내문 · 압축 내용 확인)

- 안내문: "**합성(synthetic)** PCB 불량 데이터셋" — 실제 PCB 사진 위에 불량을 **인위적으로 만들어 넣은** 이미지 693장(+회전 증강으로 1,386장이라고 소개), 불량 6종
- `PCB_DATASET/images/<유형>/`: Missing_hole 115 · Mouse_bite 115 · Open_circuit 116 · Short 116 · Spur 115 · Spurious_copper 116 (총 693장, 이미지 크기 약 3034×1586 컬러)
- `PCB_DATASET/Annotations/<유형>/*.xml`: Pascal VOC 형식 불량 박스(`xmin ymin xmax ymax`) — 이미지 1장당 1개 이상
- `PCB_DATASET/PCB_USED/`: 원본으로 쓴 정상 기판 사진 10장 (정상 샘플로 활용 후보)
- `PCB_DATASET/rotation/`, `rotate.py`: 회전 증강용 각도 목록과 스크립트

## 데모 활용 메모
- 컬러 실제 기판 사진 + 불량 위치 정답이 모두 있어 DeepPCB(흑백)를 대체할 후보.
- 불량이 **합성**이므로 "실제 생산 불량 사진"이라고 소개하면 안 됨(데이터셋 성격을 문서에 명시).