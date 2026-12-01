package com.dharun.portfolio.model;

import java.util.List;

public class ChatRequest {
    private String message;
    private List<ChatTurn> history;

    public static class ChatTurn {
        private String role; // "user" or "model"
        private String text;

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public List<ChatTurn> getHistory() { return history; }
    public void setHistory(List<ChatTurn> history) { this.history = history; }
}