# 회의실 예약 서비스

회의실 예약 서비스 예제 코드와, 이 서비스를 대상으로 한 테스트 설계 문서를 함께 담은 저장소입니다.
요구사항, 테스트 시나리오, 테스트 코드, CI까지 하나의 서비스로 이어서 진행합니다.

## 폴더 구조

```
.
├── meetingroom/  회의실 예약 서비스 (Kotlin Spring Boot, 화면 포함)
├── docs/         개념 정리, 설치 가이드, 개발 방식
└── scenarios/    요구사항과 테스트 시나리오
```

## 앱 실행

```bash
cd meetingroom
./gradlew bootRun
```

- 주소: http://localhost:8095
- 예제 계정: kim, lee (비밀번호 1234)
- 자세한 내용: [meetingroom/README.md](meetingroom/README.md)

## 읽는 순서

| 순서 | 문서 | 내용 |
|---|---|---|
| 1 | [docs/01-concepts.md](docs/01-concepts.md) | 용어 정의 |
| 2 | [docs/02-playwright-setup.md](docs/02-playwright-setup.md) | Playwright 설치와 실행 |
| 3 | [docs/03-claude-in-chrome-setup.md](docs/03-claude-in-chrome-setup.md) | Claude in Chrome 설치와 연결 |
| 4 | [docs/04-development-workflow.md](docs/04-development-workflow.md) | 테스트 중심 AI 개발 흐름과 규칙 |
| 5 | [scenarios/01-requirements.md](scenarios/01-requirements.md) | 회의실 예약 서비스 요구사항 |
| 6 | [scenarios/02-requirement-based-tc.md](scenarios/02-requirement-based-tc.md) | 요구사항 기반 TC 도출 |
| 7 | [scenarios/03-ux-dfs-scenarios.md](scenarios/03-ux-dfs-scenarios.md) | UX 기반 ALL Scenario, Depth 기반 DFS 탐색 예제 |
