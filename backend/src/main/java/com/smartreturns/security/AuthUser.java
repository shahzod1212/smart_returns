package com.smartreturns.security;

import com.smartreturns.enums.Role;

public record AuthUser(Long id, String email, String fullName, Role role) {
}
