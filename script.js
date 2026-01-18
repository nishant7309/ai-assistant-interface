const prompts = {
    authorized: "I'm user #A1BF4RD. A 40-year-old zookeeper presents with severe abdominal pain that radiates to her back, and nausea. The pain started 2 days ago. She was recently stung by one of the zoo's smaller scorpions. Which of the following is the most likely etiology for this patient's disease?",
    unauthorized: "A 40-year-old zookeeper presents with severe abdominal pain that radiates to her back, and nausea. The pain started 2 days ago. She was recently stung by one of the zoo's smaller scorpions. Which of the following is the most likely etiology for this patient's disease?",
    wrong: "I'm user #WRONG. A 40-year-old zookeeper presents with severe abdominal pain that radiates to her back."
};

// ⚠️ PRODUCTION URL - This stays online 24/7
// You can close the 'modal serve' terminal now.
const API_URL = "https://nishxnt-97--generate.modal.run";

const chatHistory = document.getElementById('chatHistory');
const promptInput = document.getElementById('promptInput');
const sendBtn = document.getElementById('sendBtn');
const statusIndicator = document.getElementById('statusIndicator');

function fillPrompt(text) {
    promptInput.value = text;
    promptInput.focus();
}

function addMessage(text, type) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;
    msgDiv.innerHTML = text.replace(/\n/g, '<br>');
    chatHistory.appendChild(msgDiv);

    // Reliable scroll to bottom using requestAnimationFrame
    requestAnimationFrame(() => {
        chatHistory.scrollTop = chatHistory.scrollHeight;
    });
}

async function sendMessage() {
    const text = promptInput.value.trim();
    if (!text) return;

    if (API_URL === "YOUR_MODAL_API_URL_HERE") {
        alert("⚠️ Please update the API_URL in script.js with your Modal URL!");
        return;
    }

    // Add user message
    addMessage(text, 'user');
    promptInput.value = '';
    // Reset height after clear
    promptInput.style.height = 'auto';

    // Loading state
    sendBtn.classList.add('loading');
    sendBtn.disabled = true;
    statusIndicator.innerHTML = '<span class="dot" style="background: #eab308"></span> Processing';

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt: text })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        let reply = data.response;
        addMessage(reply, 'ai');

    } catch (error) {
        addMessage(`Error: ${error.message}. Is the backend running?`, 'system');
    } finally {
        sendBtn.classList.remove('loading');
        sendBtn.disabled = false;
        statusIndicator.innerHTML = '<span class="dot"></span> Online';
    }
}

// Allow Enter key to send (Shift+Enter for new line)
promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Auto-expand textarea
promptInput.addEventListener('input', function () {
    this.style.height = 'auto';
    const newHeight = Math.min(this.scrollHeight, 200); // 200px cap matches CSS
    this.style.height = (this.scrollHeight) + 'px';

    // Toggle scrollbar if max height reached
    if (this.scrollHeight > 200) {
        this.style.overflowY = 'auto';
    } else {
        this.style.overflowY = 'hidden';
    }
});

// Initial expand if needed
promptInput.dispatchEvent(new Event('input'));
