package org.managementapp.dto;

public class CreateInviteRequest {

    // "Resident" or "Sub-Admin" — same labels the Admin Members page already uses.
    private String role;

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}