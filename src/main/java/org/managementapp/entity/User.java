package org.managementapp.entity;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String role; // "admin" or "resident"

    @Column(name = "flat_number")
    private String flatNumber;

    // Profile photo, base64 data-URL (e.g. "data:image/png;base64,...") stored as TEXT
    // so it survives restarts. NOTE: @Lob removed on purpose — Supabase's pooled
    // connection (PgBouncer, port 6543) doesn't support Hibernate's LOB streaming
    // and throws "Unable to access lob stream". Plain @Column(columnDefinition
    // = "TEXT") stores/reads it as a normal string column instead, which works fine.
    @Column(name = "avatar", columnDefinition = "TEXT")
    private String avatar;

    // True only for the society's original admin (the "founder"). Replaces the old
    // society.email == user.email check now that there is a single society.
    // Boolean wrapper (nullable) so Hibernate can add the column to existing rows.
    @Column(name = "founder")
    private Boolean founder;

    // Society address — only the founder admin edits/sees this (Admin Profile page).
    @Column(name = "address")
    private String address;

    // Date the member joined the society — shown as "Joined date" column on
    // the Admin Members page. Defaults to "today" at creation time (see
    // @PrePersist below) so existing flows that don't set it explicitly still
    // get a sensible value.
    @Column(name = "joined_at")
    private LocalDate joinedAt;

    @PrePersist
    public void prePersist() {
        if (joinedAt == null) {
            joinedAt = LocalDate.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFlatNumber() { return flatNumber; }
    public void setFlatNumber(String flatNumber) { this.flatNumber = flatNumber; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public boolean isFounder() { return Boolean.TRUE.equals(founder); }
    public void setFounder(boolean founder) { this.founder = founder; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public LocalDate getJoinedAt() { return joinedAt; }
    public void setJoinedAt(LocalDate joinedAt) { this.joinedAt = joinedAt; }
}