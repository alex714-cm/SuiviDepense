package com.expensetracker.backend.controller;

import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

/**
 * Contrôleur pour la gestion des informations spécifiques à l'utilisateur.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    /**
     * Met à jour le salaire mensuel de l'utilisateur.
     * @param payload Map contenant le nouveau montant du salaire.
     * @param authentication Infos d'authentification.
     * @return Message de confirmation et nouvelle valeur.
     */
    @PutMapping("/salary")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> updateSalary(@RequestBody Map<String, BigDecimal> payload, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        BigDecimal newSalary = payload.get("salary");
        user.setSalary(newSalary);
        userRepository.saveAndFlush(user);
        
        return ResponseEntity.ok(Map.of("message", "Salaire mis à jour", "salary", newSalary));
    }
}
