package com.smartreturns.service;

import com.smartreturns.dto.Dtos.LoginRequest;
import com.smartreturns.dto.Dtos.LoginResponse;
import com.smartreturns.entity.User;
import com.smartreturns.exception.NotFoundException;
import com.smartreturns.exception.UnauthorizedException;
import com.smartreturns.repository.UserRepository;
import com.smartreturns.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = users.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password.");
        }
        return new LoginResponse(jwtService.create(user), user.getRole().name(), user.getFullName(), user.getEmail());
    }

    @Transactional(readOnly = true)
    public LoginResponse me(Long userId) {
        User user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found."));
        return new LoginResponse(null, user.getRole().name(), user.getFullName(), user.getEmail());
    }
}
