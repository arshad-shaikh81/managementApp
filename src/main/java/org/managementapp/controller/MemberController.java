package org.managementapp.controller;

import org.managementapp.dto.CreateInviteRequest;
import org.managementapp.dto.InviteLinkResponse;
import org.managementapp.dto.MemberRequest;
import org.managementapp.dto.MemberResponse;
import org.managementapp.entity.InviteToken;
import org.managementapp.entity.Society;
import org.managementapp.entity.User;
import org.managementapp.repository.InviteTokenRepository;
import org.managementapp.repository.UserRepository;
import org.managementapp.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

// Admin Members page ke liye real DB-backed CRUD. Same "extract logged-in
// user from Authorization header via JwtUtil" pattern jo AuthController
// already use karta hai (SecurityConfig me sab kuch permitAll hai, isliye
// auth manually yahin check hoti hai).
@RestController
@RequestMapping("/api/members")
@CrossOrigin(origins = "*")
public class MemberController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private InviteTokenRepository inviteTokenRepository;

    // "20 Nov 2018" jaisa format — fake data ke joined string se match karta hai
    private static String formatJoined(LocalDate date) {
        if (date == null) return "N/A";
        String month = date.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
        return date.getDayOfMonth() + " " + month + " " + date.getYear();
    }

    // Token se logged-in admin nikalta hai aur verify karta hai ke wo admin hai
    private User resolveLoggedInAdmin(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new SecurityException("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);

        String email;
        try {
            email = jwtUtil.extractEmail(token);
        } catch (RuntimeException e) {
            throw new SecurityException("Invalid or expired session. Please login again.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new SecurityException("User not found"));

        if (!"admin".equalsIgnoreCase(user.getRole())) {
            throw new SecurityException("Only admins can manage members");
        }

        if (user.getSociety() == null) {
            throw new SecurityException("Admin is not linked to any society");
        }

        return user;
    }

    // GET (read-only) list ke liye — admin, sub-admin AUR resident, teeno
    // apni society ki members list dekh sakte hain. Sirf add/edit/delete
    // (resolveLoggedInAdmin) admin-role tak restricted rehta hai.
    private User resolveLoggedInUser(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new SecurityException("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);

        String email;
        try {
            email = jwtUtil.extractEmail(token);
        } catch (RuntimeException e) {
            throw new SecurityException("Invalid or expired session. Please login again.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new SecurityException("User not found"));

        if (user.getSociety() == null) {
            throw new SecurityException("You are not linked to any society");
        }

        return user;
    }

    // Frontend "Sub-Admin" label maps to the DB role "admin" (same permissions
    // as the original society admin — the frontend just calls it Sub-Admin
    // to distinguish promoted members from the society's original admin).
    // Also accepts plain "admin" for backward compatibility / non-UI callers.
    private boolean isAdminRole(String role) {
        return "admin".equalsIgnoreCase(role) || "sub-admin".equalsIgnoreCase(role);
    }

    // Society ka founder wahi user hai jiska email, society.email se match
    // karta hai (registration ke time set hota hai — AuthServiceImpl.registerSociety).
    private boolean isFounder(User user, Society society) {
        return society.getEmail() != null && society.getEmail().equalsIgnoreCase(user.getEmail());
    }

    private MemberResponse toResponse(User u) {
        // Society ka founder (original admin) us user se pehchana jata hai jiska
        // email, society.email se match karta hai (set at registration time —
        // see AuthServiceImpl.registerSociety). Isse founder hamesha "Admin"
        // dikhega, chahe uski row members list me kahin bhi ho. Baaki jinka DB
        // role "admin" hai (promoted members) wo "Sub-Admin" dikhte hain.
        String displayRole;
        if (u.getSociety() != null && isFounder(u, u.getSociety())) {
            displayRole = "Admin";
        } else if ("admin".equalsIgnoreCase(u.getRole())) {
            displayRole = "Sub-Admin";
        } else {
            displayRole = "Resident";
        }
        return new MemberResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                displayRole,
                u.getFlatNumber(),
                formatJoined(u.getJoinedAt()),
                u.getAvatar()
        );
    }

    // ---------------- GET all members of the logged-in user's society ----------------
    // Admin, Sub-Admin, aur Resident — sabko apni society ki members list
    // dikhti hai (read-only). Edit/delete abhi bhi sirf admin role tak hi
    // restricted hai (updateMember / deleteMember me resolveLoggedInAdmin).
    @GetMapping
    public ResponseEntity<?> getMembers(@RequestHeader("Authorization") String authHeader) {
        try {
            User me = resolveLoggedInUser(authHeader);
            Society society = me.getSociety();

            List<MemberResponse> members = userRepository.findBySociety_Id(society.getId())
                    .stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(members);
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    // ---------------- GENERATE ONE-TIME INVITE LINK ----------------
    // "Add Member" modal ab manual form ke bajaye ek shareable link banata
    // hai. Link sirf ek baar use ho sakta hai — signup ke baad InviteToken
    // "used" mark ho jaata hai (dekho AuthServiceImpl.registerViaInvite).
    @PostMapping("/invite-link")
    public ResponseEntity<?> createInviteLink(@RequestHeader("Authorization") String authHeader,
                                              @RequestBody CreateInviteRequest request) {
        try {
            User admin = resolveLoggedInAdmin(authHeader);
            Society society = admin.getSociety();

            boolean wantsSubAdmin = isAdminRole(request.getRole());

            if (wantsSubAdmin) {
                long currentAdmins = userRepository.findBySociety_Id(society.getId())
                        .stream()
                        .filter(u -> "admin".equalsIgnoreCase(u.getRole()) && !isFounder(u, society))
                        .count();
                if (currentAdmins >= 3) {
                    return ResponseEntity.badRequest().body("Only 3 sub-admins are allowed.");
                }
            }

            InviteToken invite = new InviteToken();
            invite.setToken(UUID.randomUUID().toString().replace("-", ""));
            invite.setSociety(society);
            invite.setRole(wantsSubAdmin ? "admin" : "resident");
            invite.setCreatedByEmail(admin.getEmail());
            inviteTokenRepository.save(invite);

            return ResponseEntity.ok(new InviteLinkResponse(invite.getToken(), wantsSubAdmin ? "Sub-Admin" : "Resident"));
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ---------------- ADD a new member ----------------
    @PostMapping
    public ResponseEntity<?> addMember(@RequestHeader("Authorization") String authHeader,
                                       @RequestBody MemberRequest request) {
        try {
            User admin = resolveLoggedInAdmin(authHeader);
            Society society = admin.getSociety();

            if (request.getName() == null || request.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Name is required");
            }
            if (request.getFlatNumber() == null || request.getFlatNumber().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Flat number is required");
            }

            String email = request.getEmail() != null ? request.getEmail().trim() : "";
            if (!email.isEmpty() && userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest().body("Email is already registered");
            }

            String phone = request.getPhone() != null ? request.getPhone().trim() : "";
            if (!phone.isEmpty() && userRepository.findByPhone(phone).isPresent()) {
                return ResponseEntity.badRequest().body("Phone number is already registered");
            }

            User member = new User();
            member.setName(request.getName().trim());
            member.setEmail(email);
            member.setPhone(phone);
            member.setFlatNumber(request.getFlatNumber().trim());
            member.setRole(isAdminRole(request.getRole()) ? "admin" : "resident");
            member.setSociety(society);
            member.setJoinedAt(LocalDate.now());

            // Add Member modal me abhi password field nahi hai, isliye ek default
            // password set kar rahe hain. Frontend jab password field add karega,
            // request.getPassword() use ho jayega automatically.
            String rawPassword = (request.getPassword() != null && !request.getPassword().trim().isEmpty())
                    ? request.getPassword().trim()
                    : "Welcome@123";
            member.setPasswordHash(passwordEncoder.encode(rawPassword));

            userRepository.save(member);

            return ResponseEntity.ok(toResponse(member));
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ---------------- EDIT an existing member ----------------
    @PutMapping("/{id}")
    public ResponseEntity<?> updateMember(@RequestHeader("Authorization") String authHeader,
                                          @PathVariable Long id,
                                          @RequestBody MemberRequest request) {
        try {
            User admin = resolveLoggedInAdmin(authHeader);
            Society society = admin.getSociety();

            User member = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Member not found"));

            if (member.getSociety() == null || !member.getSociety().getId().equals(society.getId())) {
                return ResponseEntity.status(404).body("Member not found in your society");
            }

            if (isFounder(member, society)) {
                return ResponseEntity.status(403).body("The society admin's own account cannot be edited here");
            }

            if ("admin".equalsIgnoreCase(member.getRole()) && !isFounder(admin, society)) {
                return ResponseEntity.status(403).body("Only the society admin can manage sub-admins");
            }

            if (request.getName() != null && !request.getName().trim().isEmpty()) {
                member.setName(request.getName().trim());
            }

            if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
                String newEmail = request.getEmail().trim();
                if (!newEmail.equalsIgnoreCase(member.getEmail())
                        && userRepository.findByEmail(newEmail).isPresent()) {
                    return ResponseEntity.badRequest().body("Email is already registered");
                }
                member.setEmail(newEmail);
            }

            if (request.getPhone() != null) {
                member.setPhone(request.getPhone().trim());
            }

            if (request.getFlatNumber() != null && !request.getFlatNumber().trim().isEmpty()) {
                member.setFlatNumber(request.getFlatNumber().trim());
            }

            if (request.getRole() != null) {
                member.setRole(isAdminRole(request.getRole()) ? "admin" : "resident");
            }

            if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
                member.setPasswordHash(passwordEncoder.encode(request.getPassword().trim()));
            }

            userRepository.save(member);

            return ResponseEntity.ok(toResponse(member));
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ---------------- DELETE a member ----------------
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMember(@RequestHeader("Authorization") String authHeader,
                                          @PathVariable Long id) {
        try {
            User admin = resolveLoggedInAdmin(authHeader);
            Society society = admin.getSociety();

            User member = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Member not found"));

            if (member.getSociety() == null || !member.getSociety().getId().equals(society.getId())) {
                return ResponseEntity.status(404).body("Member not found in your society");
            }

            if (isFounder(member, society)) {
                return ResponseEntity.status(403).body("The society admin's own account cannot be removed");
            }

            if ("admin".equalsIgnoreCase(member.getRole()) && !isFounder(admin, society)) {
                return ResponseEntity.status(403).body("Only the society admin can remove sub-admins");
            }

            userRepository.delete(member);

            return ResponseEntity.ok("Member removed successfully");
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}