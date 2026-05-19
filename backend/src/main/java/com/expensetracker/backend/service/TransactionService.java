package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.TransactionDto;
import com.expensetracker.backend.entity.Category;
import com.expensetracker.backend.entity.Transaction;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.CategoryRepository;
import com.expensetracker.backend.repository.TransactionRepository;
import com.expensetracker.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service gérant la logique métier des transactions financières.
 * Permet la création, modification, suppression et récupération filtrée des revenus et dépenses.
 */
@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Récupère les transactions d'un utilisateur avec pagination et filtrage temporel optionnel.
     * @param username Nom de l'utilisateur.
     * @param month Mois (1-12) optionnel.
     * @param year Année optionnelle.
     * @param pageable Paramètres de pagination.
     * @return Page de DTO de transactions.
     */
    public Page<TransactionDto> getUserTransactions(String username, Integer month, Integer year, String query, Pageable pageable) {
        User user = userRepository.findByUsername(username).orElseThrow();
        
        if (query != null && !query.isEmpty()) {
            return transactionRepository.searchByUserIdAndQuery(user.getId(), query, pageable)
                    .map(this::mapToDto);
        }
        
        if (month != null && year != null) {
            java.time.LocalDate startDate = java.time.LocalDate.of(year, month, 1);
            java.time.LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
            return transactionRepository.findByUserIdAndDateBetween(user.getId(), startDate, endDate, pageable)
                    .map(this::mapToDto);
        }
        return transactionRepository.findByUserId(user.getId(), pageable)
                .map(this::mapToDto);
    }

    /**
     * Récupère toutes les transactions d'un utilisateur sans pagination.
     * @param username Nom de l'utilisateur.
     * @param month Mois.
     * @param year Année.
     * @return Liste ordonnée de DTO de transactions.
     */
    public List<TransactionDto> getAllUserTransactions(String username, Integer month, Integer year) {
        User user = userRepository.findByUsername(username).orElseThrow();
        if (month != null && year != null) {
            java.time.LocalDate startDate = java.time.LocalDate.of(year, month, 1);
            java.time.LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
            return transactionRepository.findByUserIdAndDateBetweenOrderByDateAsc(user.getId(), startDate, endDate).stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        }
        return transactionRepository.findByUserIdOrderByDateAsc(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Crée une nouvelle transaction après avoir vérifié les droits sur la catégorie.
     * @param username Propriétaire.
     * @param dto Données de la transaction.
     * @return DTO de la transaction sauvegardée.
     */
    public TransactionDto createTransaction(String username, TransactionDto dto) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        if (!category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized category access");
        }

        Transaction transaction = Transaction.builder()
                .amount(dto.getAmount())
                .date(dto.getDate())
                .description(dto.getDescription())
                .category(category)
                .user(user)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        return mapToDto(saved);
    }

    /**
     * Met à jour une transaction existante.
     * @param id Identifiant.
     * @param username Nom de l'utilisateur (pour vérification).
     * @param dto Nouvelles données.
     * @return Transaction mise à jour.
     */
    public TransactionDto updateTransaction(Long id, String username, TransactionDto dto) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Transaction transaction = transactionRepository.findById(id).orElseThrow();
        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        if (!category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized category access");
        }
        transaction.setAmount(dto.getAmount());
        transaction.setDate(dto.getDate());
        transaction.setDescription(dto.getDescription());
        transaction.setCategory(category);
        return mapToDto(transactionRepository.save(transaction));
    }

    /**
     * Supprime une transaction.
     * @param id Identifiant de la transaction.
     * @param username Nom de l'utilisateur.
     */
    public void deleteTransaction(Long id, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Transaction transaction = transactionRepository.findById(id).orElseThrow();
        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        transactionRepository.delete(transaction);
    }

    /**
     * Convertit une entité Transaction en DTO.
     */
    private TransactionDto mapToDto(Transaction transaction) {
        return TransactionDto.builder()
                .id(transaction.getId())
                .amount(transaction.getAmount())
                .date(transaction.getDate())
                .description(transaction.getDescription())
                .categoryId(transaction.getCategory().getId())
                .categoryName(transaction.getCategory().getName())
                .categoryType(transaction.getCategory().getType())
                .build();
    }
}
