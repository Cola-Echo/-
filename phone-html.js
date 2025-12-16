/**
 * 手机界面 HTML 生成
 * 这是最长的函数，单独提取以便维护
 */

import { getSettings } from './config.js';
import { getCurrentTime } from './utils.js';
import { getUserAvatarHTML, generateChatList, generateContactsList } from './ui.js';

// 生成手机界面 HTML
export function generatePhoneHTML() {
  const settings = getSettings();
  const darkClass = settings.darkMode ? 'wechat-dark' : '';
  const hiddenClass = settings.phoneVisible ? '' : 'hidden';

  return `
    <div id="wechat-phone" class="wechat-phone ${darkClass} ${hiddenClass}">
      <!-- 状态栏 -->
      <div class="wechat-statusbar">
        <span class="wechat-statusbar-time">${getCurrentTime()}</span>
        <div class="wechat-statusbar-icons">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" fill="currentColor"/></svg>
          <svg viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="6" width="18" height="12" rx="2" ry="2" stroke="currentColor" stroke-width="1.5" fill="none"/><rect x="20" y="10" width="2" height="4" fill="currentColor"/><rect x="4" y="8" width="12" height="8" rx="1" fill="currentColor"/></svg>
        </div>
      </div>

      <!-- 主内容区域 -->
      <div id="wechat-main-content">
        <!-- 微信聊天列表页面 -->
        <div id="wechat-chat-tab-content">
          <div class="wechat-navbar">
            <span></span>
            <span class="wechat-navbar-title">微信</span>
            <button class="wechat-navbar-btn" id="wechat-add-btn" title="添加">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 7v10M7 12h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
          </div>
          <div class="wechat-search-box">
            <div class="wechat-search-inner">
              <svg viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>
              <span>搜索</span>
            </div>
          </div>
          <div class="wechat-chat-list" id="wechat-chat-list">
            ${generateChatList()}
          </div>
        </div>

        <!-- 通讯录页面 -->
        <div id="wechat-contacts-tab-content" class="hidden">
          <div class="wechat-navbar">
            <span></span>
            <span class="wechat-navbar-title">通讯录</span>
            <button class="wechat-navbar-btn" id="wechat-contacts-add-btn" title="添加">
              <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M12.5 7a4 4 0 11-8 0 4 4 0 018 0zM20 8v6M23 11h-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
            </button>
          </div>
          <div class="wechat-search-box">
            <div class="wechat-search-inner">
              <svg viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>
              <span>搜索</span>
            </div>
          </div>
          <div class="wechat-contacts" id="wechat-contacts">
            ${generateContactsList()}
          </div>
        </div>

        <!-- 底部标签栏 -->
        <div class="wechat-tabbar">
          <button class="wechat-tab active" data-tab="chat">
            <span class="wechat-tab-icon">
              <svg viewBox="0 0 24 24"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
            </span>
            <span>微信</span>
          </button>
          <button class="wechat-tab" data-tab="contacts">
            <span class="wechat-tab-icon">
              <svg viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
            </span>
            <span>通讯录</span>
          </button>
          <button class="wechat-tab" data-tab="discover">
            <span class="wechat-tab-icon">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
            </span>
            <span>发现</span>
          </button>
          <button class="wechat-tab" data-tab="me">
            <span class="wechat-tab-icon">
              <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
            </span>
            <span>我</span>
          </button>
        </div>
      </div>

      <!-- 加号下拉菜单 -->
      <div id="wechat-dropdown-menu" class="wechat-dropdown-menu hidden">
        <div class="wechat-dropdown-item" id="wechat-menu-group">
          <svg viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
          <span>发起群聊</span>
        </div>
        <div class="wechat-dropdown-item" id="wechat-menu-add-friend">
          <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M12.5 7a4 4 0 11-8 0 4 4 0 018 0zM20 8v6M23 11h-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
          <span>添加朋友</span>
        </div>
        <div class="wechat-dropdown-item" id="wechat-menu-scan">
          <svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
          <span>扫一扫</span>
        </div>
        <div class="wechat-dropdown-item" id="wechat-menu-pay">
          <svg viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
          <span>收付款</span>
        </div>
      </div>

      <!-- 添加朋友页面 -->
      <div id="wechat-add-page" class="hidden">
        <div class="wechat-navbar">
          <button class="wechat-navbar-btn wechat-navbar-back" id="wechat-back-btn">‹</button>
          <span class="wechat-navbar-title">添加朋友</span>
          <span></span>
        </div>
        <div class="wechat-add-friend">
          <div class="wechat-add-search-wrapper">
            <div class="wechat-add-search-box">
              <svg viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>
              <span>微信号/手机号</span>
            </div>
          </div>
          <div class="wechat-add-desc">我的微信号：SillyTavern</div>
          <div class="wechat-add-options">
            <div class="wechat-add-option" id="wechat-import-png">
              <div class="wechat-add-option-icon">
                <svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="13" r="4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
              </div>
              <div class="wechat-add-option-text">导入角色卡 (PNG)</div>
              <span class="wechat-add-option-arrow">›</span>
            </div>
            <div class="wechat-add-option" id="wechat-import-json">
              <div class="wechat-add-option-icon">
                <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
              </div>
              <div class="wechat-add-option-text">导入角色卡 (JSON)</div>
              <span class="wechat-add-option-arrow">›</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 聊天页面 -->
      <div id="wechat-chat-page" class="hidden">
        <div class="wechat-navbar">
          <button class="wechat-navbar-btn wechat-navbar-back" id="wechat-chat-back-btn">‹</button>
          <span class="wechat-navbar-title" id="wechat-chat-title">聊天</span>
          <button class="wechat-navbar-btn">⋯</button>
        </div>
        <div class="wechat-chat">
          <div class="wechat-chat-messages" id="wechat-chat-messages"></div>
        </div>
        <!-- 功能面板 -->
        <div class="wechat-func-panel hidden" id="wechat-func-panel">
          <div class="wechat-func-pages" id="wechat-func-pages">
            <div class="wechat-func-page" data-page="0">
              <div class="wechat-func-grid">
                <div class="wechat-func-item" data-func="photo"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/><path d="M21 15l-5-5L5 21" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div><span>照片</span></div>
                <div class="wechat-func-item" data-func="camera"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="13" r="4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div><span>拍摄</span></div>
                <div class="wechat-func-item" data-func="videocall"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><rect x="2" y="6" width="13" height="12" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M22 8l-7 4 7 4V8z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div><span>视频通话</span></div>
                <div class="wechat-func-item" data-func="location"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="9" r="2.5" fill="currentColor"/></svg></div><span>位置</span></div>
                <div class="wechat-func-item" data-func="redpacket"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M4 8h16" stroke="currentColor" stroke-width="1.5"/></svg></div><span>红包</span></div>
                <div class="wechat-func-item" data-func="gift"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M12 8v13M3 12h18" stroke="currentColor" stroke-width="1.5"/><path d="M12 8c-2-4-6-4-6 0s4 0 6 0c2 0 6-4 6 0s-4 4-6 0" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div><span>礼物</span></div>
                <div class="wechat-func-item" data-func="transfer"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M2 10h20" stroke="currentColor" stroke-width="1.5"/><path d="M6 15h4M14 15h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div><span>转账</span></div>
                <div class="wechat-func-item" data-func="multi"><div class="wechat-func-icon green"><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 9h8M8 13h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div><span>多条消息</span></div>
              </div>
            </div>
            <div class="wechat-func-page" data-page="1">
              <div class="wechat-func-grid">
                <div class="wechat-func-item" data-func="voice"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><path d="M12 1a4 4 0 00-4 4v7a4 4 0 008 0V5a4 4 0 00-4-4z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div><span>语音输入</span></div>
                <div class="wechat-func-item" data-func="favorites"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M7 7h10M7 12h10M7 17h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div><span>收藏</span></div>
                <div class="wechat-func-item" data-func="contact"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M4 21v-2a4 4 0 014-4h8a4 4 0 014 4v2" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div><span>个人名片</span></div>
                <div class="wechat-func-item" data-func="file"><div class="wechat-func-icon"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M14 2v6h6M10 12h4M10 16h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div><span>文件</span></div>
              </div>
            </div>
          </div>
          <div class="wechat-func-dots">
            <span class="wechat-func-dot active" data-page="0"></span>
            <span class="wechat-func-dot" data-page="1"></span>
          </div>
        </div>
        <!-- 展开输入面板 -->
        <div class="wechat-expand-input hidden" id="wechat-expand-input">
          <div class="wechat-expand-header">
            <span class="wechat-expand-title" id="wechat-expand-title">语音消息</span>
            <button class="wechat-expand-close" id="wechat-expand-close">✕</button>
          </div>
          <div class="wechat-expand-body" id="wechat-expand-body"></div>
          <div class="wechat-expand-footer">
            <button class="wechat-btn wechat-expand-send" id="wechat-expand-send">发送</button>
          </div>
        </div>
        <div class="wechat-chat-input">
          <button class="wechat-chat-input-voice">🎤</button>
          <input type="text" class="wechat-chat-input-text" placeholder="发送消息..." id="wechat-input">
          <button class="wechat-chat-input-emoji">😊</button>
          <button class="wechat-chat-input-more">+</button>
        </div>
      </div>

      ${generateMePageHTML(settings)}
      ${generateFavoritesPageHTML()}
      ${generateSettingsPageHTML(settings)}
      ${generateServicePageHTML(settings)}
      ${generateModalsHTML()}
    </div>

    <!-- 隐藏的文件输入 -->
    <input type="file" id="wechat-file-png" class="wechat-file-input" accept=".png">
    <input type="file" id="wechat-file-json" class="wechat-file-input" accept=".json">
  `;
}

