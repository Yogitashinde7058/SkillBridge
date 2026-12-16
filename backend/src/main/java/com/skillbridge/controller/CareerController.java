package com.skillbridge.controller;

import com.skillbridge.entity.CareerRecord;
import com.skillbridge.repository.CareerRepository;
import com.skillbridge.repository.UserRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.Set;
import java.util.Map;

@RestController
@RequestMapping("/api/career")
public class CareerController {

    private final CareerRepository repository;
    private final UserRepository users;

    private final Set<String> modules =
        Set.of("roadmap", "jobs", "resume");

    public CareerController(
        CareerRepository repository,
        UserRepository users
    ) {
        this.repository = repository;
        this.users = users;
    }

    private Long userId(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            )).getId();
    }

    private void validateModule(String module) {
        if (!modules.contains(module)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid module"
            );
        }
    }

    @GetMapping("/{module}")
    public Map<String, String> get(
        @PathVariable String module,
        Principal principal
    ) {
        validateModule(module);

        String data = repository
            .findByUserIdAndModule(userId(principal), module)
            .map(CareerRecord::getData)
            .orElse(module.equals("resume") ? "{}" : "[]");

        return Map.of("data", data);
    }

    @PutMapping("/{module}")
    @Transactional
    public Map<String, String> save(
        @PathVariable String module,
        @RequestBody Map<String, String> request,
        Principal principal
    ) {
        validateModule(module);

        String data = request.get("data");

        if (data == null || data.length() > 100000) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid data"
            );
        }

        Long id = userId(principal);

        CareerRecord record = repository
            .findByUserIdAndModule(id, module)
            .orElseGet(CareerRecord::new);

        record.setUserId(id);
        record.setModule(module);
        record.setData(data);

        repository.save(record);

        return Map.of("data", data);
    }
}