# VisA (Visual Anomaly) — PCB1 ~ PCB4

| 항목 | 내용 |
|---|---|
| 받은 날짜 | 2026-11-21 |
| 받은 범위 | 전체 12종 아카이브(1.8GB) 중 **PCB1~PCB4**와 `split_csv`, `LICENSE-DATASET` (이 폴더 약 0.9GB, 4,824개 파일) |
| 공식 저장소 | https://github.com/amazon-science/spot-diff (논문·AWS 등록처는 `amazon-research/spot-diff`로 표기) |
| 다운로드 URL | https://amazon-visual-anomaly.s3.us-west-2.amazonaws.com/VisA_20220922.tar |
| AWS 오픈데이터 | https://registry.opendata.aws/visa/ |
| 논문 | Zou, Jeong, Pemula, Zhang, Dabeer. *SPot-the-Difference Self-Supervised Pre-training for Anomaly Detection and Segmentation.* ECCV 2022. https://arxiv.org/abs/2207.14315 |
| 라이선스 | **CC BY 4.0** — 저장소 README "The data is released under the CC BY 4.0 license." (`LICENSE-DATASET_CC-BY-4.0.txt`). 상업 이용 가능, **출처 표기 필수** |

## 구성

| 폴더 | 정상 | 이상 | 이상 유형 수 | 비고 |
|---|---:|---:|---:|---|
| `pcb1` | 1,004 | 100 | 4 | HC-SR04 초음파 센서 모듈 |
| `pcb2` | 1,001 | 100 | 4 | |
| `pcb3` | 1,006 | 100 | 4 | |
| `pcb4` | 1,005 | 100 | 7 | |

- `pcbN/Data/Images/{Normal,Anomaly}/`: 원본 JPG, `pcbN/Data/Masks/Anomaly/`: 이상 영역 마스크(PNG), `pcbN/image_anno.csv`: 이미지별 라벨(유형)
- 소형 모듈 기판 사진이라 "메인보드 같은 완성 기판" 시연용으로는 한계가 있음(2026-11-21 사용자 판단).