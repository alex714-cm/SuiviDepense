package com.expensetracker.backend.repository;

import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.entity.Role;
import com.expensetracker.backend.entity.Gender;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByUsernameIgnoreCase(String username);
    
    @Query("SELECT u FROM User u WHERE LOWER(u.username) = LOWER(:login) OR LOWER(u.email) = LOWER(:login)")
    Optional<User> findByUsernameOrEmailIgnoreCase(@Param("login") String login);

    boolean existsByUsername(String username);
    boolean existsByEmail(String email);

    Page<User> findByRole(Role role, Pageable pageable);
    List<User> findAllByRole(Role role);
    long countByRole(Role role);
    long countByRoleAndGender(Role role, Gender gender);

    @Query("SELECT u FROM User u WHERE u.role = :role AND (LOWER(u.username) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<User> searchUsersByRole(@Param("search") String search, @Param("role") Role role, Pageable pageable);
}
