package com.example.pnj.dto.request;

import com.example.pnj.model.enums.UserRole;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserRequest {

    @NotBlank @Size(max = 50)
    private String username;

    @NotBlank
    private String password;

    @NotBlank @Size(max = 100)
    private String fullName;

    @Email @Size(max = 100)
    private String email;

    @Size(max = 20)
    private String phone;

    @NotNull
    private UserRole role;

    /** ID chi nhánh (null cho ADMIN toàn hệ thống) */
    private String branchId;
}
