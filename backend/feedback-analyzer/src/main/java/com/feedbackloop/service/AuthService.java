package com.feedbackloop.service;

import com.feedbackloop.dto.request.RegisterRequest;
import com.feedbackloop.dto.response.AuthResponse;
import com.feedbackloop.dto.response.UserDto;
import com.feedbackloop.entity.Tenant;
import com.feedbackloop.entity.User;
import com.feedbackloop.entity.UserTenant;
import com.feedbackloop.repository.TenantRepository;
import com.feedbackloop.repository.UserRepository;
import com.feedbackloop.repository.UserTenantRepository;
import com.feedbackloop.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private UserTenantRepository userTenantRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        Tenant tenant = new Tenant();
        tenant.setName(request.getOrganizationName());
        tenant.setSlug(request.getOrganizationName().toLowerCase().replaceAll("[^a-z0-9]", "-"));
        tenant = tenantRepository.save(tenant);

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setRole("user");
        user = userRepository.save(user);

        UserTenant userTenant = new UserTenant();
        userTenant.setUser(user);
        userTenant.setTenant(tenant);
        userTenant.setRole("owner");
        userTenantRepository.save(userTenant);

        String accessToken = jwtUtil.generateToken(user.getEmail(), user.getId());
        String refreshToken = jwtUtil.generateToken(user.getEmail(), user.getId() + ":refresh");

        AuthResponse response = new AuthResponse();
        response.setAccessToken(accessToken);
        response.setRefreshToken(refreshToken);
        response.setUser(toDto(user));
        return response;
    }

    public AuthResponse login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        String accessToken = jwtUtil.generateToken(user.getEmail(), user.getId());
        String refreshToken = jwtUtil.generateToken(user.getEmail(), user.getId() + ":refresh");

        AuthResponse response = new AuthResponse();
        response.setAccessToken(accessToken);
        response.setRefreshToken(refreshToken);
        response.setUser(toDto(user));
        return response;
    }

    private UserDto toDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setRole(user.getRole());
        return dto;
    }
}
