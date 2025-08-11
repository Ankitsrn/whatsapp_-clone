// WhatsApp Web Clone JavaScript

// Sample conversation data
const conversationsData = {
  "conversations": [
    {
      "wa_id": "919937320320",
      "name": "Ravi Kumar",
      "messages": [
        {
          "id": "wamid.HBgMOTE5OTY3NTc4NzIwFQIAEhggMTIzQURFRjEyMzQ1Njc4OTA=",
          "from": "919937320320",
          "timestamp": "1754400000",
          "body": "Hi, I'd like to know more about your services.",
          "type": "text",
          "status": "read",
          "sent_by_me": false
        },
        {
          "id": "wamid.HBgMOTE5OTY3NTc4NzIwFQIAEhggNDc4NzZBQ0YxMjdCQ0VFOTk2NzA3MTI4RkZCNjYyMjc=",
          "from": "918329446654",
          "timestamp": "1754400020",
          "body": "Hi Ravi! Sure, I'd be happy to help you with that. Could you tell me what you're looking for?",
          "type": "text",
          "status": "read",
          "sent_by_me": true
        }
      ],
      "lastMessage": "Hi Ravi! Sure, I'd be happy to help you with that. Could you tell me what you're looking for?",
      "lastMessageTime": "1754400020",
      "unreadCount": 0
    },
    {
      "wa_id": "929967673820",
      "name": "Neha Joshi",
      "messages": [
        {
          "id": "wamid.HBgMOTI5OTY3NjczODIwFQIAEhggQ0FBQkNERUYwMDFGRjEyMzQ1NkZGQTk5RTJCM0I2NzY=",
          "from": "929967673820",
          "timestamp": "1754401000",
          "body": "Hi, I saw your ad. Can you share more details?",
          "type": "text",
          "status": "delivered",
          "sent_by_me": false
        },
        {
          "id": "wamid.HBgMOTI5OTY3NjczODIwFQIAEhggM0RFNDkxRjEwNDhDQzgwMzk3NzA1ODc1RkU3QzI0MzU=",
          "from": "918329446654",
          "timestamp": "1754401030",
          "body": "Hi Neha! Absolutely. We offer curated home decor pieces—are you looking for nameplates, wall art, or something else?",
          "type": "text",
          "status": "delivered",
          "sent_by_me": true
        }
      ],
      "lastMessage": "Hi Neha! Absolutely. We offer curated home decor pieces—are you looking for nameplates, wall art, or something else?",
      "lastMessageTime": "1754401030",
      "unreadCount": 0
    }
  ],
  "currentUser": {
    "name": "Business Account",
    "phone": "918329446654"
  }
};

// Global state
let conversations = conversationsData.conversations;
let currentUser = conversationsData.currentUser;
let activeChat = null;
let messageIdCounter = Date.now();

// DOM Elements - will be initialized after DOM loads
let chatList, emptyState, chatContainer, contactName, contactInitials, contactAvatar;
let messagesList, messageInput, sendBtn, searchInput;

// Utility functions
function formatTimestamp(timestamp) {
  const date = new Date(parseInt(timestamp) * 1000);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  
  if (isToday) {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  }
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();
  
  if (isYesterday) {
    return 'Yesterday';
  }
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });
}

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function generateStatusIcon(status) {
  const tickSVG = `
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
    </svg>
  `;

  const singleTickSVG = `
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512z"/>
    </svg>
  `;

  switch (status) {
    case 'sent':
      return `<span class="status-tick sent">${singleTickSVG}</span>`;
    case 'delivered':
      return `<span class="status-tick delivered">${tickSVG}</span>`;
    case 'read':
      return `<span class="status-tick read">${tickSVG}</span>`;
    default:
      return '';
  }
}

function truncateMessage(message, maxLength = 50) {
  if (message.length <= maxLength) return message;
  return message.substring(0, maxLength) + '...';
}

// Render functions
function renderChatList() {
  if (!chatList) return;
  
  chatList.innerHTML = '';
  
  conversations.forEach((conversation, index) => {
    const chatItem = document.createElement('div');
    chatItem.className = 'chat-item';
    chatItem.dataset.chatId = conversation.wa_id;
    
    const initials = getInitials(conversation.name);
    const formattedTime = formatTimestamp(conversation.lastMessageTime);
    const truncatedMessage = truncateMessage(conversation.lastMessage);
    
    chatItem.innerHTML = `
      <div class="chat-avatar">
        <span>${initials}</span>
      </div>
      <div class="chat-info">
        <div class="chat-header-info">
          <h3 class="chat-name">${conversation.name}</h3>
          <span class="chat-time">${formattedTime}</span>
        </div>
        <p class="chat-preview">${truncatedMessage}</p>
      </div>
    `;
    
    chatItem.addEventListener('click', () => {
      openChat(conversation.wa_id);
    });
    
    chatList.appendChild(chatItem);
  });
}

