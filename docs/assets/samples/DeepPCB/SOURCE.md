# DeepPCB

| 항목 | 내용 |
|---|---|
| 받은 날짜 | 2026-11-21 |
| 받은 범위 | 저장소 전체(`git clone --depth 1`, `.git` 제외, 약 122MB, 4,548개 파일) |
| 공식 저장소 | https://github.com/tangsanli5201/DeepPCB |
| 받은 커밋 | `08e98c4db5922613fb97176eb3d6497d48260cb1` |
| 논문 | Tang, He, Huang, Yang. *Online PCB Defect Detector On A New PCB Defect Dataset.* 2019. arXiv 번호 1902.06197 (기억 기준, **확인 필요**) — 저장소 README가 안내하는 논문 |
| 라이선스 | 저장소 `LICENSE`는 MIT(소프트웨어)이지만, README에 **"You can only use this dataset for research purpose."** — **데이터는 연구용으로만** 사용. 상업 배포·서비스 포함 금지 |

## 구성

- `PCBData/groupXXXXX/XXXXX/`: 시험 이미지(`*_test.jpg`)와 정상 템플릿(`*_temp.jpg`) 쌍, 640×640, 이진화된 베어보드
- `PCBData/groupXXXXX/XXXXX_not/*.txt`: 불량 주석 `x1,y1,x2,y2,type` (1 open · 2 short · 3 mousebite · 4 spur · 5 copper · 6 pin-hole)
- 이미지 쌍 1,500개(학습 1,000 · 시험 500), 이미지당 불량 3~12곳