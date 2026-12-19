package com.fintech.wallet.controller;

import com.fintech.wallet.dto.TransactionResponse;
import com.fintech.wallet.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getTransactionHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<TransactionResponse> history =
                transactionService.getTransactionHistory(userDetails.getUsername());
        return ResponseEntity.ok(history);
    }
}
