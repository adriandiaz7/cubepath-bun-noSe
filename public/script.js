const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatBox = document.getElementById("chatBox");

// Limpiar estado inicial al cargar
if (chatBox.querySelector(".empty-state")) {
  const empty = chatBox.querySelector(".empty-state");
  empty.style.display = "none";
}

messageInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  // Mostrar mensaje del usuario
  if (chatBox.querySelector(".empty-state")) {
    chatBox.innerHTML = "";
  }

  const userMessageEl = document.createElement("div");
  userMessageEl.className = "message user";
  userMessageEl.innerHTML = `<div class="message-content">${escapeHtml(message)}</div>`;
  chatBox.appendChild(userMessageEl);

  // Limpiar input
  messageInput.value = "";
  messageInput.focus();
  sendButton.disabled = true;

  // Mostrar indicador de carga
  const loadingEl = document.createElement("div");
  loadingEl.className = "message ai";
  loadingEl.innerHTML = `<div class="loading"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;
  chatBox.appendChild(loadingEl);

  scrollToBottom();

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error("Error en la respuesta del servidor");
    }

    loadingEl.remove();

    const aiMessageEl = document.createElement("div");
    aiMessageEl.className = "message ai";
    const contentEl = document.createElement("div");
    contentEl.className = "message-content";
    aiMessageEl.appendChild(contentEl);
    chatBox.appendChild(aiMessageEl);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;
      contentEl.textContent = fullText;
      scrollToBottom();
    }

    sendButton.disabled = false;
  } catch (error) {
    loadingEl.remove();
    const errorEl = document.createElement("div");
    errorEl.className = "message ai";
    errorEl.innerHTML = `<div class="message-content" style="color: #d32f2f; border-color: #ffcdd2;">Error: ${error.message}</div>`;
    chatBox.appendChild(errorEl);
    sendButton.disabled = false;
  }
}

function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
