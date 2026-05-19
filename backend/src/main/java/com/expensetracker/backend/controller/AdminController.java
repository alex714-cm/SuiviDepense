package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.CategoryDto;
import com.expensetracker.backend.dto.TransactionDto;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Contrôleur pour les opérations administratives.
 * Fournit des points de terminaison pour la gestion des utilisateurs, des transactions et des catégories au niveau global.
 * Accès restreint aux utilisateurs ayant le rôle 'ADMIN'.
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminService adminService;

    /**
     * Récupère la liste paginée de tous les utilisateurs, avec possibilité de recherche.
     * @param search Terme de recherche optionnel (nom ou email).
     * @param page Numéro de la page (0 par défaut).
     * @param size Nombre d'éléments par page (10 par défaut).
     * @return Une page d'utilisateurs.
     */
    @GetMapping("/users")
    public ResponseEntity<Page<User>> getAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return ResponseEntity.ok(adminService.searchUsers(search, pageable));
    }

    /**
     * Récupère les statistiques globales de l'application (nombre total d'utilisateurs, transactions, etc.).
     * @return Une carte contenant les statistiques.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getGlobalStats() {
        return ResponseEntity.ok(adminService.getGlobalStats());
    }

    /**
     * Récupère la liste paginée de toutes les transactions du système.
     * @param search Terme de recherche optionnel.
     * @param page Numéro de la page.
     * @param size Taille de la page.
     * @return Une page de DTO de transactions.
     */
    @GetMapping("/transactions")
    public ResponseEntity<Page<TransactionDto>> getAllTransactions(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("date").descending());
        return ResponseEntity.ok(adminService.searchTransactions(search, pageable));
    }

    /**
     * Récupère la liste paginée de toutes les catégories créées par les utilisateurs.
     * @param search Terme de recherche optionnel.
     * @param page Numéro de la page.
     * @param size Taille de la page.
     * @return Une page de DTO de catégories.
     */
    @GetMapping("/categories")
    public ResponseEntity<Page<CategoryDto>> getAllCategories(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return ResponseEntity.ok(adminService.searchCategories(search, pageable));
    }

    /**
     * Récupère toutes les transactions d'un utilisateur spécifique.
     * @param id Identifiant de l'utilisateur.
     * @return Liste des transactions de l'utilisateur.
     */
    @GetMapping("/users/{id}/transactions")
    public ResponseEntity<List<TransactionDto>> getUserTransactions(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getUserTransactions(id));
    }

    /**
     * Récupère toutes les catégories d'un utilisateur spécifique.
     * @param id Identifiant de l'utilisateur.
     * @return Liste des catégories de l'utilisateur.
     */
    @GetMapping("/users/{id}/categories")
    public ResponseEntity<List<CategoryDto>> getUserCategories(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getUserCategories(id));
    }

    /**
     * Supprime un utilisateur du système.
     * @param id Identifiant de l'utilisateur à supprimer.
     * @return Message de confirmation.
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok("User deleted successfully");
    }
}
