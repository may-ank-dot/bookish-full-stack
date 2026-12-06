package com.bookiss.book.controller;

import com.bookiss.book.dto.auth.AuthResponse;
import com.bookiss.book.dto.auth.LoginRequest;
import com.bookiss.book.dto.client.RegisterRequest;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.repository.ClientRepository;
import com.bookiss.book.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (clientRepository.existsByEmail(request.email())) {
            return ResponseEntity.badRequest().body("Email is already registered");
        }

        ClientModel client = new ClientModel();
        client.setFirstName(request.firstName());
        client.setLastName(request.lastName());
        client.setEmail(request.email());
        client.setPassword(passwordEncoder.encode(request.password()));
        client.setPhone(request.phone());
        client.setCity(request.city());
        client.setCountry(request.country());
        client.setState(request.state());
        client.setZip(request.zip());
        client.setRole("Client"); // Explicitly defaults to Client

        clientRepository.save(client);

        String jwtToken = jwtService.generateToken(client);
        return ResponseEntity.ok(new AuthResponse(jwtToken, client.getRole()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        ClientModel client = clientRepository.findByEmail(request.email()).orElseThrow();
        String jwtToken = jwtService.generateToken(client);
        return ResponseEntity.ok(new AuthResponse(jwtToken, client.getRole()));
    }
}
