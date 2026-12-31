package com.example.reservation

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import org.springframework.data.jpa.repository.JpaRepository
import java.time.LocalDateTime

/**
 * 회원, 회의실, 예약 엔티티와 저장소
 * - 예약 상태는 저장하지 않고 취소 여부와 현재 시각으로 계산 (ReservationStatus.of)
 */
@Entity
class Member(
    @Id val username: String,
    val name: String,
    val password: String,
)

@Entity
class Room(
    @Id val id: Long,
    val name: String,
    val capacity: Int,
)

const val MEMO_MAX_LENGTH = 200

@Entity
class Reservation(
    var roomId: Long,
    val owner: String,
    var title: String,
    var startAt: LocalDateTime,
    var endAt: LocalDateTime,
    var canceled: Boolean = false,
    @Column(length = MEMO_MAX_LENGTH) var memo: String = "",
    var attendees: Int = 1,
) {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null
}

enum class ReservationStatus(val label: String) {
    UPCOMING("예약 확정 · 이용 전"),
    IN_USE("예약 확정 · 이용 중"),
    CANCELED("예약 취소"),
    COMPLETED("이용 완료"),
    ;

    val changeable: Boolean get() = this == UPCOMING

    companion object {
        fun of(reservation: Reservation, now: LocalDateTime): ReservationStatus = when {
            reservation.canceled -> CANCELED
            !now.isBefore(reservation.endAt) -> COMPLETED
            !now.isBefore(reservation.startAt) -> IN_USE
            else -> UPCOMING
        }
    }
}

interface MemberRepository : JpaRepository<Member, String>

interface RoomRepository : JpaRepository<Room, Long>

interface ReservationRepository : JpaRepository<Reservation, Long> {
    fun findAllByOwnerOrderByStartAtDesc(owner: String): List<Reservation>

    fun findAllByRoomIdAndCanceledFalse(roomId: Long): List<Reservation>
}
