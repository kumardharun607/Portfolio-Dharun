package com.dharun.portfolio.controller;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import com.dharun.portfolio.service.ChatService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> sendMessage(@RequestBody ChatRequest request, HttpSession session) {
        String sessionId = session.getId();
        ChatResponse response = chatService.chat(sessionId, request);

        if (response.isLocked() && response.getRemainingTokens() <= 0) {
            ChatResponse lockedResponse = new ChatResponse(
                    response.getReply(),
                    0,
                    0,
                    true,
                    System.currentTimeMillis()
            );
            return ResponseEntity.ok(lockedResponse);
        }

        return ResponseEntity.ok(response);
    }
}