package com.artemclava.studio.service;

import com.artemclava.studio.dto.QuoteSubmissionRequest;
import com.artemclava.studio.dto.QuoteSubmissionResponse;
import com.artemclava.studio.model.Customer;
import com.artemclava.studio.model.QuoteRequest;
import com.artemclava.studio.model.QuoteStatus;
import com.artemclava.studio.repository.CustomerRepository;
import com.artemclava.studio.repository.QuoteRequestRepository;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuoteService {

    private static final Pattern SIMPLE_EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private final CustomerRepository customerRepository;
    private final QuoteRequestRepository quoteRequestRepository;
    private final MailNotificationService mailNotificationService;

    public QuoteService(
        CustomerRepository customerRepository,
        QuoteRequestRepository quoteRequestRepository,
        MailNotificationService mailNotificationService
    ) {
        this.customerRepository = customerRepository;
        this.quoteRequestRepository = quoteRequestRepository;
        this.mailNotificationService = mailNotificationService;
    }

    public static class MissingContactException extends RuntimeException {
        public MissingContactException(String message) {
            super(message);
        }
    }

    @Transactional
    public QuoteSubmissionResponse createQuote(QuoteSubmissionRequest req) {
        String contact = trimToEmpty(req.contact());
        String email = trimToEmpty(req.email()).toLowerCase(Locale.ROOT);
        String phone = trimToEmpty(req.phone());

        if (!contact.isEmpty()) {
            if (contact.contains("@") && email.isEmpty()) {
                email = contact.toLowerCase(Locale.ROOT);
            } else if (phone.isEmpty()) {
                phone = contact;
            }
        }

        if (email.isEmpty() && phone.isEmpty()) {
            throw new MissingContactException("Provide an email address or phone number.");
        }
        if (!email.isEmpty() && !SIMPLE_EMAIL.matcher(email).matches()) {
            throw new MissingContactException("Enter a valid email address.");
        }

        Instant now = Instant.now();
        String normalizedName = req.name().trim();

        Optional<Customer> existing = !email.isEmpty()
            ? customerRepository.findFirstByEmailIgnoreCase(email)
            : customerRepository.findFirstByPhone(phone);

        Customer customer = existing.orElseGet(() -> {
            Customer c = new Customer();
            c.setCreatedAt(now);
            return c;
        });
        customer.setName(normalizedName);
        if (!email.isEmpty()) {
            customer.setEmail(email);
        }
        if (!phone.isEmpty()) {
            customer.setPhone(phone);
        }
        customer.setUpdatedAt(now);
        customer = customerRepository.save(customer);

        QuoteRequest quote = new QuoteRequest();
        quote.setCustomerId(customer.getId());
        quote.setName(normalizedName);
        quote.setEmail(email);
        quote.setPhone(phone);
        quote.setTopic(trimToEmpty(req.topic()));
        quote.setSpaceDetails(trimToEmpty(req.spaceDetails()));
        quote.setSelectedArtwork(trimToEmpty(req.selectedArtwork()));
        quote.setMessage(req.message().trim());
        quote.setStatus(QuoteStatus.NEW);
        quote.setSubmittedAt(now);

        QuoteRequest saved = quoteRequestRepository.save(quote);
        boolean emailSent = mailNotificationService.sendEnquiryEmail(saved);
        return new QuoteSubmissionResponse(
            saved.getId(),
            saved.getStatus(),
            emailSent,
            mailNotificationService.getRecipientEmail()
        );
    }

    private static String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}
