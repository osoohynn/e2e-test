package com.example.reservation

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
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

@SpringBootTest(properties = ["app.now=2026-12-10T09:00:00"])
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class ReservationApiTest {
    @Autowired
    lateinit var mockMvc: MockMvc

    @Test
    @DisplayName("로그인하지 않으면 401")
    fun rejectsAnonymous() {
        mockMvc.perform(get("/api/reservations")).andExpect(status().isUnauthorized)
    }

    @Test
    @DisplayName("예약을 등록하면 이용 전 상태로 목록에 보이고 변경과 취소가 가능하다")
    fun createsReservation() {
        val kim = login("kim")

        mockMvc.perform(create(kim, "10:00", "11:00")).andExpect(status().isCreated)

        mockMvc.perform(get("/api/reservations").session(kim))
            .andExpect(jsonPath("$[0].status").value("UPCOMING"))
            .andExpect(jsonPath("$[0].canCancel").value(true))
    }

    @Test
    @DisplayName("같은 회의실의 겹치는 시간은 409")
    fun rejectsOverlap() {
        val kim = login("kim")
        mockMvc.perform(create(kim, "10:00", "11:00")).andExpect(status().isCreated)

        mockMvc.perform(create(login("lee"), "10:30", "11:30"))
            .andExpect(status().isConflict)
            .andExpect(jsonPath("$.message").value("이미 예약된 시간입니다."))
    }

    @Test
    @DisplayName("다른 사람의 예약은 취소할 수 없다")
    fun forbidsOthers() {
        val kim = login("kim")
        mockMvc.perform(create(kim, "10:00", "11:00")).andExpect(status().isCreated)

        mockMvc.perform(post("/api/reservations/1/cancel").session(login("lee"))).andExpect(status().isForbidden)
    }

    @Test
    @DisplayName("TC-18 메모가 200자를 넘으면 400, 200자는 등록된다")
    fun rejectsLongMemo() {
        val kim = login("kim")

        mockMvc.perform(create(kim, "10:00", "11:00", "가".repeat(201)))
            .andExpect(status().isBadRequest)
            .andExpect(jsonPath("$.message").value("메모는 200자까지 입력할 수 있습니다."))
        mockMvc.perform(create(kim, "10:00", "11:00", "가".repeat(200)))
            .andExpect(status().isCreated)
            .andExpect(jsonPath("$.memo").value("가".repeat(200)))
    }

    private fun login(username: String): MockHttpSession {
        val session = MockHttpSession()
        mockMvc.perform(post("/api/login").session(session).contentType(MediaType.APPLICATION_JSON).content("""{"username":"$username","password":"1234"}"""))
            .andExpect(status().isOk)
        return session
    }

    private fun create(session: MockHttpSession, start: String, end: String, memo: String = "") = post("/api/reservations").session(session)
        .contentType(MediaType.APPLICATION_JSON)
        .content("""{"roomId":1,"title":"주간 회의","memo":"$memo","attendees":2,"startAt":"2026-12-10T$start:00","endAt":"2026-12-10T$end:00"}""")
}
