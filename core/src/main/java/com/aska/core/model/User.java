package com.aska.core.model;

import com.aska.core.enums.Tier;
import jakarta.persistence.*;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

@Entity
@Getter @Setter
@Table(name = "users")
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(unique = true, nullable = false)
    private String email;

    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Tier tier = Tier.FREE;

    private boolean active = true;

    private String avatarUrl;

    @Transient
    private long monthlyAnalysisCount;

    @Version
    @Column(nullable = false)
    @ColumnDefault("0")
    private long version;
}
