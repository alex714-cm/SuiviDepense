package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.BudgetAlertDto;
import com.expensetracker.backend.dto.BudgetDto;
import com.expensetracker.backend.entity.Budget;
import com.expensetracker.backend.entity.Category;
import com.expensetracker.backend.entity.Transaction;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.BudgetRepository;
import com.expensetracker.backend.repository.CategoryRepository;
import com.expensetracker.backend.repository.TransactionRepository;
import com.expensetracker.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service gérant la logique métier des budgets.
 * Permet de définir des plafonds de dépenses par catégorie et de calculer le suivi de consommation.
 */
@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    /**
     * Récupère les budgets d'un utilisateur avec pagination.
     * @param username Nom de l'utilisateur.
     * @param month Mois optionnel.
     * @param year Année optionnelle.
     * @param pageable Paramètres de pagination.
     * @return Page de budgets.
     */
    public Page<BudgetDto> getUserBudgets(String username, Integer month, Integer year, Pageable pageable) {
        User user = userRepository.findByUsername(username).orElseThrow();
        if (month != null && year != null) {
            return budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year, pageable)
                    .map(this::mapToDto);
        }
        return budgetRepository.findByUserId(user.getId(), pageable)
                .map(this::mapToDto);
    }

    /**
     * Récupère tous les budgets d'un utilisateur sans pagination.
     * @param username Nom de l'utilisateur.
     * @param month Mois.
     * @param year Année.
     * @return Liste de budgets.
     */
    public List<BudgetDto> getAllUserBudgets(String username, Integer month, Integer year) {
        User user = userRepository.findByUsername(username).orElseThrow();
        if (month != null && year != null) {
            return budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year).stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        }
        return budgetRepository.findByUserId(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Définit ou met à jour un budget pour une catégorie et une période donnée.
     * @param username Propriétaire du budget.
     * @param dto Données du budget.
     * @return Le budget sauvegardé.
     */
    public BudgetDto setBudget(String username, BudgetDto dto) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (!category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized category access");
        }

        Optional<Budget> existing = budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
                user.getId(), category.getId(), dto.getMonth(), dto.getYear());

        Budget budget;
        if (existing.isPresent()) {
            budget = existing.get();
            budget.setAmountLimit(dto.getAmountLimit());
        } else {
            budget = Budget.builder()
                    .amountLimit(dto.getAmountLimit())
                    .month(dto.getMonth())
                    .year(dto.getYear())
                    .category(category)
                    .user(user)
                    .build();
        }

        Budget saved = budgetRepository.save(budget);
        return mapToDto(saved);
    }

    /**
     * Modifie un budget existant par son ID.
     * @param id Identifiant du budget.
     * @param username Nom de l'utilisateur (pour vérification).
     * @param dto Nouvelles données.
     * @return Budget mis à jour.
     */
    public BudgetDto updateBudget(Long id, String username, BudgetDto dto) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Budget budget = budgetRepository.findById(id).orElseThrow();
        if (!budget.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        budget.setAmountLimit(dto.getAmountLimit());
        budget.setMonth(dto.getMonth());
        budget.setYear(dto.getYear());
        budget.setCategory(category);
        return mapToDto(budgetRepository.save(budget));
    }

    /**
     * Supprime un budget.
     * @param id Identifiant du budget.
     * @param username Propriétaire.
     */
    public void deleteBudget(Long id, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Budget budget = budgetRepository.findById(id).orElseThrow();
        if (!budget.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        budgetRepository.delete(budget);
    }

    /**
     * Vérifie l'état des budgets pour un mois donné et génère des alertes de consommation.
     * Calcule également une projection des dépenses à la fin du mois basée sur le rythme actuel.
     * @param username Nom de l'utilisateur.
     * @param month Mois.
     * @param year Année.
     * @return Liste d'alertes détaillées par catégorie.
     */
    public List<BudgetAlertDto> checkBudgetAlerts(String username, int month, int year) {
        User user = userRepository.findByUsername(username).orElseThrow();
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year);

        List<BudgetAlertDto> alerts = new ArrayList<>();

        for (Budget budget : budgets) {
            List<Transaction> transactions = transactionRepository.findByCategoryId(budget.getCategory().getId());
            BigDecimal totalSpent = transactions.stream()
                    .filter(t -> t.getDate().getMonthValue() == month && t.getDate().getYear() == year)
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            boolean exceeded = totalSpent.compareTo(budget.getAmountLimit()) > 0;

            BigDecimal predictedSpent = totalSpent;
            java.time.LocalDate now = java.time.LocalDate.now();
            if (now.getMonthValue() == month && now.getYear() == year) {
                int currentDay = now.getDayOfMonth();
                int totalDays = now.lengthOfMonth();
                if (currentDay > 0) {
                    predictedSpent = totalSpent.divide(new BigDecimal(currentDay), 4, java.math.RoundingMode.HALF_UP)
                                               .multiply(new BigDecimal(totalDays));
                }
            }

            alerts.add(BudgetAlertDto.builder()
                    .categoryId(budget.getCategory().getId())
                    .categoryName(budget.getCategory().getName())
                    .budgetLimit(budget.getAmountLimit())
                    .currentSpent(totalSpent)
                    .predictedSpent(predictedSpent)
                    .exceeded(exceeded)
                    .build());
        }

        return alerts;
    }

    /**
     * Convertit une entité Budget en DTO.
     */
    private BudgetDto mapToDto(Budget budget) {
        return BudgetDto.builder()
                .id(budget.getId())
                .amountLimit(budget.getAmountLimit())
                .month(budget.getMonth())
                .year(budget.getYear())
                .categoryId(budget.getCategory().getId())
                .categoryName(budget.getCategory().getName())
                .build();
    }
}
