document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "dharun_portfolio_chat_quota";
    const PREDEFINED_QUESTIONS = [
        "What are Dharun's core skills?",
        "Tell me about his top projects",
        "What is his educational background?",
        "Explain his Java to PHP career transition",
        "How can I contact or hire Dharun?"
    ];
    let chatHistory = [], isSending = false, cooldownTimer = null;

    const launcher = document.createElement("button");
    launcher.id = "portfolio-chat-launcher"; launcher.title = "Ask Dharun's AI Assistant";
    launcher.setAttribute("aria-label", "Open AI chat"); launcher.innerHTML = '<i class="fa-solid fa-robot"></i>';
    document.body.appendChild(launcher);
    const greeting = document.createElement('div');
    greeting.id = 'chat-greeting-bubble';
    greeting.innerHTML = '<strong>✦ Powered by Gemini AI</strong>Hi! How can I help you today?';
    document.body.appendChild(greeting);

    const chatWindow = document.createElement("div");
    chatWindow.id = "portfolio-chat-window";
    chatWindow.innerHTML = `
      <div class="chat-header"><div style="flex:1"><div class="chat-header-title"><span class="chat-status-dot"></span><span>Dharun's Portfolio AI</span></div><span class="chat-ai-subtitle"><span class="chat-ai-spark">✦</span> Powered by Gemini AI · Resume Assistant</span></div>
      <button class="chat-close-btn" id="portfolio-chat-close" aria-label="Close chat">&times;</button></div>
      <div class="chat-quota-bar"><span>Token usage</span><div class="chat-quota-track"><div class="chat-quota-fill" id="chat-quota-fill"></div></div><span id="chat-token-display">Checking quota…</span></div>
      <div class="chat-messages" id="portfolio-chat-messages"><div class="chat-msg bot"><p>Hi there! 👋 I'm Dharun's AI portfolio assistant.</p><p>I can explain his experience, technical skills, projects, education and career journey. What would you like to know?</p></div></div>
      <div class="chat-suggestions" id="portfolio-chat-suggestions"></div><div class="chat-cooldown-banner" id="portfolio-chat-cooldown"></div>
      <form class="chat-input-area" id="portfolio-chat-form"><input type="text" id="portfolio-chat-input" placeholder="Ask anything about Dharun..." maxlength="1000" autocomplete="off"/><button type="submit" id="portfolio-chat-send">Send</button></form>`;
    document.body.appendChild(chatWindow);

    const closeBtn = document.getElementById("portfolio-chat-close"), messagesEl = document.getElementById("portfolio-chat-messages");
    const suggestionsEl = document.getElementById("portfolio-chat-suggestions"), cooldownEl = document.getElementById("portfolio-chat-cooldown");
    const tokenDisplayEl = document.getElementById("chat-token-display"), quotaFill = document.getElementById('chat-quota-fill');
    const formEl = document.getElementById("portfolio-chat-form"), inputEl = document.getElementById("portfolio-chat-input"), sendBtn = document.getElementById("portfolio-chat-send");

    function openChat(){ chatWindow.classList.add('open'); greeting.style.display='none'; syncQuotaWithServer(); }
    function closeChat(){ chatWindow.classList.remove('open'); greeting.style.display='block'; }
    PREDEFINED_QUESTIONS.forEach(q => { const chip=document.createElement('button'); chip.type='button'; chip.className='chat-chip'; chip.textContent=q; chip.addEventListener('click',()=>handleSend(q)); suggestionsEl.appendChild(chip); });
    launcher.addEventListener('click',()=>chatWindow.classList.contains('open')?closeChat():openChat());
    greeting.addEventListener('click',openChat); closeBtn.addEventListener('click',closeChat);
    formEl.addEventListener('submit',e=>{e.preventDefault();const q=inputEl.value.trim();if(q)handleSend(q);});

    function renderMarkdown(target, text){
      const raw = window.marked ? marked.parse(String(text || ''), { breaks:true, gfm:true }) : String(text || '').replace(/\n/g,'<br>');
      target.innerHTML = window.DOMPurify ? DOMPurify.sanitize(raw,{USE_PROFILES:{html:true}}) : document.createTextNode(String(text || '')).textContent;
      target.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer';});
    }
    function appendMessage(role,text){const div=document.createElement('div');div.className=`chat-msg ${role}`;if(role==='bot')renderMarkdown(div,text);else div.textContent=text;messagesEl.appendChild(div);messagesEl.scrollTop=messagesEl.scrollHeight;return div;}
    function setControlsDisabled(disabled){inputEl.disabled=disabled;sendBtn.disabled=disabled;document.querySelectorAll('.chat-chip').forEach(c=>c.disabled=disabled);}
    function applyQuotaState(remaining,max,locked,unlockAt){
      if(typeof remaining!=='number'||typeof max!=='number')return;
      localStorage.setItem(STORAGE_KEY,JSON.stringify({remainingTokens:remaining,maxTokens:max,locked,unlockAtEpochMs:unlockAt}));
      tokenDisplayEl.textContent=`${remaining.toLocaleString()} / ${max.toLocaleString()} left`;
      quotaFill.style.width=`${Math.max(0,Math.min(100,(remaining/max)*100))}%`;
      if(cooldownTimer){clearInterval(cooldownTimer);cooldownTimer=null;}
      if(locked&&unlockAt>Date.now()){
        setControlsDisabled(true);cooldownEl.style.display='block';
        const tick=()=>{const ms=unlockAt-Date.now();if(ms<=0){clearInterval(cooldownTimer);cooldownEl.style.display='none';setControlsDisabled(false);syncQuotaWithServer();return;}const sec=Math.floor(ms/1000);cooldownEl.textContent=`Token limit reached. Chat reopens in ${Math.floor(sec/3600)}h ${Math.floor((sec%3600)/60)}m ${sec%60}s`;};
        tick();cooldownTimer=setInterval(tick,1000);
      }else{cooldownEl.style.display='none';setControlsDisabled(isSending);}
    }
    async function syncQuotaWithServer(){
      tokenDisplayEl.textContent='Checking quota…';
      try {
        const r=await fetch('/api/chat/status',{method:'GET',credentials:'same-origin',cache:'no-store',headers:{'Accept':'application/json'}});
        if(!r.ok) throw new Error('Quota status endpoint returned '+r.status);
        const d=await r.json();
        if(typeof d.remainingTokens!=='number'||typeof d.maxTokens!=='number') throw new Error('Invalid quota response');
        applyQuotaState(d.remainingTokens,d.maxTokens,!!d.locked,Number(d.unlockAtEpochMs||0));
      } catch(e) {
        const c=localStorage.getItem(STORAGE_KEY);
        if(c){try{const d=JSON.parse(c);applyQuotaState(d.remainingTokens,d.maxTokens,!!d.locked,Number(d.unlockAtEpochMs||0));tokenDisplayEl.title='Showing last saved quota; server status is temporarily unavailable.';}catch(_){tokenDisplayEl.textContent='Quota unavailable';}}
        else {tokenDisplayEl.textContent='Quota unavailable';quotaFill.style.width='0%';}
        console.error('Unable to load chatbot token quota:',e);
      }
    }
    async function handleSend(text){
      if(isSending)return;isSending=true;inputEl.value='';setControlsDisabled(true);appendMessage('user',text);
      const thinking=appendMessage('bot','');thinking.innerHTML='<span class="chat-typing">Thinking <i></i><i></i><i></i></span>';
      try{
        const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:chatHistory})});
        const data=await res.json();
        renderMarkdown(thinking,data.reply || data.message || data.error || 'I could not generate a response. Please try again.');
        if(res.ok&&!data.locked){chatHistory.push({role:'user',message:text},{role:'model',message:data.reply});}
        if(typeof data.remainingTokens==='number'&&typeof data.maxTokens==='number')applyQuotaState(data.remainingTokens,data.maxTokens,!!data.locked,Number(data.unlockAtEpochMs||0));
        else {setControlsDisabled(false);await syncQuotaWithServer();}
      }catch(err){thinking.textContent='Unable to connect right now. Please try again shortly.';setControlsDisabled(false);}
      finally{isSending=false;if(cooldownEl.style.display==='none'||!cooldownEl.style.display)setControlsDisabled(false);messagesEl.scrollTop=messagesEl.scrollHeight;}
    }
    // Welcome chat automatically whenever the portfolio page is opened or refreshed.
    syncQuotaWithServer();
    window.setTimeout(()=>{openChat();},900);
});
