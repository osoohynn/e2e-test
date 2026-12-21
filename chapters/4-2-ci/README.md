# 4-2 CI 기반 자동화

- 슬라이드: Section 04, Pull Request마다 자동 검증부터 병합 제한까지
- 워크플로: [.github/workflows/test.yml](../../.github/workflows/test.yml)

## 목표
- Pull Request 마다 서버 테스트와 E2E 테스트를 자동 실행
- 테스트가 실패하면 병합할 수 없게 막음

## 워크플로 단계

| 단계 | 하는 일 |
|---|---|
| checkout | 저장소 받기 |
| setup-java | Spring Boot 서버용 JDK 21 |
| setup-node | Playwright 용 Node.js |
| 서버 테스트 | `./gradlew test` |
| 의존성, 브라우저 설치 | `npm ci`, `npx playwright install --with-deps chromium` |
| E2E 테스트 | `npx playwright test`, CI 에서는 실패 시 1번 재시도하고 Trace 저장 |
| 리포트 올리기 | 실패해도 `playwright-report` 를 Artifact 로 보관 |

## 실습 순서

1. 내 GitHub 저장소로 복사(fork)한 뒤 Actions 탭에서 워크플로 실행 허용
2. 브랜치를 만들어 일부러 테스트를 깨뜨리고 Pull Request 생성

```bash
git switch -c practice/ci-fail
```

   - 예: `e2e/cancel.spec.ts` TC-41 의 기대 문구를 바꿈
   - Pull Request 의 Checks 에서 실패 확인
   - Actions 실행 화면 아래 Artifacts 에서 `playwright-report` 를 받아 Trace 확인

3. 병합 제한 설정
   - 저장소 Settings, Rules, Rulesets 에서 main 브랜치 규칙 추가
   - "Require status checks to pass" 에 `test` 작업 추가
   - 실패한 Pull Request 의 병합 버튼이 막히는지 확인

4. Pull Request 본문에 적을 것
   - 관련 요구사항 ID
   - 추가한 TC ID
   - 테스트 실행 결과
   - 검증하지 못한 부분

## 실행 시간 줄이기
- `playwright.config.ts` 의 `fullyParallel: true` 로 테스트를 병렬 실행
- 테스트가 늘면 여러 작업으로 나눠 실행: `npx playwright test --shard=1/2`
- 로그인은 `e2e/auth.setup.ts` 에서 한 번만

## 다음
- [4-3 AI 기반 코드 리뷰](../4-3-ai-code-review/README.md)
