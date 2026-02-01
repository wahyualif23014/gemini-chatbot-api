const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  msg.innerText = text; 
  
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tampilkan pesan user
  appendMessage('user', userMessage);
  input.value = '';

  const botMessageElement = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/generate-text', { 
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: userMessage 
      })
    });

    if (!response.ok) {
      throw new Error(`Server Error: ${response.status}`);
    }

    const data = await response.json();

    if (data.result) {
      botMessageElement.innerText = data.result;
    } else {
      botMessageElement.innerText = 'Maaf, saya tidak mengerti respons dari server.';
    }

  } catch (error) {
    console.error("Error fetching chat:", error);
    botMessageElement.innerText = 'Gagal terhubung ke server. Pastikan backend berjalan.';
    botMessageElement.style.color = 'red'; // Visual cue jika error
  }

  chatBox.scrollTop = chatBox.scrollHeight;
});
// Di script.js
const botMessageElement = appendMessage('bot', ''); // Kirim string kosong dulu
botMessageElement.innerHTML = `<div class="typing-indicator"><span></span><span></span><span></span></div>`; 
