package com.fintech.wallet.service;

import com.fintech.wallet.dto.TopUpRequest;
import com.fintech.wallet.dto.TransferRequest;
import com.fintech.wallet.dto.WalletResponse;
import com.fintech.wallet.entity.Transaction;
import com.fintech.wallet.entity.TransactionStatus;
import com.fintech.wallet.entity.TransactionType;
import com.fintech.wallet.entity.User;
import com.fintech.wallet.entity.Wallet;
import com.fintech.wallet.exception.BadRequestException;
import com.fintech.wallet.exception.InsufficientBalanceException;
import com.fintech.wallet.exception.ResourceNotFoundException;
import com.fintech.wallet.repository.TransactionRepository;
import com.fintech.wallet.repository.UserRepository;
import com.fintech.wallet.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final RazorpayService razorpayService;

    public WalletResponse getWallet(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", user.getId()));

        return WalletResponse.builder()
                .balance(wallet.getBalance())
                .currency(wallet.getCurrency())
                .ownerEmail(user.getEmail())
                .build();
    }

    @Transactional
    public WalletResponse topUp(String email, TopUpRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        // Verify Razorpay payment signature before crediting
        boolean signatureValid = razorpayService.verifyPaymentSignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature()
        );

        if (!signatureValid) {
            // Record failed transaction
            Transaction failedTx = Transaction.builder()
                    .sender(user)
                    .receiver(user)
                    .amount(request.getAmount())
                    .type(TransactionType.TOP_UP)
                    .status(TransactionStatus.FAILED)
                    .razorpayOrderId(request.getRazorpayOrderId())
                    .razorpayPaymentId(request.getRazorpayPaymentId())
                    .description("Top-up via Razorpay - signature verification failed")
                    .build();
            transactionRepository.save(failedTx);
            throw new BadRequestException("Razorpay payment signature verification failed");
        }

        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", user.getId()));

        wallet.setBalance(wallet.getBalance().add(request.getAmount()));
        walletRepository.save(wallet);

        Transaction transaction = Transaction.builder()
                .sender(user)
                .receiver(user)
                .amount(request.getAmount())
                .type(TransactionType.TOP_UP)
                .status(TransactionStatus.SUCCESS)
                .razorpayOrderId(request.getRazorpayOrderId())
                .razorpayPaymentId(request.getRazorpayPaymentId())
                .description("Wallet top-up via Razorpay")
                .build();
        transactionRepository.save(transaction);

        return WalletResponse.builder()
                .balance(wallet.getBalance())
                .currency(wallet.getCurrency())
                .ownerEmail(email)
                .build();
    }

    @Transactional
    public WalletResponse transfer(String senderEmail, TransferRequest request) {
        if (senderEmail.equalsIgnoreCase(request.getReceiverEmail())) {
            throw new BadRequestException("Cannot transfer to your own wallet");
        }

        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", senderEmail));

        User receiver = userRepository.findByEmail(request.getReceiverEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getReceiverEmail()));

        Wallet senderWallet = walletRepository.findByUserId(sender.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", sender.getId()));

        Wallet receiverWallet = walletRepository.findByUserId(receiver.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", receiver.getId()));

        if (senderWallet.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient balance. Available: " + senderWallet.getBalance() +
                    " " + senderWallet.getCurrency() + ", Required: " + request.getAmount()
            );
        }

        senderWallet.setBalance(senderWallet.getBalance().subtract(request.getAmount()));
        receiverWallet.setBalance(receiverWallet.getBalance().add(request.getAmount()));

        walletRepository.save(senderWallet);
        walletRepository.save(receiverWallet);

        Transaction transaction = Transaction.builder()
                .sender(sender)
                .receiver(receiver)
                .amount(request.getAmount())
                .type(TransactionType.TRANSFER)
                .status(TransactionStatus.SUCCESS)
                .description(request.getDescription() != null ? request.getDescription() : "Wallet transfer")
                .build();
        transactionRepository.save(transaction);

        return WalletResponse.builder()
                .balance(senderWallet.getBalance())
                .currency(senderWallet.getCurrency())
                .ownerEmail(senderEmail)
                .build();
    }
}
