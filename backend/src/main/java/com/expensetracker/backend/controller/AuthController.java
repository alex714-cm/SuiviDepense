package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.AuthResponse;
import com.expensetracker.backend.dto.LoginRequest;
import com.expensetracker.backend.dto.RegisterRequest;
import com.expensetracker.backend.entity.Role;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.UserRepository;
import com.expensetracker.backend.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Contrôleur gérant l'authentification des utilisateurs et la gestion de leur profil.
 * Inclut l'inscription, la connexion, et la mise à jour des informations personnelles.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * Récupère les informations de l'utilisateur actuellement connecté.
     * @param authentication Objet d'authentification Spring Security.
     * @return Informations de profil de l'utilisateur (username, email, role, etc.).
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body("Non authentifié");
        }
        String username = authentication.getName();
        User user = userRepository.findByUsernameIgnoreCase(username).orElseThrow();
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());
        response.put("salary", user.getSalary() != null ? user.getSalary() : java.math.BigDecimal.ZERO);
        response.put("profilePic", user.getProfilePic() != null ? user.getProfilePic() : "");
        
        return ResponseEntity.ok(response);
    }

    /**
     * Enregistre un nouvel utilisateur dans le système.
     * @param request DTO contenant les informations d'inscription.
     * @return Message de succès ou d'erreur si l'utilisateur existe déjà.
     */
    @PostMapping("/register")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body("Error: Email is already in use!");
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .role(Role.ROLE_USER)
                .gender(request.getGender())
                .registrationDate(java.time.LocalDateTime.now())
                .salary(request.getSalary())
                .profilePic(request.getProfilePic())
                .build();

        System.out.println("Inscription de " + user.getUsername() + " avec photo : " + (user.getProfilePic() != null ? user.getProfilePic().length() + " chars" : "null"));
        userRepository.saveAndFlush(user);

        return ResponseEntity.ok("User registered successfully!");
    }

    /**
     * Authentifie un utilisateur et génère un jeton JWT.
     * @param request DTO contenant le login et le mot de passe.
     * @return Réponse contenant le JWT et les infos utilisateur de base.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String jwt = jwtUtil.generateToken(userDetails);

            User user = userRepository.findByUsernameIgnoreCase(userDetails.getUsername()).orElseThrow();

            return ResponseEntity.ok(new AuthResponse(jwt, user.getUsername(), user.getEmail(), user.getRole().name(), user.getSalary(), user.getProfilePic()));
        } catch (Exception e) {
            System.out.println("ERREUR LOGIN : " + e.getMessage());
            return ResponseEntity.status(401).body("Erreur : " + e.getMessage());
        }
    }

    /**
     * Met à jour le salaire mensuel de l'utilisateur connecté.
     * @param payload Map contenant la nouvelle valeur du salaire.
     * @param authentication Infos d'authentification.
     * @return Message de succès et nouveau salaire.
     */
    @PutMapping("/salary")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> updateSalary(@RequestBody Map<String, BigDecimal> payload, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        BigDecimal newSalary = payload.get("salary");
        user.setSalary(newSalary);
        userRepository.saveAndFlush(user);
        
        return ResponseEntity.ok(Map.of("message", "Salaire mis à jour", "salary", newSalary));
    }

    /**
     * Met à jour les informations de base du profil (username, email, genre, photo).
     * @param payload Map contenant les champs à modifier.
     * @param authentication Infos d'authentification.
     * @return Message de succès.
     */
    @PutMapping("/profile")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> payload, Authentication authentication) {
        String currentUsername = authentication.getName();
        User user = userRepository.findByUsernameIgnoreCase(currentUsername).orElseThrow();

        if (payload.containsKey("username")) user.setUsername(payload.get("username"));
        if (payload.containsKey("email")) user.setEmail(payload.get("email"));
        if (payload.containsKey("gender")) {
            user.setGender(com.expensetracker.backend.entity.Gender.valueOf(payload.get("gender")));
        }

        if (payload.containsKey("profilePic")) {
            user.setProfilePic(payload.get("profilePic"));
        }

        userRepository.saveAndFlush(user);
        return ResponseEntity.ok(Map.of("message", "Profil mis à jour", "profilePic", user.getProfilePic() != null ? user.getProfilePic() : ""));
    }

    /**
     * Met à jour spécifiquement la photo de profil (en Base64 ou URL).
     */
    @PutMapping("/profile-pic")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> updateProfilePicPut(@RequestBody Map<String, String> payload, Authentication authentication) {
        return handleProfilePicUpdate(payload, authentication);
    }

    @PostMapping("/profile-pic")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> updateProfilePicPost(@RequestBody Map<String, String> payload, Authentication authentication) {
        return handleProfilePicUpdate(payload, authentication);
    }

    private ResponseEntity<?> handleProfilePicUpdate(Map<String, String> payload, Authentication authentication) {
        String currentUsername = authentication.getName();
        User user = userRepository.findByUsernameIgnoreCase(currentUsername).orElseThrow();

        if (payload.containsKey("profilePic")) {
            user.setProfilePic(payload.get("profilePic"));
            userRepository.saveAndFlush(user);
            return ResponseEntity.ok(Map.of(
                "message", "Photo de profil mise à jour", 
                "profilePic", user.getProfilePic() != null ? user.getProfilePic() : ""
            ));
        }
        return ResponseEntity.badRequest().body("Erreur : Aucune photo fournie");
    }

    /**
     * Change le mot de passe de l'utilisateur connecté.
     * @param payload Map contenant le nouveau mot de passe.
     * @param authentication Infos d'authentification.
     * @return Message de succès.
     */
    @PutMapping("/password")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> payload, Authentication authentication) {
        String currentUsername = authentication.getName();
        User user = userRepository.findByUsernameIgnoreCase(currentUsername).orElseThrow();

        String newPassword = payload.get("newPassword");

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.saveAndFlush(user);
        return ResponseEntity.ok(Map.of("message", "Mot de passe changé avec succès"));
    }

    /**
     * Déconnecte l'utilisateur et met à jour son statut "En ligne" à "Hors ligne" immédiatement.
     * @param authentication Infos d'authentification.
     * @return Message de succès.
     */
    @PostMapping("/logout")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> logout(Authentication authentication) {
        if (authentication != null) {
            userRepository.findByUsernameIgnoreCase(authentication.getName()).ifPresent(user -> {
                // On recule la date de dernière activité pour qu'il soit considéré hors ligne (seuil de 5 min)
                user.setLastActiveAt(java.time.LocalDateTime.now().minusMinutes(10));
                userRepository.saveAndFlush(user);
            });
        }
        return ResponseEntity.ok(Map.of("message", "Déconnecté avec succès"));
    }
}
