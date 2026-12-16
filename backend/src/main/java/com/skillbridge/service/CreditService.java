package com.skillbridge.service;

import com.skillbridge.entity.Wallet;
import com.skillbridge.entity.User;
import com.skillbridge.entity.CreditTransaction;
import com.skillbridge.repository.WalletRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.repository.CreditTransactionRepository;
import com.skillbridge.dto.CreditResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class CreditService {

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final CreditTransactionRepository transactionRepository;

    public CreditService(
        WalletRepository walletRepository,
        UserRepository userRepository,
        CreditTransactionRepository transactionRepository
    ) {
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    public User findUser(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }

    private Wallet getOrCreateWallet(Long userId) {
        return walletRepository.findById(userId)
            .orElseGet(() -> {
                Wallet wallet = new Wallet();
                wallet.setUserId(userId);
                wallet.setBalance(100);

                Wallet saved = walletRepository.saveAndFlush(wallet);

                saveTransaction(
                    userId, null, 100,
                    "WELCOME", "Welcome bonus"
                );

                return saved;
            });
    }

    @Transactional
    public CreditResponse getBalance(String email) {
        User user = findUser(email);
        Wallet wallet = getOrCreateWallet(user.getId());

        return new CreditResponse(
            user.getId(),
            wallet.getBalance()
        );
    }

    @Transactional
    public List<CreditTransaction> getHistory(String email) {
        User user = findUser(email);
        getOrCreateWallet(user.getId());

        return transactionRepository
            .findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @Transactional
    public void transferCredits(
        Long learnerId,
        Long mentorId,
        Long bookingId,
        int amount
    ) {
        if (amount <= 0 || learnerId.equals(mentorId)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid credit transfer"
            );
        }

        Wallet learner = getOrCreateWallet(learnerId);
        Wallet mentor = getOrCreateWallet(mentorId);

        if (learner.getBalance() < amount) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Insufficient credits"
            );
        }

        learner.setBalance(learner.getBalance() - amount);

        mentor.setBalance(
            Math.addExact(mentor.getBalance(), amount)
        );

        walletRepository.save(learner);
        walletRepository.save(mentor);

        saveTransaction(
            learnerId, bookingId, -amount,
            "DEBIT", "Skill learning session"
        );

        saveTransaction(
            mentorId, bookingId, amount,
            "CREDIT", "Mentoring session reward"
        );
    }

    private void saveTransaction(
        Long userId,
        Long bookingId,
        int amount,
        String type,
        String description
    ) {
        CreditTransaction transaction = new CreditTransaction();

        transaction.setUserId(userId);
        transaction.setBookingId(bookingId);
        transaction.setAmount(amount);
        transaction.setType(type);
        transaction.setDescription(description);

        transactionRepository.save(transaction);
    }
}