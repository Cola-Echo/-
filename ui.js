/**
 * UI 生成函数
 */

import { getContext } from '../../../extensions.js';
import { extensionName, getSettings } from './config.js';
import { getCurrentTime, formatChatTime, escapeHtml } from './utils.js';

// 获取用户头像HTML
export function getUserAvatarHTML() {
  const settings = getSettings();
  const context = getContext();
  const userName = context?.name1 || 'User';
  const firstChar = userName.charAt(0);

  if (settings.userAvatar) {
    return `<img src="${settings.userAvatar}" alt="" onerror="this.style.display='none';this.parentElement.textContent='${firstChar}'">`;
  }

  const userAvatar = context?.user_avatar;
  if (userAvatar) {
    const avatarPaths = [
      `/User Avatars/${userAvatar}`,
      `/characters/${userAvatar}`,
      userAvatar
    ];
    return `<img src="${avatarPaths[0]}" alt="" onerror="this.style.display='none';this.parentElement.textContent='${firstChar}'">`;
  }

  const stPersona = getUserPersonaFromST();
  if (stPersona?.avatar) {
    return `<img src="/User Avatars/${stPersona.avatar}" alt="" onerror="this.style.display='none';this.parentElement.textContent='${firstChar}'">`;
  }

  return firstChar;
}

// 从酒馆获取用户设定
export function getUserPersonaFromST() {
  try {
    let name = '';
    let description = '';
    let avatar = '';

    const context = getContext();
    if (context) {
      name = context.name1 || '';
      avatar = context.user_avatar || '';
    }

    if (!name && typeof name1 !== 'undefined') {
      name = name1;
    }

    if (typeof power_user !== 'undefined') {
      if (power_user.persona_description) {
        description = power_user.persona_description;
      }
      if (power_user.personas && power_user.default_persona) {
        const currentPersona = power_user.default_persona;
        if (power_user.personas[currentPersona]) {
          description = power_user.personas[currentPersona];
          if (!name) name = currentPersona;
        }
      }
    }

    if (!name && typeof user_avatar !== 'undefined') {
      name = user_avatar.replace(/\.[^/.]+$/, '');
    }

    if (!description) {
      const personaDescEl = document.querySelector('#persona_description');
      if (personaDescEl && personaDescEl.value) {
        description = personaDescEl.value;
      }
    }

    if (name || description) {
      return { name, description, avatar };
    }
  } catch (err) {
    console.error('获取用户设定失败:', err);
  }
  return null;
}

// 生成聊天列表 HTML
export function generateChatList() {
  const settings = getSettings();
  const contacts = settings.contacts || [];

  if (contacts.length === 0) {
    return `
      <div class="wechat-empty">
        <div class="wechat-empty-icon">💬</div>
        <div class="wechat-empty-text">暂无聊天记录<br>添加好友开始聊天吧</div>
      </div>
    `;
  }

  const contactsWithChat = contacts.map((contact, index) => {
    const chatHistory = contact.chatHistory || [];
    const lastMsg = chatHistory.length > 0 ? chatHistory[chatHistory.length - 1] : null;
    const lastMsgTime = lastMsg ? (lastMsg.timestamp || new Date(lastMsg.time).getTime() || 0) : 0;
    const contactId = contact.id || `idx_${index}`;
    return { ...contact, id: contactId, originalIndex: index, lastMsg, lastMsgTime };
  }).filter(c => c.lastMsg).sort((a, b) => b.lastMsgTime - a.lastMsgTime);

  if (contactsWithChat.length === 0) {
    return `
      <div class="wechat-empty">
        <div class="wechat-empty-icon">💬</div>
        <div class="wechat-empty-text">暂无聊天记录<br>点击通讯录选择好友开始聊天</div>
      </div>
    `;
  }

  return contactsWithChat.map(contact => {
    const lastMsg = contact.lastMsg;
    let preview = '';
    if (lastMsg.type === 'voice' || lastMsg.isVoice) {
      preview = '[语音消息]';
    } else if (lastMsg.type === 'image') {
      preview = '[图片]';
    } else {
      preview = lastMsg.content || '';
      if (preview.length > 20) preview = preview.substring(0, 20) + '...';
    }

    const msgTime = contact.lastMsgTime ? formatChatTime(contact.lastMsgTime) : '';

    const avatarContent = contact.avatar
      ? `<img src="${contact.avatar}" alt="${contact.name}">`
      : `<span>${contact.name?.charAt(0) || '?'}</span>`;

    return `
      <div class="wechat-chat-item" data-contact-id="${contact.id}" data-index="${contact.originalIndex}">
        <div class="wechat-chat-item-avatar">${avatarContent}</div>
        <div class="wechat-chat-item-info">
          <div class="wechat-chat-item-name">${contact.name || '未知'}</div>
          <div class="wechat-chat-item-preview">${preview}</div>
        </div>
        <div class="wechat-chat-item-meta">
          <span class="wechat-chat-item-time">${msgTime}</span>
        </div>
      </div>
    `;
  }).join('');
}

