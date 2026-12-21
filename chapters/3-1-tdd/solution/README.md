# 3-1 정답 예시: FR-09 취소 안내

구현은 여러 방법이 가능합니다. 아래는 테스트를 통과하는 최소 구현 예시입니다.

## index.html
- 목록 오류 문구 아래에 안내 문구 자리 추가
- `role="status"` 는 화면 읽기 프로그램에 변화를 알리는 역할이고, 테스트의 `getByRole('status')` 가 이 역할로 찾음

```html
  <p class="error" data-testid="list-error" hidden></p>
  <p class="notice" role="status" data-testid="notice" hidden></p>
```

## app.js
- 취소에 성공한 뒤에만 문구를 보여 줌

```js
$('[data-testid=cancel-confirm]').addEventListener('click', async () => {
  try {
    await api('POST', `/api/reservations/${canceling.id}/cancel`)
    $('#cancel-dialog').close()
    await loadList()
    setError('[data-testid=notice]', '예약을 취소했습니다.')
  } catch (err) {
    setError('[data-testid=cancel-error]', err.message)
  }
})
```

- `setError` 는 이름과 달리 문구를 넣고 보이게 하는 함수라 그대로 씀
  - Refactor 단계에서 `setMessage` 같은 이름으로 바꾸는 것을 검토

## style.css (선택)

```css
.notice { color: #15803d; }
```

## 확인 결과
- `npx playwright test e2e/cancel-notice.spec.ts`: 2 passed
- 전체 `npm run test:e2e` 통과
