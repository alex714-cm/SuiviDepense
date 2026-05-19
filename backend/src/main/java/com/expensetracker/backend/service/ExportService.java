package com.expensetracker.backend.service;

import com.expensetracker.backend.entity.Transaction;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.TransactionRepository;
import com.expensetracker.backend.repository.UserRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Service gérant la génération de rapports exportables.
 * Fournit des outils pour transformer les données de transactions en fichiers CSV (texte brut)
 * ou PDF (mise en page structurée avec tableaux et récapitulatifs).
 */
@Service
public class ExportService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Génère une chaîne de caractères au format CSV contenant toutes les transactions d'un utilisateur.
     * @param username Nom de l'utilisateur.
     * @return Contenu CSV avec en-têtes (Date, Description, Categorie, Type, Montant).
     */
    public String exportTransactionsToCsv(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        java.time.LocalDate now = java.time.LocalDate.now();
        int currentMonth = now.getMonthValue();
        int currentYear = now.getYear();

        List<Transaction> transactions = transactionRepository.findByUserIdOrderByDateAsc(user.getId())
                .stream()
                .filter(t -> t.getDate().getMonthValue() == currentMonth && t.getDate().getYear() == currentYear)
                .collect(java.util.stream.Collectors.toList());

        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String monthName = now.format(java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", java.util.Locale.FRENCH));

        // En-tête du Bilan
        printWriter.println("BILAN FINANCIER MENSUEL - " + monthName.toUpperCase());
        printWriter.println("Client," + user.getUsername());
        printWriter.println("Email," + user.getEmail());
        printWriter.println("Date du rapport," + now.format(formatter));
        printWriter.println(); // Ligne vide

        // En-tête des colonnes
        printWriter.println("Date,Description,Categorie,Montant (DH)");

        BigDecimal totalExpense = BigDecimal.ZERO;
        BigDecimal totalIncome = BigDecimal.ZERO;

        for (Transaction t : transactions) {
            String date = t.getDate().format(formatter);
            String description = t.getDescription() != null ? t.getDescription().replace(",", " ") : "-";
            String category = t.getCategory().getName();
            
            String amountStr;
            if ("EXPENSE".equals(t.getCategory().getType())) {
                amountStr = "-" + t.getAmount().toString();
                totalExpense = totalExpense.add(t.getAmount());
            } else {
                amountStr = "+" + t.getAmount().toString();
                totalIncome = totalIncome.add(t.getAmount());
            }

            printWriter.printf("%s,%s,%s,%s\n", date, description, category, amountStr);
        }

        // Section Résumé (Le Bilan)
        printWriter.println(); // Ligne vide
        printWriter.println("RÉSUMÉ FINANCIER");
        
        BigDecimal salary = user.getSalary() != null ? user.getSalary() : BigDecimal.ZERO;
        BigDecimal reste = salary.add(totalIncome).subtract(totalExpense);

        printWriter.println("Revenu de Base (Salaire)," + salary.toString() + " DH");
        printWriter.println("Autres Revenus," + totalIncome.toString() + " DH");
        printWriter.println("Total Depenses,-" + totalExpense.toString() + " DH");
        printWriter.println("SOLDE TOTAL," + reste.toString() + " DH");

        return stringWriter.toString();
    }

    /**
     * Génère un fichier PDF structuré contenant l'historique financier de l'utilisateur.
     * Inclut un tableau détaillé et un résumé calculant les totaux et le solde final.
     * @param username Nom de l'utilisateur.
     * @return Tableau d'octets représentant le fichier PDF.
     */
    public byte[] exportTransactionsToPdf(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        java.time.LocalDate now = java.time.LocalDate.now();
        int currentMonth = now.getMonthValue();
        int currentYear = now.getYear();

        List<Transaction> transactions = transactionRepository.findByUserIdOrderByDateAsc(user.getId())
                .stream()
                .filter(t -> t.getDate().getMonthValue() == currentMonth && t.getDate().getYear() == currentYear)
                .collect(java.util.stream.Collectors.toList());

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 54, 54);

        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            // Polices
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, new java.awt.Color(33, 37, 41));
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, java.awt.Color.WHITE);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new java.awt.Color(73, 80, 87));

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new java.awt.Color(134, 59, 255));

            // En-tête
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            
            PdfPCell brandCell = new PdfPCell(new Phrase("SuiviDépenses", brandFont));
            brandCell.setBorder(Rectangle.NO_BORDER);
            headerTable.addCell(brandCell);
            
            PdfPCell reportTypeCell = new PdfPCell(new Phrase("RELEVÉ DE COMPTE", FontFactory.getFont(FontFactory.HELVETICA, 10)));
            reportTypeCell.setBorder(Rectangle.NO_BORDER);
            reportTypeCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            headerTable.addCell(reportTypeCell);
            
            document.add(headerTable);

            String monthName = now.format(java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", java.util.Locale.FRENCH));
            Paragraph title = new Paragraph("Bilan Mensuel - " + monthName.substring(0, 1).toUpperCase() + monthName.substring(1), titleFont);
            title.setSpacingBefore(20);
            title.setSpacingAfter(10);
            document.add(title);

            Paragraph userInfo = new Paragraph("Client : " + user.getUsername() + "\nEmail : " + user.getEmail() + "\nDate : " + java.time.LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")), normalFont);
            userInfo.setSpacingAfter(30);
            document.add(userInfo);

            // Tableau des transactions
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{2f, 4.5f, 3f, 2.5f});

            String[] headers = {"DATE", "DESCRIPTION", "CATÉGORIE", "MONTANT (DH)"};
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(new java.awt.Color(52, 58, 64));
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                cell.setPadding(10);
                cell.setBorderColor(java.awt.Color.WHITE);
                table.addCell(cell);
            }

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            BigDecimal totalExpense = BigDecimal.ZERO;
            BigDecimal totalIncome = BigDecimal.ZERO;

            for (Transaction t : transactions) {
                PdfPCell cellDate = new PdfPCell(new Phrase(t.getDate().format(formatter), normalFont));
                cellDate.setPadding(8);
                cellDate.setBorderColor(new java.awt.Color(222, 226, 230));
                table.addCell(cellDate);

                PdfPCell cellDesc = new PdfPCell(new Phrase(t.getDescription() != null ? t.getDescription() : "-", normalFont));
                cellDesc.setPadding(8);
                cellDesc.setBorderColor(new java.awt.Color(222, 226, 230));
                table.addCell(cellDesc);
                
                PdfPCell cellCat = new PdfPCell(new Phrase(t.getCategory().getName(), normalFont));
                cellCat.setPadding(8);
                cellCat.setBorderColor(new java.awt.Color(222, 226, 230));
                table.addCell(cellCat);
                
                String amountStr;
                java.awt.Color amountColor = new java.awt.Color(33, 37, 41);
                if ("EXPENSE".equals(t.getCategory().getType())) {
                    amountStr = "-" + t.getAmount().toString();
                    totalExpense = totalExpense.add(t.getAmount());
                    amountColor = new java.awt.Color(220, 53, 69); // Rouge Bootstrap
                } else {
                    amountStr = "+" + t.getAmount().toString();
                    totalIncome = totalIncome.add(t.getAmount());
                    amountColor = new java.awt.Color(40, 167, 69); // Vert Bootstrap
                }
                
                PdfPCell amountCell = new PdfPCell(new Phrase(amountStr, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, amountColor)));
                amountCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                amountCell.setPadding(8);
                amountCell.setBorderColor(new java.awt.Color(222, 226, 230));
                table.addCell(amountCell);
            }

            document.add(table);
            
            // Résumé financier (Le Bilan)
            PdfPTable summaryTable = new PdfPTable(2);
            summaryTable.setWidthPercentage(45);
            summaryTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
            summaryTable.setSpacingBefore(20);
            
            BigDecimal salary = user.getSalary() != null ? user.getSalary() : BigDecimal.ZERO;
            BigDecimal reste = salary.add(totalIncome).subtract(totalExpense);
            
            addSummaryRow(summaryTable, "Revenu de Base (Salaire) :", salary.toString() + " DH", normalFont);
            addSummaryRow(summaryTable, "Autres Revenus :", totalIncome.toString() + " DH", normalFont);
            addSummaryRow(summaryTable, "Total Dépenses :", "-" + totalExpense.toString() + " DH", normalFont);
            
            PdfPCell balanceLabel = new PdfPCell(new Phrase("SOLDE TOTAL :", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11)));
            balanceLabel.setBorder(Rectangle.TOP);
            balanceLabel.setPaddingTop(10);
            balanceLabel.setPaddingBottom(10);
            summaryTable.addCell(balanceLabel);
            
            PdfPCell balanceValue = new PdfPCell(new Phrase(reste.toString() + " DH", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, new java.awt.Color(134, 59, 255))));
            balanceValue.setBorder(Rectangle.TOP);
            balanceValue.setHorizontalAlignment(Element.ALIGN_RIGHT);
            balanceValue.setPaddingTop(10);
            balanceValue.setPaddingBottom(10);
            summaryTable.addCell(balanceValue);

            document.add(summaryTable);

            document.close();
        } catch (DocumentException e) {
            throw new RuntimeException("Error generating PDF", e);
        }

        return baos.toByteArray();
    }

    private void addSummaryRow(PdfPTable table, String label, String value, Font font) {
        PdfPCell cellLabel = new PdfPCell(new Phrase(label, font));
        cellLabel.setBorder(Rectangle.NO_BORDER);
        cellLabel.setPadding(5);
        table.addCell(cellLabel);
        
        PdfPCell cellValue = new PdfPCell(new Phrase(value, font));
        cellValue.setBorder(Rectangle.NO_BORDER);
        cellValue.setHorizontalAlignment(Element.ALIGN_RIGHT);
        cellValue.setPadding(5);
        table.addCell(cellValue);
    }
}
