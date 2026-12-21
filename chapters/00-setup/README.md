# 00 준비

- 슬라이드: Intro, 실습 프로젝트 소개

## 목표
- 예제 앱을 실행하고 화면을 직접 써 봄
- 강의 내내 쓸 도구를 설치

## 준비물

| 도구 | 버전 | 확인 명령 |
|---|---|---|
| JDK | 21 | `java -version` |
| Node.js | 22 이상 | `node -v` |
| Git | 아무 버전 | `git --version` |
| Google Chrome | 최신 | 3-3 에서 사용 |
| Claude Code | 최신 | 1-2, 3-1, 3-3 에서 사용 |

## 실습 순서

1. 저장소 받기

```bash
git clone https://github.com/osoohynn/e2e-test.git
cd e2e-test
```

2. 앱 실행

```bash
cd meetingroom
./gradlew bootRun --args='--app.now=2026-12-10T09:00:00'
```

- 주소: http://localhost:8095
- 계정: `kim`, `lee`, 비밀번호 `1234`
- `--app.now` 로 앱의 현재 시각을 2026-12-10 09:00 으로 고정
  - 강의 예시의 날짜와 상태가 그대로 재현됨

3. 화면에서 직접 해 보기
   - kim 으로 로그인
   - 1번 회의실, "주간 회의", 2026-12-11 10:00~11:00 예약 등록
   - 같은 회의실 10:30~11:30 으로 하나 더 등록해 오류 문구 확인
   - 첫 예약을 취소하고 상태와 버튼 변화 확인

4. Playwright 설치 (3-2 에서 쓰지만 미리 받아 둠)

```bash
cd ..
npm ci
npx playwright install chromium
```

## 확인
- 등록, 겹침 오류, 취소가 화면에서 동작
- `npx playwright --version` 이 버전을 출력

## 다음
- [1-1 테스트의 기본 개념](../1-1-test-basics/README.md)
