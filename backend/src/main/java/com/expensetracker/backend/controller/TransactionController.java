package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.TransactionDto;
import com.expensetracker.backend.service.TransactionService;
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
 * Contrôleur principal pour la gestion des transactions (revenus et dépenses).
 * Permet aux utilisateurs de saisir, consulter, modifier et supprimer leurs mouvements financiers.
 */
@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    /**
     * Récupère la liste paginée des transactions de l'utilisateur, avec filtrage optionnel par date.
     * @param month Mois (1-12) optionnel.
     * @param year Année optionnelle.
     * @param page Numéro de la page.
     * @param size Taille de la page.
     * @param authentication Infos d'authentification.
     * @return Page de transactions.
     */
    @GetMapping
    public ResponseEntity<Page<TransactionDto>> getTransactions(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("date").ascending());
        return ResponseEntity.ok(transactionService.getUserTransactions(authentication.getName(), month, year, query, pageable));
    }

    /**
     * Récupère toutes les transactions de l'utilisateur sans pagination.
     * @param month Mois optionnel.
     * @param year Année optionnelle.
     * @param authentication Infos d'authentification.
     * @return Liste de toutes les transactions filtrées.
     */
    @GetMapping("/all")
    public ResponseEntity<List<TransactionDto>> getAllTransactions(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            Authentication authentication) {
        return ResponseEntity.ok(transactionService.getAllUserTransactions(authentication.getName(), month, year));
    }

    /**
     * Enregistre une nouvelle transaction.
     * @param dto Informations de la transaction (montant, type, catégorie, date).
     * @param authentication Infos d'authentification.
     * @return La transaction créée.
     */
    @PostMapping
    public ResponseEntity<TransactionDto> createTransaction(@Valid @RequestBody TransactionDto dto, Authentication authentication) {
        return ResponseEntity.ok(transactionService.createTransaction(authentication.getName(), dto));
    }

    /**
     * Met à jour une transaction existante.
     * @param id Identifiant de la transaction.
     * @param dto Nouvelles informations.
     * @param authentication Infos d'authentification.
     * @return La transaction mise à jour.
     */
    @PutMapping("/{id}")
    public ResponseEntity<TransactionDto> updateTransaction(@PathVariable Long id, @Valid @RequestBody TransactionDto dto, Authentication authentication) {
        return ResponseEntity.ok(transactionService.updateTransaction(id, authentication.getName(), dto));
    }

    /**
     * Supprime une transaction.
     * @param id Identifiant de la transaction à supprimer.
     * @param authentication Infos d'authentification.
     * @return Message de succès.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTransaction(@PathVariable Long id, Authentication authentication) {
        transactionService.deleteTransaction(id, authentication.getName());
        return ResponseEntity.ok("Transaction supprimée avec succès");
    }
}
