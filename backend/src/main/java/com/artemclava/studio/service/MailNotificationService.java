package com.artemclava.studio.service;

import com.artemclava.studio.model.QuoteRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends studio enquiry and quote notifications via SMTP when mail credentials are configured.
 */
@Service
public class MailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(MailNotificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final String recipientEmail;
    private final String fromEmail;
    private final String smtpUsername;
    private final String smtpPassword;

    public MailNotificationService(
        ObjectProvider<JavaMailSender> mailSenderProvider,
        @Value("${app.mail.enabled:false}") boolean mailEnabled,
        @Value("${app.mail.recipient:artemclava0106@gmail.com}") String recipientEmail,
        @Value("${app.mail.from:}") String fromEmail,
        @Value("${spring.mail.username:}") String smtpUsername,
        @Value("${spring.mail.password:}") String smtpPassword
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.recipientEmail = (recipientEmail == null || recipientEmail.isBlank())
            ? "artemclava0106@gmail.com"
            : recipientEmail.trim();
        this.fromEmail = fromEmail == null ? "" : fromEmail.trim();
        this.smtpUsername = smtpUsername == null ? "" : smtpUsername.trim();
        this.smtpPassword = smtpPassword == null ? "" : smtpPassword.trim();
    }

    public String getRecipientEmail() {
        return recipientEmail;
    }

    public boolean sendEnquiryEmail(QuoteRequest quote) {
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (!mailEnabled || sender == null || smtpUsername.isBlank() || smtpPassword.isBlank()) {
            log.info("Enquiry {} saved in H2 database; client mailto draft targets {}.", quote.getId(), recipientEmail);
            return false;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(recipientEmail);
            if (!fromEmail.isBlank()) {
                message.setFrom(fromEmail);
            } else {
                message.setFrom(smtpUsername);
            }
            if (quote.getEmail() != null && !quote.getEmail().isBlank()) {
                message.setReplyTo(quote.getEmail());
            }

            String topicLabel = (quote.getTopic() == null || quote.getTopic().isBlank())
                ? "Studio Enquiry"
                : quote.getTopic();
            message.setSubject("[Artem Clava] " + topicLabel + " — " + quote.getName());
            message.setText(buildBody(quote, topicLabel));

            sender.send(message);
            log.info("Sent enquiry email {} to {}", quote.getId(), recipientEmail);
            return true;
        } catch (MailException ex) {
            log.warn("Failed to deliver enquiry email {} to {}: {}", quote.getId(), recipientEmail, ex.getMessage());
            return false;
        }
    }

    private static String buildBody(QuoteRequest quote, String topicLabel) {
        StringBuilder sb = new StringBuilder();
        sb.append("New Artem Clava enquiry received\n");
        sb.append("========================================\n\n");
        sb.append("Name: ").append(quote.getName()).append("\n");
        if (quote.getEmail() != null && !quote.getEmail().isBlank()) {
            sb.append("Email: ").append(quote.getEmail()).append("\n");
        }
        if (quote.getPhone() != null && !quote.getPhone().isBlank()) {
            sb.append("Phone: ").append(quote.getPhone()).append("\n");
        }
        sb.append("Topic: ").append(topicLabel).append("\n");
        if (quote.getSpaceDetails() != null && !quote.getSpaceDetails().isBlank()) {
            sb.append("City / Space Details: ").append(quote.getSpaceDetails()).append("\n");
        }
        if (quote.getSelectedArtwork() != null && !quote.getSelectedArtwork().isBlank()) {
            sb.append("Selected Artwork: ").append(quote.getSelectedArtwork()).append("\n");
        }
        sb.append("\nMessage:\n").append(quote.getMessage()).append("\n\n");
        sb.append("----------------------------------------\n");
        sb.append("Enquiry ID: ").append(quote.getId()).append("\n");
        sb.append("Submitted At: ").append(quote.getSubmittedAt()).append("\n");
        return sb.toString();
    }
}
