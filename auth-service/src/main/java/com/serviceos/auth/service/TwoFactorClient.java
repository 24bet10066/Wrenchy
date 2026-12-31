package com.serviceos.auth.service;

import com.serviceos.auth.config.AuthProperties;
import com.serviceos.shared.exception.BusinessRuleViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.Map;

@Component
public class TwoFactorClient {

    private static final Logger log = LoggerFactory.getLogger(TwoFactorClient.class);

    private final WebClient webClient;
    private final AuthProperties props;

    public TwoFactorClient(WebClient.Builder builder, AuthProperties props) {
        this.props = props;
        this.webClient = builder.baseUrl(props.twofactor().baseUrl()).build();
    }

    public boolean sendOtp(String phone, String otp) {
        String apiKey = props.twofactor().apiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw unavailable();
        }

        Map<?, ?> response;
        try {
            response = webClient.get()
                    .uri("/{apiKey}/SMS/{phone}/{otp}", apiKey, phone, otp)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(Duration.ofSeconds(5))
                    .block();
        } catch (RuntimeException ex) {
            // Provider URLs contain credentials and verification codes.
            log.warn("SMS delivery failed ({})", ex.getClass().getSimpleName());
            throw unavailable();
        }
        if (response == null || !"Success".equalsIgnoreCase(String.valueOf(response.get("Status")))) {
            log.warn("SMS provider did not confirm delivery");
            throw unavailable();
        }
        return true;
    }

    private static BusinessRuleViolationException unavailable() {
        return new BusinessRuleViolationException("OTP_UNAVAILABLE",
                "SMS verification is temporarily unavailable. Please try again later.");
    }
}
