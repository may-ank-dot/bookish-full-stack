package com.bookiss.book.dto.client;

import com.bookiss.book.model.client.ClientModel;
import java.time.Instant;

public record ClientResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String city,
        String country,
        String locality,
        String state,
        String zip,
        String role,
        Instant createdAt,
        Instant updatedAt
) {
    public static ClientResponse fromEntity(ClientModel client) {
        return new ClientResponse(
                client.getId(),
                client.getFirstName(),
                client.getLastName(),
                client.getEmail(),
                client.getPhone(),
                client.getCity(),
                client.getCountry(),
                client.getLocality(),
                client.getState(),
                client.getZip(),
                client.getRole(),
                client.getCreatedAt(),
                client.getUpdatedAt()
        );
    }
}
