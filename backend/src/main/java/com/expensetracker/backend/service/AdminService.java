package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.CategoryDto;
import com.expensetracker.backend.dto.TransactionDto;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.entity.Role;
import com.expensetracker.backend.entity.Gender;
import com.expensetracker.backend.entity.Transaction;
import com.expensetracker.backend.entity.Category;
import com.expensetracker.backend.repository.UserRepository;
import com.expensetracker.backend.repository.TransactionRepository;
import com.expensetracker.backend.repository.CategoryRepository;
import com.expensetracker.backend.repository.BudgetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service gérant la logique métier pour les fonctionnalités d'administration.
 * Fournit des méthodes pour la recherche globale d'utilisateurs, transactions, catégories,
 * le calcul de statistiques globales et la suppression de comptes.
 */
@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    /**
     * Recherche des utilisateurs par nom ou email avec pagination.
     * @param search Terme de recherche.
     * @param pageable Paramètres de pagination.
     * @return Page d'utilisateurs trouvés.
     */
    public Page<User> searchUsers(String search, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            return userRepository.findByRole(Role.ROLE_USER, pageable);
        }
        return userRepository.searchUsersByRole(search, Role.ROLE_USER, pageable);
    }

    /**
     * Recherche des transactions à travers tous les comptes utilisateurs.
     * @param search Terme de recherche.
     * @param pageable Paramètres de pagination.
     * @return Page de DTO de transactions.
     */
    public Page<TransactionDto> searchTransactions(String search, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            return transactionRepository.findAll(pageable).map(this::mapToDto);
        }
        return transactionRepository.searchAllTransactions(search, pageable).map(this::mapToDto);
    }

    /**
     * Recherche des catégories à travers tous les comptes utilisateurs.
     * @param search Terme de recherche.
     * @param pageable Paramètres de pagination.
     * @return Page de DTO de catégories.
     */
    public Page<CategoryDto> searchCategories(String search, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            return categoryRepository.findAll(pageable).map(this::mapCategoryToDto);
        }
        return categoryRepository.searchAllCategories(search, pageable).map(this::mapCategoryToDto);
    }

    /**
     * Calcule les statistiques globales pour le tableau de bord administrateur.
     * Inclut le total des revenus/dépenses, le solde cumulé, le nombre d'utilisateurs par genre, etc.
     * @return Map contenant les différentes métriques.
     */
    public Map<String, Object> getGlobalStats() {
        Map<String, Object> stats = new HashMap<>();

        // 1. KPIs Financiers
        BigDecimal totalExpenses = transactionRepository.sumAmountByActionType("EXPENSE");
        if (totalExpenses == null) totalExpenses = BigDecimal.ZERO;

        BigDecimal totalIncome = transactionRepository.sumAmountByActionType("INCOME");
        if (totalIncome == null) totalIncome = BigDecimal.ZERO;

        stats.put("totalExpenses", totalExpenses);
        stats.put("totalIncome", totalIncome);
        stats.put("balance", totalIncome.subtract(totalExpenses));
        stats.put("totalUsers", userRepository.countByRole(Role.ROLE_USER));

        // 2. Stats par Genre
        long males = userRepository.countByRoleAndGender(Role.ROLE_USER, Gender.MALE);
        long females = userRepository.countByRoleAndGender(Role.ROLE_USER, Gender.FEMALE);
        stats.put("males", males);
        stats.put("females", females);

        // 3. Répartition des dépenses par catégorie
        List<Object[]> expensesByCatList = transactionRepository.sumAmountByCategoryAndType("EXPENSE");
        Map<String, BigDecimal> expensesByCategory = new HashMap<>();
        for (Object[] obj : expensesByCatList) {
            String categoryName = (String) obj[0];
            BigDecimal amount = (BigDecimal) obj[1];
            if (amount != null) {
                expensesByCategory.put(categoryName, amount);
            }
        }
        stats.put("expensesByCategory", expensesByCategory);

        return stats;
    }

    /**
     * Récupère l'historique complet d'un utilisateur spécifique.
     * @param userId Identifiant de l'utilisateur.
     * @return Liste de DTO de transactions.
     */
    public List<TransactionDto> getUserTransactions(Long userId) {
        return transactionRepository.findByUserIdOrderByDateAsc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Récupère toutes les catégories créées par un utilisateur spécifique.
     * @param userId Identifiant de l'utilisateur.
     * @return Liste de DTO de catégories.
     */
    public List<CategoryDto> getUserCategories(Long userId) {
        return categoryRepository.findByUserId(userId)
                .stream()
                .map(this::mapCategoryToDto)
                .collect(Collectors.toList());
    }

    /**
     * Supprime définitivement un utilisateur et toutes ses données liées (transactions, budgets, catégories).
     * @param userId Identifiant de l'utilisateur à supprimer.
     */
    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        transactionRepository.deleteByUserId(userId);
        budgetRepository.deleteByUserId(userId);
        categoryRepository.deleteByUserId(userId);
        userRepository.delete(user);
    }

    /**
     * Convertit une entité Transaction en DTO pour l'affichage admin.
     */
    private TransactionDto mapToDto(Transaction t) {
        return TransactionDto.builder()
                .id(t.getId())
                .amount(t.getAmount())
                .date(t.getDate())
                .description(t.getDescription())
                .categoryName(t.getCategory().getName())
                .categoryType(t.getCategory().getType())
                .username(t.getUser().getUsername()) // Ajout du nom d'utilisateur pour l'admin
                .build();
    }

    /**
     * Convertit une entité Category en DTO pour l'affichage admin.
     */
    private CategoryDto mapCategoryToDto(Category c) {
        return CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .type(c.getType())
                .username(c.getUser().getUsername()) // Pour que l'admin sache à qui appartient la catégorie
                .build();
    }
}
