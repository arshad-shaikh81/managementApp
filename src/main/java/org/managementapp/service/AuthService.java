package org.managementapp.service;

import org.managementapp.dto.LoginRequest;
import org.managementapp.dto.LoginResponse;
import org.managementapp.dto.ProfileResponse;
import org.managementapp.dto.RegisterSocietyRequest;
import org.managementapp.dto.RegisterResidentRequest;
import org.managementapp.dto.RegisterViaInviteRequest;
import org.managementapp.dto.InviteInfoResponse;
import org.managementapp.dto.UpdateProfileRequest;

public interface AuthService {
    String registerSociety(RegisterSocietyRequest request);
    String registerResident(RegisterResidentRequest request);
    LoginResponse login(LoginRequest request);
    ProfileResponse getProfile(String token);
    ProfileResponse updateProfile(String token, UpdateProfileRequest request);

    // ---- Invite-link based signup (Add Member -> Generate Link flow) ----
    InviteInfoResponse getInviteInfo(String inviteToken);
    String registerViaInvite(RegisterViaInviteRequest request);

}