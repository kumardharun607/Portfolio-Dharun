package com.dharun.portfolio.controller;

import com.dharun.portfolio.model.ContactMessage;
import com.dharun.portfolio.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class ContactController {

    @Autowired
    private EmailService emailService;

    @PostMapping("/contact")
    public ResponseEntity<?> sendMessage(@Valid @RequestBody ContactMessage message) {
        try {
            emailService.sendContactEmail(message);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Message sent successfully! I will get back to you soon."
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Failed to send email. Please try emailing directly or check server mail config.",
                "error", e.getMessage()
            ));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "Dharunkumar Portfolio API"));
    }
}
