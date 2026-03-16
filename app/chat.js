// Toggle Visibility
function toggleChat() {
    const win = document.getElementById('chat-window');
    win.classList.toggle('chat-hidden');
    
    // Auto-shrink when closing
    if (win.classList.contains('chat-hidden')) {
        win.classList.remove('expanded');
        document.getElementById('expand-btn').innerText = '⛶';
    }
}

// Expand/Shrink Window
function expandChat() {
    const win = document.getElementById('chat-window');
    const btn = document.getElementById('expand-btn');
    if (!win) return;

    win.classList.toggle('expanded');
    btn.innerText = win.classList.contains('expanded') ? '❐' : '⛶';
}

// Handle Enter Key
function handleKey(e) { 
    if (e.key === 'Enter') sendMessage(); 
}

// Talk to Gemini 3 Bridge
async function sendMessage() {
    const input = document.getElementById('user-input');
    const body = document.getElementById('chat-body');
    const text = input.value.trim();
    
    if (!text) return;

    body.innerHTML += `<div class="msg user-msg">${text}</div>`;
    input.value = '';
    body.scrollTop = body.scrollHeight;

    const typingId = 'typing-' + Date.now();
    body.innerHTML += `<div id="${typingId}" class="msg ai-msg">...</div>`;
    body.scrollTop = body.scrollHeight;

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: text })
        });

        const data = await response.json();
        const aiMessage = data.text ? data.text : "I'm having trouble connecting to my brain!";
        document.getElementById(typingId).innerText = aiMessage;

    } catch (error) {
        document.getElementById(typingId).innerText = "🚨 Connection to Bridge lost.";
    }
    body.scrollTop = body.scrollHeight;
}