function renderMessages() {
  if (!activeChat || !messagesList) return;
  
  messagesList.innerHTML = '';
  
  const conversation = conversations.find(c => c.wa_id === activeChat);
  if (!conversation) return;
  
  conversation.messages.forEach(message => {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.sent_by_me ? 'sent' : 'received'}`;
    
    const formattedTime = formatTimestamp(message.timestamp);
    const statusIcon = message.sent_by_me ? generateStatusIcon(message.status) : '';
    
    messageDiv.innerHTML = `
      <div class="message-bubble">
        <div class="message-content">${message.body}</div>
        <div class="message-meta">
          <span class="message-time">${formattedTime}</span>
          ${statusIcon}
        </div>
      </div>
    `;
    
    messagesList.appendChild(messageDiv);
  });
  
  // Scroll to bottom
  setTimeout(() => {
    if (messagesList.parentElement) {
      messagesList.parentElement.scrollTop = messagesList.parentElement.scrollHeight;
    }
  }, 100);
}

function openChat(waId) {
  activeChat = waId;
  const conversation = conversations.find(c => c.wa_id === waId);
  
  if (!conversation) return;
  
  // Update UI state
  if (emptyState) emptyState.classList.add('hidden');
  if (chatContainer) chatContainer.classList.remove('hidden');
  
  // Update active chat in sidebar
  document.querySelectorAll('.chat-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.chatId === waId) {
      item.classList.add('active');
    }
  });
  
  // Update header
  if (contactName) contactName.textContent = conversation.name;
  if (contactInitials) contactInitials.textContent = getInitials(conversation.name);
  
  // Render messages
  renderMessages();
  
  // Focus message input
  if (messageInput) messageInput.focus();
}

function sendMessage() {
  if (!messageInput) return;
  
  const messageText = messageInput.value.trim();
  
  if (!messageText || !activeChat) return;
  
  const conversation = conversations.find(c => c.wa_id === activeChat);
  if (!conversation) return;
  
  // Create new message
  const newMessage = {
    id: `wamid.local_${messageIdCounter++}_${Date.now()}`,
    from: currentUser.phone,
    timestamp: Math.floor(Date.now() / 1000).toString(),
    body: messageText,
    type: "text",
    status: "sent",
    sent_by_me: true
  };
  
  // Add to conversation
  conversation.messages.push(newMessage);
  conversation.lastMessage = messageText;
  conversation.lastMessageTime = newMessage.timestamp;
  
  // Clear input
  messageInput.value = '';
  
  // Re-render
  renderMessages();
  renderChatList();
  
  // Simulate status updates
  setTimeout(() => {
    newMessage.status = 'delivered';
    renderMessages();
  }, 1000);
  
  setTimeout(() => {
    newMessage.status = 'read';
    renderMessages();
  }, 3000);
}

function setupEventListeners() {
  // Send button
  if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
  }
  
  // Enter key in message input
  if (messageInput) {
    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
      }
    });
  }
  
  // Search functionality
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      
      const chatItems = document.querySelectorAll('.chat-item');
      chatItems.forEach(item => {
        const chatNameEl = item.querySelector('.chat-name');
        const chatPreviewEl = item.querySelector('.chat-preview');
        
        if (chatNameEl && chatPreviewEl) {
          const chatName = chatNameEl.textContent.toLowerCase();
          const chatPreview = chatPreviewEl.textContent.toLowerCase();
          
          if (chatName.includes(query) || chatPreview.includes(query)) {
            item.style.display = 'flex';
          } else {
            item.style.display = 'none';
          }
        }
      });
    });
  }
}

// Initialize the app
function initApp() {
  // Initialize DOM elements
  chatList = document.getElementById('chatList');
  emptyState = document.getElementById('emptyState');
  chatContainer = document.getElementById('chatContainer');
  contactName = document.getElementById('contactName');
  contactInitials = document.getElementById('contactInitials');
  contactAvatar = document.getElementById('contactAvatar');
  messagesList = document.getElementById('messagesList');
  messageInput = document.getElementById('messageInput');
  sendBtn = document.getElementById('sendBtn');
  searchInput = document.querySelector('.search-input');
  
  // Setup event listeners
  setupEventListeners();
  
  // Render initial state
  renderChatList();
  
  // Auto-open first chat on desktop
  if (window.innerWidth > 768 && conversations.length > 0) {
    openChat(conversations[0].wa_id);
  }
}

// Handle responsive behavior
function handleResize() {
  if (window.innerWidth <= 768) {
    // Mobile: Close chat when clicking back to chat list
    if (activeChat) {
      if (emptyState) emptyState.classList.remove('hidden');
      if (chatContainer) chatContainer.classList.add('hidden');
      activeChat = null;
      document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
      });
    }
  } else {
    // Desktop: Auto-open first chat if none is active
    if (!activeChat && conversations.length > 0) {
      openChat(conversations[0].wa_id);
    }
  }
}

window.addEventListener('resize', handleResize);

// Add some sample interactions for demo
function addSampleMessage(waId, message, isFromUser = false) {
  const conversation = conversations.find(c => c.wa_id === waId);
  if (!conversation) return;
  
  const newMessage = {
    id: `wamid.sample_${messageIdCounter++}_${Date.now()}`,
    from: isFromUser ? currentUser.phone : waId,
    timestamp: Math.floor(Date.now() / 1000).toString(),
    body: message,
    type: "text",
    status: isFromUser ? "delivered" : "read",
    sent_by_me: isFromUser
  };
  
  conversation.messages.push(newMessage);
  conversation.lastMessage = message;
  conversation.lastMessageTime = newMessage.timestamp;
  
  if (activeChat === waId) {
    renderMessages();
  }
  renderChatList();
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM Content Loaded - Initializing app...');
  initApp();
  
  // Add some demo messages after a delay
  setTimeout(() => {
    addSampleMessage('919937320320', 'I\'m particularly interested in custom nameplates for my home entrance.');
  }, 5000);
  
  setTimeout(() => {
    addSampleMessage('929967673820', 'Do you have any wooden wall art pieces?');
  }, 8000);
});