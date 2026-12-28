package com.aska.gatewayserver.filters;

import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class TraceIdResponseFilter implements GlobalFilter {

    public static final String TRACE_ID_HEADER = "X-Trace-Id";
    private final Tracer tracer;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        exchange.getResponse().beforeCommit(() -> {
            Span currentSpan = tracer.currentSpan();
            if (currentSpan != null){
                exchange.getResponse().getHeaders()
                        .set(TRACE_ID_HEADER, currentSpan.context().traceId());
            }
            return Mono.empty();
        });
        return chain.filter(exchange);
    }
}
