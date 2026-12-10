package com.example.reservation

import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import java.time.LocalDateTime
import kotlin.test.assertEquals

class ReservationStatusTest {
    private val start = LocalDateTime.of(2026, 12, 10, 10, 0)
    private val reservation = Reservation(1, "kim", "주간 회의", start, start.plusHours(1))

    @Test
    @DisplayName("이용 시작 전이면 이용 전, 시작 시각부터 이용 중, 종료 시각부터 이용 완료")
    fun followsTime() {
        assertEquals(ReservationStatus.UPCOMING, ReservationStatus.of(reservation, start.minusMinutes(1)))
        assertEquals(ReservationStatus.IN_USE, ReservationStatus.of(reservation, start))
        assertEquals(ReservationStatus.COMPLETED, ReservationStatus.of(reservation, start.plusHours(1)))
    }

    @Test
    @DisplayName("취소한 예약은 시간과 상관없이 예약 취소")
    fun canceledWins() {
        reservation.canceled = true

        assertEquals(ReservationStatus.CANCELED, ReservationStatus.of(reservation, start.minusDays(1)))
    }
}
