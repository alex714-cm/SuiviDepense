package com.expensetracker.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Entité représentant un objectif de budget mensuel pour une catégorie donnée.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "app_budget")
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "budget_seq")
    @SequenceGenerator(name = "budget_seq", sequenceName = "budget_sequence", allocationSize = 1)
    private Long id;

    /** Plafond de dépenses à ne pas dépasser */
    @Column(name = "amount_limit", nullable = false)
    private BigDecimal amountLimit;

    /** Mois concerné (1-12) */
    @Column(nullable = false)
    private Integer month;

    /** Année concernée */
    @Column(nullable = false)
    private Integer year;

    /** Catégorie de dépenses visée par ce budget */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /** Utilisateur propriétaire du budget */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}

