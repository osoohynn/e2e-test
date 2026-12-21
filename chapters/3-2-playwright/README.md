# 3-2 Playwright 기반 자동화

- 슬라이드: Section 03, Playwright 시작하기부터 실패한 테스트 디버깅까지
- 설치 문서: [docs/02-playwright-setup.md](../../docs/02-playwright-setup.md)

## 목표
- 시나리오를 Playwright 테스트로 옮김
- Locator, Assertion, 로그인 재사용, 모듈화, 디버깅을 차례로 익힘

## 실습 코드 위치

| 파일 | 내용 | 슬라이드 |
|---|---|---|
| `playwright.config.ts` | 테스트 서버 실행, 시각 고정, 로그인 상태 재사용 | 예제 서비스에 연결하기 |
| `e2e/auth.setup.ts` | kim 으로 한 번 로그인하고 상태 저장 | 로그인 세션 재사용 |
| `e2e/support/data.ts` | 테스트마다 데이터 만들기 | 시나리오를 테스트 코드로 |
| `e2e/pages/reservation-page.ts` | 화면 조작 모음 (Page Object) | 테스트 코드 모듈화 |
| `e2e/cancel.spec.ts` | TC-40 ~ TC-42 | 시나리오를 테스트 코드로 |
| `e2e/create.spec.ts` | TC-01 ~ TC-15 | Locator, Assertion |
| `e2e/change.spec.ts` | TC-30 ~ TC-33 | Assertion |
| `e2e/time.spec.ts` | TC-46, TC-47, TC-60 | 시각 고정 |
| `e2e/api.spec.ts` | TC-23, TC-44, TC-45, TC-71 | 서버 검증 |

## 실습 순서

1. 설정 읽기
   - `playwright.config.ts` 의 `webServer`: 테스트 전용 서버를 8097 포트로 새로 띄움
     - 실행할 때마다 빈 DB 에서 시작, 개발용 8095 서버와 겹치지 않음
   - `--app.now`: 현재 시각 2026-12-10 09:00 고정
   - `--app.test-clock`: 요청 헤더 `X-Test-Now` 로 그 요청의 시각을 바꿈

2. 첫 테스트 실행

```bash
npx playwright test e2e/cancel.spec.ts --headed
```

3. 과제: TC-42 를 직접 작성
   - `e2e/cancel.spec.ts` 의 TC-42 를 지우고 시나리오 표만 보고 다시 씀
   - 기준
     - 이름은 `TC-42` 와 기대 결과 문장
     - Locator 는 `getByRole`, `getByTestId` 순서
     - `waitForTimeout` 금지
     - 클릭 뒤에는 보이는 결과를 `expect` 로 확인
   - 다 쓰면 `git diff e2e/cancel.spec.ts` 로 원래 코드와 비교

4. Locator 와 Assertion 비교
   - `e2e/create.spec.ts` TC-15: `pressSequentially` 로 한 글자씩 입력해야 `maxlength` 가 적용됨
   - `e2e/cancel.spec.ts` TC-41: 사라진 버튼은 `toHaveCount(0)` 으로 확인

5. 로그인 재사용 확인
   - `playwright/.auth/kim.json` 이 생기는지 확인 (`.gitignore` 에 들어 있음)
   - `e2e/api.spec.ts` TC-71: 테스트 안에서 새로 만든 요청 컨텍스트도 설정의 로그인 상태를 물려받음
     - lee 로 로그인하려면 `storageState: { cookies: [], origins: [] }` 로 빈 상태에서 시작

6. 시간에 따른 화면 확인
   - `e2e/time.spec.ts`: 예약은 고정 시각에 만들고, 화면은 `page.setExtraHTTPHeaders` 로 다른 시각에 엶
   - 헤더는 그 페이지에만 붙으므로 병렬로 도는 다른 테스트에는 영향 없음

7. AI 로 테스트 만들기

```
scenarios/02-requirement-based-tc.md 의
TC-30 ~ TC-33 을 e2e/change.spec.ts 로 작성해줘.

- 테스트 이름은 TC 의 기대 결과 문장으로
- 데이터는 e2e/support/data.ts, 화면 조작은 e2e/pages/reservation-page.ts 를 사용
- Locator 는 getByRole, getByTestId 순서
- waitForTimeout 은 쓰지 마
- 클릭 뒤에는 화면 결과를 expect 로 확인
- 작성 후 실행해서 결과를 보고해
```

   - 결과를 지금의 `e2e/change.spec.ts` 와 비교

8. 디버깅

| 도구 | 명령 |
|---|---|
| UI 모드 | `npx playwright test --ui` |
| Inspector | `npx playwright test e2e/cancel.spec.ts --debug` |
| 리포트 | `npm run report` |
| Trace | `npx playwright show-trace test-results/<폴더>/trace.zip` |

   - Trace 는 설정의 `trace: 'on-first-retry'` 로 재시도할 때 남음
     - 바로 보고 싶으면 `npx playwright test --trace on`

## 확인
- `npm run test:e2e` 전체 통과

## 다음
- [3-3 Claude in Chrome](../3-3-claude-in-chrome/README.md)
