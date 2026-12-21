# 2-1 요구사항 기반 시나리오 설계

- 슬라이드: Section 02, 테스트 시나리오 설계부터 AI로 요구사항 누락 찾기까지
- 문서: [scenarios/01-requirements.md](../../scenarios/01-requirements.md), [scenarios/02-requirement-based-tc.md](../../scenarios/02-requirement-based-tc.md)

## 목표
- 요구사항 문장에서 상태, 행동, 제약, 경계를 찾음
- Happy, Negative, Edge 로 TC 를 나눠 씀
- AI 로 요구사항의 빈칸을 찾되, 답은 사람이 정함

## 실습 순서

1. `scenarios/02-requirement-based-tc.md` 의 FR-04 예시 읽기
   - 한 문장에서 TC-40 ~ TC-47 이 나오는 과정 확인
2. 과제: FR-03 예약 변경으로 직접 TC 작성
   - 요구사항: "이용 전 예약만 회의실, 제목, 날짜, 시간을 변경"
   - 아래 표를 채움, 최소 Happy 1개, Negative 2개, Edge 1개

| ID | 유형 | 사전 조건 | 수행 절차 | 기대 결과 | 단계 |
|---|---|---|---|---|---|
| | | | | | |

3. 경계값 찾기
   - 겹침 규칙: 기존 시작 < 새 종료 이면서 새 시작 < 기존 종료
   - 기존 10:00~11:00 일 때 경계가 되는 입력을 4개 이상 적음
4. AI 로 요구사항 검토

```
scenarios/01-requirements.md 를 읽고
테스트 시나리오를 만들기 전에 검토해줘.

- 기대 결과를 정할 수 없는 규칙
- 두 규칙이 서로 부딪히는 곳
- 오류 문구가 정해지지 않은 입력

각 항목에 요구사항 ID 를 붙이고,
네가 추측한 답은 적지 말고 질문으로 남겨줘.
```

5. AI 가 낸 질문마다 "요구사항에 반영", "보류", "질문이 틀림" 중 하나로 판단

## 정답 예시
- FR-03 TC: `scenarios/02-requirement-based-tc.md` 의 TC-30 ~ TC-36
- 경계값: TC-08, TC-09, TC-12, TC-13, TC-14
- 요구사항 빈칸 예시
  - 제목 100자 초과 입력의 처리 (FR-01, 화면은 100자에서 막지만 API 는 정의 없음)
  - 자정을 넘는 예약 (날짜 입력이 하나라 23:30~00:30 처리가 정해지지 않음)

## 다음
- [2-2 UX 기반 ALL Scenario](../2-2-ux-all-scenario/README.md)
