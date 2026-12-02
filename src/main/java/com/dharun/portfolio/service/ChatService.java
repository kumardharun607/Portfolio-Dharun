package com.dharun.portfolio.service;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    @Value("${gemini.api.key:}")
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
            } else {
                this.systemContextPrompt = "You are Dharun's Portfolio AI Assistant. Help visitors learn about Dharun's skills and projects.";
            }
        } catch (Exception e) {
            this.systemContextPrompt = "You are Dharun's Portfolio AI Assistant. Help visitors learn about Dharun's skills and projects.";
        }
    }

    public ChatResponse chat(String sessionId, ChatRequest request) {
        return processChat(request);
    }

    public ChatResponse processChat(ChatRequest request) {
        String userMessage = (request != null && request.getMessage() != null)
                ? request.getMessage().trim()
                : "";

        if (userMessage.isEmpty()) {
            return new ChatResponse("Please enter a message.", 0, 0, false, 0L);
        }

        if (apiKey == null || apiKey.isBlank()) {
            return new ChatResponse("AI service is not configured yet.", 0, 0, false, 0L);
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + model + ":generateContent?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        List contents = new ArrayList();

        Map systemPart = new HashMap();
        systemPart.put("role", "user");
        systemPart.put("parts", Collections.singletonList(
                Collections.singletonMap("text", "System Instructions:\n" + systemContextPrompt)
        ));
        contents.add(systemPart);

        Map systemAck = new HashMap();
        systemAck.put("role", "model");
        systemAck.put("parts", Collections.singletonList(
                Collections.singletonMap("text", "Understood. I am ready to answer questions about Dharun.")
        ));
        contents.add(systemAck);

        if (request.getHistory() != null) {
            for (ChatRequest.ChatTurn turn : request.getHistory()) {
                Map historyPart = new HashMap();
                historyPart.put("role", turn.getRole());
                historyPart.put("parts", Collections.singletonList(
                        Collections.singletonMap("text", turn.getMessage())
                ));
                contents.add(historyPart);
            }
        }

        Map userPart = new HashMap();
        userPart.put("role", "user");
        userPart.put("parts", Collections.singletonList(
                Collections.singletonMap("text", userMessage)
        ));
        contents.add(userPart);

        Map requestBody = new HashMap();
        requestBody.put("contents", contents);

        HttpEntity entity = new HttpEntity(requestBody, headers);

        try {
            ResponseEntity response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    Map.class
            );
            Object rawBody = response.getBody();
            Map responseBody = (rawBody instanceof Map) ? (Map) rawBody : null;
            String textResponse = extractTextFromGeminiResponse(responseBody);
            return new ChatResponse(textResponse, 100, 0, false, 0L);
        } catch (Exception e) {
            return new ChatResponse("Sorry, I encountered an issue processing your request: " + e.getMessage(), 0, 0, false, 0L);
        }
    }

    private String extractTextFromGeminiResponse(Map responseBody) {
        if (responseBody == null) {
            return "No response from AI.";
        }
        try {
            Object candidatesObj = responseBody.get("candidates");
            if (!(candidatesObj instanceof List)) {
                return "I could not retrieve an answer at this time.";
            }
            List candidates = (List) candidatesObj;
            if (candidates.isEmpty()) {
                return "I could not retrieve an answer at this time.";
            }

            Object firstCandidateObj = candidates.get(0);
            if (!(firstCandidateObj instanceof Map)) {
                return "Error parsing response from AI model.";
            }
            Map firstCandidate = (Map) firstCandidateObj;

            Object contentObj = firstCandidate.get("content");
            if (!(contentObj instanceof Map)) {
                return "Error parsing response from AI model.";
            }
            Map content = (Map) contentObj;

            Object partsObj = content.get("parts");
            if (!(partsObj instanceof List)) {
                return "Error parsing response from AI model.";
            }
            List parts = (List) partsObj;
            if (parts.isEmpty()) {
                return "Error parsing response from AI model.";
            }

            Object firstPartObj = parts.get(0);
            if (!(firstPartObj instanceof Map)) {
                return "Error parsing response from AI model.";
            }
            Map firstPart = (Map) firstPartObj;

            Object textObj = firstPart.get("text");
            return textObj != null ? textObj.toString() : "I could not retrieve an answer at this time.";
        } catch (Exception e) {
            return "Error parsing response from AI model.";
        }
    }
}