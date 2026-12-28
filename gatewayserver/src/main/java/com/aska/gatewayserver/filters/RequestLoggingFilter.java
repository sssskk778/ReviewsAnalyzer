package com.aska.gatewayserver.filters;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.concurrent.TimeUnit;

@Slf4j
@Order(1)
@Component
public class RequestLoggingFilter implements GlobalFilter {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        long startTimeMillis = System.nanoTime();
        log.info("Routing request {} {}", exchange.getRequest().getMethod(), exchange.getRequest().getPath().value());
        return chain.filter(exchange).doFinally(signalType -> {
            long durationMillis = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - startTimeMillis);
            log.info("Completed request {} {} with status {} in {} ms", exchange.getRequest().getMethod(),
                    exchange.getRequest().getPath(), exchange.getResponse().getStatusCode(), durationMillis);
        });
    }
}
