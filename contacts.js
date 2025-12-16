/**
 * 联系人管理
 */

import { saveSettingsDebounced } from '../../../../script.js';
import { getSettings, extensionName } from './config.js';
import { generateContactsList } from './ui.js';

// 当前换头像的联系人索引
let pendingAvatarContactIndex = -1;

// 添加联系人
export function addContact(characterData) {
  const settings = getSettings();
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  const exists = settings.contacts.some(c => c.name === characterData.name);
  if (exists) {
    alert('该角色已在联系人列表中');
    return false;
  }

  settings.contacts.push({
    id: 'contact_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9),
    name: characterData.name,
    description: characterData.description?.substring(0, 50) + '...' || '',
    avatar: characterData.avatar,
    importTime: timeStr,
    rawData: characterData.rawData
  });

  saveSettingsDebounced();
  refreshContactsList();
  return true;
}

// 刷新联系人列表
export function refreshContactsList() {
  const contactsContainer = document.getElementById('wechat-contacts');
  if (contactsContainer) {
    contactsContainer.innerHTML = generateContactsList();
    bindContactsEvents();
  }
}

// 删除联系人
export function deleteContact(index) {
  const settings = getSettings();
  const contact = settings.contacts[index];
  if (!contact) return;

  if (confirm(`确定要删除 ${contact.name} 吗？`)) {
    settings.contacts.splice(index, 1);
    saveSettingsDebounced();
    refreshContactsList();
  }
}

// 更换角色头像
export function changeContactAvatar(contactIndex) {
  pendingAvatarContactIndex = contactIndex;
  let input = document.getElementById('wechat-contact-avatar-input');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'wechat-contact-avatar-input';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);

    input.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file || pendingAvatarContactIndex < 0) return;

      try {
        const reader = new FileReader();
        reader.onload = function(event) {
          const settings = getSettings();
          if (settings.contacts[pendingAvatarContactIndex]) {
            settings.contacts[pendingAvatarContactIndex].avatar = event.target.result;
            saveSettingsDebounced();
            refreshContactsList();
            alert('✅ 角色头像已更换');
          }
        };
        reader.readAsDataURL(file);
      } catch (err) {
        console.error('更换角色头像失败:', err);
        alert('更换头像失败: ' + err.message);
      }
      e.target.value = '';
      pendingAvatarContactIndex = -1;
    });
  }
  input.click();
}

// 绑定联系人事件
export function bindContactsEvents() {
  // 导入 openChat 以避免循环依赖
  import('./chat.js').then(chatModule => {
    // 单击卡片进入聊天
    document.querySelectorAll('.wechat-card-content').forEach(card => {
      card.addEventListener('click', function(e) {
        if (e.target.closest('.wechat-card-avatar')) return;
        const cardEl = this.closest('.wechat-contact-card');
        const index = parseInt(cardEl.dataset.index);
        chatModule.openChat(index);
      });
    });
  });

  // 单击头像更换角色头像
  document.querySelectorAll('.wechat-card-avatar').forEach(avatar => {
    avatar.addEventListener('click', function(e) {
      e.stopPropagation();
      const index = parseInt(this.dataset.index);
      changeContactAvatar(index);
    });
  });

  // 删除按钮点击
  document.querySelectorAll('.wechat-card-delete').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const index = parseInt(this.dataset.index);
      deleteContact(index);
    });
  });

  // 初始化滑动删除功能
  initSwipeToDelete();
}

// 初始化滑动删除功能
function initSwipeToDelete() {
  const cards = document.querySelectorAll('.wechat-contact-card');

  cards.forEach(card => {
    const wrapper = card.querySelector('.wechat-card-swipe-wrapper');
    if (!wrapper || wrapper.dataset.swipeInit) return;
    wrapper.dataset.swipeInit = 'true';

    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let isOpen = false;
    const deleteWidth = 70;

    const handleStart = (e) => {
      if (e.target.closest('.wechat-card-avatar')) return;
      isDragging = true;
      startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
      wrapper.style.transition = 'none';
    };

    const handleMove = (e) => {
      if (!isDragging) return;
      const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
      const diff = clientX - startX;
      let newX = isOpen ? -deleteWidth + diff : diff;
      newX = Math.max(-deleteWidth, Math.min(0, newX));
      currentX = newX;
      wrapper.style.transform = `translateX(${newX}px)`;
    };

    const handleEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      wrapper.style.transition = 'transform 0.3s ease';
      if (currentX < -deleteWidth / 2) {
        wrapper.style.transform = `translateX(-${deleteWidth}px)`;
        isOpen = true;
      } else {
        wrapper.style.transform = 'translateX(0)';
        isOpen = false;
      }
    };

    const closeOthers = () => {
      cards.forEach(otherCard => {
        if (otherCard !== card) {
          const otherWrapper = otherCard.querySelector('.wechat-card-swipe-wrapper');
          if (otherWrapper) {
            otherWrapper.style.transition = 'transform 0.3s ease';
            otherWrapper.style.transform = 'translateX(0)';
          }
        }
      });
    };

    wrapper.addEventListener('touchstart', (e) => { closeOthers(); handleStart(e); }, { passive: true });
    wrapper.addEventListener('touchmove', handleMove, { passive: true });
    wrapper.addEventListener('touchend', handleEnd);

    const onMouseMove = (e) => handleMove(e);
    const onMouseUp = () => {
      handleEnd();
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    wrapper.addEventListener('mousedown', (e) => {
      if (e.target.closest('.wechat-card-avatar')) return;
      closeOthers();
      handleStart(e);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      e.preventDefault();
    });
  });
}