// "我"页面 HTML
function generateMePageHTML(settings) {
  return `
    <div id="wechat-me-page" class="hidden">
      <div class="wechat-navbar">
        <span></span>
        <span class="wechat-navbar-title">我</span>
        <span></span>
      </div>
      <div class="wechat-me-content">
        <div class="wechat-me-profile" id="wechat-me-profile">
          <div class="wechat-me-avatar" id="wechat-me-avatar" title="点击更换头像">${getUserAvatarHTML()}</div>
          <input type="file" id="wechat-user-avatar-input" accept="image/*" style="display:none">
          <div class="wechat-me-info">
            <div class="wechat-me-name" id="wechat-me-name">User</div>
            <div class="wechat-me-id">微信号：<span id="wechat-me-wxid">${settings.wechatId || 'SillyTavern'}</span></div>
            <div class="wechat-me-status">+ 状态</div>
          </div>
          <div class="wechat-me-qr">
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 13h6v6H3v-6zm2 2v2h2v-2H5z" fill="currentColor"/></svg>
            <span class="wechat-me-arrow">›</span>
          </div>
        </div>
        <div class="wechat-me-menu">
          <div class="wechat-me-menu-item" id="wechat-menu-service">
            <div class="wechat-me-menu-icon green"><svg viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div>
            <span class="wechat-me-menu-text">服务</span>
            <span class="wechat-me-menu-arrow">›</span>
          </div>
        </div>
        <div class="wechat-me-menu">
          <div class="wechat-me-menu-item" id="wechat-menu-favorites">
            <div class="wechat-me-menu-icon orange"><svg viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div>
            <span class="wechat-me-menu-text">收藏</span>
            <span class="wechat-me-menu-arrow">›</span>
          </div>
          <div class="wechat-me-menu-item" id="wechat-menu-moments">
            <div class="wechat-me-menu-icon blue"><svg viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div>
            <span class="wechat-me-menu-text">朋友圈</span>
            <span class="wechat-me-menu-arrow">›</span>
          </div>
        </div>
        <div class="wechat-me-menu">
          <div class="wechat-me-menu-item" id="wechat-menu-settings">
            <div class="wechat-me-menu-icon gray"><svg viewBox="0 0 24 24"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div>
            <span class="wechat-me-menu-text">设置</span>
            <span class="wechat-me-menu-arrow">›</span>
          </div>
        </div>
      </div>
      <div class="wechat-tabbar">
        <button class="wechat-tab" data-tab="chat"><span class="wechat-tab-icon"><svg viewBox="0 0 24 24"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span><span>微信</span></button>
        <button class="wechat-tab" data-tab="contacts"><span class="wechat-tab-icon"><svg viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span><span>通讯录</span></button>
        <button class="wechat-tab" data-tab="discover"><span class="wechat-tab-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span><span>发现</span></button>
        <button class="wechat-tab active" data-tab="me"><span class="wechat-tab-icon"><svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span><span>我</span></button>
      </div>
    </div>
  `;
}

