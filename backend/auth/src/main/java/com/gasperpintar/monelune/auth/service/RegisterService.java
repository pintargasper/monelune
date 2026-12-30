package com.gasperpintar.monelune.auth.service;

import com.gasperpintar.monelune.auth.entity.Role;
import com.gasperpintar.monelune.auth.entity.User;
import com.gasperpintar.monelune.auth.exception.ApiException;
import com.gasperpintar.monelune.auth.model.request.RegisterRequest;
import com.gasperpintar.monelune.auth.model.response.ApiErrorCode;
import com.gasperpintar.monelune.auth.model.response.UserResponse;
import com.gasperpintar.monelune.auth.repository.RoleRepository;
import com.gasperpintar.monelune.auth.repository.UserRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class RegisterService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public RegisterService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse register(@NonNull RegisterRequest request) {
        String name = request.name();
        String username = request.username().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String password = request.password();

        if (name.length() < 3 || name.length() > 100) throw new ApiException(HttpStatus.BAD_REQUEST, ApiErrorCode.AUTH_VALIDATION_FAILED, "Name must be between 3 and 100 characters");
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) throw new ApiException(HttpStatus.BAD_REQUEST, ApiErrorCode.AUTH_VALIDATION_FAILED, "Password must not exceed 72 bytes");
        if (userRepository.existsByUsername(username)) throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.AUTH_USERNAME_ALREADY_EXISTS, "Username is already taken");
        if (userRepository.existsByEmail(email)) throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.AUTH_EMAIL_ALREADY_EXISTS, "Email is already registered");

        Role role = roleRepository.findByName("USER").orElseThrow(() -> new IllegalStateException("Default USER role not found."));
        String passwordHash = passwordEncoder.encode(password);
        User savedUser = userRepository.saveAndFlush(new User(name, username, email, passwordHash, role));

        return new UserResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getUsername(),
                savedUser.getEmail(), 
                savedUser.getRoles().stream().map(Role::getName).collect(Collectors.toSet()),
                savedUser.isEnabled(),
                savedUser.getCreatedAt()
        );
    }
}
