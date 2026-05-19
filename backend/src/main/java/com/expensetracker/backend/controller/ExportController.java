package com.expensetracker.backend.controller;

import com.expensetracker.backend.service.ExportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contrôleur gérant l'exportation des données de l'utilisateur.
 * Permet de télécharger l'historique des transactions sous différents formats (CSV, PDF).
 */
@RestController
@RequestMapping("/api/export")
public class ExportController {

    @Autowired
    private ExportService exportService;

    /**
     * Exporte les transactions de l'utilisateur au format CSV.
     * @param authentication Infos d'authentification.
     * @return Réponse contenant le contenu CSV et les en-têtes de téléchargement.
     */
    @GetMapping("/csv")
    public ResponseEntity<String> exportCsv(Authentication authentication) {
        String csvData = exportService.exportTransactionsToCsv(authentication.getName());
        
        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions.csv");
        headers.add(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(csvData);
    }

    /**
     * Exporte un bilan financier complet au format PDF.
     * @param authentication Infos d'authentification.
     * @return Réponse contenant le fichier PDF binaire.
     */
    @GetMapping("/pdf")
    public ResponseEntity<byte[]> exportPdf(Authentication authentication) {
        byte[] pdfData = exportService.exportTransactionsToPdf(authentication.getName());
        
        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=bilan_financier.pdf");
        headers.setContentType(MediaType.APPLICATION_PDF);
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfData);
    }
}
