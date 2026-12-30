package com.serviceos.auth.service;

import com.serviceos.auth.config.AuthProperties;
import com.serviceos.shared.exception.BusinessRuleViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import static org.junit.jupiter.api.Assertions.*;

class TwoFactorClientTest {
    private TwoFactorClient client(String key, String status) {
        WebClient.Builder builder = WebClient.builder().exchangeFunction(request -> {
            if (key.isBlank()) throw new AssertionError("Unexpected SMS request");
            return Mono.just(ClientResponse.create(HttpStatus.OK)
                    .header("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                    .body("{\"Status\":\"" + status + "\"}").build());
        });
        var config = new AuthProperties.TwoFactor("https://example.invalid", key);
        return new TwoFactorClient(builder, new AuthProperties(null, null, config));
    }

    @Test void noProviderDoesNotPretendToSend() {
        var ex = assertThrows(BusinessRuleViolationException.class,
                () -> client("", "Success").sendOtp("test-phone", "test-code"));
        assertEquals("OTP_UNAVAILABLE", ex.getCode());
    }

    @Test void providerRefusalDoesNotLeakTheRequest() {
        var ex = assertThrows(BusinessRuleViolationException.class,
                () -> client("test-key", "Error").sendOtp("test-phone", "test-code"));
        assertFalse(ex.getMessage().contains("test-"));
        assertNull(ex.getCause());
    }

    @Test void onlyConfirmedDeliverySucceeds() {
        assertTrue(client("test-key", "Success").sendOtp("test-phone", "test-code"));
    }
}
