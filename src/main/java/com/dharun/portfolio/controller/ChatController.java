package com.dharun.portfolio.controller;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import com.dharun.portfolio.service.ChatService;
import com.dharun.portfolio.service.TokenQuotaService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService chatService;
    private final TokenQuotaService tokenQuotaService;

    public ChatController(ChatService chatService, TokenQuotaService tokenQuotaService) {
        this.chatService = chatService;
        this.tokenQuotaService = tokenQuotaService;
    }

    @GetMapping("/status")
    public ResponseEntity<TokenQuotaService.QuotaStatus> getStatus(HttpSession session) {
        return ResponseEntity.ok(tokenQuotaService.getStatus(session.getId()));
    }

    @PostMapping
    public ResponseEntity<ChatResponse> sendMessage(@RequestBody ChatRequest request, HttpSession session) {
        String visitorKey = session.getId();
        TokenQuotaService.QuotaStatus before = tokenQuotaService.getStatus(visitorKey);
        if (before.locked()) {
            ChatResponse blocked = new ChatResponse("Your chat token allowance has been used. Please try again after the cooldown period.", before.remainingTokens(), before.maxTokens(), true, before.unlockAtEpochMs());
            blocked.setUnlockAtEpochMs(before.unlockAtEpochMs());
            return ResponseEntity.status(429).body(blocked);
        }

        ChatResponse response = chatService.chat(visitorKey, request);
        int consumed = estimateTokens(request == null ? "" : request.getMessage()) + estimateTokens(response.getReply());
        TokenQuotaService.QuotaStatus after = tokenQuotaService.recordUsage(visitorKey, consumed);
        ChatResponse result = new ChatResponse(response.getReply(), after.remainingTokens(), after.maxTokens() - after.remainingTokens(), after.locked(), after.unlockAtEpochMs());
        result.setUnlockAtEpochMs(after.unlockAtEpochMs());
        return ResponseEntity.ok(result);
    }

    private int estimateTokens(String text) {
        if (text == null || text.isBlank()) return 0;
        // Conservative approximation: roughly four characters per token.
        return Math.max(1, (text.length() + 3) / 4);
    }
}
