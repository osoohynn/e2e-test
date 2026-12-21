# 회의실 예약 서비스

E2E 테스트 예제 서비스입니다. Kotlin Spring Boot 서버가 API 와 웹 화면을 함께 제공합니다.

## 실행

```
./gradlew bootRun
```

- 주소: http://localhost:8095
- 예제 계정: kim, lee (비밀번호 1234)
- DB 는 메모리 H2 라 서버를 다시 켜면 비어 있는 상태로 시작
- 시각을 고정하려면: `./gradlew bootRun --args='--app.now=2026-12-10T10:30:00'`
  - 이용 중, 이용 완료 상태를 만들어 볼 때 사용
- 테스트용 시계를 켜려면: `--app.test-clock=true`
  - 요청 헤더 `X-Test-Now: 2026-12-11T10:00:00` 을 보낸 요청만 그 시각으로 처리
  - E2E 테스트(`playwright.config.ts`)가 사용, 운영 실행에서는 켜지 않음

## 테스트

```
./gradlew test
```

## 요구사항과 코드 위치

| ID | 내용 | 위치 |
|---|---|---|
| FR-01 | 예약 등록, 확정 상태로 저장 | ReservationService.create |
| FR-02 | 내 예약 목록과 상태 | ReservationService.getAll, app.js loadList |
| FR-03 | 이용 시작 전 확정 예약만 변경 | ReservationService.update |
| FR-04 | 이용 시작 전 확정 예약만 취소 | ReservationService.cancel |
| FR-05 | 취소 확인 팝업 | index.html cancel-dialog |
| FR-06 | 종료 시간이 지나면 이용 완료 | ReservationStatus.of |
| FR-07 | 상태별 변경, 취소 버튼 | ReservationResponse canChange, canCancel |
| FR-08 | 다른 사람 예약 보호 | ReservationService.get |
| NFR-02 | 권한과 상태를 서버에서도 검증 | ReservationService |
| NFR-03 | 상태를 색과 글자로 표시 | style.css .badge |
| NFR-04 | 실패하면 기존 정보 유지, 오류 문구 | app.js setError |

## 화면 요소

- 테스트에서 찾기 쉽게 주요 요소에 `data-testid` 를 붙였습니다
- 예: `login-username`, `open-create`, `reservation-item`, `reservation-status`, `cancel-confirm`
