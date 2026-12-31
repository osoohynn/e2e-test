package com.example.reservation

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.LocalDateTime

/**
 * 예약 규칙
 * - FR-01 등록, FR-02 내 예약 조회, FR-03 변경, FR-04 취소
 * - 변경과 취소는 예약 확정이면서 이용 시작 전일 때만 (FR-03, FR-04, NFR-02)
 * - 다른 사람의 예약은 보거나 바꿀 수 없음 (FR-08)
 * - 같은 회의실에서 시간이 겹치는 예약은 받지 않음
 * - 사용 인원은 1명 이상, 회의실 정원 이하
 * - FR-09 회의실마다 예약 가능 여부 조회. 다른 사람 예약의 내용은 담지 않음
 */
@Service
@Transactional(readOnly = true)
class ReservationService(
    private val reservationRepository: ReservationRepository,
    private val roomRepository: RoomRepository,
    private val clock: Clock,
) {
    fun now(): LocalDateTime = LocalDateTime.now(clock)

    fun getAll(username: String): List<Reservation> = reservationRepository.findAllByOwnerOrderByStartAtDesc(username)

    fun get(username: String, reservationId: Long): Reservation {
        val reservation = reservationRepository.findById(reservationId).orElseThrow { ApiException(HttpStatus.NOT_FOUND, "예약을 찾을 수 없습니다.") }
        if (reservation.owner != username) throw ApiException(HttpStatus.FORBIDDEN, "다른 사람의 예약입니다.")
        return reservation
    }

    fun getAvailability(username: String, startAt: LocalDateTime, endAt: LocalDateTime, attendees: Int, exceptId: Long?): List<RoomAvailability> {
        if (exceptId != null) get(username, exceptId)
        validateAttendees(attendees)
        validateTime(startAt, endAt)
        return roomRepository.findAll().sortedBy { it.id }.map { room ->
            val reason = when {
                attendees > room.capacity -> UnavailableReason.OVER_CAPACITY
                overlaps(room.id, startAt, endAt, exceptId) -> UnavailableReason.RESERVED
                else -> null
            }
            RoomAvailability(room.id, reason == null, reason, reason?.label ?: "예약 가능")
        }
    }

    @Transactional
    fun create(username: String, request: ReservationRequest): Reservation {
        validate(request, null)
        return reservationRepository.save(Reservation(request.roomId, username, request.title.trim(), request.startAt, request.endAt, memo = request.memo.trim(), attendees = request.attendees))
    }

    @Transactional
    fun update(username: String, reservationId: Long, request: ReservationRequest): Reservation {
        val reservation = get(username, reservationId)
        requireChangeable(reservation, "변경")
        validate(request, reservationId)
        reservation.roomId = request.roomId
        reservation.title = request.title.trim()
        reservation.memo = request.memo.trim()
        reservation.startAt = request.startAt
        reservation.endAt = request.endAt
        reservation.attendees = request.attendees
        return reservation
    }

    @Transactional
    fun cancel(username: String, reservationId: Long): Reservation {
        val reservation = get(username, reservationId)
        requireChangeable(reservation, "취소")
        reservation.canceled = true
        return reservation
    }

    private fun requireChangeable(reservation: Reservation, action: String) {
        if (!ReservationStatus.of(reservation, now()).changeable) {
            throw ApiException(HttpStatus.CONFLICT, "이용 시작 전의 확정된 예약만 ${action}할 수 있습니다.")
        }
    }

    private fun validate(request: ReservationRequest, exceptId: Long?) {
        if (request.title.isBlank()) throw ApiException(HttpStatus.BAD_REQUEST, "예약 제목을 입력해 주세요.")
        if (request.memo.trim().length > MEMO_MAX_LENGTH) throw ApiException(HttpStatus.BAD_REQUEST, "메모는 ${MEMO_MAX_LENGTH}자까지 입력할 수 있습니다.")
        validateAttendees(request.attendees)
        val room = roomRepository.findById(request.roomId).orElseThrow { ApiException(HttpStatus.BAD_REQUEST, "없는 회의실입니다.") }
        if (request.attendees > room.capacity) throw ApiException(HttpStatus.BAD_REQUEST, "회의실 정원을 넘었습니다.")
        validateTime(request.startAt, request.endAt)
        if (overlaps(request.roomId, request.startAt, request.endAt, exceptId)) throw ApiException(HttpStatus.CONFLICT, "이미 예약된 시간입니다.")
    }

    private fun validateAttendees(attendees: Int) {
        if (attendees < 1) throw ApiException(HttpStatus.BAD_REQUEST, "사용 인원은 1명 이상이어야 합니다.")
    }

    private fun validateTime(startAt: LocalDateTime, endAt: LocalDateTime) {
        if (!endAt.isAfter(startAt)) throw ApiException(HttpStatus.BAD_REQUEST, "종료 시간은 시작 시간보다 늦어야 합니다.")
        if (!startAt.isAfter(now())) throw ApiException(HttpStatus.BAD_REQUEST, "지난 시간은 예약할 수 없습니다.")
    }

    private fun overlaps(roomId: Long, startAt: LocalDateTime, endAt: LocalDateTime, exceptId: Long?): Boolean =
        reservationRepository.findAllByRoomIdAndCanceledFalse(roomId)
            .any { it.id != exceptId && it.startAt.isBefore(endAt) && startAt.isBefore(it.endAt) }
}

enum class UnavailableReason(val label: String) {
    OVER_CAPACITY("정원 초과"),
    RESERVED("이미 예약됨"),
}

data class RoomAvailability(val roomId: Long, val available: Boolean, val reason: UnavailableReason?, val label: String)

class ApiException(val status: HttpStatus, override val message: String) : RuntimeException(message)
