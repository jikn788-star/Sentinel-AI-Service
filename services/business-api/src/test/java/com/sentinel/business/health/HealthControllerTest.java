package com.sentinel.business.health;

import com.sentinel.business.shared.web.RequestIdFilter;
import com.sentinel.business.shared.web.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(HealthController.class)
@Import({SecurityConfig.class, RequestIdFilter.class})
class HealthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthEndpointIsPublicAndReturnsExpectedPayload() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(header().exists(RequestIdFilter.HEADER))
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("business-api"))
                .andExpect(jsonPath("$.version").value("0.1.0-SNAPSHOT"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void callerRequestIdIsPropagated() throws Exception {
        mockMvc.perform(get("/api/v1/health").header(RequestIdFilter.HEADER, "b01-smoke-001"))
                .andExpect(status().isOk())
                .andExpect(header().string(RequestIdFilter.HEADER, "b01-smoke-001"));
    }

    @Test
    void nonHealthRouteIsNotPubliclyAccessibleInB01() throws Exception {
        mockMvc.perform(get("/api/v1/private"))
                .andExpect(status().is4xxClientError());
    }
}
