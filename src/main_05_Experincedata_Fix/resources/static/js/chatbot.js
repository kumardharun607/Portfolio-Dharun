document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "dharun_portfolio_chat_quota";
    const PREDEFINED_QUESTIONS = [
        "What are Dharun's core skills?",
        "Tell me about his top projects",
        "What is his educational background?",
        "How can I contact or hire Dharun?"
    ];

    let chatHistory = [];
    let isSending = false;
    let cooldownTimer = null;

    // Inject Floating Launcher & Chat Window into DOM
    const launcher = document.createElement("button");
    launcher.id = "portfolio-chat-launcher";
    launcher.title = "Ask Dharun's AI Assistant";
    launcher.innerHTML = "💬";
    document.body.appendChild(launcher);

    const chatWindow = document.createElement("div");
    chatWindow.id = "portfolio-chat-window";
    chatWindow.innerHTML = `
        <div class="chat-header">
            <div class="chat-header-title">
                <span class="chat-status-dot"></span>
                <span>Dharun's Portfolio AI</span>
            </div>
            <button class="chat-close-btn" id="portfolio-chat-close" aria-label="Close chat">&times;</button>
        </div>
        <div class="chat-quota-bar">
            <span>Session Tokens</span>
            <span id="chat-token-display">Loading...</span>
        </div>
        <div class="chat-messages" id="portfolio-chat-messages">
            <div class="chat-msg bot">
                Hi there! 👋 I'm Dharunkumar's portfolio assistant. Ask me anything about Dharun's skills, projects, resume, or how to get in touch!
            </div>
        </div>
        <div class="chat-suggestions" id="portfolio-chat-suggestions"></div>
        <div class="chat-cooldown-banner" id="portfolio-chat-cooldown"></div>
        <form class="chat-input-area" id="portfolio-chat-form">
            <input type="text" id="portfolio-chat-input" placeholder="Ask about Dharun's portfolio..." maxlength="400" autocomplete="off" />
            <button type="submit" id="portfolio-chat-send">Send</button>
        </form>
    `;
    document.body.appendChild(chatWindow);

    const closeBtn = document.getElementById("portfolio-chat-close");
    const messagesEl = document.getElementById("portfolio-chat-messages");
    const suggestionsEl = document.getElementById("portfolio-chat-suggestions");
    const cooldownEl = document.getElementById("portfolio-chat-cooldown");
    const tokenDisplayEl = document.getElementById("chat-token-display");
    const formEl = document.getElementById("portfolio-chat-form");
    const inputEl = document.getElementById("portfolio-chat-input");
    const sendBtn = document.getElementById("portfolio-chat-send");

    // Render Predefined Question Chips
    PREDEFINED_QUESTIONS.forEach((question) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chat-chip";
        chip.textContent = question;
        chip.addEventListener("click", () => handleSend(question));
        suggestionsEl.appendChild(chip);
    });

    launcher.addEventListener("click", () => {
        chatWindow.classList.toggle("open");
        if (chatWindow.classList.contains("open")) {
            syncQuotaWithServer();
            inputEl.focus();
        }
    });

    closeBtn.addEventListener("click", () => {
        chatWindow.classList.remove("open");
    });

    formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = inputEl.value.trim();
        if (text) {
            handleSend(text);
        }
    });

    function appendMessage(role, text) {
        const div = document.createElement("div");
        div.className = `chat-msg ${role}`;
        div.textContent = text;
        messagesEl.appendChild(div);
        messagesEl.scrollTop = messagesEl.scrollHeight;
        return div;
    }

    function setControlsDisabled(disabled) {
        inputEl.disabled = disabled;
        sendBtn.disabled = disabled;
        document.querySelectorAll(".chat-chip").forEach((c) => (c.disabled = disabled));
    }

    function applyQuotaState(remainingTokens, maxTokens, locked, unlockAtEpochMs) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ remainingTokens, maxTokens, locked, unlockAtEpochMs }));
        tokenDisplayEl.textContent = `${remainingTokens} / ${maxTokens} left`;

        if (cooldownTimer) {
            clearInterval(cooldownTimer);
            cooldownTimer = null;
        }

        if (locked && unlockAtEpochMs > Date.now()) {
            setControlsDisabled(true);
            cooldownEl.style.display = "block";

            const updateCountdown = () => {
                const diffMs = unlockAtEpochMs - Date.now();
                if (diffMs <= 0) {
                    clearInterval(cooldownTimer);
                    cooldownEl.style.display = "none";
                    setControlsDisabled(false);
                    syncQuotaWithServer();
                    return;
                }
                const totalSec = Math.floor(diffMs / 1000);
                const hrs = String(Math.floor(totalSec / 3600)).padStart(2, "0");
                const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
                const secs = String(totalSec % 60).padStart(2, "0");
                cooldownEl.textContent = `Token limit reached. Chat reopens in ${hrs}h ${mins}m ${secs}s`;
            };

            updateCountdown();
            cooldownTimer = setInterval(updateCountdown, 1000);
        } else {
            cooldownEl.style.display = "none";
            setControlsDisabled(isSending);
        }
    }

    async function syncQuotaWithServer() {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
            const parsed = JSON.parse(cached);
            applyQuotaState(parsed.remainingTokens, parsed.maxTokens, parsed.locked, parsed.unlockAtEpochMs);
        }

        try {
            const res = await fetch("/api/chat/status");
            if (res.ok) {
                const data = await res.json();
                applyQuotaState(data.remainingTokens, data.maxTokens, data.locked, data.unlockAtEpochMs);
            }
        } catch (err) {
            // Keep cached UI state if offline
        }
    }

    async function handleSend(text) {
        if (isSending) return;
        isSending = true;
        inputEl.value = "";
        setControlsDisabled(true);

        appendMessage("user", text);
        const typingBubble = appendMessage("bot", "Thinking...");

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: text,
                    history: chatHistory
                })
            });

            const data = await res.json();
            typingBubble.textContent = data.reply;

            if (res.ok && !data.locked) {
                chatHistory.push({ role: "user", message: text });
                chatHistory.push({ role: "model", message: data.reply });
            }

            isSending = false;
            applyQuotaState(data.remainingTokens, data.maxTokens, data.locked, data.unlockAtEpochMs);
        } catch (err) {
            typingBubble.textContent = "Unable to connect right now. Please try again shortly.";
            isSending = false;
            setControlsDisabled(false);
        }
    }

    syncQuotaWithServer();
});