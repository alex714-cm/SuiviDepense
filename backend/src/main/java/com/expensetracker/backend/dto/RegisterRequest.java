package com.expensetracker.backend.dto;

import com.expensetracker.backend.entity.Gender;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private Gender gender;
    private java.math.BigDecimal salary;
    private String profilePic;
}
