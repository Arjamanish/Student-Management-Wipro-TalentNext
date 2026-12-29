package com.ecommerce.auth.controller;

import com.ecommerce.auth.entity.User;
import com.ecommerce.auth.repository.UserRepository;
import com.ecommerce.auth.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Users", description = "Customer profile and Admin customer management endpoints")
public class UserController {

    private final UserRepository users;
    private final UserService userService;

    public UserController(UserRepository users, UserService userService) {
        this.users = users;
        this.userService = userService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user profile")
    public AuthController.UserResponse profile(Authentication authentication) {
        User user = userService.getByEmail(authentication.getName());
        return AuthController.userResponse(user);
    }

    @PutMapping("/me")
    @Operation(summary = "Update current user profile")
    public AuthController.UserResponse updateProfile(Authentication authentication,
                                                     @Valid @RequestBody UpdateProfileRequest request) {
        User user = userService.getByEmail(authentication.getName());
        user.setUsername(request.name().trim());
        user.setPhone(request.phone() == null ? null : request.phone().trim());
        user.setAddress(request.address() == null ? null : request.address().trim());
        return AuthController.userResponse(users.save(user));
    }

    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Change current user password")
    public void changePassword(Authentication authentication,
                               @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(authentication.getName(), request.currentPassword(), request.newPassword());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all registered customers and admins (Admin only)")
    public List<AuthController.UserResponse> listAll() {
        return users.findAll().stream().map(AuthController::userResponse).toList();
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activate or deactivate a customer account (Admin only)")
    public AuthController.UserResponse updateStatus(@PathVariable Long id,
                                                    @RequestBody StatusUpdateRequest request) {
        User user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setActive(request.active());
        return AuthController.userResponse(users.save(user));
    }

    public record UpdateProfileRequest(
            @NotBlank(message = "Name is required") String name,
            String phone,
            String address) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required") String currentPassword,
            @NotBlank(message = "New password is required") @Size(min = 8, message = "New password must be at least 8 characters") String newPassword) {}

    public record StatusUpdateRequest(boolean active) {}
}
