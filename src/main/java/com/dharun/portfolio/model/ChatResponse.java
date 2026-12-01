package com.dharun.portfolio.model;

public class ChatResponse {
    private String reply;
    private int remainingTokens;
    private int maxTokens;
    private boolean locked;
    private long unlockAtEpochMs;

    public ChatResponse(String reply, int remainingTokens, int maxTokens, boolean locked, long unlockAtEpochMs) {
        this.reply = reply;
        this.remainingTokens = remainingTokens;
        this.maxTokens = maxTokens;
        this.locked = locked;
        this.unlockAtEpochMs = unlockAtEpochMs;
    }

    public String getReply() { return reply; }
    public int getRemainingTokens() { return remainingTokens; }
    public int getMaxTokens() { return maxTokens; }
    public boolean isLocked() { return locked; }
    public long getUnlockAtEpochMs() { return unlockAtEpochMs; }
}