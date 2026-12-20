package com.artemclava.studio.model;

import com.fasterxml.jackson.annotation.JsonValue;

public enum QuoteStatus {
    NEW("new"),
    REVIEWING("reviewing"),
    QUOTED("quoted"),
    COMPLETED("completed"),
    ARCHIVED("archived");

    private final String value;

    QuoteStatus(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }
}
