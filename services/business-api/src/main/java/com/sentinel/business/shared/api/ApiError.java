package com.sentinel.business.shared.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.sentinel.business.shared.web.RequestIdFilter;
import org.slf4j.MDC;

/**
 * Unified error response shape. Must not contain stack traces, secrets or PII.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(String code, String message, String requestId, Object details) {

    public static ApiError of(String code, String message, Object details) {
        return new ApiError(code, message, currentRequestId(), details);
    }

    private static String currentRequestId() {
        String requestId = MDC.get(RequestIdFilter.MDC_KEY);
        return requestId == null ? "unknown" : requestId;
    }
}
