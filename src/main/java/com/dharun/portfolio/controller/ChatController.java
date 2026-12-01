package com.dharun.portfolio.controller;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import com.dharun.portfolio.service.ChatService;
import com.dharun.portfolio.service.TokenQuotaService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private TokenQuotaService quotaService;

    @GetMapping("/status")
    public ResponseEntity<ChatResponse> getStatus(HttpServletRequest httpRequest) {
        String clientIp = extractClientIp(httpRequest);
        TokenQuotaService.QuotaStatus status = quotaService.getStatus(clientIp);
        return ResponseEntity.ok(new ChatResponse(
            "",
            status.remainingTokens(),
            status.maxTokens(),
            status.locked(),
            status.unlockAtEpochMs()
        ));
    }

    @PostMapping
    public ResponseEntity<ChatResponse> sendMessage(@RequestBody ChatRequest request, HttpServletRequest httpRequest) {
        String clientIp = extractClientIp(httpRequest);
        ChatResponse response = chatService.chat(clientIp, request);
        if (response.isLocked() && response.getRemainingTokens() == 0) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(response);
        }
        return ResponseEntity.ok(response);
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}