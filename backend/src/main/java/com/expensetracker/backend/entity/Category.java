package com.expensetracker.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Entité représentant une catégorie de transaction.
 * Permet de classer les flux financiers par type (Alimentation, Salaire, etc.).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "app_category")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cat_seq")
    @SequenceGenerator(name = "cat_seq", sequenceName = "cat_sequence", allocationSize = 1)
    private Long id;

    /** Nom de la catégorie (ex: "Restaurant") */
    @Column(nullable = false)
    private String name;

    /** Type de flux : "EXPENSE" pour dépense, "INCOME" pour revenu */
    @Column(nullable = false)
    private String type;

    /** Utilisateur ayant créé la catégorie */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Liste des transactions liées à cette catégorie */
    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL)
    private List<Transaction> transactions;

    /** Liste des budgets définis pour cette catégorie */
    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL)
    private List<Budget> budgets;
}
