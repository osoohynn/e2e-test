# 3-3 Claude in Chrome 브라우저 테스트

- 슬라이드: Section 03, Claude in Chrome 브라우저 테스트부터 발견한 문제를 회귀 테스트로까지
- 설치 문서: [docs/03-claude-in-chrome-setup.md](../../docs/03-claude-in-chrome-setup.md)

## 목표
- 테스트가 없는 화면을 AI 로 넓게 탐색
- 발견한 문제를 재현하고 Playwright 회귀 테스트로 고정

## 실습 순서

1. 앱 실행 (개발용 8095 서버)

```bash
cd meetingroom
./gradlew bootRun --args='--app.now=2026-12-10T09:00:00'
```

2. 시작 데이터 준비
   - kim 으로 로그인해 1번 회의실 "주간 회의" 2026-12-11 10:00~11:00 등록

3. Claude Code 를 Chrome 연동으로 시작

```bash
claude --chrome
```

4. 탐색 요청

```
http://localhost:8095 에서 kim / 1234 로 로그인해.
scenarios/03-ux-dfs-scenarios.md 의 인터랙션 요소 표에 있는 요소만 사용해서
내 예약 목록에서 시작해 최대 3번까지 행동해.

규칙
- 행동마다 화면, 팝업, 예약 상태를 기록해
- 오류 문구는 그대로 기록해
- 요구사항에 없는 동작은 "정의 없음"으로 기록해
- 로그아웃은 누르지 마

보고 형식
| 깊이 | 출발 상태 | 행동 | 도착 상태 | 문제 여부 |
마지막에 문제로 보이는 항목만 재현 절차와 함께 따로 정리해
```

5. 결과 대조
   - `scenarios/03-ux-dfs-scenarios.md` 5절 기록과 다른 행을 찾음
   - 다른 행은 직접 같은 절차로 재현해 결함인지, 탐색 실수인지 판단

6. 회귀 테스트로 고정
   - 결함이나 "정의 없음" 하나를 골라 요구사항과 TC 에 기대 결과를 먼저 적음
   - Playwright 테스트로 옮겨 `e2e/` 에 추가
   - 예시: 팝업에서 ESC 를 누르면 닫히는 동작(Q-01)을 요구사항에 "닫기와 같음" 으로 적고 테스트 추가

```ts
test('Q-01 취소 팝업에서 ESC 를 누르면 닫기와 같이 예약이 유지된다', async ({ page }) => {
  const reservations = new ReservationPage(page)
  const title = uniqueTitle('주간 회의')
  await createReservation(page.request, { title, date: nextDay() })
  await reservations.goto()

  await reservations.openCancel(title)
  await page.keyboard.press('Escape')

  await expect(reservations.cancelDialog()).toBeHidden()
  await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
})
```

## 주의
- 같은 요청에도 실행마다 탐색 순서와 결과가 다를 수 있음
- 탐색 결과는 합격 판정에 쓰지 않고, 판정은 Playwright 테스트가 맡음

## 다음
- [3-4 테스트 코드 품질](../3-4-test-quality/README.md)
