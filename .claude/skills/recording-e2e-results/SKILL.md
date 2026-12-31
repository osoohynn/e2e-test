---
name: recording-e2e-results
description: Runs the Playwright E2E tests with video recording, combines the clips into one captioned MP4 with a pass/fail summary, and uploads it to the GitHub repository as a release asset. Use when the user asks to E2E 테스트 영상 만들기, 테스트 실행 결과 영상 정리, 테스트 녹화, or 테스트 영상 저장소 업로드. Not for writing tests or recording bug reproductions.
argument-hint: "[테스트 파일 또는 비워 두면 전체]"
---

# E2E 테스트 결과 영상

대상: $ARGUMENTS

- 비어 있으면 전체 테스트를 녹화
- 영상 정리만 요청받으면 3단계까지만 진행
- 업로드는 사용자가 요청한 경우에만 진행

## 1. 준비 확인

- `ffmpeg -version`, `gh auth status`, `git status --short` 실행
- 8097 포트를 쓰는 프로세스가 있으면 종료하지 않고 사용자에게 알림
- 업로드까지 요청받았는데 커밋하지 않은 변경이 있으면 녹화 전에 미리 알림

## 2. 녹화와 정리

저장소 루트에서 실행

```bash
node "${CLAUDE_SKILL_DIR}/scripts/record.mjs" [테스트 파일...]
```

- 결과 위치: `build/e2e-video/` (git 에서 제외되는 폴더)
  - `e2e-results.mp4`: 요약 화면과 테스트별 영상
  - `summary.md`: 결과 표, 업로드할 때 설명으로 사용
  - `manifest.json`: 커밋, 변경 여부, 통과와 실패 수
- 화면이 없는 API 테스트는 요약에만 표시
- 테스트가 실패해도 영상은 만들고, 스크립트는 1로 종료
  - 실패를 숨기지 않고 실패한 테스트와 원인을 함께 보고
  - 영상을 통과로 만들려고 테스트를 고치지 않음

## 3. 영상 확인

- `build/e2e-video/check.png` 를 직접 열어 확인
  - 요약 화면 숫자가 `manifest.json` 과 같은지
  - 테스트 화면이 비어 있거나 잘리지 않았는지
  - 제목에 적힌 결과가 실제 화면에 보이는지 (예: TC-47 은 맨 위 예약이 이용 중)
- 비밀번호나 개인 정보가 보이면 업로드하지 않음 (예제 계정 kim, lee 는 괜찮음)

## 4. 업로드

```bash
node "${CLAUDE_SKILL_DIR}/scripts/upload.mjs"
```

- GitHub Release 를 새로 만들어 영상을 첨부, 태그는 `e2e-video-날짜-시각`
- 아래 경우 스크립트가 이유를 출력하고 멈춤
  - 커밋하지 않은 변경이 있음
  - 녹화한 커밋과 현재 커밋이 다르거나, 변경이 있는 상태로 녹화함
  - 현재 커밋이 원격 저장소에 없음
- 멈추면 우회하지 않고 이유를 알림. 커밋과 푸시는 사용자 승인을 받은 뒤 진행하고 2단계부터 다시 실행
- 공개 저장소면 누구나 영상을 볼 수 있다는 점을 알림

## 5. 보고

- 릴리스 주소, 통과와 실패와 건너뜀 수, 영상 길이
- 영상에 없는 테스트 (API 테스트)
