package com.dharun.portfolio.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenQuotaService {

    @Value("${chatbot.user.token-limit:2500}")
    private int maxTokensPerUser;

    @Value("${chatbot.user.cooldown-minutes:120}")
    private long cooldownMinutes;

    private final Map<String, UserQuota> quotaStore = new ConcurrentHashMap<>();

    public static class UserQuota {
        int tokensUsed = 0;
        long unlockAtEpochMs = 0L;
        long lastSeenEpochMs = Instant.now().toEpochMilli();
    }

    public QuotaStatus getStatus(String clientIp) {
        cleanupIfNeeded();
        UserQuota quota = quotaStore.computeIfAbsent(clientIp, k -> new UserQuota());
        synchronized (quota) {
            long now = Instant.now().toEpochMilli();
            quota.lastSeenEpochMs = now;

            if (quota.unlockAtEpochMs > 0 && now >= quota.unlockAtEpochMs) {
                quota.tokensUsed = 0;
                quota.unlockAtEpochMs = 0L;
            }

            boolean locked = quota.unlockAtEpochMs > now || quota.tokensUsed >= maxTokensPerUser;
            int remaining = Math.max(0, maxTokensPerUser - quota.tokensUsed);
            return new QuotaStatus(remaining, maxTokensPerUser, locked, quota.unlockAtEpochMs);
        }
    }

    public QuotaStatus recordUsage(String clientIp, int tokensConsumed) {
        UserQuota quota = quotaStore.computeIfAbsent(clientIp, k -> new UserQuota());
        synchronized (quota) {
            long now = Instant.now().toEpochMilli();
            quota.lastSeenEpochMs = now;
            quota.tokensUsed += Math.max(1, tokensConsumed);

            boolean locked = false;
            if (quota.tokensUsed >= maxTokensPerUser) {
                quota.tokensUsed = maxTokensPerUser;
                if (quota.unlockAtEpochMs <= now) {
                    quota.unlockAtEpochMs = now + (cooldownMinutes * 60_000L);
                }
                locked = true;
            }

            int remaining = Math.max(0, maxTokensPerUser - quota.tokensUsed);
            return new QuotaStatus(remaining, maxTokensPerUser, locked, quota.unlockAtEpochMs);
        }
    }

    private void cleanupIfNeeded() {
        if (quotaStore.size() > 2000) {
            long cutoff = Instant.now().toEpochMilli() - (cooldownMinutes * 60_000L);
            quotaStore.entrySet().removeIf(entry -> entry.getValue().lastSeenEpochMs < cutoff);
        }
    }

    public record QuotaStatus(int remainingTokens, int maxTokens, boolean locked, long unlockAtEpochMs) {}
}