package com.legalcasemanagement.security;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Redirects a user to the dashboard that matches their granted role.
 */
@Component
public class CustomAuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        String role = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst()
                .orElse("");

        String redirectUrl;
        if ("ROLE_ADMIN".equals(role)) {
            redirectUrl = "/dashboard";
        } else if ("ROLE_ADVOCATE".equals(role)) {
            redirectUrl = "/advocate-dashboard";
        } else {
            redirectUrl = "/staff-dashboard";
        }

        response.sendRedirect(request.getContextPath() + redirectUrl);
    }
}
