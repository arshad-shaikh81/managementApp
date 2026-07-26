package org.managementapp.controller;

import org.managementapp.dto.LoginRequest;
import org.managementapp.dto.LoginResponse;
import org.managementapp.dto.RegisterSocietyRequest;
import org.managementapp.dto.RegisterResidentRequest;
import org.managementapp.dto.RegisterViaInviteRequest;
import org.managementapp.dto.UpdateProfileRequest;
import org.managementapp.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")   // frontend alag origin se call kare toh block na ho
public class AuthController {

    @Autowired
    private AuthService authService;

    // Society Register (Admin bhi isi se banega)
    @PostMapping("/register-society")
    public ResponseEntity<?> registerSociety(@RequestBody RegisterSocietyRequest request) {
        try {
            String message = authService.registerSociety(request);
            return ResponseEntity.ok(message);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Resident Register (existing society me join karega)
    @PostMapping("/register-resident")
    public ResponseEntity<?> registerResident(@RequestBody RegisterResidentRequest request) {
        try {
            String message = authService.registerResident(request);
            return ResponseEntity.ok(message);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Invite link open hote hi signup page ye call karta hai — society ka
    // naam + role dikhane ke liye, aur ye check karne ke liye ke link abhi
    // valid hai ya already used/invalid.
    @GetMapping("/invite-info")
    public ResponseEntity<?> inviteInfo(@RequestParam("token") String token) {
        return ResponseEntity.ok(authService.getInviteInfo(token));
    }

    // Invite link ke through signup complete karna (Resident ya Sub-Admin,
    // dono — role link banate waqt hi fix ho gaya tha).
    @PostMapping("/register-via-invite")
    public ResponseEntity<?> registerViaInvite(@RequestBody RegisterViaInviteRequest request) {
        try {
            String message = authService.registerViaInvite(request);
            return ResponseEntity.ok(message);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Login (Admin + Resident dono)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            LoginResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Logged-in user ka real data (naam, email, phone, flat, society) - profile page ke liye
    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body("Missing or invalid Authorization header");
            }
            String token = authHeader.substring(7); // "Bearer " ke baad ka part
            return ResponseEntity.ok(authService.getProfile(token));
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    // Profile update (naam, flat number, address) - "Save changes" button isko call karega
    @PutMapping("/me")
    public ResponseEntity<?> updateMe(@RequestHeader("Authorization") String authHeader,
                                      @RequestBody UpdateProfileRequest request) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body("Missing or invalid Authorization header");
            }
            String token = authHeader.substring(7);
            return ResponseEntity.ok(authService.updateProfile(token, request));
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }
}