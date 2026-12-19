package com.fintech.wallet.dto;

import com.fintech.wallet.entity.TransactionStatus;
import com.fintech.wallet.entity.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {

    private Long id;
    private TransactionType type;
    private TransactionStatus status;
    private BigDecimal amount;
    private String senderEmail;
    private String receiverEmail;
    private String description;
    private LocalDateTime createdAt;
}
