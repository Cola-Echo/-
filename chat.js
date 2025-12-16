/**
 * 聊天功能
 */

import { saveSettingsDebounced } from '../../../../script.js';
import { getSettings, SUMMARY_MARKER_PREFIX } from './config.js';
import { escapeHtml, sleep, formatMessageTime, calculateVoiceDuration } from './utils.js';
import { getUserAvatarHTML, refreshChatList } from './ui.js';

// 当前聊天的联系人索引
export let currentChatIndex = -1;

// 设置当前聊天索引
export function setCurrentChatIndex(index) {
  currentChatIndex = index;
}

// 打开聊天界面
export function openChat(contactIndex) {
  const settings = getSettings();
  const contact = settings.contacts[contactIndex];
  if (!contact) return;

  currentChatIndex = contactIndex;

  document.getElementById('wechat-main-content').classList.add('hidden');
  document.getElementById('wechat-chat-page').classList.remove('hidden');
  document.getElementById('wechat-chat-title').textContent = contact.name;

  const messagesContainer = document.getElementById('wechat-chat-messages');
  const chatHistory = contact.chatHistory || [];

  if (chatHistory.length === 0) {
    messagesContainer.innerHTML = '';
  } else {
    messagesContainer.innerHTML = renderChatHistory(contact, chatHistory);
    bindVoiceBubbleEvents(messagesContainer);
  }

  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 通过联系人ID打开聊天
export function openChatByContactId(contactId, index) {
  const settings = getSettings();
  let contactIndex = index;

  if (contactId && contactId.startsWith('contact_')) {
    const idx = settings.contacts.findIndex(c => c.id === contactId);
    if (idx >= 0) contactIndex = idx;
  }

  if (contactIndex >= 0 && contactIndex < settings.contacts.length) {
    openChat(contactIndex);
  }
}

// 渲染聊天历史
export function renderChatHistory(contact, chatHistory) {
  const firstChar = contact.name ? contact.name.charAt(0) : '?';
  const avatarContent = contact.avatar
    ? `<img src="${contact.avatar}" alt="" onerror="this.style.display='none';this.parentElement.innerHTML='${firstChar}'">`
    : firstChar;

  let html = '';
  let lastTimestamp = 0;
  const TIME_GAP_THRESHOLD = 5 * 60 * 1000;

  chatHistory.forEach((msg, index) => {
    const msgTimestamp = msg.timestamp || new Date(msg.time).getTime() || 0;

    // 检查是否是总结标记消息
    if (msg.isMarker || msg.content?.startsWith(SUMMARY_MARKER_PREFIX)) {
      const markerText = msg.content || '可乐已加冰';
      html += `<div class="wechat-msg-time">${escapeHtml(markerText)}</div>`;
      lastTimestamp = msgTimestamp;
      return;
    }

    if (index === 0 || (msgTimestamp - lastTimestamp > TIME_GAP_THRESHOLD)) {
      const timeLabel = formatMessageTime(msgTimestamp);
      if (timeLabel) {
        html += `<div class="wechat-msg-time">${timeLabel}</div>`;
      }
    }
    lastTimestamp = msgTimestamp;

    const isVoice = msg.isVoice === true;
    let bubbleContent;

    if (isVoice) {
      bubbleContent = generateVoiceBubbleStatic(msg.content, msg.role === 'user');
    } else {
      bubbleContent = `<div class="wechat-message-bubble">${escapeHtml(msg.content)}</div>`;
    }

    if (msg.role === 'user') {
      html += `
        <div class="wechat-message self">
          <div class="wechat-message-avatar">${getUserAvatarHTML()}</div>
          <div class="wechat-message-content">${bubbleContent}</div>
        </div>
      `;
    } else {
      html += `
        <div class="wechat-message">
          <div class="wechat-message-avatar">${avatarContent}</div>
          <div class="wechat-message-content">${bubbleContent}</div>
        </div>
      `;
    }
  });

  return html;
}

// 生成静态语音气泡
export function generateVoiceBubbleStatic(content, isSelf) {
  const seconds = calculateVoiceDuration(content);
  const width = Math.min(50 + seconds * 3, 180);
  const voiceId = 'voice_' + Math.random().toString(36).substring(2, 9);
  const wavesSvg = isSelf
    ? `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M3 12h2v4H3zM7 8h2v8H7zm4 4h2v6h-2zm4-6h2v10h-2z" fill="currentColor"/></svg>`
    : `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M19 12h2v4h-2zm-4-4h2v8h-2zm-4 4h2v6h-2zm-4-6h2v10H7z" fill="currentColor"/></svg>`;

  return `
    <div class="wechat-voice-bubble ${isSelf ? 'self' : ''}" style="width: ${width}px" data-voice-id="${voiceId}">
      <span class="wechat-voice-waves">${wavesSvg}</span>
      <span class="wechat-voice-duration">${seconds}"</span>
    </div>
    <div class="wechat-voice-text hidden" id="${voiceId}">${escapeHtml(content)}</div>
  `;
}

// 生成动态语音气泡
export function generateVoiceBubble(content, isSelf) {
  const seconds = calculateVoiceDuration(content);
  const width = Math.min(50 + seconds * 3, 180);
  const uniqueId = 'voice_' + Math.random().toString(36).substring(2, 9);
  const wavesSvg = isSelf
    ? `<svg class="wechat-voice-waves-icon" viewBox="0 0 24 24" width="20" height="20"><path d="M3 12h2v4H3zM7 8h2v8H7zm4 4h2v6h-2zm4-6h2v10h-2z" fill="currentColor"/></svg>`
    : `<svg class="wechat-voice-waves-icon" viewBox="0 0 24 24" width="20" height="20"><path d="M19 12h2v4h-2zm-4-4h2v8h-2zm-4 4h2v6h-2zm-4-6h2v10H7z" fill="currentColor"/></svg>`;

  return {
    html: `
      <div class="wechat-voice-bubble ${isSelf ? 'self' : ''}" style="width: ${width}px" data-voice-id="${uniqueId}">
        <span class="wechat-voice-waves">${wavesSvg}</span>
        <span class="wechat-voice-duration">${seconds}"</span>
      </div>
      <div class="wechat-voice-text hidden" id="${uniqueId}">${escapeHtml(content)}</div>
    `,
    id: uniqueId
  };
}

// 绑定语音气泡点击事件
export function bindVoiceBubbleEvents(container) {
  const voiceBubbles = container.querySelectorAll('.wechat-voice-bubble:not([data-bound])');
  voiceBubbles.forEach(bubble => {
    bubble.setAttribute('data-bound', 'true');
    bubble.addEventListener('click', () => {
      const voiceId = bubble.dataset.voiceId;
      const textEl = document.getElementById(voiceId);
      if (textEl) {
        textEl.classList.toggle('hidden');
      }
    });
  });
}

// 追加消息到聊天界面
export function appendMessage(role, content, contact, isVoice = false) {
  const messagesContainer = document.getElementById('wechat-chat-messages');
  if (!messagesContainer) return;

  const messageDiv = document.createElement('div');
  messageDiv.className = `wechat-message ${role === 'user' ? 'self' : ''}`;

  const firstChar = contact?.name ? contact.name.charAt(0) : '?';
  const avatarContent = role === 'user'
    ? getUserAvatarHTML()
    : (contact?.avatar
      ? `<img src="${contact.avatar}" alt="" onerror="this.style.display='none';this.parentElement.innerHTML='${firstChar}'">`
      : firstChar);

  let bubbleContent;
  if (isVoice) {
    const voiceResult = generateVoiceBubble(content, role === 'user');
    bubbleContent = voiceResult.html;
  } else {
    bubbleContent = `<div class="wechat-message-bubble">${escapeHtml(content)}</div>`;
  }

  messageDiv.innerHTML = `
    <div class="wechat-message-avatar">${avatarContent}</div>
    <div class="wechat-message-content">${bubbleContent}</div>
  `;

  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  if (isVoice) {
    bindVoiceBubbleEvents(messagesContainer);
  }
}

// 显示打字中指示器
export function showTypingIndicator(contact) {
  const messagesContainer = document.getElementById('wechat-chat-messages');
  if (!messagesContainer) return;

  hideTypingIndicator();

  const typingDiv = document.createElement('div');
  typingDiv.className = 'wechat-message wechat-typing-wrapper';
  typingDiv.id = 'wechat-typing-indicator';

  const firstChar = contact?.name ? contact.name.charAt(0) : '?';
  const avatarContent = contact?.avatar
    ? `<img src="${contact.avatar}" alt="" onerror="this.style.display='none';this.parentElement.innerHTML='${firstChar}'">`
    : firstChar;

  typingDiv.innerHTML = `
    <div class="wechat-message-avatar">${avatarContent}</div>
    <div class="wechat-message-content">
      <div class="wechat-message-bubble wechat-typing">
        <span class="wechat-typing-dot"></span>
        <span class="wechat-typing-dot"></span>
        <span class="wechat-typing-dot"></span>
      </div>
    </div>
  `;

  messagesContainer.appendChild(typingDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 隐藏打字中指示器
export function hideTypingIndicator() {
  const indicator = document.getElementById('wechat-typing-indicator');
  if (indicator) {
    indicator.remove();
  }
}

// 发送消息
export async function sendMessage(messageText, isMultipleMessages = false, isVoice = false) {
  if (currentChatIndex < 0) return;

  const settings = getSettings();
  const contact = settings.contacts[currentChatIndex];
  if (!contact) return;

  if (!contact.chatHistory) {
    contact.chatHistory = [];
  }

  const now = new Date();
  const timeStr = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

  let messagesToSend = [];
  if (isMultipleMessages && Array.isArray(messageText)) {
    messagesToSend = messageText.filter(m => m.trim());
  } else if (typeof messageText === 'string' && messageText.trim()) {
    messagesToSend = [messageText.trim()];
  }

  if (messagesToSend.length === 0) return;

  const input = document.getElementById('wechat-input');
  if (input) input.value = '';

  const msgTimestamp = Date.now();

  for (let i = 0; i < messagesToSend.length; i++) {
    const msg = messagesToSend[i];
    appendMessage('user', msg, contact, isVoice);
    if (i < messagesToSend.length - 1) {
      await sleep(300);
    }
  }

  contact.lastMessage = isVoice ? '[语音消息]' : messagesToSend[messagesToSend.length - 1];
  showTypingIndicator(contact);

  try {
    // 动态导入 ai.js 以调用 AI
    const { callAI } = await import('./ai.js');
    const combinedMessage = isVoice
      ? `[用户发送了语音消息，内容是：${messagesToSend.join('\n')}]`
      : messagesToSend.join('\n');
    const aiResponse = await callAI(contact, combinedMessage);

    hideTypingIndicator();

    for (const msg of messagesToSend) {
      contact.chatHistory.push({
        role: 'user',
        content: msg,
        time: timeStr,
        timestamp: msgTimestamp,
        isVoice: isVoice
      });
    }

    const aiMessages = aiResponse.split('|||').map(m => m.trim()).filter(m => m);

    for (let i = 0; i < aiMessages.length; i++) {
      let aiMsg = aiMessages[i];
      let aiIsVoice = false;

      const voiceMatch = aiMsg.match(/^\[语音[：:]\s*(.+?)\]$/);
      if (voiceMatch) {
        aiMsg = voiceMatch[1];
        aiIsVoice = true;
      }

      contact.chatHistory.push({
        role: 'assistant',
        content: aiMsg,
        time: timeStr,
        timestamp: Date.now(),
        isVoice: aiIsVoice
      });

      appendMessage('assistant', aiMsg, contact, aiIsVoice);

      if (i < aiMessages.length - 1) {
        showTypingIndicator(contact);
        await sleep(800 + Math.random() * 400);
        hideTypingIndicator();
      }
    }

    const lastAiMsg = aiMessages[aiMessages.length - 1];
    const lastVoiceMatch = lastAiMsg.match(/^\[语音[：:]\s*(.+?)\]$/);
    contact.lastMessage = lastVoiceMatch ? '[语音消息]' : lastAiMsg;
    saveSettingsDebounced();
    refreshChatList();

  } catch (err) {
    hideTypingIndicator();
    console.error('AI 调用失败:', err);

    for (const msg of messagesToSend) {
      contact.chatHistory.push({
        role: 'user',
        content: msg,
        time: timeStr,
        timestamp: msgTimestamp,
        isVoice: isVoice
      });
    }
    saveSettingsDebounced();
    refreshChatList();

    appendMessage('assistant', `⚠️ ${err.message}`, contact);
  }
}
