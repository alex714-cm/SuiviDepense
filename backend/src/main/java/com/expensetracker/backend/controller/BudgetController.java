package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.BudgetAlertDto;
import com.expensetracker.backend.dto.BudgetDto;
import com.expensetracker.backend.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Contrôleur pour la gestion des budgets mensuels par catégorie.
 * Permet aux utilisateurs de définir des limites de dépenses et de recevoir des alertes.
 */
@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    @Autowired
    private BudgetService budgetService;

    /**
     * Récupère la liste paginée des budgets de l'utilisateur.
     * @param month Mois optionnel pour filtrer.
     * @param year Année optionnelle pour filtrer.
     * @param page Numéro de la page.
     * @param size Taille de la page.
     * @param authentication Infos d'authentification.
     * @return Page de budgets.
     */
    @GetMapping
    public ResponseEntity<Page<BudgetDto>> getBudgets(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("year").descending().and(Sort.by("month").descending()));
        return ResponseEntity.ok(budgetService.getUserBudgets(authentication.getName(), month, year, pageable));
    }

    /**
     * Récupère tous les budgets de l'utilisateur (sans pagination).
     * @param month Mois optionnel.
     * @param year Année optionnelle.
     * @param authentication Infos d'authentification.
     * @return Liste de budgets.
     */
    @GetMapping("/all")
    public ResponseEntity<List<BudgetDto>> getAllBudgets(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            Authentication authentication) {
        return ResponseEntity.ok(budgetService.getAllUserBudgets(authentication.getName(), month, year));
    }

    /**
     * Définit un nouveau budget pour une catégorie donnée.
     * @param dto Informations du budget.
     * @param authentication Infos d'authentification.
     * @return Le budget créé.
     */
    @PostMapping
    public ResponseEntity<BudgetDto> setBudget(@Valid @RequestBody BudgetDto dto, Authentication authentication) {
        return ResponseEntity.ok(budgetService.setBudget(authentication.getName(), dto));
    }

    /**
     * Met à jour un budget existant.
     * @param id Identifiant du budget.
     * @param dto Nouvelles informations du budget.
     * @param authentication Infos d'authentification.
     * @return Le budget mis à jour.
     */
    @PutMapping("/{id}")
    public ResponseEntity<BudgetDto> updateBudget(@PathVariable Long id, @Valid @RequestBody BudgetDto dto, Authentication authentication) {
        return ResponseEntity.ok(budgetService.updateBudget(id, authentication.getName(), dto));
    }

    /**
     * Supprime un budget.
     * @param id Identifiant du budget.
     * @param authentication Infos d'authentification.
     * @return Message de succès.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBudget(@PathVariable Long id, Authentication authentication) {
        budgetService.deleteBudget(id, authentication.getName());
        return ResponseEntity.ok("Budget supprimé avec succès");
    }

    /**
     * Récupère les alertes de budget (dépassements ou seuils critiques) pour un mois donné.
     * @param month Mois.
     * @param year Année.
     * @param authentication Infos d'authentification.
     * @return Liste d'alertes de budget.
     */
    @GetMapping("/alerts")
    public ResponseEntity<List<BudgetAlertDto>> getBudgetAlerts(
            @RequestParam int month,
            @RequestParam int year,
            Authentication authentication) {
        return ResponseEntity.ok(budgetService.checkBudgetAlerts(authentication.getName(), month, year));
    }
}
