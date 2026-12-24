package com.bookiss.book.controller;

import com.bookiss.book.dto.auth.AuthResponse;
import com.bookiss.book.dto.auth.LoginRequest;
import com.bookiss.book.dto.client.RegisterRequest;
import com.bookiss.book.dto.company.CompanyRegisterRequest;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.model.company.CompanyModel;
import com.bookiss.book.repository.ClientRepository;
import com.bookiss.book.repository.CompanyRepository;
import com.bookiss.book.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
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
    private final CompanyRepository companyRepository;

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

}
