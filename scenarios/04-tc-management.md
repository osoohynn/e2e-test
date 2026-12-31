# TC 관리 표

[02-requirement-based-tc.md](02-requirement-based-tc.md)와 [03-ux-dfs-scenarios.md](03-ux-dfs-scenarios.md)의 TC, SC 를 한곳에서 관리합니다.
챕터 2-3 의 정답 예시이고, 테스트를 추가할 때마다 "테스트 위치" 칸을 고칩니다.

## 기준

| 칸 | 값 |
|---|---|
| 우선순위 | P0 핵심 흐름과 권한, P1 오류 처리와 경계, P2 표시 |
| 검증 방식 | Unit, API(서버 Integration 또는 Playwright API), E2E, 수동 |
| 테스트 위치 | 파일과 테스트 이름, 없으면 미작성. 화면 테스트는 실행 영상 링크를 함께 적음 |

## FR-01 예약 등록

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-01 | 등록하면 이용 전으로 목록에 보임 | FR-01, FR-07 | P0 | E2E | `e2e/create.spec.ts` TC-01, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-01) |
| TC-02 | 제목을 비우면 저장되지 않음 | FR-01 | P1 | 수동 | 브라우저 기본 필수 표시라 수동 확인 |
| TC-03 | 공백 제목 오류 문구 | FR-01 | P1 | E2E | `e2e/create.spec.ts` TC-03, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-03) |
| TC-04 | 종료가 시작보다 빠르면 오류 | FR-01 | P1 | E2E | `e2e/create.spec.ts` TC-04, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-04) |
| TC-05 | 지난 날짜 오류 | FR-01 | P1 | E2E | `e2e/create.spec.ts` TC-05, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-05) |
| TC-06 | 겹치는 시간 오류 | FR-01 | P0 | E2E | `e2e/create.spec.ts` TC-06, `ReservationApiTest` rejectsOverlap, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-06) |
| TC-07 | 없는 회의실 400 | FR-01 | P1 | API | 미작성 |
| TC-08 | 끝나는 시각에 시작은 허용 | FR-01 | P1 | E2E | `e2e/create.spec.ts` TC-08, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-08) |
| TC-09 ~ TC-14 | 겹침, 시각 경계 | FR-01 | P1 | API | 미작성 |
| TC-15 | 제목 100자 제한 | FR-01 | P2 | E2E | `e2e/create.spec.ts` TC-15, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-15) |
| TC-16 | 입력한 메모가 저장됨 | FR-01 | P1 | E2E | `e2e/create.spec.ts` TC-16, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-16) |
| TC-17 | 메모 200자 제한 | FR-01 | P2 | E2E | `e2e/create.spec.ts` TC-17, [영상](https://claude.ai/artifact/9zp7x7MrjRENMU3GVno3m2#tc-17) |
| TC-18 | 메모 201자 등록 400 | FR-01, NFR-02 | P1 | API | `ReservationApiTest` rejectsLongMemo |

## FR-02 내 예약 목록

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-20 | 시작 시각 늦은 순 | FR-02 | P2 | E2E | 미작성 |
| TC-21 | 예약이 없으면 안내 문구 | FR-02 | P2 | E2E | 미작성 |
| TC-22 | 다른 사람 예약은 목록에 없음 | FR-02, FR-08 | P0 | E2E | 미작성 |
| TC-23 | 로그인 안 하면 401 | NFR-02 | P0 | API | `e2e/api.spec.ts` TC-23, `ReservationApiTest` rejectsAnonymous |

## FR-03 예약 변경

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-30 | 시간을 바꿔 저장 | FR-03 | P0 | E2E | `e2e/change.spec.ts` TC-30, [영상](https://claude.ai/artifact/QWsBD9BWvXtmb8caDuhdv6#tc-30) |
| TC-31 | 기존 값이 채워진 팝업 | FR-03 | P2 | E2E | `e2e/change.spec.ts` TC-31, [영상](https://claude.ai/artifact/QWsBD9BWvXtmb8caDuhdv6#tc-31) |
| TC-32 | 실패하면 기존 값 유지 | FR-03, NFR-04 | P1 | E2E | `e2e/change.spec.ts` TC-32, [영상](https://claude.ai/artifact/QWsBD9BWvXtmb8caDuhdv6#tc-32) |
| TC-33 | 닫으면 저장 안 됨 | FR-03 | P1 | E2E | `e2e/change.spec.ts` TC-33, [영상](https://claude.ai/artifact/QWsBD9BWvXtmb8caDuhdv6#tc-33) |
| TC-34 | 자기 자신과는 겹침 아님 | FR-03 | P1 | API | 미작성 |
| TC-35 | 이용 중이면 변경 버튼 없음 | FR-03, FR-07 | P0 | E2E | `e2e/time.spec.ts` TC-47 에서 함께 확인 |
| TC-36 | 이용 중 변경 API 409 | FR-03, NFR-02 | P0 | API | 미작성 |
| TC-37 | 메모를 바꿔 저장 | FR-03 | P1 | E2E | `e2e/change.spec.ts` TC-37, [영상](https://claude.ai/artifact/QWsBD9BWvXtmb8caDuhdv6#tc-37) |

## FR-04, FR-05 예약 취소

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-40 | 대상 정보가 담긴 확인 팝업 | FR-05 | P1 | E2E | `e2e/cancel.spec.ts` TC-40, [영상](https://claude.ai/artifact/WJXc7XKHmXNxrrajavfvjr#tc-40) |
| TC-41 | 취소하면 예약 취소, 버튼 사라짐 | FR-04, FR-07 | P0 | E2E | `e2e/cancel.spec.ts` TC-41, [영상](https://claude.ai/artifact/WJXc7XKHmXNxrrajavfvjr#tc-41) |
| TC-42 | 닫으면 그대로 | FR-05 | P1 | E2E | `e2e/cancel.spec.ts` TC-42, [영상](https://claude.ai/artifact/WJXc7XKHmXNxrrajavfvjr#tc-42) |
| TC-43 | 취소된 예약은 버튼 없음 | FR-07 | P1 | E2E | `e2e/cancel.spec.ts` TC-41 에서 함께 확인 |
| TC-44 | 다시 취소 409 | FR-04, NFR-02 | P0 | API | `e2e/api.spec.ts` TC-44 |
| TC-45 | 이용 완료 취소 409 | FR-04, NFR-02 | P0 | API | `e2e/api.spec.ts` TC-45 |
| TC-46 | 시작 1분 전 취소 가능 | FR-04 | P1 | E2E | `e2e/time.spec.ts` TC-46, [영상](https://claude.ai/artifact/Qu2UoHk2YsnrGq8ycbFVBA#tc-46) |
| TC-47 | 시작 시각이면 이용 중, 버튼 없음 | FR-04, FR-06 | P0 | E2E | `e2e/time.spec.ts` TC-47, [영상](https://claude.ai/artifact/Qu2UoHk2YsnrGq8ycbFVBA#tc-47) |

## FR-06, FR-07, NFR-03 상태

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-50 ~ TC-52 | 시각 경계 상태 계산 | FR-06 | P0 | Unit | `ReservationStatusTest` followsTime |
| TC-53 | 취소가 시간보다 우선 | FR-06 | P1 | Unit | `ReservationStatusTest` canceledWins |
| TC-60 | 이용 전에만 버튼 | FR-07 | P0 | E2E | `e2e/time.spec.ts` TC-60, [영상](https://claude.ai/artifact/Qu2UoHk2YsnrGq8ycbFVBA#tc-60) |
| TC-61 | 상태마다 글자와 색이 다름 | NFR-03 | P2 | 수동 | 화면 확인 |

## FR-08 다른 사람 예약 보호

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-70 | 다른 사람 예약 조회 403 | FR-08 | P0 | API | 미작성 |
| TC-71 | 다른 사람 예약 취소 403 | FR-08 | P0 | API | `e2e/api.spec.ts` TC-71, `ReservationApiTest` forbidsOthers |
| TC-72 | 다른 사람 예약 변경 403 | FR-08 | P0 | API | 미작성 |
| TC-73 | 없는 예약 404 | FR-08 | P1 | API | 미작성 |

## FR-09 예약 가능 여부 조회와 사용 인원

| ID | 내용 | 요구사항 | 우선순위 | 검증 방식 | 테스트 위치 |
|---|---|---|---|---|---|
| TC-90 | 정원 이하면 모두 예약 가능 | FR-09 | P0 | E2E | `e2e/availability.spec.ts` TC-90, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-90) |
| TC-91 | 정원을 넘는 회의실에 정원 초과 표시 | FR-09 | P0 | E2E | `e2e/availability.spec.ts` TC-91, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-91) |
| TC-92 | 겹치는 회의실에 이미 예약됨 표시 | FR-09 | P0 | E2E | `e2e/availability.spec.ts` TC-92, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-92) |
| TC-93 | 다른 사람 예약은 정보 없이 이미 예약됨 | FR-08, FR-09 | P0 | API | `RoomAvailabilityTest` hidesOthersReservation |
| TC-94 | 변경 중인 자기 예약은 겹침 아님 | FR-03, FR-09 | P1 | E2E | `e2e/availability.spec.ts` TC-94, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-94) |
| TC-95 | 사용 인원이 저장됨 | FR-01 | P0 | E2E | `e2e/availability.spec.ts` TC-95, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-95) |
| TC-96 | 정원과 같은 인원은 등록 | FR-01 | P1 | API | `RoomAvailabilityTest` acceptsCapacity |
| TC-97 | 끝나는 시각부터 예약 가능 | FR-09 | P1 | API | `RoomAvailabilityTest` availableAfterEnd |
| TC-98 | 취소된 예약은 겹침 아님 | FR-09 | P1 | API | `RoomAvailabilityTest` ignoresCanceled |
| TC-99 | 인원을 비우면 저장되지 않음 | FR-01 | P1 | E2E | `e2e/availability.spec.ts` TC-99, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-99) |
| TC-100 | 로그인 안 하면 조회 401 | NFR-02 | P0 | API | `RoomAvailabilityTest` rejectsAnonymous |
| TC-101 | 정원 초과 등록 400 | FR-01, NFR-02 | P0 | API | `RoomAvailabilityTest` rejectsOverCapacity |
| TC-102 | 0명 등록 400 | FR-01, NFR-02 | P1 | API | `RoomAvailabilityTest` rejectsZeroAttendees |
| TC-103 | 정원 초과 변경 거절, 기존 인원 유지 | FR-03, NFR-04 | P0 | E2E | `e2e/availability.spec.ts` TC-103, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-103) |
| TC-104 | 두 이유가 겹치면 정원 초과만 | FR-09 | P2 | API | `RoomAvailabilityTest` prefersOverCapacity |
| TC-105 | 잘못된 시간이면 오류 문구만 표시 | FR-09 | P1 | E2E | `e2e/availability.spec.ts` TC-105, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-105) |
| TC-106 | 인원 기본값 1명 | FR-01 | P2 | E2E | `e2e/availability.spec.ts` TC-106, [영상](https://claude.ai/artifact/Qtx6ohxVbJ9SAYr8asyApg#tc-106) |

## 남은 작업
- P0 미작성: TC-22, TC-36, TC-70, TC-72
- P1 미작성: TC-07, TC-09 ~ TC-14, TC-34, TC-73
- P2 미작성: TC-20, TC-21
