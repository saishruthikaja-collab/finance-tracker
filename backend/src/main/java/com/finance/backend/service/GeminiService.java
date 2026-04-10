package com.finance.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.*;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final String GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

    public String askQuestion(String question) {
        try {
            System.out.println("API Key: " + apiKey); // Check if key is loaded
            System.out.println("Question: " + question);

            WebClient client = WebClient.create();

            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            Map<String, Object> part = new HashMap<>();
            part.put("text", question);
            content.put("parts", new Object[]{part});
            requestBody.put("contents", new Object[]{content});

            String response = client.post()
                    .uri(GEMINI_URL + "?key=" + apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.println("Response: " + response);
            return extractTextFromResponse(response);

        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
            e.printStackTrace();
            return "Sorry, I'm having trouble connecting. Please try again.";
        }
    }

    private String extractTextFromResponse(String response) {
        try {
            int start = response.indexOf("\"text\":\"") + 8;
            int end = response.indexOf("\"", start);
            return response.substring(start, end).replace("\\n", "\n").replace("\\\"", "\"");
        } catch (Exception e) {
            return "I couldn't process that. Please ask something else.";
        }
    }
}