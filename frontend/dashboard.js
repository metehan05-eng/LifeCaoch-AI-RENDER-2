// Dashboard functionality

let currentConversationId = null;
let authToken = localStorage.getItem('lifecoach_token');

// DOM elements
const userEmail = document.getElementById('user-email');
const logoutButton = document.getElementById('logout-button');
const conversationsList = document.getElementById('conversations-list');
const chatContainer = document.getElementById('chat-container');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const loading = document.getElementById('loading');
const emptyState = document.getElementById('empty-state');
const chatArea = document.getElementById('chat-area');
const newConversationButton = document.getElementById('new-conversation-button');
const startConversationButton = document.getElementById('start-conversation-button');
const newConversationModal = document.getElementById('new-conversation-modal');
const conversationTitleInput = document.getElementById('conversation-title-input');
const createConversationBtn = document.getElementById('create-conversation');
const cancelNewConversationBtn = document.getElementById('cancel-new-conversation');

// Auth headers
function getAuthHeaders() {
  return {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  };
}

// Check authentication
if (!authToken) {
  window.location.href = 'login.html';
}

// Load user profile
async function loadUserProfile() {
  try {
    const response = await fetch('/api/auth/profile', {
      headers: getAuthHeaders()
    });

    if (response.ok) {
      const data = await response.json();
      userEmail.textContent = data.user.email;
    } else {
      logout();
    }
  } catch (error) {
    console.error('Error loading profile:', error);
    logout();
  }
}

// Logout
function logout() {
  localStorage.removeItem('lifecoach_token');
  window.location.href = 'login.html';
}

// Load conversations
async function loadConversations() {
  try {
    const response = await fetch('/api/conversations', {
      headers: getAuthHeaders()
    });

    if (response.ok) {
      const data = await response.json();
      renderConversations(data.conversations);
    }
  } catch (error) {
    console.error('Error loading conversations:', error);
  }
}

// Render conversations list
function renderConversations(conversations) {
  conversationsList.innerHTML = '';

  if (conversations.length === 0) {
    conversationsList.innerHTML = '<div class="text-slate-400 text-sm p-4 text-center">No conversations yet</div>';
    return;
  }

  conversations.forEach(conversation => {
    const conversationEl = document.createElement('div');
    conversationEl.className = `p-3 rounded-lg cursor-pointer transition-colors mb-1 ${
      conversation._id === currentConversationId ? 'bg-emerald-500/20 border-l-4 border-emerald-400' : 'hover:bg-slate-700'
    }`;
    conversationEl.innerHTML = `
      <div class="font-medium text-sm truncate">${conversation.title}</div>
      <div class="text-xs text-slate-400 mt-1">
        ${new Date(conversation.updated_at).toLocaleDateString()}
      </div>
    `;

    conversationEl.addEventListener('click', () => selectConversation(conversation._id));
    conversationsList.appendChild(conversationEl);
  });
}

// Select conversation
async function selectConversation(conversationId) {
  currentConversationId = conversationId;
  loadConversations(); // Refresh to show selection

  try {
    const response = await fetch(`/api/conversations/${conversationId}`, {
      headers: getAuthHeaders()
    });

    if (response.ok) {
      const data = await response.json();
      renderMessages(data.messages);
      showChatArea();
    }
  } catch (error) {
    console.error('Error loading conversation:', error);
  }
}

// Render messages
function renderMessages(messages) {
  chatContainer.innerHTML = '';

  messages.forEach(message => {
    addMessageToUI(message.content, message.role === 'assistant', false);
  });

  scrollToBottom();
}

// Add message to UI
function addMessageToUI(content, isAI, animate = true) {
  const messageEl = document.createElement('div');
  messageEl.className = isAI
    ? 'flex justify-start mb-4'
    : 'flex justify-end mb-4';

  const messageContent = document.createElement('div');
  messageContent.className = isAI
    ? 'bg-emerald-500/10 text-emerald-200 px-4 py-3 rounded-2xl max-w-[80%] shadow-lg'
    : 'bg-slate-700 text-white px-4 py-3 rounded-2xl max-w-[70%]';
  messageContent.textContent = content;

  messageEl.appendChild(messageContent);
  chatContainer.appendChild(messageEl);

  if (animate) {
    scrollToBottom();
  }
}

// Show typing indicator
function showTyping() {
  const typingEl = document.createElement('div');
  typingEl.className = 'flex justify-start mb-4';
  typingEl.id = 'typing-indicator';
  typingEl.innerHTML = `
    <div class="bg-emerald-500/10 text-emerald-200 px-4 py-3 rounded-2xl shadow-lg">
      <div class="flex space-x-1">
        <div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
        <div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
        <div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
      </div>
    </div>
  `;

  chatContainer.appendChild(typingEl);
  scrollToBottom();
}

// Hide typing indicator
function hideTyping() {
  const typingEl = document.getElementById('typing-indicator');
  if (typingEl) {
    typingEl.remove();
  }
}

// Scroll to bottom
function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Show/hide chat area
function showChatArea() {
  emptyState.classList.add('hidden');
  chatArea.classList.remove('hidden');
}

function showEmptyState() {
  chatArea.classList.add('hidden');
  emptyState.classList.remove('hidden');
}

// Send message
async function sendMessage() {
  const content = messageInput.value.trim();
  if (!content || !currentConversationId) return;

  messageInput.value = '';
  addMessageToUI(content, false);
  loading.classList.remove('hidden');
  showTyping();

  try {
    const response = await fetch(`/api/messages/${currentConversationId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content })
    });

    if (response.ok) {
      const data = await response.json();
      hideTyping();
      addMessageToUI(data.aiMessage.content, true);

      // Refresh conversations to update timestamp
      loadConversations();
    }
  } catch (error) {
    console.error('Error sending message:', error);
    hideTyping();
    addMessageToUI('Sorry, there was an error sending your message.', true);
  }

  loading.classList.add('hidden');
}

// New conversation modal
function showNewConversationModal() {
  newConversationModal.classList.remove('hidden');
  newConversationModal.classList.add('flex');
  conversationTitleInput.focus();
}

function hideNewConversationModal() {
  newConversationModal.classList.add('hidden');
  newConversationModal.classList.remove('flex');
  conversationTitleInput.value = '';
}

// Create new conversation
async function createNewConversation() {
  const title = conversationTitleInput.value.trim();
  if (!title) return;

  try {
    const response = await fetch('/api/conversations', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title })
    });

    if (response.ok) {
      const data = await response.json();
      hideNewConversationModal();
      selectConversation(data.conversation._id);
      loadConversations();
    }
  } catch (error) {
    console.error('Error creating conversation:', error);
  }
}

// Event listeners
logoutButton.addEventListener('click', logout);
sendButton.addEventListener('click', sendMessage);
newConversationButton.addEventListener('click', showNewConversationModal);
startConversationButton.addEventListener('click', showNewConversationModal);

createConversationBtn.addEventListener('click', createNewConversation);
cancelNewConversationBtn.addEventListener('click', hideNewConversationModal);

conversationTitleInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    createNewConversation();
  }
});

messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

// Initialize
loadUserProfile();
loadConversations();
showEmptyState();