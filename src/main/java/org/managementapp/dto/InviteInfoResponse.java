package org.managementapp.dto;

public class InviteInfoResponse {
    private boolean valid;
    private String societyName;
    private String role; // "Resident" or "Sub-Admin" (display label)
    private String message; // set when valid=false, explains why

    public static InviteInfoResponse invalid(String message) {
        InviteInfoResponse r = new InviteInfoResponse();
        r.valid = false;
        r.message = message;
        return r;
    }

    public static InviteInfoResponse valid(String societyName, String role) {
        InviteInfoResponse r = new InviteInfoResponse();
        r.valid = true;
        r.societyName = societyName;
        r.role = role;
        return r;
    }

    public boolean isValid() { return valid; }
    public void setValid(boolean valid) { this.valid = valid; }

    public String getSocietyName() { return societyName; }
    public void setSocietyName(String societyName) { this.societyName = societyName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}