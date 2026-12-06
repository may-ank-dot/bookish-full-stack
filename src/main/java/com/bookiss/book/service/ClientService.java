package com.bookiss.book.service;

import com.bookiss.book.repository.ClientRepository;
import com.bookiss.book.model.client.ClientModel;
import org.springframework.stereotype.Service;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    public ClientService(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

}
