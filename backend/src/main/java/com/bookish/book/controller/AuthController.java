package com.bookish.book.controller;

import com.bookish.book.dto.auth.AuthResponse;
import com.bookish.book.dto.auth.LoginRequest;
import com.bookish.book.dto.client.RegisterRequest;
import com.bookish.book.dto.company.CompanyRegisterRequest;
import com.bookish.book.model.client.ClientModel;
import com.bookish.book.model.company.CompanyModel;
import com.bookish.book.repository.ClientRepository;
import com.bookish.book.repository.CompanyRepository;
import com.bookish.book.security.JwtService;
import com.bookish.book.service.PasswordResetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CompanyRepository companyRepository;
    private final PasswordResetService passwordResetService;

    @PostMapping("/register")
    public ResponseEntity<?> register( @Valid @RequestBody RegisterRequest request) {
        if (clientRepository.existsByEmail(request.email())) {
            return ResponseEntity.badRequest().body("Email is already registered");
        }

        ClientModel client = new ClientModel();
        client.setFirstName(request.firstName());
        client.setLastName(request.lastName());
        client.setEmail(request.email());
        client.setPassword(passwordEncoder.encode(request.password()));
        client.setPhone(request.phone());
        client.setLocality(request.locality());
        client.setCity(request.city());
        client.setCountry(request.country());
        client.setState(request.state());
        client.setZip(request.zip());
        client.setRole("Client");

        clientRepository.save(client);

        String jwtToken = jwtService.generateToken(client);
        return ResponseEntity.ok(new AuthResponse(jwtToken, client.getRole()));
    }

    @PostMapping("/register-company")
    public ResponseEntity<?> registerCompany(@Valid @RequestBody CompanyRegisterRequest request) {
        if (companyRepository.existsByEmail(request.email()) || clientRepository.existsByEmail(request.email())) {
            return ResponseEntity.badRequest().body("Email is already registered");
        }

        CompanyModel company = new CompanyModel();
        company.setBrandName(request.brandName());
        company.setEmail(request.email());
        company.setPassword(passwordEncoder.encode(request.password()));
        company.setPhone(request.phone());
        company.setAddress(request.address());
        company.setCity(request.city());
        company.setLocality(request.locality());
        company.setState(request.state());
        company.setCountry(request.country());
        company.setZip(request.zip());
        company.setRole("Company");

        companyRepository.save(company);

        String jwtToken = jwtService.generateToken(company);
        return ResponseEntity.ok(new AuthResponse(jwtToken, company.getRole()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        assert userDetails != null;
        String jwtToken = jwtService.generateToken(userDetails);

        String role = (userDetails instanceof CompanyModel company)
                ? company.getRole()
                : ((ClientModel) userDetails).getRole();

        return ResponseEntity.ok(new AuthResponse(jwtToken, role));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        System.out.println(body);
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }
        passwordResetService.initiatePasswordReset(email.trim().toLowerCase());
        return ResponseEntity.ok(Map.of("message", "If that email exists, a 6-digit reset OTP has been sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp = body.get("otp");
        String newPassword = body.get("newPassword");

        if (email == null || otp == null || newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid email, 6-digit OTP, and password (min 6 chars) are required"));
        }

        passwordResetService.resetPassword(email.trim().toLowerCase(), otp.trim(), newPassword);
        return ResponseEntity.ok(Map.of("message", "Password has been reset successfully. Please log in."));
    }
}
