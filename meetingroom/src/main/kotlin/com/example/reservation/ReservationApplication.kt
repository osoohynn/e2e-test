package com.example.reservation

import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Bean
import java.time.Clock
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * 회의실 예약 서비스, E2E 테스트 예제
 * - app.now 를 주면 그 시각으로 고정한 시계를 씀. 이용 중, 이용 완료 같은 시간 상태를 테스트할 때 사용
 *   예: --app.now=2026-12-10T10:30:00
 */
@SpringBootApplication
class ReservationApplication {
    @Bean
    fun clock(@Value("\${app.now:}") now: String): Clock {
        val zone = ZoneId.of("Asia/Seoul")
        if (now.isBlank()) return Clock.system(zone)
        return Clock.fixed(LocalDateTime.parse(now).atZone(zone).toInstant(), zone)
    }
}

fun main(args: Array<String>) {
    runApplication<ReservationApplication>(*args)
}
