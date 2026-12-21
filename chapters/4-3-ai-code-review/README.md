# 4-3 AI 기반 코드 리뷰

- 슬라이드: Section 04, AI 코드 리뷰 관점, 리뷰 결과 반영 판단

## 목표
- 관점을 정해 AI 에게 리뷰를 맡김
- 지적을 Critical, Important, Minor 로 나눠 반영 여부를 판단

## 리뷰 관점

| 관점 | 확인 질문 |
|---|---|
| 요구사항 일치 | 관련 요구사항 규칙을 모두 지켰는가 |
| 컨벤션 | 저장소의 구조와 이름 규칙을 따르는가 |
| 과한 추상화 | 지금 필요 없는 구조를 만들었는가 |
| 사이드 이펙트 | 바뀐 코드가 다른 기능을 건드리는가 |
| 누락 시나리오 | 테스트가 없는 분기가 있는가 |

## 반영 판단

| 등급 | 예 | 처리 |
|---|---|---|
| Critical | 요구사항 위반, 데이터 손상, 권한 문제 | 바로 수정, 회귀 테스트 추가 |
| Important | 사이드 이펙트 가능성, 누락 시나리오 | 이번 PR 에서 수정하거나 이슈 등록 |
| Minor | 이름, 형식, 취향 차이 | 저장소 규칙에 있으면 반영, 없으면 보류 |

## 실습 순서

1. [practice/change.diff](practice/change.diff) 를 직접 읽고 문제를 찾음
2. AI 에게 리뷰 맡기기

```
chapters/4-3-ai-code-review/practice/change.diff 를 리뷰해줘.
- 기준 문서: scenarios/01-requirements.md, CLAUDE.md
- 관점: 요구사항 일치, 컨벤션, 과한 추상화, 사이드 이펙트, 누락 시나리오
- 지적마다 Critical, Important, Minor 중 하나와 근거가 되는 요구사항 ID 를 붙여줘
- 코드는 고치지 마
```

3. AI 의 지적을 요구사항 문서와 대조해 등급을 다시 매김
   - 요구사항이 바뀌어야 하는 요청인지, 코드가 틀린 것인지 구분

## 정답 예시

| 지적 | 관점 | 등급 | 근거 |
|---|---|---|---|
| 요청 자체가 FR-03 "이용 전 예약만 변경" 과 부딪힘, 구현 전에 요구사항 변경 여부부터 확인 필요 | 요구사항 일치 | Critical | FR-03 |
| `changeable` 은 취소에도 쓰여서 이용 중 예약도 취소 가능해짐 | 사이드 이펙트 | Critical | FR-04, TC-47 |
| 화면은 `status` 로, 서버는 `changeable` 로 따로 판단해 둘이 어긋날 수 있음 | 사이드 이펙트 | Important | NFR-02, FR-07 |
| 제목만 고치게 해 달라는 요청인데 회의실, 시간까지 바꿀 수 있게 됨 | 요구사항 일치 | Important | 요청 범위 |
| 구현이 하나뿐인 `ReservationEditPolicy` 인터페이스, 어디서도 쓰지 않음 | 과한 추상화 | Minor | CLAUDE.md |
| 테스트 추가, 수정이 없음, `e2e/time.spec.ts` TC-47 이 실패할 변경 | 누락 시나리오 | Important | CLAUDE.md AI Agent Rules |

## 다음
- [4-4 테스트 유지보수](../4-4-test-maintenance/README.md)
