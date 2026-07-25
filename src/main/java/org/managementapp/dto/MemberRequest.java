package org.managementapp.dto;

// Payload for POST /api/members (add) and PUT /api/members/{id} (edit).
// Mirrors exactly the fields present in the Add/Edit Member modals on the
// frontend — no extra fields, so no UI redesign is needed.
public class MemberRequest {
    private String name;
    private String email;
    private String phone;
    private String role;        // "Admin"/"Resident" or "admin"/"resident" — case-insensitive
    private String flatNumber;
    private String occupation;
    private String password;    // optional — only used when adding a brand-new member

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

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}