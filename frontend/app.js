// DOM elements
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const resetButton = document.getElementById('reset-button');
const chatContainer = document.getElementById('chat-container');
const loading = document.getElementById('loading');

let sessionStartTime = new Date();

// Function to add a message bubble
function addMessage(content, isUser, tags = []) {
  const bubble = document.createElement('div');
  bubble.className = isUser
    ? 'flex justify-end mb-4'
    : 'flex justify-start mb-4';

  const bubbleContent = document.createElement('div');
  bubbleContent.className = isUser
    ? 'bg-slate-700 text-white px-4 py-3 rounded-2xl max-w-[70%]'
    : 'bg-emerald-500/10 text-emerald-200 px-4 py-3 rounded-2xl max-w-[80%] shadow-lg';
  bubbleContent.textContent = content;

  bubble.appendChild(bubbleContent);

  if (!isUser && tags.length > 0) {
    const tagContainer = document.createElement('div');
    tagContainer.className = 'text-xs text-slate-400 mt-1 ml-4';
    tagContainer.textContent = tags.join(' • ');
    bubble.appendChild(tagContainer);
  }

  chatContainer.appendChild(bubble);
  scrollToBottom();
}

// Function to show typing animation
function showTyping() {
  const typingBubble = document.createElement('div');
  typingBubble.className = 'flex justify-start mb-4';
  typingBubble.id = 'typing-bubble';

  const typingContent = document.createElement('div');
  typingContent.className = 'bg-emerald-500/10 text-emerald-200 px-4 py-3 rounded-2xl';
  typingContent.innerHTML = '<div class="flex space-x-1"><div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div><div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div><div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div></div>';

  typingBubble.appendChild(typingContent);
  chatContainer.appendChild(typingBubble);
  scrollToBottom();
}

// Function to hide typing animation
function hideTyping() {
  const typingBubble = document.getElementById('typing-bubble');
  if (typingBubble) {
    typingBubble.remove();
  }
}

// Function to scroll to bottom of chat
function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Function to reset chat
function resetChat() {
  chatContainer.innerHTML = '';
  sessionStartTime = new Date();
  addInitialGreeting();
}

// Function to add initial greeting
function addInitialGreeting() {
  const greeting = "I'm here.\nYou don't need to have the right words.\nJust start.";
  addMessage(greeting, false, ['Presence', 'Invitation', 'Beginning']);
}

// Function to send message
async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  messageInput.value = '';
  addMessage(message, true);
  loading.classList.remove('hidden');
  showTyping();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    hideTyping();

    if (response.ok) {
      // Random tags for AI responses
      const possibleTags = [
        ['Reflection', 'Insight', 'Action'],
        ['Clarity', 'Growth', 'Direction'],
        ['Wisdom', 'Support', 'Guidance'],
        ['Perspective', 'Understanding', 'Progress']
      ];
      const randomTags = possibleTags[Math.floor(Math.random() * possibleTags.length)];
      addMessage(data.response, false, randomTags);
    } else {
      addMessage('Sorry, I encountered an error. Please try again.', false);
    }
  } catch (error) {
    console.error('Error sending message:', error);
    hideTyping();
    addMessage('Network error. Please check your connection and try again.', false);
  }

  loading.classList.add('hidden');
}

// Event listeners
sendButton.addEventListener('click', sendMessage);
resetButton.addEventListener('click', resetChat);

messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

// Initialize
addInitialGreeting();
messageInput.focus();