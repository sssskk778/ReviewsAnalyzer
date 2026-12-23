package com.aska.gatewayserver.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.spec.SecretKeySpec;
import java.time.Instant;
import java.util.Base64;
import java.util.List;

@Component
public class GatewayIdentityFilter implements GatewayFilter {

    private final JwtEncoder identityEncoder;

    public GatewayIdentityFilter(@Value("${GATEWAY_IDENTITY_SECRET}") String encodedSecret) {
        byte[] key = Base64.getDecoder().decode(encodedSecret);
        if (key.length != 32) {
            throw new IllegalArgumentException("GATEWAY_IDENTITY_SECRET должен состоять из 32 байтов in Base64");
        }
        identityEncoder = NimbusJwtEncoder.withSecretKey(new SecretKeySpec(key, "HmacSHA256"))
                .algorithm(MacAlgorithm.HS256).build();
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        var outgoing = exchange.mutate().request(request -> request.headers(headers ->
                headers.remove(HttpHeaders.AUTHORIZATION))).build();
        return exchange.getPrincipal()
                .ofType(JwtAuthenticationToken.class)
                .map(identity -> outgoing.mutate().request(request -> request.headers(headers ->
                        headers.setBearerAuth(encodeIdentity(identity)))).build())
                .defaultIfEmpty(outgoing)
                .flatMap(chain::filter);
    }

    private String encodeIdentity(JwtAuthenticationToken identity) {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder()
                .issuer("reviews-analyzer-gateway")
                .audience(List.of("reviews-analyzer-core"))
                .subject(identity.getName())
                .issuedAt(now)
                .expiresAt(now.plusSeconds(30))
                .claim("roles", identity.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList());
        String name = identity.getToken().getClaimAsString("name");
        if (name != null) {
            claims.claim("name", name);
        }
        return identityEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims.build())).getTokenValue();
    }
}