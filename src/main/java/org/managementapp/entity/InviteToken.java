package org.managementapp.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

// Admin/Sub-Admin "Add Member" modal se banti hai. Ek link = ek token,
// jo sirf EK BAAR use ho sakta hai (signup ke baad `used = true` ho jata
// hai aur dobara us link se koi signup nahi kar sakta).
@Entity
@Table(name = "invite_tokens")
public class InviteToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String token;

    @ManyToOne
    @JoinColumn(name = "society_id", nullable = false)
    private Society society;

    // "resident" ya "admin" (frontend "Sub-Admin" isi "admin" DB-role pe map hota hai,
    // MemberController ke isAdminRole() jaisa hi convention)
    @Column(nullable = false)
    private String role;

    @Column(nullable = false)
    private boolean used = false;

    @Column(name = "created_by_email")
    private String createdByEmail;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public Society getSociety() { return society; }
    public void setSociety(Society society) { this.society = society; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public boolean isUsed() { return used; }
    public void setUsed(boolean used) { this.used = used; }

    public String getCreatedByEmail() { return createdByEmail; }
    public void setCreatedByEmail(String createdByEmail) { this.createdByEmail = createdByEmail; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}