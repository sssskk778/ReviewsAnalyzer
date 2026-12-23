package com.aska.core.config;

import com.aska.core.service.impl.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.converter.Converter;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class GatewayIdentityConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private final UserService userService;

    @Override
    public AbstractAuthenticationToken convert(Jwt identity) {
        String email = identity.getSubject();
        if (email == null || email.isBlank()) {
            throw new InvalidBearerTokenException("В запросе шлюза не указан пользователь");
        }

        try {
            userService.ensureExists(email, identity.getClaimAsString("name"));
        } catch (DataIntegrityViolationException ex) {
            log.debug("Пользователь {} уже создан параллельным запросом", email);
        }

        List<String> roles = identity.getClaimAsStringList("roles");
        List<SimpleGrantedAuthority> authorities = roles == null
                ? List.of()
                : roles.stream().map(SimpleGrantedAuthority::new).toList();

        return new JwtAuthenticationToken(identity, authorities, email);
    }
}