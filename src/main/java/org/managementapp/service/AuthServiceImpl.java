package org.managementapp.service;

import org.managementapp.dto.LoginRequest;
import org.managementapp.dto.LoginResponse;
import org.managementapp.dto.ProfileResponse;
import org.managementapp.dto.RegisterResidentRequest;
import org.managementapp.dto.RegisterViaInviteRequest;
import org.managementapp.dto.InviteInfoResponse;
import org.managementapp.dto.UpdateProfileRequest;
import org.managementapp.entity.InviteToken;
import org.managementapp.entity.User;
import org.managementapp.repository.InviteTokenRepository;
import org.managementapp.repository.UserRepository;
import org.managementapp.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    // Single-society app: name comes from application.properties (app.society.name).
    @Value("${app.society.name:Asalib Park}")
    private String societyName;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private InviteTokenRepository inviteTokenRepository;

    // ---------------- REGISTER RESIDENT ----------------
    @Override
    public String registerResident(RegisterResidentRequest request) {

        if (userRepository.findByPhone(request.getPhoneNumber()).isPresent()) {
            throw new RuntimeException("Phone number already registered");
        }

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        User resident = new User();
        resident.setName(request.getName());
        resident.setPhone(request.getPhoneNumber());
        resident.setEmail(request.getEmail());
        resident.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        resident.setRole("resident");
        resident.setFlatNumber(request.getFlatNumber());

        userRepository.save(resident);

        return "Resident registered successfully";
    }

    // ---------------- LOGIN ----------------
    @Override
    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email is not registered"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Incorrect password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());

        return new LoginResponse(token, user.getRole(), user.getName());
    }

    // ---------------- GET LOGGED-IN USER'S REAL PROFILE ----------------
    @Override
    public ProfileResponse getProfile(String token) {

        String email;
        try {
            email = jwtUtil.extractEmail(token);
        } catch (RuntimeException e) {
            throw new RuntimeException("Invalid or expired session. Please login again.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Same logic as MemberController: the founder shows as "Admin", other users
        // whose DB role is "admin" (promoted members) show as "Sub-Admin", and
        // everyone else is a "Resident".
        String displayRole;
        if (user.isFounder()) {
            displayRole = "Admin";
        } else if ("admin".equalsIgnoreCase(user.getRole())) {
            displayRole = "Sub-Admin";
        } else {
            displayRole = "Resident";
        }

        return new ProfileResponse(
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                displayRole,
                user.getFlatNumber(),
                societyName,
                user.getAddress(),
                user.getAvatar()
        );
    }

    // ---------------- UPDATE LOGGED-IN USER'S PROFILE ----------------
    @Override
    public ProfileResponse updateProfile(String token, UpdateProfileRequest request) {

        String email;
        try {
            email = jwtUtil.extractEmail(token);
        } catch (RuntimeException e) {
            throw new RuntimeException("Invalid or expired session. Please login again.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Naam update
        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName().trim());
        }

        // Flat / house number update
        if (request.getFlatNumber() != null && !request.getFlatNumber().trim().isEmpty()) {
            user.setFlatNumber(request.getFlatNumber().trim());
        }

        // Profile photo update (base64 data-URL sent from frontend)
        if (request.isClearAvatar()) {
            // "Set default" flow — wipe the stored photo so the frontend falls
            // back to showing avatar.png again.
            user.setAvatar(null);
        } else if (request.getAvatar() != null && !request.getAvatar().trim().isEmpty()) {
            user.setAvatar(request.getAvatar().trim());
        }

        // Society address is only editable by the founder admin.
        if (user.isFounder()
                && request.getAddress() != null && !request.getAddress().trim().isEmpty()) {
            user.setAddress(request.getAddress().trim());
        }

        userRepository.save(user);

        return new ProfileResponse(
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getFlatNumber(),
                societyName,
                user.getAddress(),
                user.getAvatar()
        );
    }

    // ---------------- INVITE LINK: VALIDATE TOKEN ----------------
    // Signup page calls this when the URL has ?token=xxx, to show the society name
    // and whether the link is still valid.
    @Override
    public InviteInfoResponse getInviteInfo(String inviteToken) {
        if (inviteToken == null || inviteToken.trim().isEmpty()) {
            return InviteInfoResponse.invalid("Invite link is missing.");
        }

        InviteToken invite = inviteTokenRepository.findByToken(inviteToken.trim()).orElse(null);
        if (invite == null) {
            return InviteInfoResponse.invalid("This invite link is invalid.");
        }
        if (invite.isUsed()) {
            return InviteInfoResponse.invalid("This invite link has already been used.");
        }

        String displayRole = "admin".equalsIgnoreCase(invite.getRole()) ? "Sub-Admin" : "Resident";
        return InviteInfoResponse.valid(societyName, displayRole);
    }

    // ---------------- INVITE LINK: COMPLETE SIGNUP ----------------
    @Override
    public String registerViaInvite(RegisterViaInviteRequest request) {
        if (request.getToken() == null || request.getToken().trim().isEmpty()) {
            throw new RuntimeException("Invite link is missing.");
        }

        InviteToken invite = inviteTokenRepository.findByToken(request.getToken().trim())
                .orElseThrow(() -> new RuntimeException("This invite link is invalid."));

        // Ek baar use hone ke baad dobara koi is link se signup nahi kar sakta.
        if (invite.isUsed()) {
            throw new RuntimeException("This invite link has already been used.");
        }

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new RuntimeException("Name is required");
        }
        if (request.getFlatNumber() == null || request.getFlatNumber().trim().isEmpty()) {
            throw new RuntimeException("Flat number is required");
        }
        if (userRepository.findByPhone(request.getPhoneNumber()).isPresent()) {
            throw new RuntimeException("Phone number already registered");
        }
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        User member = new User();
        member.setName(request.getName().trim());
        member.setPhone(request.getPhoneNumber());
        member.setEmail(request.getEmail());
        member.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        member.setRole(invite.getRole()); // "resident" or "admin", fixed at link-creation time
        member.setFlatNumber(request.getFlatNumber().trim());

        userRepository.save(member);

        // One-time use: turant invalid kar do taaki same link dobara kaam na kare.
        invite.setUsed(true);
        inviteTokenRepository.save(invite);

        return "Account created successfully";
    }
}