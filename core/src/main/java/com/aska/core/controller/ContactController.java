package com.aska.core.controller;

import com.aska.core.dto.ContactRequest;
import com.aska.core.dto.Response;
import com.aska.core.service.impl.ContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/public")
public class ContactController {

    private final ContactService contactService;

    @PostMapping("/contact")
    public ResponseEntity<Response> contactUs(@Valid @RequestBody ContactRequest request){
        return ResponseEntity.ok(contactService.create(request));
    }

}
