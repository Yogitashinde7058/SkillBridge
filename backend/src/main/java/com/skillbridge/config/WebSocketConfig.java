package com.skillbridge.config;

import com.skillbridge.security.JwtService;
import com.skillbridge.repository.UserRepository;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.*;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.socket.config.annotation.*;

import java.util.List;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig
        implements WebSocketMessageBrokerConfigurer {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public WebSocketConfig(
        JwtService jwtService,
        UserRepository userRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    public void configureMessageBroker(
        MessageBrokerRegistry registry
    ) {
        registry.enableSimpleBroker("/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(
        StompEndpointRegistry registry
    ) {
        registry.addEndpoint("/ws")
            .setAllowedOrigins(allowedOrigins())
            .withSockJS();
    }

    @Override
    public void configureClientInboundChannel(
        ChannelRegistration registration
    ) {
        registration.interceptors(new ChannelInterceptor() {

            @Override
            public Message<?> preSend(
                Message<?> message,
                MessageChannel channel
            ) {
                StompHeaderAccessor accessor =
                    MessageHeaderAccessor.getAccessor(
                        message,
                        StompHeaderAccessor.class
                    );

                if (accessor == null) {
                    return message;
                }

                StompCommand command = accessor.getCommand();

                if (StompCommand.CONNECT.equals(command)) {

                    String authorization =
                        accessor.getFirstNativeHeader(
                            "Authorization"
                        );

                    if (authorization == null ||
                        !authorization.startsWith("Bearer ")) {
                        throw new IllegalArgumentException(
                            "Authentication required"
                        );
                    }

                    String token = authorization.substring(7);

                    String email = jwtService.extractEmail(token);

                    var user = userRepository.findByEmail(email)
                        .orElseThrow(() ->
                            new IllegalArgumentException(
                                "Invalid user"
                            )
                        );

                    var authentication =
                        new UsernamePasswordAuthenticationToken(
                            email,
                            null,
                            List.of(
                                new SimpleGrantedAuthority(
                                    "ROLE_" + user.getRole()
                                )
                            )
                        );

                    accessor.setUser(authentication);

                } else if (StompCommand.SUBSCRIBE.equals(command)) {

                    if (accessor.getUser() == null ||
                        !"/user/queue/messages".equals(
                            accessor.getDestination()
                        )) {
                        throw new IllegalArgumentException(
                            "Subscription denied"
                        );
                    }

                } else if (StompCommand.SEND.equals(command)) {

                    throw new IllegalArgumentException(
                        "Use authenticated REST API to send messages"
                    );
                }

                return message;
            }
        });
    }

    private String[] allowedOrigins() {
        java.util.List<String> origins = new java.util.ArrayList<>();

        if (!"prod".equals(System.getenv("SPRING_PROFILES_ACTIVE"))) {
            origins.add("http://localhost:5173");
            origins.add("http://127.0.0.1:5173");
            origins.add("http://localhost:3000");
            origins.add("http://127.0.0.1:3000");
        }

        String frontendUrl = System.getenv("FRONTEND_URL");

        if (frontendUrl != null && !frontendUrl.isBlank()) {
            origins.add(frontendUrl.trim());
        }

        return origins.toArray(new String[0]);
    }
}