package com.dharun.portfolio.service;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent}")
    private String apiUrl;

    public ChatResponse chat(String sessionId, ChatRequest request) {
        String userMessage = (request != null && request.getMessage() != null)
                ? request.getMessage().trim()
                : "";

        if (userMessage.isEmpty()) {
            return new ChatResponse("Please enter a message.", 0, 0, false, 0L);
        }

        if (apiKey == null || apiKey.isBlank()) {
            return new ChatResponse("AI service is not configured yet.", 0, 0, false, 0L);
        }

        try {
            Map<String, Object> part = new HashMap<>();
            part.put("text", userMessage);

            Map<String, Object> contentItem = new HashMap<>();
            contentItem.put("parts", Collections.singletonList(part));

            List> contents = Collections.singletonList(contentItem);

            Map<String, Object> payload = new HashMap<>();
            payload.put("contents", contents);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity> entity = new HttpEntity<>(payload, headers);

            String endpoint = apiUrl.contains("?")
                    ? apiUrl + "&key=" + apiKey
                    : apiUrl + "?key=" + apiKey;

            ResponseEntity> responseEntity = restTemplate.exchange(
                    endpoint,
                    HttpMethod.POST,
                    entity,
                    new ParameterizedTypeReference>() {}
            );

            Map<?, ?> responseBody = null;
            Object rawBody = responseEntity.getBody();
            if (rawBody instanceof Map<?, ?>) {
                responseBody = (Map<?, ?>) rawBody;
            }

            String replyText = extractTextFromResponse(responseBody);

            return new ChatResponse(replyText, 100, 0, false, 0L);
        } catch (Exception ex) {
            return new ChatResponse("Unable to process your request right now.", 0, 0, false, 0L);
        }
    }

    private String extractTextFromResponse(Map<?, ?> body) {
        if (body == null) {
            return "No response received.";
        }

        Object candidatesObj = body.get("candidates");
        if (!(candidatesObj instanceof List<?>)) {
            return "No response generated.";
        }
        List<?> candidates = (List<?>) candidatesObj;
        if (candidates.isEmpty()) {
            return "No response generated.";
        }

        Object firstCandidateObj = candidates.get(0);
        if (!(firstCandidateObj instanceof Map<?, ?>)) {
            return "No response generated.";
        }
        Map<?, ?> firstCandidate = (Map<?, ?>) firstCandidateObj;

        Object contentObj = firstCandidate.get("content");
        if (!(contentObj instanceof Map<?, ?>)) {
            return "No response generated.";
        }
        Map<?, ?> contentMap = (Map<?, ?>) contentObj;

        Object partsObj = contentMap.get("parts");
        if (!(partsObj instanceof List<?>)) {
            return "No response generated.";
        }
        List<?> parts = (List<?>) partsObj;
        if (parts.isEmpty()) {
            return "No response generated.";
        }

        Object firstPartObj = parts.get(0);
        if (!(firstPartObj instanceof Map<?, ?>)) {
            return "No response generated.";
        }
        Map<?, ?> firstPart = (Map<?, ?>) firstPartObj;

        Object textObj = firstPart.get("text");
        return textObj != null ? textObj.toString() : "No response generated.";
    }
}