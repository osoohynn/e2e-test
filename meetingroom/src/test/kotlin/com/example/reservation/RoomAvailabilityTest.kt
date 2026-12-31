package com.example.reservation

import org.hamcrest.Matchers.containsString
import org.hamcrest.Matchers.not
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.http.MediaType
import org.springframework.mock.web.MockHttpSession
import org.springframework.test.annotation.DirtiesContext
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.content
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

/**
 * FR-09 예약 가능 여부 조회와 사용 인원 서버 검증
 */
@SpringBootTest(properties = ["app.now=2026-12-10T09:00:00"])
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class RoomAvailabilityTest {
    @Autowired
    lateinit var mockMvc: MockMvc

    @Test
    @DisplayName("TC-93 다른 사람이 예약한 회의실은 제목과 예약자 없이 이미 예약됨으로 응답한다")
    fun hidesOthersReservation() {
        mockMvc.perform(create(login("lee"), attendees = 2, roomId = 2, title = "비공개 회의")).andExpect(status().isCreated)

        mockMvc.perform(availability(login("kim"), "10:00", "11:00", 2))
            .andExpect(status().isOk)
            .andExpect(jsonPath("$[1].available").value(false))
            .andExpect(jsonPath("$[1].label").value("이미 예약됨"))
            .andExpect(content().string(not(containsString("비공개 회의"))))
            .andExpect(content().string(not(containsString("lee"))))
    }

    @Test
    @DisplayName("TC-96 정원과 같은 인원은 등록된다")
    fun acceptsCapacity() {
        mockMvc.perform(create(login("kim"), attendees = 4))
            .andExpect(status().isCreated)
            .andExpect(jsonPath("$.attendees").value(4))
    }

    @Test
    @DisplayName("TC-97 기존 예약이 끝나는 시각부터 예약 가능하다")
    fun availableAfterEnd() {
        val kim = login("kim")
        mockMvc.perform(create(kim, attendees = 2)).andExpect(status().isCreated)

        mockMvc.perform(availability(kim, "11:00", "12:00", 2)).andExpect(jsonPath("$[0].available").value(true))
    }

    @Test
    @DisplayName("TC-98 취소된 예약의 시간은 예약 가능하다")
    fun ignoresCanceled() {
        val kim = login("kim")
        mockMvc.perform(create(kim, attendees = 2)).andExpect(status().isCreated)
        mockMvc.perform(post("/api/reservations/1/cancel").session(kim)).andExpect(status().isOk)

        mockMvc.perform(availability(kim, "10:00", "11:00", 2)).andExpect(jsonPath("$[0].available").value(true))
    }

    @Test
    @DisplayName("TC-100 로그인하지 않으면 예약 가능 여부를 볼 수 없다")
    fun rejectsAnonymous() {
        mockMvc.perform(availability(MockHttpSession(), "10:00", "11:00", 2))
            .andExpect(status().isUnauthorized)
            .andExpect(jsonPath("$.message").value("로그인이 필요합니다."))
    }

    @Test
    @DisplayName("TC-101 정원을 넘는 인원은 등록할 수 없다")
    fun rejectsOverCapacity() = assertRejected(5, "회의실 정원을 넘었습니다.")

    @Test
    @DisplayName("TC-102 사용 인원 0명은 등록할 수 없다")
    fun rejectsZeroAttendees() = assertRejected(0, "사용 인원은 1명 이상이어야 합니다.")

    @Test
    @DisplayName("TC-104 정원 초과와 겹침이 함께 있으면 정원 초과로 응답한다")
    fun prefersOverCapacity() {
        val kim = login("kim")
        mockMvc.perform(create(kim, attendees = 2)).andExpect(status().isCreated)

        mockMvc.perform(availability(kim, "10:00", "11:00", 5)).andExpect(jsonPath("$[0].label").value("정원 초과"))
    }

    private fun assertRejected(attendees: Int, message: String) {
        val kim = login("kim")

        mockMvc.perform(create(kim, attendees)).andExpect(status().isBadRequest).andExpect(jsonPath("$.message").value(message))
        mockMvc.perform(get("/api/reservations").session(kim)).andExpect(jsonPath("$.length()").value(0))
    }

    private fun login(username: String): MockHttpSession {
        val session = MockHttpSession()
        mockMvc.perform(post("/api/login").session(session).contentType(MediaType.APPLICATION_JSON).content("""{"username":"$username","password":"1234"}"""))
            .andExpect(status().isOk)
        return session
    }

    private fun create(session: MockHttpSession, attendees: Int, roomId: Long = 1, title: String = "주간 회의") = post("/api/reservations").session(session)
        .contentType(MediaType.APPLICATION_JSON)
        .content("""{"roomId":$roomId,"title":"$title","attendees":$attendees,"startAt":"2026-12-11T10:00:00","endAt":"2026-12-11T11:00:00"}""")

    private fun availability(session: MockHttpSession, start: String, end: String, attendees: Int) = get("/api/rooms/availability").session(session)
        .param("startAt", "2026-12-11T$start:00")
        .param("endAt", "2026-12-11T$end:00")
        .param("attendees", "$attendees")
}
