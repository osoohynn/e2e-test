package com.example.reservation

import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.http.MediaType
import org.springframework.mock.web.MockHttpSession
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

/**
 * 테스트용 시계 확인
 * - X-Test-Now 헤더가 있는 요청만 그 시각으로 상태를 계산하고, 헤더가 없으면 app.now 를 씀
 */
@SpringBootTest(properties = ["app.now=2026-12-10T09:00:00", "app.test-clock=true"])
@AutoConfigureMockMvc
class TestClockTest {
    @Autowired
    lateinit var mockMvc: MockMvc

    @Test
    @DisplayName("X-Test-Now 헤더가 있는 요청만 그 시각으로 상태를 계산한다")
    fun usesHeaderPerRequest() {
        val kim = MockHttpSession()
        mockMvc.perform(post("/api/login").session(kim).contentType(MediaType.APPLICATION_JSON).content("""{"username":"kim","password":"1234"}"""))
            .andExpect(status().isOk)
        mockMvc.perform(
            post("/api/reservations").session(kim).contentType(MediaType.APPLICATION_JSON)
                .content("""{"roomId":3,"title":"시계 확인","attendees":2,"startAt":"2026-12-11T10:00:00","endAt":"2026-12-11T11:00:00"}"""),
        ).andExpect(status().isCreated)

        mockMvc.perform(get("/api/reservations").session(kim).header("X-Test-Now", "2026-12-11T10:00:00"))
            .andExpect(jsonPath("$[0].status").value("IN_USE"))
        mockMvc.perform(get("/api/reservations").session(kim))
            .andExpect(jsonPath("$[0].status").value("UPCOMING"))
    }
}
