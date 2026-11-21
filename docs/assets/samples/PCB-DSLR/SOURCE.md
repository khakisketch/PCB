# PCB DSLR Dataset (TU Wien CVL)

| 항목 | 내용 |
|---|---|
| 받은 날짜 | 2026-11-21 (8개 모두 완료, **MD5 8/8 일치 확인** — 5번 파일은 중간에 끊겨 삭제 후 재다운로드) |
| 받은 범위 | 8개 ZIP 전체 (약 5.9GB) — 압축 해제하지 않고 보관 |
| Zenodo | https://zenodo.org/records/3886553 (버전 DOI `10.5281/zenodo.3886553`, 개념 DOI `10.5281/zenodo.3886552`) |
| 파일 URL 형식 | `https://zenodo.org/records/3886553/files/cvl_pcb_dslr_N.zip?download=1` |
| 연구실 페이지 | https://cvl.tuwien.ac.at/?p=3020 |
| 제작 | Christopher Pramerdorfer, Martin Kampel (TU Wien Computer Vision Lab) |
| 라이선스 | **CC BY 4.0** (Zenodo 기재). 출처 표기 필수 |
| 인용 | Pramerdorfer, C., Kampel, M. MVA 2015 (정확한 제목은 Zenodo 페이지의 "Cite" 항목에서 **확인 필요**) |

## 구성
- 재활용 시설에서 수거한 기판 **748장**을 전문 DSLR로 촬영(4928×3280). 기판 분할 정보와 **IC 칩 박스 9,313개** 주석 포함 — 메인보드처럼 부품이 빽빽한 실제 기판 사진.
- 정상/불량 라벨은 없음(분석·부품 탐지용). 데모에서는 정상 샘플·데이터뱅크용으로 활용 후보.

## 파일 무결성 (MD5, Zenodo API 기재값)

| 파일 | 크기(바이트) | MD5 |
|---|---:|---|
| cvl_pcb_dslr_1.zip | 708,903,524 | 480cbb572441f2b6fb013db965d3d4a1 |
| cvl_pcb_dslr_2.zip | 676,939,688 | 8df69ce61a65b92aee058197453b594d |
| cvl_pcb_dslr_3.zip | 630,317,094 | b1288448f60e4e06d14ba5a14ccafb96 |
| cvl_pcb_dslr_4.zip | 540,480,830 | fc02ff0ff932c6774dd0136b4330f4f8 |
| cvl_pcb_dslr_5.zip | 909,303,912 | 49f24f8b4d622cd601cb058cfe49e78c |
| cvl_pcb_dslr_6.zip | 806,116,532 | 5c7c3a63d487069419d95040c998da71 |
| cvl_pcb_dslr_7.zip | 931,429,557 | 698245b24a835ca10da07b4665e90e84 |
| cvl_pcb_dslr_8.zip | 975,089,204 | e02e2e5cf2b088d5d0bab4bfa9cd7fad |

검증: `Get-FileHash -Algorithm MD5 .\cvl_pcb_dslr_1.zip`