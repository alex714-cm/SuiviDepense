package com.expensetracker.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Entité représentant un utilisateur du système.
 * Implémente UserDetails pour l'intégration avec Spring Security.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "app_user")
public class User implements UserDetails {

    /** Identifiant unique (Séquence Oracle) */
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "user_seq")
    @SequenceGenerator(name = "user_seq", sequenceName = "user_sequence", allocationSize = 1)
    private Long id;

    /** Nom d'utilisateur unique utilisé pour la connexion */
    @Column(unique = true, nullable = false)
    private String username;

    /** Mot de passe encodé (BCrypt) */
    @Column(nullable = false)
    private String password;

    /** Adresse email unique */
    @Column(unique = true, nullable = false)
    private String email;

    /** Rôle de l'utilisateur (ROLE_USER, ROLE_ADMIN) */
    @Enumerated(EnumType.STRING)
    private Role role;

    /** Genre de l'utilisateur (utilisé pour les statistiques) */
    @Enumerated(EnumType.STRING)
    private Gender gender;

    /** Date et heure de création du compte */
    @Column(nullable = true)
    private java.time.LocalDateTime registrationDate;

    /** Date de dernière activité connue */
    @Column(nullable = true)
    private java.time.LocalDateTime lastActiveAt;

    /** Salaire ou revenu mensuel de base */
    private java.math.BigDecimal salary;
    
    /** Photo de profil (stockée en tant que chaîne Base64 ou URL) */
    @Lob
    @Column(name = "PROFILE_PIC", columnDefinition = "CLOB")
    private String profilePic;

    /**
     * Retourne les permissions/rôles accordés à l'utilisateur.
     */
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(role.name()));
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
