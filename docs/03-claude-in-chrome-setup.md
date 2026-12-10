# Claude in Chrome 설치 가이드

Claude Code에서 Chrome 브라우저를 직접 조작해 탐색적 테스트를 하는 방법입니다.
2026-12-10 기준 공식 문서 내용으로 작성했습니다.

- 출처
  - https://code.claude.com/docs/en/chrome
  - https://support.claude.com/en/articles/12012173-getting-started-with-claude-in-chrome

## 준비 환경

| 항목 | 요구 사항 |
|---|---|
| 브라우저 | Google Chrome |
| 확장 프로그램 | Claude in Chrome 1.0.36 이상 |
| 요금제 | Anthropic 직접 요금제 (Pro, Max, Ultra, Team, Enterprise) |
| 로그인 | Claude Code에서 `/login`으로 로그인 |

- API 키나 `claude setup-token`의 장기 토큰으로 로그인하면 Chrome 연동이 켜지지 않음
- Amazon Bedrock, Google Cloud, Microsoft Foundry 경유 사용은 지원하지 않음
- WSL(Windows Subsystem for Linux)은 지원하지 않음
- 모바일 브라우저는 지원하지 않음
- Edge, Brave 같은 다른 Chromium 브라우저는 두 공식 문서의 안내가 서로 다름
  - 이 저장소는 Google Chrome 기준으로 작성

## 확장 프로그램 설치

1. Google Chrome 실행
2. Chrome 웹 스토어의 Claude 확장 페이지 열기
   - https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn
3. "Add to Chrome" 누르기
4. Claude 계정으로 로그인
5. 주소창 오른쪽 퍼즐 아이콘을 눌러 Claude 확장을 고정
6. 요청하는 권한 허용

- Claude Code와 같은 claude.ai 조직으로 로그인해야 연결됨
  - Claude Code에서 `/status`의 Organization 항목으로 확인

## Claude Code와 연결

### Chrome 연동으로 시작

```bash
claude --chrome
```

- 처음 실행하면 연동과 사이트 권한을 설명하는 안내가 한 번 나옴
- 이번 세션만 끄기: `claude --no-chrome`

### 연결 상태 확인

```
/chrome
```

- 연결 상태, 권한, 확장 다시 연결(Reconnect extension), 브라우저 선택 메뉴 제공
- 항상 켜 두려면 `/chrome` 메뉴에서 기본 사용 설정을 켬
  - 브라우저 도구가 계속 올라가 있어 대화 맥락 사용량이 늘어남

### 동작 확인

Claude Code에 아래처럼 요청해 봅니다.

```
http://localhost:8095 를 열고 화면에 보이는 제목을 알려줘
```

## 사이트 권한

- Claude가 새 사이트에서 동작하기 전에 허용 여부를 물음
- 세션 동안 그 사이트의 모든 동작을 허용하는 선택지 있음
- 로그인 화면이나 CAPTCHA를 만나면 멈추고 사용자에게 처리를 요청
- `localhost:8095`만 허용해서 사용

## 회의실 예약 서비스 탐색적 테스트 요청 예시

```
http://localhost:8095 에서 kim / 1234 로 로그인해.
scenarios/03-ux-dfs-scenarios.md 의 인터랙션 요소 표에 있는 요소만 사용해서
내 예약 목록에서 시작해 최대 3번까지 행동하며 탐색해.

규칙
- 행동할 때마다 화면, 열린 팝업, 각 예약의 상태 표시를 기록해
- 오류 문구가 나오면 문구를 그대로 기록해
- 요구사항 문서에 없는 동작을 만나면 멈추지 말고 "정의 없음"으로 기록해
- 로그아웃은 누르지 마

결과 보고 형식
| 번호 | 깊이 | 출발 상태 | 행동 | 도착 상태 | 관찰 내용 | 문제 여부 |
마지막에 문제로 보이는 항목만 따로 모아서 재현 절차와 함께 정리해
```

- 같은 요청에도 실행마다 탐색 순서와 결과가 달라질 수 있음
- 발견한 문제는 재현 절차를 확인한 뒤 Playwright 회귀 테스트로 옮김

## 문제 해결

| 증상 | 조치 |
|---|---|
| `/chrome`에서 확장이 Not detected | `chrome://extensions`에서 확장 설치와 사용 설정 확인 |
| Browser extension is not connected | 로그인 계정과 조직 확인, Chrome과 Claude Code 재시작, `/chrome` 실행 |
| Receiving end does not exist | 확장이 쉬는 상태, `/chrome`에서 Reconnect extension |
| No tab available | Claude에게 새 탭을 열어 달라고 요청 |
| 페이지가 응답하지 않음 | 화면을 막는 alert, confirm 창을 직접 닫기 |
| 연결이 자주 끊김 | `/chrome`에서 Reconnect extension |

- macOS에서 연결 설정 파일 위치
  - `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.anthropic.claude_code_browser_extension.json`
  - 처음 연결 중에 만들어졌으면 Chrome 재시작

## 확인 필요 항목

- 최소 Chrome 버전 [확인 필요]
- `--chrome`을 쓸 수 있는 최소 Claude Code 버전 [확인 필요]
- `/chrome` 메뉴의 기본 사용 설정 항목 정확한 이름 [확인 필요]
