package com.example.reservation

import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import jakarta.servlet.http.HttpSession
import org.springframework.boot.ApplicationRunner
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.servlet.HandlerInterceptor
import org.springframework.web.servlet.config.annotation.InterceptorRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer
import java.time.LocalDateTime

/**
 * API, 로그인 확인, 오류 응답, 처음 데이터
 * - 로그인은 세션에 아이디만 저장하는 최소 방식. /api/login 외의 /api 는 로그인 필요 (401)
 * - 오류는 {"message": "..."} 로 응답
 * - 처음 실행하면 회원 2명(kim, lee, 비밀번호 1234)과 회의실 3개를 넣음
 */
data class LoginRequest(val username: String, val password: String)

data class ReservationRequest(
    val roomId: Long,
    val title: String,
    val memo: String = "",
    val startAt: LocalDateTime,
    val endAt: LocalDateTime,
    val attendees: Int = 0,
)

data class ReservationResponse(
    val id: Long,
    val roomId: Long,
    val roomName: String,
    val title: String,
    val memo: String,
    val attendees: Int,
    val startAt: LocalDateTime,
    val endAt: LocalDateTime,
    val status: ReservationStatus,
    val statusLabel: String,
    val canChange: Boolean,
    val canCancel: Boolean,
)

const val SESSION_USER = "username"

@RestController
@RequestMapping("/api")
class AuthController(private val memberRepository: MemberRepository) {
    @PostMapping("/login")
    fun login(@RequestBody request: LoginRequest, session: HttpSession): Map<String, String> {
        val member = memberRepository.findById(request.username).orElse(null)
        if (member == null || member.password != request.password) throw ApiException(HttpStatus.UNAUTHORIZED, "아이디나 비밀번호가 맞지 않습니다.")
        session.setAttribute(SESSION_USER, member.username)
        return mapOf("username" to member.username, "name" to member.name)
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun logout(session: HttpSession) = session.invalidate()

    @GetMapping("/me")
    fun me(session: HttpSession): Map<String, String> {
        val member = memberRepository.findById(session.getAttribute(SESSION_USER) as String).orElseThrow()
        return mapOf("username" to member.username, "name" to member.name)
    }
}

@RestController
@RequestMapping("/api")
class ReservationController(
    private val reservationService: ReservationService,
    private val roomRepository: RoomRepository,
) {
    @GetMapping("/rooms")
    fun rooms(): List<Room> = roomRepository.findAll().sortedBy { it.id }

    @GetMapping("/rooms/availability")
    fun availability(
        session: HttpSession,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) startAt: LocalDateTime,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) endAt: LocalDateTime,
        @RequestParam attendees: Int,
        @RequestParam(required = false) exceptReservationId: Long?,
    ): List<RoomAvailability> = reservationService.getAvailability(user(session), startAt, endAt, attendees, exceptReservationId)

    @GetMapping("/reservations")
    fun getAll(session: HttpSession): List<ReservationResponse> = reservationService.getAll(user(session)).map(::toResponse)

    @GetMapping("/reservations/{reservationId}")
    fun get(session: HttpSession, @PathVariable reservationId: Long) = toResponse(reservationService.get(user(session), reservationId))

    @PostMapping("/reservations")
    @ResponseStatus(HttpStatus.CREATED)
    fun create(session: HttpSession, @RequestBody request: ReservationRequest) = toResponse(reservationService.create(user(session), request))

    @PutMapping("/reservations/{reservationId}")
    fun update(session: HttpSession, @PathVariable reservationId: Long, @RequestBody request: ReservationRequest) =
        toResponse(reservationService.update(user(session), reservationId, request))

    @PostMapping("/reservations/{reservationId}/cancel")
    fun cancel(session: HttpSession, @PathVariable reservationId: Long) = toResponse(reservationService.cancel(user(session), reservationId))

    private fun user(session: HttpSession) = session.getAttribute(SESSION_USER) as String

    private fun toResponse(r: Reservation): ReservationResponse {
        val status = ReservationStatus.of(r, reservationService.now())
        return ReservationResponse(
            id = r.id!!, roomId = r.roomId, roomName = roomRepository.findById(r.roomId).map { it.name }.orElse("알 수 없음"),
            title = r.title, memo = r.memo, attendees = r.attendees, startAt = r.startAt, endAt = r.endAt,
            status = status, statusLabel = status.label, canChange = status.changeable, canCancel = status.changeable,
        )
    }
}

@RestControllerAdvice
class ErrorHandler {
    @ExceptionHandler(ApiException::class)
    fun api(e: ApiException) = ResponseEntity.status(e.status).body(mapOf("message" to e.message))
}

@Configuration
class WebConfig : WebMvcConfigurer {
    override fun addInterceptors(registry: InterceptorRegistry) {
        registry.addInterceptor(object : HandlerInterceptor {
            override fun preHandle(request: HttpServletRequest, response: HttpServletResponse, handler: Any): Boolean {
                if (request.getSession(false)?.getAttribute(SESSION_USER) != null) return true
                response.status = HttpStatus.UNAUTHORIZED.value()
                response.contentType = "application/json;charset=UTF-8"
                response.writer.write("""{"message":"로그인이 필요합니다."}""")
                return false
            }
        }).addPathPatterns("/api/**").excludePathPatterns("/api/login")
    }

    @Bean
    fun seed(members: MemberRepository, rooms: RoomRepository) = ApplicationRunner {
        if (members.count() == 0L) members.saveAll(listOf(Member("kim", "김예약", "1234"), Member("lee", "이회의", "1234")))
        if (rooms.count() == 0L) rooms.saveAll(listOf(Room(1, "1번 회의실", 4), Room(2, "2번 회의실", 8), Room(3, "대회의실", 20)))
    }
}
