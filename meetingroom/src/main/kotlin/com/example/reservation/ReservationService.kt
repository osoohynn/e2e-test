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

    @Transactional
    fun create(username: String, request: ReservationRequest): Reservation {
        validate(request, null)
        return reservationRepository.save(Reservation(request.roomId, username, request.title.trim(), request.startAt, request.endAt))
    }

    @Transactional
    fun update(username: String, reservationId: Long, request: ReservationRequest): Reservation {
        val reservation = get(username, reservationId)
        requireChangeable(reservation, "변경")
        validate(request, reservationId)
        reservation.roomId = request.roomId
        reservation.title = request.title.trim()
        reservation.startAt = request.startAt
        reservation.endAt = request.endAt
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
        if (!roomRepository.existsById(request.roomId)) throw ApiException(HttpStatus.BAD_REQUEST, "없는 회의실입니다.")
        if (!request.endAt.isAfter(request.startAt)) throw ApiException(HttpStatus.BAD_REQUEST, "종료 시간은 시작 시간보다 늦어야 합니다.")
        if (!request.startAt.isAfter(now())) throw ApiException(HttpStatus.BAD_REQUEST, "지난 시간은 예약할 수 없습니다.")
        val overlap = reservationRepository.findAllByRoomIdAndCanceledFalse(request.roomId)
            .any { it.id != exceptId && it.startAt.isBefore(request.endAt) && request.startAt.isBefore(it.endAt) }
        if (overlap) throw ApiException(HttpStatus.CONFLICT, "이미 예약된 시간입니다.")
    }
}

class ApiException(val status: HttpStatus, override val message: String) : RuntimeException(message)
