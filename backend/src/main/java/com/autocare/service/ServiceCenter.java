package com.autocare.service;

import com.autocare.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "service_centers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceCenter extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 255)
    private String address;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 20)
    private String phone;

    @Column(length = 120)
    private String email;

    @Column(name = "opening_time", nullable = false, length = 10)
    private String openingTime;

    @Column(name = "closing_time", nullable = false, length = 10)
    private String closingTime;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