// 收藏页面 HTML
function generateFavoritesPageHTML() {
  return `
    <div id="wechat-favorites-page" class="hidden">
      <div class="wechat-navbar">
        <button class="wechat-navbar-btn wechat-navbar-back" id="wechat-favorites-back-btn">‹</button>
        <span class="wechat-navbar-title">收藏</span>
        <button class="wechat-navbar-btn" id="wechat-favorites-add-btn">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 7v10M7 12h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>
      <div class="wechat-favorites-content">
        <div class="wechat-search-box">
          <div class="wechat-search-inner">
            <svg viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>
            <span>搜索</span>
          </div>
        </div>
        <div class="wechat-favorites-tabs">
          <div class="wechat-favorites-tab active" data-tab="all">全部</div>
          <div class="wechat-favorites-tab" data-tab="user">用户</div>
          <div class="wechat-favorites-tab" data-tab="character">角色卡</div>
          <div class="wechat-favorites-tab" data-tab="lorebook">世界书</div>
        </div>
        <div class="wechat-favorites-list" id="wechat-favorites-list"></div>
      </div>
    </div>
  `;
}

// 设置页面 HTML
function generateSettingsPageHTML(settings) {
  return `
    <div id="wechat-settings-page" class="hidden">
      <div class="wechat-navbar">
        <button class="wechat-navbar-btn wechat-navbar-back" id="wechat-settings-back-btn">‹</button>
        <span class="wechat-navbar-title">设置</span>
        <span></span>
      </div>
      <div class="wechat-settings">
        <div class="wechat-settings-section-title">API 配置</div>
        <div class="wechat-settings-group">
          <div class="wechat-settings-item wechat-settings-item-vertical">
            <span class="wechat-settings-label">API 地址</span>
            <input type="text" class="wechat-settings-input" id="wechat-api-url" placeholder="https://api.example.com/v1" value="${settings.apiUrl || ''}">
          </div>
          <div class="wechat-settings-item wechat-settings-item-vertical">
            <span class="wechat-settings-label">API 密钥</span>
            <div class="wechat-settings-input-wrapper">
              <input type="password" class="wechat-settings-input" id="wechat-api-key" placeholder="sk-xxxxxxxxxxxxxxxx" value="${settings.apiKey || ''}">
              <button class="wechat-settings-eye-btn" id="wechat-toggle-key-visibility">
                <svg viewBox="0 0 24 24" width="18" height="18"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
              </button>
            </div>
          </div>
          <div class="wechat-settings-item wechat-settings-item-vertical">
            <span class="wechat-settings-label">模型选择</span>
            <div class="wechat-settings-input-wrapper">
              <select class="wechat-settings-input wechat-settings-select" id="wechat-model-select">
                <option value="">-- 请先获取模型列表 --</option>
              </select>
              <button class="wechat-btn wechat-btn-small" id="wechat-refresh-models" style="margin-left: 8px; flex-shrink: 0;">刷新</button>
            </div>
          </div>
          <div class="wechat-settings-item">
            <button class="wechat-btn wechat-btn-blue wechat-btn-small" id="wechat-test-api">测试连接</button>
            <button class="wechat-btn wechat-btn-primary wechat-btn-small" id="wechat-save-api">保存</button>
          </div>
        </div>
        <div class="wechat-settings-section-title">通用</div>
        <div class="wechat-settings-group">
          <div class="wechat-settings-item">
            <span class="wechat-settings-label">深色模式</span>
            <div class="wechat-switch ${settings.darkMode ? 'on' : ''}" id="wechat-dark-toggle"></div>
          </div>
          <div class="wechat-settings-item">
            <span class="wechat-settings-label">自动注入提示</span>
            <div class="wechat-switch ${settings.autoInjectPrompt ? 'on' : ''}" id="wechat-auto-inject-toggle"></div>
          </div>
        </div>
        <div class="wechat-settings-section-title" style="color: #ff4d4f;">危险操作</div>
        <div class="wechat-settings-group" style="padding: 15px;">
          <button class="wechat-btn wechat-btn-danger wechat-btn-block" id="wechat-clear-contacts">清空所有联系人</button>
        </div>
      </div>
    </div>
  `;
}

