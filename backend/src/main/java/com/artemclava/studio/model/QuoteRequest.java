package com.artemclava.studio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(
    name = "quote_requests",
    indexes = {
        @Index(name = "idx_quotes_customer_id", columnList = "customerId"),
        @Index(name = "idx_quotes_status", columnList = "status"),
        @Index(name = "idx_quotes_submitted_at", columnList = "submittedAt")
    }
)
public class QuoteRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 36)
    private String id;

    @Column(length = 36)
    private String customerId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String email = "";

    @Column(nullable = false)
    private String phone = "";

    @Column(nullable = false)
    private String topic = "General Enquiry";

    @Column(nullable = false)
    private String spaceDetails = "";

    @Column(nullable = false)
    private String selectedArtwork = "";

    @Lob
    @Column(nullable = false, columnDefinition = "CLOB")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private QuoteStatus status = QuoteStatus.NEW;

    private Instant submittedAt;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCustomerId() {
        return customerId;
    }

    public void setCustomerId(String customerId) {
        this.customerId = customerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email == null ? "" : email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone == null ? "" : phone;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = (topic == null || topic.isBlank()) ? "General Enquiry" : topic;
    }

    public String getSpaceDetails() {
        return spaceDetails;
    }

    public void setSpaceDetails(String spaceDetails) {
        this.spaceDetails = spaceDetails == null ? "" : spaceDetails;
    }

    public String getSelectedArtwork() {
        return selectedArtwork;
    }

    public void setSelectedArtwork(String selectedArtwork) {
        this.selectedArtwork = selectedArtwork == null ? "" : selectedArtwork;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public QuoteStatus getStatus() {
        return status;
    }

    public void setStatus(QuoteStatus status) {
        this.status = status;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(Instant submittedAt) {
        this.submittedAt = submittedAt;
    }
}
