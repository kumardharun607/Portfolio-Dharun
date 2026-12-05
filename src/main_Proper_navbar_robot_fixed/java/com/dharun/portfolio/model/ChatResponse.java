package com.dharun.portfolio.model;

public class ChatResponse {

    private String reply;
    private int remainingTokens;
    private int usedTokens;
    private boolean locked;
    private long resetTimeMillis;
    private long unlockAtEpochMs;

    public ChatResponse() {
    }

    public ChatResponse(String reply, boolean locked) {
        this.reply = reply;
        this.locked = locked;
    }

    public ChatResponse(String reply, int remainingTokens, int usedTokens, boolean locked, long resetTimeMillis) {
        this.reply = reply;
        this.remainingTokens = remainingTokens;
        this.usedTokens = usedTokens;
        this.locked = locked;
        this.resetTimeMillis = resetTimeMillis;
    }

    public String getReply() {
        return reply;
    }

    public void setReply(String reply) {
        this.reply = reply;
    }

    public int getRemainingTokens() {
        return remainingTokens;
    }

    public void setRemainingTokens(int remainingTokens) {
        this.remainingTokens = remainingTokens;
    }

    public int getUsedTokens() {
        return usedTokens;
    }

    public void setUsedTokens(int usedTokens) {
        this.usedTokens = usedTokens;
    }

    public boolean isLocked() {
        return locked;
    }

    public void setLocked(boolean locked) {
        this.locked = locked;
    }

    public long getUnlockAtEpochMs() { return unlockAtEpochMs; }

    public void setUnlockAtEpochMs(long unlockAtEpochMs) { this.unlockAtEpochMs = unlockAtEpochMs; }

    public long getResetTimeMillis() {
        return resetTimeMillis;
    }

    public void setResetTimeMillis(long resetTimeMillis) {
        this.resetTimeMillis = resetTimeMillis;
    }
}