// 服务页面 HTML
function generateServicePageHTML(settings) {
  return `
    <div id="wechat-service-page" class="hidden">
      <div class="wechat-navbar">
        <button class="wechat-navbar-btn wechat-navbar-back" id="wechat-service-back-btn">‹</button>
        <span class="wechat-navbar-title">服务</span>
        <button class="wechat-navbar-btn">⋯</button>
      </div>
      <div class="wechat-service-content">
        <div class="wechat-service-card">
          <div class="wechat-service-card-item" id="wechat-service-context">
            <div class="wechat-service-card-icon"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></div>
            <span class="wechat-service-card-text">上下文</span>
            <span class="wechat-service-card-amount" id="wechat-context-level-display">${settings.contextEnabled ? '已开启' : '已关闭'}</span>
          </div>
          <div class="wechat-service-card-divider"></div>
          <div class="wechat-service-card-item" id="wechat-service-wallet">
            <div class="wechat-service-card-icon"><svg viewBox="0 0 24 24" width="28" height="28"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M2 10h20" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="14" r="2" fill="currentColor"/></svg></div>
            <span class="wechat-service-card-text">钱包</span>
            <span class="wechat-service-card-amount" id="wechat-wallet-amount">¥${settings.walletAmount || '5773.89'}</span>
          </div>
        </div>
        <!-- 滑出面板 -->
        <div class="wechat-slide-panel hidden" id="wechat-context-panel">
          <div class="wechat-slide-panel-header">
            <span class="wechat-slide-panel-title">启用上下文</span>
            <label class="wechat-toggle wechat-toggle-small">
              <input type="checkbox" id="wechat-context-enabled" ${settings.contextEnabled ? 'checked' : ''}>
              <span class="wechat-toggle-slider"></span>
            </label>
          </div>
          <div class="wechat-slide-panel-section" id="wechat-context-settings" style="${settings.contextEnabled ? '' : 'opacity: 0.5; pointer-events: none;'}">
            <div class="wechat-slide-panel-row-label"><span>层数</span><span class="wechat-slide-panel-value" id="wechat-context-value">${settings.contextLevel ?? 5}</span></div>
            <div class="wechat-slide-panel-body">
              <input type="range" class="wechat-slider" id="wechat-context-slider" min="0" max="5" value="${settings.contextLevel ?? 5}">
              <div class="wechat-slider-labels"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>
            </div>
            <div class="wechat-slide-panel-row-label" style="margin-top: 12px;"><span>提取标签</span></div>
            <div class="wechat-context-tags" id="wechat-context-tags">
              ${(settings.contextTags || []).map((tag, i) => `<div class="wechat-context-tag-item" data-index="${i}"><span>&lt;${tag}&gt;</span><button class="wechat-tag-del-btn" data-index="${i}">×</button></div>`).join('')}
              <button class="wechat-tag-add-btn" id="wechat-context-add-tag">+</button>
            </div>
            <div class="wechat-slide-panel-hint">从主界面聊天消息中提取指定标签内容</div>
          </div>
        </div>
        <div class="wechat-slide-panel hidden" id="wechat-wallet-panel">
          <div class="wechat-slide-panel-header"><span class="wechat-slide-panel-title">钱包金额</span></div>
          <div class="wechat-slide-panel-body wechat-slide-panel-row">
            <input type="text" class="wechat-slide-input" id="wechat-wallet-input-slide" placeholder="输入金额" value="${settings.walletAmount || '5773.89'}">
            <button class="wechat-btn wechat-btn-primary wechat-btn-small" id="wechat-wallet-save-slide">保存</button>
          </div>
        </div>
        <div class="wechat-slide-panel hidden" id="wechat-summary-panel">
          <div class="wechat-slide-panel-header">
            <span class="wechat-slide-panel-title">总结 API 配置</span>
            <button class="wechat-expand-close" id="wechat-summary-close">✕</button>
          </div>
          <div class="wechat-slide-panel-row-label"><span>API URL</span></div>
          <div class="wechat-slide-panel-body">
            <input type="text" class="wechat-settings-input" id="wechat-summary-url" placeholder="https://api.openai.com/v1" value="${settings.summaryApiUrl || ''}">
          </div>
          <div class="wechat-slide-panel-row-label"><span>API Key</span></div>
          <div class="wechat-slide-panel-body">
            <div class="wechat-settings-input-wrapper">
              <input type="password" class="wechat-settings-input" id="wechat-summary-key" placeholder="sk-..." value="${settings.summaryApiKey || ''}">
              <button class="wechat-settings-eye-btn" id="wechat-summary-key-toggle"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke-width="2"/></svg></button>
            </div>
          </div>
          <div class="wechat-slide-panel-row-label"><span>模型</span><button class="wechat-btn wechat-btn-small wechat-btn-primary" id="wechat-summary-fetch-models" style="padding: 4px 10px; font-size: 12px;">获取列表</button></div>
          <div class="wechat-slide-panel-body">
            <select class="wechat-settings-input wechat-settings-select" id="wechat-summary-model">
              <option value="">-- 选择模型 --</option>
              ${(settings.summaryModelList || []).map(m => `<option value="${m}" ${m === settings.summarySelectedModel ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="wechat-slide-panel-body" style="margin-top: 10px;">
            <div class="wechat-slide-panel-row">
              <button class="wechat-btn wechat-btn-primary wechat-btn-small" id="wechat-summary-test" style="flex: 1;">🔗 测试连接</button>
              <button class="wechat-btn wechat-btn-small" id="wechat-summary-save" style="flex: 1; background: var(--wechat-green); color: white;">💾 保存配置</button>
            </div>
          </div>
          <div id="wechat-summary-status" class="wechat-slide-panel-hint" style="margin-top: 8px; text-align: center;"></div>
          <div style="border-top: 1px solid var(--wechat-border); margin: 15px 0;"></div>
          <div class="wechat-slide-panel-header"><span class="wechat-slide-panel-title">生成世界书</span></div>
          <div class="wechat-slide-panel-hint" style="margin-bottom: 10px;">收集所有聊天记录，生成世界书并同步到酒馆</div>
          <div class="wechat-slide-panel-body">
            <button class="wechat-btn wechat-btn-primary wechat-btn-block" id="wechat-summary-execute">📝 执行总结</button>
          </div>
          <div id="wechat-summary-progress" class="wechat-slide-panel-hint" style="margin-top: 8px; text-align: center;"></div>
        </div>
        <div class="wechat-service-section">
          <div class="wechat-service-section-title">总结功能</div>
          <div class="wechat-service-grid">
            <div class="wechat-service-item" data-service="summary"><div class="wechat-service-icon blue"><svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div><span>总结</span></div>
            <div class="wechat-service-item" data-service="history"><div class="wechat-service-icon blue"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M12 6v6l4 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div><span>历史回顾</span></div>
            <div class="wechat-service-item" data-service="backup"><div class="wechat-service-icon green"><svg viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div><span>备份</span></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 弹窗 HTML
function generateModalsHTML() {
  return `
    <div id="wechat-lorebook-modal" class="wechat-modal hidden">
      <div class="wechat-modal-content wechat-modal-large" style="position: relative;">
        <button class="wechat-modal-close-x" id="wechat-lorebook-cancel" title="关闭">×</button>
        <div class="wechat-modal-title">选择世界书</div>
        <div class="wechat-lorebook-list" id="wechat-lorebook-list"></div>
      </div>
    </div>
    <div id="wechat-import-modal" class="wechat-modal hidden">
      <div class="wechat-modal-content" style="position: relative;">
        <button class="wechat-modal-close-x" id="wechat-import-cancel" title="关闭">×</button>
        <div class="wechat-modal-title">添加好友</div>
        <div class="wechat-card-preview" id="wechat-card-preview"></div>
        <div class="wechat-modal-actions">
          <button class="wechat-btn wechat-btn-primary" id="wechat-import-confirm">添加</button>
        </div>
      </div>
    </div>
    <div id="wechat-multi-msg-modal" class="wechat-modal hidden">
      <div class="wechat-modal-content wechat-modal-multi-msg" style="position: relative;">
        <button class="wechat-modal-close-x" id="wechat-multi-msg-cancel" title="关闭">×</button>
        <div class="wechat-modal-title">编辑多条消息</div>
        <div class="wechat-multi-msg-list" id="wechat-multi-msg-list"></div>
        <button class="wechat-btn wechat-btn-add-msg" id="wechat-add-msg-btn"><span>+</span> 添加一条消息</button>
        <div class="wechat-modal-actions">
          <button class="wechat-btn wechat-btn-primary" id="wechat-multi-msg-send">发送</button>
        </div>
      </div>
    </div>
    <div id="wechat-voice-modal" class="wechat-modal hidden">
      <div class="wechat-modal-content wechat-modal-voice" style="position: relative;">
        <button class="wechat-modal-close-x" id="wechat-voice-cancel" title="关闭">×</button>
        <div class="wechat-modal-title">发送语音消息</div>
        <div class="wechat-voice-input-hint">输入语音内容（将显示为语音条）</div>
        <textarea class="wechat-voice-input-text" id="wechat-voice-input-text" placeholder="输入你想说的话..."></textarea>
        <div class="wechat-voice-preview" id="wechat-voice-preview">
          <span class="wechat-voice-preview-label">预计时长：</span>
          <span class="wechat-voice-preview-duration" id="wechat-voice-preview-duration">0"</span>
        </div>
        <div class="wechat-modal-actions">
          <button class="wechat-btn wechat-btn-primary" id="wechat-voice-send">发送语音</button>
        </div>
      </div>
    </div>
  `;
}
