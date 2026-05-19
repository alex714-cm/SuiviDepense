package com.expensetracker.backend.controller;

import com.expensetracker.backend.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Contrôleur pour la génération de rapports et l'analyse des tendances financières.
 */
@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    /**
     * Récupère les tendances de dépenses et de revenus sur une période donnée.
     * @param months Nombre de mois à analyser (par défaut 6).
     * @param authentication Infos d'authentification.
     * @return Données formatées pour les graphiques de tendances.
     */
    @GetMapping("/trends")
    public ResponseEntity<Map<String, Object>> getTrends(
            @RequestParam(defaultValue = "6") int months,
            Authentication authentication) {
        return ResponseEntity.ok(reportService.getTrends(authentication.getName(), months));
    }
}
