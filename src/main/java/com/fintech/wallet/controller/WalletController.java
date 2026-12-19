package com.fintech.wallet.controller;

import com.fintech.wallet.dto.TopUpRequest;
import com.fintech.wallet.dto.TransferRequest;
import com.fintech.wallet.dto.WalletResponse;
import com.fintech.wallet.service.WalletService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping
    public ResponseEntity<WalletResponse> getWallet(
            @AuthenticationPrincipal UserDetails userDetails) {
        WalletResponse response = walletService.getWallet(userDetails.getUsername());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/topup")
    public ResponseEntity<WalletResponse> topUp(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TopUpRequest request) {
        WalletResponse response = walletService.topUp(userDetails.getUsername(), request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/transfer")
    public ResponseEntity<WalletResponse> transfer(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TransferRequest request) {
        WalletResponse response = walletService.transfer(userDetails.getUsername(), request);
        return ResponseEntity.ok(response);
    }
}