// 生成联系人列表 HTML
export function generateContactsList() {
  const settings = getSettings();
  const contacts = settings.contacts || [];

  if (contacts.length === 0) {
    return `
      <div class="wechat-empty">
        <div class="wechat-empty-icon">💬</div>
        <div class="wechat-empty-text">暂无聊天<br>点击右上角 + 导入角色卡</div>
      </div>
    `;
  }

  return `<div class="wechat-contacts-grid">` + contacts.map((contact, index) => {
    const firstChar = contact.name ? contact.name.charAt(0) : '?';
    const avatarContent = contact.avatar
      ? `<img src="${contact.avatar}" alt="" onerror="this.style.display='none';this.parentElement.querySelector('.wechat-card-fallback').style.display='flex'">`
      : '';
    return `
    <div class="wechat-contact-card" data-index="${index}">
      <div class="wechat-card-swipe-wrapper">
        <div class="wechat-card-content">
          <div class="wechat-card-avatar" data-index="${index}" title="点击更换头像">
            ${avatarContent}
            <div class="wechat-card-fallback" style="${contact.avatar ? 'display:none' : 'display:flex'}">${firstChar}</div>
          </div>
          <div class="wechat-card-name">${contact.name}</div>
        </div>
        <div class="wechat-card-delete" data-index="${index}">
          <span>删除</span>
        </div>
      </div>
    </div>
  `}).join('') + `</div>`;
}

// 刷新聊天列表
export function refreshChatList() {
  const chatListEl = document.getElementById('wechat-chat-list');
  if (chatListEl) {
    chatListEl.innerHTML = generateChatList();
  }
}

// 更新"我"页面用户信息
export function updateMePageInfo() {
  try {
    const context = getContext();
    if (context) {
      const userName = context.name1 || 'User';
      const nameEl = document.getElementById('wechat-me-name');
      const avatarEl = document.getElementById('wechat-me-avatar');

      if (nameEl) nameEl.textContent = userName;
      if (avatarEl) {
        avatarEl.innerHTML = getUserAvatarHTML();
      }
    }
  } catch (err) {
    console.error('更新用户信息失败:', err);
  }
}

// 切换页面显示
export function showPage(pageId) {
  ['wechat-main-content', 'wechat-add-page', 'wechat-chat-page', 'wechat-settings-page', 'wechat-me-page', 'wechat-favorites-page', 'wechat-service-page'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.toggle('hidden', id !== pageId);
    }
  });

  if (pageId === 'wechat-me-page') {
    updateMePageInfo();
  }

  if (pageId === 'wechat-favorites-page') {
    // refreshFavoritesList 会在 favorites.js 中导出
    import('./favorites.js').then(m => m.refreshFavoritesList());
  }

  if (pageId === 'wechat-service-page') {
    const settings = getSettings();
    const amountEl = document.getElementById('wechat-wallet-amount');
    if (amountEl) {
      const amount = settings.walletAmount || '5773.89';
      amountEl.textContent = amount.startsWith('¥') ? amount : `¥${amount}`;
    }
  }
}
