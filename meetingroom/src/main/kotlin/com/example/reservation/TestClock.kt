package com.example.reservation

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter
import java.time.Clock
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * 테스트용 시계
 * - app.test-clock=true 로 실행하면 요청 헤더 X-Test-Now 의 시각을 그 요청의 현재 시각으로 씀
 *   예: X-Test-Now: 2026-12-11T10:00:00
 * - 요청마다 따로 적용되므로 병렬로 도는 다른 테스트의 시각에는 영향이 없음
 * - 운영 실행에서는 켜지 않음. 헤더가 없으면 원래 시계(app.now 또는 시스템 시계)를 씀
 */
class TestClock(private val base: Clock) : Clock() {
    override fun getZone(): ZoneId = base.zone

    override fun withZone(zone: ZoneId): Clock = TestClock(base.withZone(zone))

    override fun instant(): Instant = current.get() ?: base.instant()

    companion object {
        val current = ThreadLocal<Instant?>()
    }
}

@Component
@ConditionalOnProperty("app.test-clock", havingValue = "true")
class TestClockFilter(private val clock: Clock) : OncePerRequestFilter() {
    override fun doFilterInternal(request: HttpServletRequest, response: HttpServletResponse, chain: FilterChain) {
        val now = request.getHeader("X-Test-Now")
        if (now.isNullOrBlank()) return chain.doFilter(request, response)
        TestClock.current.set(LocalDateTime.parse(now).atZone(clock.zone).toInstant())
        try {
            chain.doFilter(request, response)
        } finally {
            TestClock.current.remove()
        }
    }
}
