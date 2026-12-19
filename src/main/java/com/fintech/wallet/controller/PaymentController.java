package com.fintech.wallet.controller;

import com.fintech.wallet.dto.RazorpayOrderRequest;
import com.fintech.wallet.dto.RazorpayOrderResponse;
import com.fintech.wallet.service.RazorpayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final RazorpayService razorpayService;

    @PostMapping("/create-order")
    public ResponseEntity<RazorpayOrderResponse> createOrder(
            @Valid @RequestBody RazorpayOrderRequest request) {
        RazorpayOrderResponse response = razorpayService.createOrder(request.getAmount());
        return ResponseEntity.ok(response);
    }

    /**
     * Razorpay webhook endpoint — permitted without authentication in SecurityConfig.
     * In production, verify the X-Razorpay-Signature header using the webhook secret
     * before acting on the payload.
     */
    @PostMapping("/webhook")
    public ResponseEntity<Map<String, String>> handleWebhook(
            @RequestBody(required = false) String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {

        log.info("Received Razorpay webhook. Signature header present: {}", signature != null);

        // In production:
        // 1. Verify signature: HMAC-SHA256(payload, webhookSecret) == signature
        // 2. Parse event type (payment.captured, payment.failed, etc.)
        // 3. Update transaction status accordingly

        return ResponseEntity.ok(Map.of("status", "received"));
    }
}
