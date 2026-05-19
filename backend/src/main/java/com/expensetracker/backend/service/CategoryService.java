package com.expensetracker.backend.service;

import com.expensetracker.backend.dto.CategoryDto;
import com.expensetracker.backend.entity.Category;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.CategoryRepository;
import com.expensetracker.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service gérant la logique métier pour les catégories de transactions.
 */
@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Récupère les catégories d'un utilisateur avec pagination.
     * @param username Nom de l'utilisateur.
     * @param pageable Paramètres de pagination.
     * @return Page de DTO de catégories.
     */
    public Page<CategoryDto> getUserCategories(String username, Pageable pageable) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return categoryRepository.findByUserId(user.getId(), pageable)
                .map(this::mapToDto);
    }

    /**
     * Récupère toutes les catégories d'un utilisateur sans pagination.
     * @param username Nom de l'utilisateur.
     * @return Liste de DTO de catégories.
     */
    public List<CategoryDto> getAllUserCategories(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return categoryRepository.findByUserId(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Crée une nouvelle catégorie pour un utilisateur.
     * @param username Nom de l'utilisateur propriétaire.
     * @param dto Informations de la catégorie.
     * @return La catégorie créée en tant que DTO.
     */
    public CategoryDto createCategory(String username, CategoryDto dto) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Category category = Category.builder()
                .name(dto.getName())
                .type(dto.getType())
                .user(user)
                .build();
        Category saved = categoryRepository.save(category);
        return mapToDto(saved);
    }

    /**
     * Met à jour une catégorie existante.
     * @param id Identifiant de la catégorie.
     * @param username Nom de l'utilisateur (pour vérification des droits).
     * @param dto Nouvelles informations.
     * @return DTO de la catégorie mise à jour.
     */
    public CategoryDto updateCategory(Long id, String username, CategoryDto dto) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Category category = categoryRepository.findById(id).orElseThrow();
        if (!category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        category.setName(dto.getName());
        category.setType(dto.getType());
        return mapToDto(categoryRepository.save(category));
    }

    /**
     * Supprime une catégorie appartenant à un utilisateur.
     * @param id Identifiant de la catégorie.
     * @param username Nom de l'utilisateur.
     */
    public void deleteCategory(Long id, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Category category = categoryRepository.findById(id).orElseThrow();
        if (!category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        categoryRepository.delete(category);
    }

    /**
     * Mappe une entité Category vers un DTO.
     */
    private CategoryDto mapToDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .type(category.getType())
                .build();
    }
}
