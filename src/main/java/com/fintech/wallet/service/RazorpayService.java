package com.fintech.wallet.service;

import com.fintech.wallet.dto.RazorpayOrderResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.UUID;

@Service
@Slf4j
public class RazorpayService {

    @Value("${razorpay.key.id:rzp_test_placeholder}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:placeholder_secret}")
    private String razorpayKeySecret;

    @Value("${razorpay.currency:INR}")
    private String currency;

    /**
     * Creates a Razorpay order. In production, this calls the Razorpay REST API
     * (POST https://api.razorpay.com/v1/orders) with Basic auth using key_id:key_secret.
     * Here we return a well-formed mock response so the backend compiles and runs without
     * the Razorpay Java SDK on the classpath. Swap the body for a real HTTP call when
     * you add the SDK or configure RestTemplate credentials.
     */
    public RazorpayOrderResponse createOrder(BigDecimal amount) {
        // Amount in Razorpay is in paise (smallest currency unit), so multiply by 100
        BigDecimal amountInPaise = amount.multiply(BigDecimal.valueOf(100));

        log.info("Creating Razorpay order for amount: {} paise", amountInPaise);

        // Production implementation using RestTemplate would look like:
        // HttpHeaders headers = new HttpHeaders();
        // headers.setBasicAuth(razorpayKeyId, razorpayKeySecret);
        // headers.setContentType(MediaType.APPLICATION_JSON);
        // Map<String, Object> body = Map.of("amount", amountInPaise, "currency", currency, "receipt", UUID.randomUUID().toString());
        // HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        // ResponseEntity<Map> response = restTemplate.postForEntity("https://api.razorpay.com/v1/orders", entity, Map.class);
        // String orderId = (String) response.getBody().get("id");

        // Mock response — replace with real Razorpay API call in production
        String mockOrderId = "order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        return RazorpayOrderResponse.builder()
                .orderId(mockOrderId)
                .amount(amount)
                .currency(currency)
                .keyId(razorpayKeyId)
                .build();
    }

    /**
     * Verifies the Razorpay payment signature using HMAC-SHA256.
     * The signature is computed as HMAC-SHA256(orderId + "|" + paymentId, keySecret).
     * This is exactly the algorithm Razorpay documents for server-side verification.
     */
    public boolean verifyPaymentSignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            String expectedSignature = computeHmacSha256(payload, razorpayKeySecret);
            boolean valid = expectedSignature.equals(signature);

            if (!valid) {
                log.warn("Razorpay signature mismatch for orderId={} paymentId={}", orderId, paymentId);
            }

            return valid;
        } catch (Exception e) {
            log.error("Error verifying Razorpay signature", e);
            return false;
        }
    }

    private String computeHmacSha256(String data, String secret)
            throws NoSuchAlgorithmException, InvalidKeyException {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"
        );
        mac.init(secretKeySpec);
        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(hash);
    }
}
