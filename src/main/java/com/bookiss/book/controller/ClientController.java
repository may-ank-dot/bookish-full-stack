package com.bookiss.book.controller;

import com.bookiss.book.service.ClientService;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ClientController {
    private ClientService clientService;
    public ClientController(ClientService clientService) {
        this.clientService = clientService;
    }
    // get user
    public ResponseEntity<>
    // update user
    // delete user
    //public ResponseEntity<String>


    // add products for user
    // get products
    // update products
    // delete products

}
