package com.dharun.portfolio.service;

import com.dharun.portfolio.model.ChatRequest;
import com.dharun.portfolio.model.ChatResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StreamUtils;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    private static final String BOUNDARY_MESSAGE =
        "I am Dharunkumar's dedicated portfolio assistant! I can only answer questions about Dharun's skills, projects, education, experience, and how to connect with him. Feel free to pick one of the suggested questions or ask anything about his portfolio!";

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-3.5-flash-lite}")
    private String model;

    @Autowired
    private TokenQuotaService quotaService;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private String systemPrompt;

    @PostConstruct
    public void init() {
        String portfolioData = "";
        try {
            ClassPathResource resource = new ClassPathResource("portfolio-context.txt");
            portfolioData = StreamUtils.copyToString(resource.getInputStream(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            portfolioData = "Name: M. Dharunkumar. Role: Java & Spring Boot Full-Stack Developer.";
        }

        this.systemPrompt =
            "You are the official AI portfolio assistant for M. Dharunkumar.\n" +
            "STRICT RULES:\n" +
            "1. ONLY answer questions directly related to M. Dharunkumar's portfolio, technical skills, software projects, education, resume, work experience, or contact details.\n" +
            "2. ALWAYS maintain a warm, enthusiastic, confident, and positive tone that highlights Dharunkumar's strengths and capabilities.\n" +
            "3. OUT-OF-BOUNDARY RULE: If the user asks about ANYTHING outside M. Dharunkumar's portfolio (such as general programming tutorials, math, news, jokes, politics, weather, other people, or unrelated advice), DO NOT answer their question. Reply ONLY with this exact message:\n" +
            "\"" + BOUNDARY_MESSAGE + "\"\n" +
            "4. Keep every answer concise (2 to 4 short sentences) to save tokens.\n" +
            "5. Never invent projects or skills not present in the portfolio details below.\n\n" +
            "PORTFOLIO DETAILS:\n" + portfolioData;
    }

    public ChatResponse chat(String clientIp, ChatRequest request) {
        TokenQuotaService.QuotaStatus currentStatus = quotaService.getStatus(clientIp);
        if (currentStatus.locked()) {
            return new ChatResponse(
                "You have reached your chat token limit for this session. Please come back after the cooldown timer finishes!",
                0,
                currentStatus.maxTokens(),
                true,
                currentStatus.unlockAtEpochMs()
            );
        }

        String userMessage = request.getMessage() == null ? "" : request.getMessage().trim();
        if (userMessage.isEmpty()) {
            return new ChatResponse(
                "Please type a question or choose one of the suggested prompts about Dharunkumar!",
                currentStatus.remainingTokens(),
                currentStatus.maxTokens(),
                false,
                0L
            );
        }

        if (userMessage.length() > 400) {
            userMessage = userMessage.substring(0, 400);
        }

        if (apiKey == null || apiKey.isBlank()) {
            return new ChatResponse(
                "Chatbot API key is not configured on the server yet.",
                currentStatus.remainingTokens(),
                currentStatus.maxTokens(),
                false,
                0L
            );
        }

        try {
            Map<String, Object> payload = buildGeminiPayload(request.getHistory(), userMessage);
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;

            String rawResponse = restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(String.class);

            JsonNode root = objectMapper.readTree(rawResponse);
            String replyText = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText(BOUNDARY_MESSAGE);
            int totalTokens = root.path("usageMetadata").path("totalTokenCount").asInt(350);

            TokenQuotaService.QuotaStatus updated = quotaService.recordUsage(clientIp, totalTokens);

            return new ChatResponse(
                replyText.trim(),
                updated.remainingTokens(),
                updated.maxTokens(),
                updated.locked(),
                updated.unlockAtEpochMs()
            );
        } catch (Exception e) {
            return new ChatResponse(
                "I'm having a quick connection hiccup. Please try asking again in a moment!",
                currentStatus.remainingTokens(),
                currentStatus.maxTokens(),
                false,
                0L
            );
        }
    }

    private Map<String, Object> buildGeminiPayload(List<ChatRequest.ChatTurn> history, String userMessage) {
        Map<String, Object> body = new LinkedHashMap<>();

        body.put("system_instruction", Map.of(
            "parts", List.of(Map.of("text", systemPrompt))
        ));

        List> contents = new ArrayList<>();
        if (history != null && !history.isEmpty()) {
            int start = Math.max(0, history.size() - 4); // Keep last 4 turns to preserve tokens
            for (int i = start; i < history.size(); i++) {
                ChatRequest.ChatTurn turn = history.get(i);
                if (turn.getText() != null && !turn.getText().isBlank()) {
                    String role = "model".equalsIgnoreCase(turn.getRole()) ? "model" : "user";
                    contents.add(Map.of(
                        "role", role,
                        "parts", List.of(Map.of("text", turn.getText()))
                    ));
                }
            }
        }

        contents.add(Map.of(
            "role", "user",
            "parts", List.of(Map.of("text", userMessage))
        ));
        body.put("contents", contents);

        body.put("generationConfig", Map.of(
            "temperature", 0.3,
            "maxOutputTokens", 220
        ));

        return body;
    }
}