# 1-2 AI 기반 개발 워크플로

- 슬라이드: Section 01, AI 기반 개발의 문제점, 전체 개발 Workflow
- 문서: [docs/04-development-workflow.md](../../docs/04-development-workflow.md)

## 목표
- 요구사항부터 CI 까지 6단계 흐름을 이해
- 단계마다 개발자가 판단할 것과 AI 에게 맡길 것을 나눔

## 실습 순서

1. `docs/04-development-workflow.md` 의 전체 흐름과 역할 표 읽기
2. AI 에게 검증 기준 없이 기능을 맡겨 보기
   - Claude Code 에 아래처럼 요청하고 결과만 관찰 (변경은 버림)

```
meetingroom 앱에 "예약 메모" 입력칸을 추가해줘.
```

3. 결과를 보고 아래 표를 채움

| 질문 | 관찰 |
|---|---|
| 메모 최대 길이를 정했는가 | |
| 기존 테스트를 실행했는가 | |
| 새 테스트를 추가했는가 | |
| 요구사항에 없는 기능을 덧붙였는가 | |

4. 변경 버리기

```bash
git stash -u
git stash drop
```

- 새로 생긴 파일까지 함께 치움

## 정리
- 끝났다는 기준을 AI 가 정하면 결과도 AI 의 기준으로 끝남
- 이후 챕터에서는 기준(시나리오, 테스트)을 먼저 만들고 AI 에게 넘김

## 다음
- [2-1 요구사항 기반 시나리오](../2-1-requirement-scenarios/README.md)
