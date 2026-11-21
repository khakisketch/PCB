# 공개 PCB 데이터셋 모음 (로컬 전용)

> **이 폴더의 데이터 파일은 Git에 올라가지 않습니다.** 용량이 크고(수 GB) GitHub의 파일 크기 제한(100MB)을 넘기 때문에 `.gitignore`가 `SOURCE.md` · `README.md` · `LICENSE*` 문서만 추적합니다. 다른 PC에서는 각 폴더의 `SOURCE.md`를 보고 다시 받으세요.
>
> 2026-11-21: 이전의 데모용 샘플 JPG(VisA·DeepPCB 가공본)는 삭제했고, **데모가 쓰는 줄인 이미지 40장은 [../demo_images/](../demo_images/SOURCES.md)** (PCB-DSLR 정상 기판 16장 + DeepPCB 불량 24장, Git 추적)에 따로 있습니다. 이 폴더는 원본 데이터셋 보관용입니다.

## 폴더별 현황

| 폴더 | 데이터셋 | 상태 | 라이선스 | 용량 |
|---|---|---|---|---|
| [`VisA/`](./VisA/SOURCE.md) | VisA PCB1~4 | ✅ 받음 | CC BY 4.0 | 약 0.9GB |
| [`DeepPCB/`](./DeepPCB/SOURCE.md) | DeepPCB | ✅ 받음 | **연구용만** | 약 0.12GB |
| [`PCB-DSLR/`](./PCB-DSLR/SOURCE.md) | PCB DSLR (TU Wien) | ✅ 받음(ZIP 8개, **MD5 8/8 검증 완료**) | CC BY 4.0 | 약 5.9GB |
| [`HuggingFace_PCB-Object-Detection/`](./HuggingFace_PCB-Object-Detection/SOURCE.md) | HF PCB 부품 탐지 | ⚠️ 받았지만 **이미지 없음**(설명 파일만) | MIT(README 기재) | 0.7MB |
| [`FPIC_FICS-PCB/`](./FPIC_FICS-PCB/SOURCE.md) | FPIC · FICS-PCB | ❌ 미다운로드 — **무료 등록 필요** | 데이터는 미확인 | 약 8GB(받을 때) |
| [`PCB-METAL/`](./PCB-METAL/SOURCE.md) | PCB-METAL | ❌ 공개 링크 없음 | 미확인 | — |
| [`PKU-Market-PCB/`](./PKU-Market-PCB/SOURCE.md) | PKU-Market-PCB | ✅ 받음(hyper.ai 미러, 사용자 수동 다운로드) | **미확인**(공개 배포 전 확인 필요) | 약 3.9GB(ZIP + 압축 해제) |
| [`Roboflow/`](./Roboflow/SOURCE.md) | Roboflow Universe | ✅ 2개 받음(`Detecting the PCB object` v3 MIT · `pcb_component_detection_2` v2 CC BY 4.0, 부품 탐지용·불량 라벨 없음) | 데이터셋마다 다름 | 약 0.15GB |

## 사용 시 주의
- **DeepPCB는 연구용으로만** 쓸 수 있습니다. 공개 저장소·상업 배포물에 넣지 마세요.
- **CC BY 4.0**(VisA · PCB-DSLR)은 상업 이용이 가능하지만 출처 표기가 필요합니다. 표기 문구는 각 `SOURCE.md`의 논문 정보를 사용하세요.
- 데모에 쓸 이미지는 이 폴더에서 일부만 골라 줄여서(약 100KB) 따로 두고, 원본 전체를 데모 저장소에 올리지 마세요.
- 출처 문서에서 "**확인 필요**"라고 적은 서지 정보(논문 번호·제목)는 인용 전에 직접 확인하세요.