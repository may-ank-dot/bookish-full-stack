package com.bookiss.book.controller;

import com.bookiss.book.dto.client.ClientResponse;
import com.bookiss.book.dto.client.UpdateClientRequest;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.service.ClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/client")
@PreAuthorize("hasRole('CLIENT')")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping("/profile")
    public ResponseEntity<ClientResponse> getProfile(@AuthenticationPrincipal ClientModel currentClient) {
        return ResponseEntity.ok(clientService.getProfile(currentClient));
    }

    @PutMapping("/profile")
    public ResponseEntity<ClientResponse> updateProfile(
            @AuthenticationPrincipal ClientModel currentClient,
            @RequestBody UpdateClientRequest request
    ) {
        return ResponseEntity.ok(clientService.updateProfile(currentClient, request));
    }

    @PatchMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @AuthenticationPrincipal ClientModel currentClient,
            @RequestBody Map<String, String> request
    ) {
        try {
            clientService.changePassword(
                    currentClient,
                    request.get("oldPassword"),
                    request.get("newPassword")
            );
            return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/profile")
    public ResponseEntity<?> deleteAccount(@AuthenticationPrincipal ClientModel currentClient) {
        clientService.deleteAccount(currentClient);
        return ResponseEntity.ok(Map.of("message", "Account deleted successfully"));
    }
}
