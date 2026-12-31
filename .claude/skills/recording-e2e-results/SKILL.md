---
name: recording-e2e-results
description: Records the Playwright E2E tests as slow, captioned videos with red boxes on each test case's key action and result, publishes one Claude artifact page per feature, and links those pages from the scenario documents. Use when the user asks to E2E 테스트 영상 만들기, 테스트 실행 결과 영상 정리, 테스트 녹화, 기능별 영상 아티팩트, or 문서의 영상 링크 갱신. Not for writing tests or recording bug reproductions.
argument-hint: "[기능 key, 비워 두면 전체]"
---

# E2E 테스트 기능별 영상

대상: $ARGUMENTS

- 기능 key: `create`, `change`, `cancel`, `status`, `availability`
- 비어 있으면 전체 기능을 녹화
- 영상은 실제 테스트를 실행해 녹화. 테스트 코드는 녹화 때문에 고치지 않음

## 파일

| 파일 | 역할 |
|---|---|
| `scenes.json` | 기능 구분, TC 마다 상황, 핵심 동작, 확인 결과 설명 |
| `artifacts.json` | 기능마다 게시한 아티팩트 주소 |
| `scripts/record.mjs` | 녹화, 영상 변환, 페이지 생성 |
| `scripts/narrate.ts` | 천천히 입력, 설명, 빨간 네모 |
| `scripts/page.mjs` | 페이지 HTML |

## 1. 설명 확인

`scenes.json` 과 `e2e/*.spec.ts` 를 비교해 추가되거나 바뀐 TC 의 설명을 고침

- `situation`: 처음 보는 사람이 읽는 상황 설명, 한 문장
- `key`: 빨간 네모를 칠 동작의 `data-testid`. 같은 칸에 여러 번 입력하면 `form-attendees=5` 처럼 값까지 적음
- `action`: 핵심 동작 설명
- `checks`: 테스트의 화면 확인(`expect(locator)`) 순서대로 한 칸씩
  - 강조하지 않을 확인은 `null`
  - 다른 곳에 네모를 치려면 `{ "text": "설명", "box": "data-testid" }`
- 설명은 TC 문서의 기대 결과와 같은 뜻이어야 함

## 2. 녹화

```bash
node "${CLAUDE_SKILL_DIR}/scripts/record.mjs" [기능 key...]
```

- `ffmpeg`, `java` 필요. 8110 번부터 묶음 수만큼 포트 사용
- 전체 녹화는 2분 정도 걸리므로 백그라운드로 실행
- 결과: `build/e2e-video/pages/<기능 key>/`
- "확인 필요" 가 나오면 `scenes.json` 을 고친 뒤 그 기능만 다시 녹화
- 테스트가 실패하면 게시하지 않고 실패 원인부터 보고. 사용자가 실패 영상을 원하면 게시

## 3. 눈으로 확인

- `build/e2e-video/check-<기능 key>.png` 를 열어 TC 마다 확인
  - 빨간 네모가 설명한 칸에 맞는지
  - 빈자리에 네모가 남지 않는지
  - 설명과 화면 내용이 같은지
- 페이지를 넓은 화면과 휴대폰 폭으로 열어 넘침과 영상 재생 확인

## 4. 아티팩트 게시

- 이 세션에서 처음 게시하면 `claude-artifacts` 서버의 `guide` 를 `pages` 주제로 먼저 읽음
- 기능마다 `publish_files` 한 번, `pages/<기능 key>/` 의 파일을 모두 올림
- `artifacts.json` 에 주소가 있으면 같은 아티팩트를 새 버전으로 갱신
  - `get_artifact` 로 `version` 과 공유 상태를 확인하고 `base_version`, `shared_live` 에 넣음
  - 지워진 TC 의 파일은 `mode: replace` 로 정리
- 주소가 없으면 새로 만들고 `artifacts.json` 에 기록
- 새 아티팩트는 본인만 볼 수 있음. 공유는 사용자가 아티팩트 화면에서 직접 설정

## 5. 문서 연결

- TC 주소는 `<아티팩트 주소>#tc-91` 형태
- 연결하는 곳
  - `scenarios/01-requirements.md`: 기능별 실행 영상 표
  - `scenarios/02-requirement-based-tc.md`: 기능 제목 아래 한 줄
  - `scenarios/04-tc-management.md`: TC 의 테스트 위치 칸
- 주소가 그대로면 문서는 고칠 필요 없음. 새 TC 만 추가
- `node .claude/skills/writing-test-scenarios/scripts/check-tc.mjs` 로 표가 깨지지 않았는지 확인

## 6. 보고

- 기능별 주소, 통과와 실패 수
- 화면이 없어 영상을 만들지 않은 테스트 (`e2e/api.spec.ts`)
- 링크를 다른 사람이 열려면 공유 설정이 필요하다는 점
