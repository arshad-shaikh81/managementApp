package org.managementapp.service;

import org.managementapp.dto.LoginRequest;
import org.managementapp.dto.LoginResponse;
import org.managementapp.dto.ProfileResponse;
import org.managementapp.dto.RegisterResidentRequest;
import org.managementapp.dto.RegisterSocietyRequest;
import org.managementapp.dto.RegisterViaInviteRequest;
import org.managementapp.dto.InviteInfoResponse;
import org.managementapp.dto.UpdateProfileRequest;
import org.managementapp.entity.InviteToken;
import org.managementapp.entity.Society;
import org.managementapp.entity.User;
import org.managementapp.repository.InviteTokenRepository;
import org.managementapp.repository.SocietyRepository;
import org.managementapp.repository.UserRepository;
import org.managementapp.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private SocietyRepository societyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private InviteTokenRepository inviteTokenRepository;

    // ---------------- REGISTER SOCIETY (+ Admin) ----------------
    @Override
    public String registerSociety(RegisterSocietyRequest request) {

        if (societyRepository.findByRegistrationNumber(request.getRegistrationNumber()).isPresent()) {
            throw new RuntimeException("Society already registered with this registration number");
        }

        if (userRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("Phone number already registered");
        }

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        if (request.getSocietyName() == null || request.getSocietyName().trim().isEmpty()) {
            throw new RuntimeException("Society name is required");
        }
        String normalizedSocietyName = request.getSocietyName().trim();

        if (!societyRepository.findByNameIgnoreCase(normalizedSocietyName).isEmpty()) {
            throw new RuntimeException("Society already registered with this name");
        }

        Society society = new Society();
        society.setName(normalizedSocietyName);
        society.setAddress(request.getAddress());
        society.setRegistrationNumber(request.getRegistrationNumber());
        society.setEmail(request.getEmail());
        society.setFlatNumber(request.getFlatNumber());
        societyRepository.save(society);

        User admin = new User();
        admin.setName(request.getAdminName());
        admin.setPhone(request.getPhone());
        admin.setEmail(request.getEmail());
        admin.setFlatNumber(request.getFlatNumber());
        admin.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        admin.setRole("admin");
        admin.setSociety(society);
        userRepository.save(admin);

        return "Society and admin registered successfully";
    }

    // ---------------- REGISTER RESIDENT ----------------
    @Override
    public String registerResident(RegisterResidentRequest request) {

        if (request.getSocietyName() == null || request.getSocietyName().trim().isEmpty()) {
            throw new RuntimeException("Society name is required");
        }
        List<Society> matches = societyRepository.findByNameIgnoreCase(request.getSocietyName().trim());
        if (matches.isEmpty()) {
            throw new RuntimeException("Society not found");
        }
        if (matches.size() > 1) {
            // Duplicate society rows with the same name exist in the DB (a data
            // issue, not a user error) — don't silently guess which one is
            // correct, that's exactly how residents end up attached to the
            // wrong society. Fail loudly and clearly instead.
            throw new RuntimeException("Multiple societies are registered with this name. Please contact support to resolve this before joining.");
        }
        Society society = matches.get(0);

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
        resident.setSociety(society);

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

        Society society = user.getSociety();

        // Members list (MemberController) jaisa hi logic: society ka founder
        // (society.email == user.email, set at registration time) "Admin"
        // dikhta hai, baaki jinka DB role "admin" hai (promoted members)
        // "Sub-Admin" dikhte hain, aur baaki sab "Resident".
        String displayRole;
        if (society != null && society.getEmail() != null
                && society.getEmail().equalsIgnoreCase(user.getEmail())) {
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
                society != null ? society.getName() : null,
                society != null ? society.getAddress() : null,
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

        userRepository.save(user);

        Society society = user.getSociety();

        // Address society-level hai, isliye sirf admin hi society address update kar sakta he
        if (society != null && "admin".equalsIgnoreCase(user.getRole())
                && request.getAddress() != null && !request.getAddress().trim().isEmpty()) {
            society.setAddress(request.getAddress().trim());
            societyRepository.save(society);
        }

        return new ProfileResponse(
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getFlatNumber(),
                society != null ? society.getName() : null,
                society != null ? society.getAddress() : null,
                user.getAvatar()
        );
    }

    // ---------------- INVITE LINK: VALIDATE TOKEN ----------------
    // Signup page ye call karti hai jab URL me ?token=xxx ho, taaki society
    // ka naam pehle se lock karke dikha sake aur pata chale link abhi valid hai ya nahi.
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
        return InviteInfoResponse.valid(invite.getSociety().getName(), displayRole);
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
        member.setSociety(invite.getSociety());

        userRepository.save(member);

        // One-time use: turant invalid kar do taaki same link dobara kaam na kare.
        invite.setUsed(true);
        inviteTokenRepository.save(invite);

        return "Account created successfully";
    }
}