package com.expensetracker.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Entité représentant un mouvement financier (Revenu ou Dépense).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "app_transaction")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "trans_seq")
    @SequenceGenerator(name = "trans_seq", sequenceName = "trans_sequence", allocationSize = 1)
    private Long id;

    /** Montant de la transaction */
    @Column(nullable = false)
    private BigDecimal amount;

    /** Date à laquelle la transaction a eu lieu */
    @Column(name = "transaction_date", nullable = false)
    private LocalDate date;

    /** Description optionnelle (ex: "Courses hebdomadaires") */
    private String description;

    /** Catégorie associée (permet de savoir si c'est une dépense ou un revenu via le type de catégorie) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /** Utilisateur propriétaire de la transaction */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}