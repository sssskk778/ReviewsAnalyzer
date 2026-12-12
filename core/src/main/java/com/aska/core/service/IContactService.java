package com.aska.core.service;

import com.aska.core.dto.ContactRequest;
import com.aska.core.dto.Response;
import org.springframework.messaging.rsocket.RSocketRequester;

public interface IContactService {
    Response create(ContactRequest request);
}
