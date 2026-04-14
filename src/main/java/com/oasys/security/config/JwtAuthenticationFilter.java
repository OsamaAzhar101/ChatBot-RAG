package com.oasys.security.config;

import com.oasys.security.token.TokenRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private final JwtService jwtService;
  private final UserDetailsService userDetailsService;
  private final TokenRepository tokenRepository;

  @Override
  protected void doFilterInternal(
          @NonNull HttpServletRequest request,
          @NonNull HttpServletResponse response,
          @NonNull FilterChain filterChain
  ) throws ServletException, IOException {
    String path = request.getServletPath();
    log.debug("Request path: {}", path);

    if (request.getRequestURI().contains("/signup")) {
      filterChain.doFilter(request, response);
      return;
    }
    if (request.getRequestURI().startsWith("/signup")) {
      filterChain.doFilter(request, response);
      return;
    }

    if (path.contains("/signup")) {
      log.debug("Skipping JWT filter for: {}", path);
      filterChain.doFilter(request, response);
      return;
    }
    if (path.contains("/api/v1/auth")) {
      log.debug("Skipping JWT filter for: {}", path);
      filterChain.doFilter(request, response);
      return;
    }

    if (path.contains("/api/v1/auth/users")) {
      log.debug("Skipping JWT filter for: {}", path);
      filterChain.doFilter(request, response);
      return;
    }

//    if (path.contains("/api/v1/kb")) {
//      log.debug("Skipping JWT filter for: {}", path);
//      filterChain.doFilter(request, response);
//      return;
//    }

    final String authHeader = request.getHeader("Authorization");
    log.debug("Authorization header: {}", authHeader);

    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
      log.warn("Missing or invalid Authorization header");
      filterChain.doFilter(request, response);
      return;
    }

    final String jwt = authHeader.substring(7);
    final String userEmail = jwtService.extractUsername(jwt);
    log.debug("Extracted userEmail from JWT: {}", userEmail);

    if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
      UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);
      boolean isTokenStoredAndValid = tokenRepository.findByToken(jwt)
              .map(t -> !t.isExpired() && !t.isRevoked())
              .orElse(false);
      boolean isJwtValid = jwtService.isTokenValid(jwt, userDetails);

      log.debug("Token valid in DB: {}", isTokenStoredAndValid);
      log.debug("JWT valid: {}", isJwtValid);

      if (isJwtValid && isTokenStoredAndValid) {
        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                userDetails,
                null,
                userDetails.getAuthorities()
        );
        authToken.setDetails(
                new WebAuthenticationDetailsSource().buildDetails(request)
        );
        SecurityContextHolder.getContext().setAuthentication(authToken);
        log.info("User authenticated: {}", userEmail);
      } else {
        log.warn("Token is invalid or revoked for user: {}", userEmail);
      }
    } else if (SecurityContextHolder.getContext().getAuthentication() != null) {
      log.debug("Security context already has authentication");
    }

    filterChain.doFilter(request, response);
  }
}









