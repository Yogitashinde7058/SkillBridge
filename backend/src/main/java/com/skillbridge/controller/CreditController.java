package com.skillbridge.controller;

import com.skillbridge.service.CreditService;
import com.skillbridge.dto.CreditResponse;
import com.skillbridge.entity.CreditTransaction;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/credits")
public class CreditController {

    private final CreditService creditService;

    public CreditController(CreditService creditService) {
        this.creditService = creditService;
    }

    @GetMapping("/balance")
    public CreditResponse getBalance(Principal principal) {
        return creditService.getBalance(principal.getName());
    }

    @GetMapping("/history")
    public List<CreditTransaction> getHistory(
        Principal principal
    ) {
        return creditService.getHistory(principal.getName());
    }
}