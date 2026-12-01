package com.dharun.portfolio.service;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.0-flash}")
    private String model;

    @Value("classpath:portfolio-context.txt")
    private Resource contextResource;

    private String systemContextPrompt = "";
    private final RestTemplate restTemplate = new RestTemplate();

    @PostConstruct
    public void init() {
        try {
            if (contextResource != null && contextResource.exists()) {
                byte[] bytes = contextResource.getInputStream().readAllBytes();
                this.systemContextPrompt = new String(bytes, StandardCharsets.UTF_8);
            }
        } catch (Exception e) {
            this.systemContextPrompt = "You are Dharun's Portfolio AI Assistant. Help visitors learn about Dharun's skills and projects.";
        }
    }

    public ChatResponse processChat(ChatRequest request) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        List> contents = new ArrayList<>();

        // Add system context turn
        Map<String, Object> systemPart = new HashMap<>();
        systemPart.put("role", "user");
        systemPart.put("parts", Collections.singletonList(Collections.singletonMap("text", "System Instructions:\n" + systemContextPrompt)));
        contents.add(systemPart);

        Map<String, Object> systemAck = new HashMap<>();
        systemAck.put("role", "model");
        systemAck.put("parts", Collections.singletonList(Collections.singletonMap("text", "Understood. I am ready to answer questions about Dharun.")));
        contents.add(systemAck);

        // Add history turns if present
        if (request.getHistory() != null) {
            for (ChatRequest.ChatTurn turn : request.getHistory()) {
                Map<String, Object> historyPart = new HashMap<>();
                historyPart.put("role", turn.getRole());
                historyPart.put("parts", Collections.singletonList(Collections.singletonMap("text", turn.getMessage())));
                contents.add(historyPart);
            }
        }

        // Add active prompt
        Map<String, Object> userPart = new HashMap<>();
        userPart.put("role", "user");
        userPart.put("parts", Collections.singletonList(Collections.singletonMap("text", request.getMessage())));
        contents.add(userPart);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", contents);

        HttpEntity> entity = new HttpEntity<>(requestBody, headers);

        try {
            @SuppressWarnings("rawtypes")
            ResponseEntity response = restTemplate.postForEntity(url, entity, Map.class);
            String textResponse = extractTextFromGeminiResponse(response.getBody());
            return new ChatResponse(textResponse, true);
        } catch (Exception e) {
            return new ChatResponse("Sorry, I encountered an issue processing your request: " + e.getMessage(), false);
        }
    }

    @SuppressWarnings("unchecked")
    private String extractTextFromGeminiResponse(Map<?, ?> responseBody) {
        if (responseBody == null) return "No response from AI.";
        try {
            List<?> candidates = (List<?>) responseBody.get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map<?, ?> firstCandidate = (Map<?, ?>) candidates.get(0);
                Map<?, ?> content = (Map<?, ?>) firstCandidate.get("content");
                List<?> parts = (List<?>) content.get("parts");
                if (parts != null && !parts.isEmpty()) {
                    Map<?, ?> firstPart = (Map<?, ?>) parts.get(0);
                    return (String) firstPart.get("text");
                }
            }
        } catch (Exception e) {
            return "Error parsing response from AI model.";
        }
        return "I could not retrieve an answer at this time.";
    }
}