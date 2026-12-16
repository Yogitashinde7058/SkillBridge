package com.skillbridge.repository;

import com.skillbridge.entity.CareerRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CareerRepository
        extends JpaRepository<CareerRecord, Long> {

    Optional<CareerRecord> findByUserIdAndModule(
        Long userId,
        String module
    );
}