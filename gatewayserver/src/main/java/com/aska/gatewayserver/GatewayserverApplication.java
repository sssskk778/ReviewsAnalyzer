package com.aska.gatewayserver;


import com.aska.gatewayserver.controller.DashboardEventController;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.cloud.gateway.filter.ratelimit.RedisRateLimiter;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.data.redis.connection.ReactiveRedisConnectionFactory;
import org.springframework.data.redis.listener.ReactiveRedisMessageListenerContainer;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import com.aska.gatewayserver.config.GatewayIdentityFilter;

import java.security.Principal;
import java.time.Duration;
import java.time.LocalDateTime;


@SpringBootApplication
public class GatewayserverApplication {

	private final GatewayIdentityFilter identityFilter;

    public GatewayserverApplication(GatewayIdentityFilter identityFilter) {
        this.identityFilter = identityFilter;
    }

    public static void main(String[] args) {
		SpringApplication.run(GatewayserverApplication.class, args);
	}

	@Bean
	public RouteLocator routeConfig(RouteLocatorBuilder routeLocatorBuilder) {
		return routeLocatorBuilder.routes()
				.route(p -> p.path("/reviewsanalyzer/core-service/**")
						.and().predicate(exchange ->
								!DashboardEventController.PATH.equals(exchange.getRequest().getPath().value()))
						.filters(f -> f
								.rewritePath("/reviewsanalyzer/core-service/(?<segment>.*)", "/${segment}")
								.addResponseHeader("X-Response-Time", LocalDateTime.now().toString())
								.requestRateLimiter(c -> c
										.setRateLimiter(redisRateLimiter())
										.setKeyResolver(userKeyResolver()))
								.filter(identityFilter)
								.circuitBreaker(c -> c.setName("coreBreaker")
										.setFallbackUri("forward:/contactSupport"))
								.retry(retry -> retry.setRetries(2)
										.setMethods(HttpMethod.GET)
										.setSeries(HttpStatus.Series.SERVER_ERROR)
										.setBackoff(Duration.ofMillis(200), Duration.ofMillis(500), 2))
								)
						.uri("lb://CORE-SERVICE"))
				.build();
	}

	@Bean
	public RedisRateLimiter redisRateLimiter() {
		return new RedisRateLimiter(5, 10, 1);
	}

	@Bean
	public KeyResolver userKeyResolver() {
		return exchange -> exchange.getPrincipal()
				.map(Principal::getName)
				.defaultIfEmpty("anonymous"); //один лимит для неавторизованных хз
	}

	@Bean
	ReactiveRedisMessageListenerContainer dashboardRedisListener(ReactiveRedisConnectionFactory connectionFactory) {
		return new ReactiveRedisMessageListenerContainer(connectionFactory);
	}

}
