package com.bookiss.book.service;

import com.bookiss.book.dto.client.ClientResponse;
import com.bookiss.book.dto.client.UpdateClientRequest;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;

    public ClientResponse getProfile(ClientModel currentClient) {
        return ClientResponse.fromEntity(currentClient);
    }

    @Transactional
    public ClientResponse updateProfile(ClientModel currentClient, UpdateClientRequest request) {
        if (request.firstName() != null) currentClient.setFirstName(request.firstName());
        if (request.lastName() != null) currentClient.setLastName(request.lastName());
        if (request.phone() != null) currentClient.setPhone(request.phone());
        if (request.city() != null) currentClient.setCity(request.city());
        if (request.country() != null) currentClient.setCountry(request.country());
        if (request.state() != null) currentClient.setState(request.state());
        if (request.zip() != null) currentClient.setZip(request.zip());

        ClientModel updatedClient = clientRepository.save(currentClient);
        return ClientResponse.fromEntity(updatedClient);
    }

    @Transactional
    public void changePassword(ClientModel currentClient, String oldPassword, String newPassword) {
        if (oldPassword == null || newPassword == null) {
            throw new IllegalArgumentException("Both oldPassword and newPassword are required");
        }

        if (!passwordEncoder.matches(oldPassword, currentClient.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        currentClient.setPassword(passwordEncoder.encode(newPassword));
        clientRepository.save(currentClient);
    }

    @Transactional
    public void deleteAccount(ClientModel currentClient) {
        clientRepository.delete(currentClient);
    }
}
