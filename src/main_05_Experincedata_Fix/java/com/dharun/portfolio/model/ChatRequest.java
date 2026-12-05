package com.dharun.portfolio.model;

import java.util.List;

public class ChatRequest {
    private String message;
    private List<ChatTurn> history;

    public ChatRequest() {}

    public ChatRequest(String message, List<ChatTurn> history) {
        this.message = message;
        this.history = history;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<ChatTurn> getHistory() {
        return history;
    }

    public void setHistory(List<ChatTurn> history) {
        this.history = history;
    }

    public static class ChatTurn {
        private String role;
        private String message;

        public ChatTurn() {}

        public ChatTurn(String role, String message) {
            this.role = role;
            this.message = message;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }
}