package com.expensetracker.backend.controller;

import com.expensetracker.backend.dto.CategoryDto;
import com.expensetracker.backend.service.CategoryService;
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
 * Contrôleur pour la gestion des catégories de transactions personnalisées par l'utilisateur.
 * Permet de créer, lister, modifier et supprimer des catégories (ex: Alimentation, Loisirs, etc.).
 */
@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    /**
     * Récupère la liste paginée des catégories appartenant à l'utilisateur.
     * @param page Numéro de la page.
     * @param size Taille de la page.
     * @param authentication Infos d'authentification.
     * @return Page de catégories.
     */
    @GetMapping
    public ResponseEntity<Page<CategoryDto>> getCategories(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        return ResponseEntity.ok(categoryService.getUserCategories(authentication.getName(), pageable));
    }

    /**
     * Récupère toutes les catégories de l'utilisateur sans pagination.
     * @param authentication Infos d'authentification.
     * @return Liste de toutes les catégories.
     */
    @GetMapping("/all")
    public ResponseEntity<List<CategoryDto>> getAllCategories(Authentication authentication) {
        return ResponseEntity.ok(categoryService.getAllUserCategories(authentication.getName()));
    }

    /**
     * Crée une nouvelle catégorie de dépenses.
     * @param dto Informations de la catégorie (nom, icône, couleur).
     * @param authentication Infos d'authentification.
     * @return La catégorie créée.
     */
    @PostMapping
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryDto dto, Authentication authentication) {
        return ResponseEntity.ok(categoryService.createCategory(authentication.getName(), dto));
    }

    /**
     * Met à jour une catégorie existante.
     * @param id Identifiant de la catégorie.
     * @param dto Nouvelles informations.
     * @param authentication Infos d'authentification.
     * @return La catégorie mise à jour.
     */
    @PutMapping("/{id}")
    public ResponseEntity<CategoryDto> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryDto dto, Authentication authentication) {
        return ResponseEntity.ok(categoryService.updateCategory(id, authentication.getName(), dto));
    }

    /**
     * Supprime une catégorie.
     * @param id Identifiant de la catégorie à supprimer.
     * @param authentication Infos d'authentification.
     * @return Message de succès.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id, Authentication authentication) {
        categoryService.deleteCategory(id, authentication.getName());
        return ResponseEntity.ok("Catégorie supprimée avec succès");
    }
}
