package com.aska.core.service.impl;

import com.aska.core.dto.ContactRequest;
import com.aska.core.dto.Response;
import com.aska.core.model.Contact;
import com.aska.core.repository.ContactRepository;
import com.aska.core.service.IContactService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ContactService implements IContactService {

    private final ContactRepository contactRepository;

    @Override
    public Response create(ContactRequest request) {
        Contact contact = new Contact();
        contact.setName(request.name());
        contact.setEmail(request.email());
        contact.setTopic(request.topic());
        contact.setMessage(request.message());
        contactRepository.save(contact);
        return new Response(200, "Сообщение отправлено");
    }
}
