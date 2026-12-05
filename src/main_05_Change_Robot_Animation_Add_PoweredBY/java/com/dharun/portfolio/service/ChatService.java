package com.dharun.portfolio.service;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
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

        Map requestBody = new HashMap();

        // 1. Add System Instruction Natively
        Map systemInstruction = new HashMap();
        systemInstruction.put("parts", Collections.singletonList(
                Collections.singletonMap("text", systemContextPrompt)
        ));
        requestBody.put("systemInstruction", systemInstruction);

        // 2. Build Turn History
        List contents = new ArrayList();

        if (request.getHistory() != null) {
            for (ChatRequest.ChatTurn turn : request.getHistory()) {
                if (turn != null && turn.getMessage() != null && !turn.getMessage().isBlank()) {
                    String role = "model".equalsIgnoreCase(turn.getRole()) ? "model" : "user";
                    Map historyPart = new HashMap();
                    historyPart.put("role", role);
                    historyPart.put("parts", Collections.singletonList(
                            Collections.singletonMap("text", turn.getMessage().trim())
                    ));
                    contents.add(historyPart);
                }
            }
        }

        // 3. Add Current User Message
        Map userPart = new HashMap();
        userPart.put("role", "user");
        userPart.put("parts", Collections.singletonList(
                Collections.singletonMap("text", userMessage)
        ));
        contents.add(userPart);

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

            StringBuilder answer = new StringBuilder();
            for (Object partObj : parts) {
                if (partObj instanceof Map) {
                    Object textObj = ((Map) partObj).get("text");
                    if (textObj != null && !textObj.toString().isBlank()) {
                        if (answer.length() > 0) answer.append("\n");
                        answer.append(textObj.toString());
                    }
                }
            }
            return answer.length() > 0 ? answer.toString()
                    : "I could not retrieve an answer at this time.";
        } catch (Exception e) {
            return "Error parsing response from AI model.";
        }
    }
}