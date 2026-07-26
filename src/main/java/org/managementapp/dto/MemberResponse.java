package org.managementapp.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

// Response shape for /api/members endpoints. Field names on the JSON side
// (flat, joined) intentionally match what adminMembers.js already expects
// from its old `membersData` fake array, so the frontend table-render logic
// (renderMemberRow, getFilteredMembers, etc.) needs no changes beyond
// swapping the data source.
public class MemberResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String role; // "Admin" / "Resident" — capitalized to match existing JS checks

    @JsonProperty("flat")
    private String flatNumber;

    private String occupation;

    @JsonProperty("joined")
    private String joinedDisplay; // formatted e.g. "20 Nov 2018"

    private String avatar; // base64 data-URL of the profile photo, null if not set

    public MemberResponse() {}

    public MemberResponse(Long id, String name, String email, String phone, String role,
                          String flatNumber, String occupation, String joinedDisplay, String avatar) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.flatNumber = flatNumber;
        this.occupation = occupation;
        this.joinedDisplay = joinedDisplay;
        this.avatar = avatar;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFlatNumber() { return flatNumber; }
    public void setFlatNumber(String flatNumber) { this.flatNumber = flatNumber; }

    public String getOccupation() { return occupation; }
    public void setOccupation(String occupation) { this.occupation = occupation; }

    public String getJoinedDisplay() { return joinedDisplay; }
    public void setJoinedDisplay(String joinedDisplay) { this.joinedDisplay = joinedDisplay; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
}