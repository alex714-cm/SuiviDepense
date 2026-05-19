package com.expensetracker.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BudgetAlertDto {
    private Long categoryId;
    private String categoryName;
    private BigDecimal budgetLimit;
    private BigDecimal currentSpent;
    private BigDecimal predictedSpent;
    private boolean exceeded;
}
