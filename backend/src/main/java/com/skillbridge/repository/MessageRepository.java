package com.skillbridge.repository;

import com.skillbridge.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository
        extends JpaRepository<Message, Long> {

    @Query("""
        SELECT m FROM Message m
        WHERE
        (m.senderId = :first AND m.receiverId = :second)
        OR
        (m.senderId = :second AND m.receiverId = :first)
        ORDER BY m.createdAt ASC, m.id ASC
        """)
    List<Message> findConversation(
        @Param("first") Long first,
        @Param("second") Long second
    );
}