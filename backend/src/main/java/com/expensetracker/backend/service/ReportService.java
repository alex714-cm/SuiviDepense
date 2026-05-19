package com.expensetracker.backend.service;

import com.expensetracker.backend.entity.Transaction;
import com.expensetracker.backend.entity.User;
import com.expensetracker.backend.repository.TransactionRepository;
import com.expensetracker.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service gérant la génération de rapports analytiques.
 * Calcule les tendances mensuelles, compare les dépenses entre mois consécutifs et fournit des métriques de variation.
 */
@Service
public class ReportService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Calcule les tendances financières sur un nombre de mois défini.
     * @param username Nom de l'utilisateur.
     * @param months Nombre de mois à inclure dans l'analyse.
     * @return Map contenant :
     *         - 'trends' : liste des points de données (revenus/dépenses par mois).
     *         - 'currentMonthExpense' : total des dépenses du mois en cours.
     *         - 'previousMonthExpense' : total des dépenses du mois précédent.
     *         - 'expenseVariationPercent' : pourcentage de variation entre les deux mois.
     */
    public Map<String, Object> getTrends(String username, int months) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDate startDate = LocalDate.now().minusMonths(months - 1).withDayOfMonth(1);
        LocalDate endDate = LocalDate.now().withDayOfMonth(LocalDate.now().lengthOfMonth());

        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetweenOrderByDateAsc(user.getId(), startDate, endDate);

        // Grouper par Année-Mois
        Map<YearMonth, List<Transaction>> grouped = transactions.stream()
                .collect(Collectors.groupingBy(t -> YearMonth.from(t.getDate())));

        List<Map<String, Object>> trendData = new ArrayList<>();
        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        BigDecimal currentMonthExpense = BigDecimal.ZERO;
        BigDecimal previousMonthExpense = BigDecimal.ZERO;

        for (int i = months - 1; i >= 0; i--) {
            YearMonth ym = YearMonth.now().minusMonths(i);
            List<Transaction> monthlyTx = grouped.getOrDefault(ym, Collections.emptyList());

            BigDecimal income = monthlyTx.stream()
                    .filter(t -> "INCOME".equals(t.getCategory().getType()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal expense = monthlyTx.stream()
                    .filter(t -> "EXPENSE".equals(t.getCategory().getType()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            String monthName = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.FRENCH) + " " + ym.getYear();

            Map<String, Object> dataPoint = new HashMap<>();
            dataPoint.put("month", monthName);
            dataPoint.put("income", income);
            dataPoint.put("expense", expense);
            trendData.add(dataPoint);

            if (ym.equals(currentMonth)) currentMonthExpense = expense;
            if (ym.equals(previousMonth)) previousMonthExpense = expense;
        }

        // Calcul du pourcentage de variation
        BigDecimal variation = BigDecimal.ZERO;
        if (previousMonthExpense.compareTo(BigDecimal.ZERO) > 0) {
            variation = currentMonthExpense.subtract(previousMonthExpense)
                    .divide(previousMonthExpense, 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal("100"));
        } else if (currentMonthExpense.compareTo(BigDecimal.ZERO) > 0) {
            variation = new BigDecimal("100"); 
        }

        Map<String, Object> result = new HashMap<>();
        result.put("trends", trendData);
        result.put("currentMonthExpense", currentMonthExpense);
        result.put("previousMonthExpense", previousMonthExpense);
        result.put("expenseVariationPercent", variation);

        return result;
    }
}
