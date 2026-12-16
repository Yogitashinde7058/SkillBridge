package com.skillbridge.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "career_records",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"userId", "module"}
    )
)
public class CareerRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String module;

    @Column(nullable = false, length = 100000)
    private String data;

    public Long getId() { return id; }

    public Long getUserId() { return userId; }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getModule() { return module; }

    public void setModule(String module) {
        this.module = module;
    }

    public String getData() { return data; }

    public void setData(String data) {
        this.data = data;
    }
}