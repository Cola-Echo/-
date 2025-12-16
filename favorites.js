/**
 * 收藏/世界书管理
 */

import { saveSettingsDebounced } from '../../../../script.js';
import { world_names, loadWorldInfo } from '../../../world-info.js';
import { getSettings, LOREBOOK_NAME } from './config.js';
import { escapeHtml } from './utils.js';

// 刷新收藏列表
export function refreshFavoritesList(filter = 'all') {
  const settings = getSettings();
  const listEl = document.getElementById('wechat-favorites-list');
  if (!listEl) return;

  const selectedLorebooks = settings.selectedLorebooks || [];
  const userPersonas = settings.userPersonas || [];

  let items = [];

  // 用户设定
  if (filter === 'all' || filter === 'user') {
    userPersonas.forEach((persona, idx) => {
      items.push({
        type: 'user',
        index: idx,
        name: persona.name || '用户设定',
        content: persona.content?.substring(0, 50) + '...' || '',
        enabled: persona.enabled !== false,
        time: persona.addedTime || ''
      });
    });
  }

  // 世界书
  if (filter === 'all' || filter === 'lorebook') {
    selectedLorebooks.forEach((lb, idx) => {
      // 判断是否是角色卡自带的世界书
      const isCharacterBook = lb.fromCharacter === true;
      const itemType = isCharacterBook ? 'character' : 'lorebook';

      if (filter === 'all' || filter === itemType) {
        items.push({
          type: itemType,
          index: idx,
          name: lb.name,
          content: `${lb.entries?.length || 0} 个条目`,
          enabled: lb.enabled !== false,
          time: lb.addedTime || '',
          entriesCount: lb.entries?.length || 0
        });
      }
    });
  }

  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="wechat-empty" style="padding: 40px 20px;">
        <div class="wechat-empty-icon">📚</div>
        <div class="wechat-empty-text">暂无收藏内容</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = items.map(item => `
    <div class="wechat-favorites-item" data-type="${item.type}" data-index="${item.index}">
      <div class="wechat-favorites-item-icon ${item.type}">
        ${item.type === 'user' ? '👤' : item.type === 'character' ? '🎭' : '📖'}
      </div>
      <div class="wechat-favorites-item-info">
        <div class="wechat-favorites-item-name">${escapeHtml(item.name)}</div>
        <div class="wechat-favorites-item-content">${escapeHtml(item.content)}</div>
      </div>
      <div class="wechat-favorites-item-actions">
        <label class="wechat-toggle wechat-toggle-small">
          <input type="checkbox" class="wechat-favorites-toggle" ${item.enabled ? 'checked' : ''}>
          <span class="wechat-toggle-slider"></span>
        </label>
      </div>
    </div>
  `).join('');

  // 绑定点击事件
  listEl.querySelectorAll('.wechat-favorites-item').forEach(itemEl => {
    // 点击条目展开详情
    itemEl.addEventListener('click', (e) => {
      if (e.target.closest('.wechat-toggle')) return;
      const type = itemEl.dataset.type;
      const index = parseInt(itemEl.dataset.index);
      showFavoritesDetail(type, index);
    });

    // 开关切换
    const toggle = itemEl.querySelector('.wechat-favorites-toggle');
    if (toggle) {
      toggle.addEventListener('change', (e) => {
        e.stopPropagation();
        const type = itemEl.dataset.type;
        const index = parseInt(itemEl.dataset.index);
        toggleFavoritesItem(type, index, toggle.checked);
      });
    }
  });
}

// 切换收藏项启用状态
export function toggleFavoritesItem(type, index, enabled) {
  const settings = getSettings();

  if (type === 'user') {
    if (settings.userPersonas?.[index]) {
      settings.userPersonas[index].enabled = enabled;
    }
  } else {
    if (settings.selectedLorebooks?.[index]) {
      settings.selectedLorebooks[index].enabled = enabled;
    }
  }

  saveSettingsDebounced();
}

// 显示收藏详情
export function showFavoritesDetail(type, index) {
  const settings = getSettings();

  if (type === 'user') {
    showUserPersonaEditModal(index);
  } else {
    const lorebook = settings.selectedLorebooks?.[index];
    if (lorebook) {
      showLorebookDetail(lorebook, index);
    }
  }
}

// 显示用户设定编辑弹窗
export function showUserPersonaEditModal(personaIdx = -1) {
  const settings = getSettings();
  const isNew = personaIdx < 0;
  const persona = isNew ? { name: '', content: '', enabled: true } : settings.userPersonas[personaIdx];

  const modal = document.createElement('div');
  modal.className = 'wechat-modal';
  modal.id = 'wechat-persona-modal';
  modal.innerHTML = `
    <div class="wechat-modal-content" style="position: relative; max-width: 400px;">
      <button class="wechat-modal-close-x" id="wechat-persona-close">×</button>
      <div class="wechat-modal-title">${isNew ? '新增用户设定' : '编辑用户设定'}</div>
      <div style="margin-bottom: 12px;">
        <label style="display: block; margin-bottom: 4px; font-size: 13px;">名称</label>
        <input type="text" id="wechat-persona-name" class="wechat-settings-input" value="${escapeHtml(persona.name || '')}" placeholder="如：基本信息">
      </div>
      <div style="margin-bottom: 12px;">
        <label style="display: block; margin-bottom: 4px; font-size: 13px;">内容</label>
        <textarea id="wechat-persona-content" class="wechat-settings-input" rows="6" placeholder="输入用户设定内容...">${escapeHtml(persona.content || '')}</textarea>
      </div>
      <div class="wechat-modal-actions">
        ${!isNew ? '<button class="wechat-btn wechat-btn-danger" id="wechat-persona-delete">删除</button>' : ''}
        <button class="wechat-btn wechat-btn-primary" id="wechat-persona-save">保存</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // 关闭
  modal.querySelector('#wechat-persona-close').addEventListener('click', () => modal.remove());

  // 保存
  modal.querySelector('#wechat-persona-save').addEventListener('click', () => {
    const name = modal.querySelector('#wechat-persona-name').value.trim();
    const content = modal.querySelector('#wechat-persona-content').value.trim();

    if (!content) {
      alert('请输入内容');
      return;
    }

    if (!settings.userPersonas) settings.userPersonas = [];

    const now = new Date();
    const timeStr = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}`;

    if (isNew) {
      settings.userPersonas.push({ name, content, enabled: true, addedTime: timeStr });
    } else {
      settings.userPersonas[personaIdx] = { ...persona, name, content };
    }

    saveSettingsDebounced();
    modal.remove();
    refreshFavoritesList();
  });

  // 删除
  if (!isNew) {
    modal.querySelector('#wechat-persona-delete')?.addEventListener('click', () => {
      if (confirm('确定删除此用户设定？')) {
        settings.userPersonas.splice(personaIdx, 1);
        saveSettingsDebounced();
        modal.remove();
        refreshFavoritesList();
      }
    });
  }

  // 点击背景关闭
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// 显示世界书详情
export function showLorebookDetail(lorebook, lorebookIdx) {
  const modal = document.createElement('div');
  modal.className = 'wechat-modal';
  modal.id = 'wechat-lorebook-detail-modal';

  const entries = lorebook.entries || [];

  modal.innerHTML = `
    <div class="wechat-modal-content wechat-modal-large" style="position: relative;">
      <button class="wechat-modal-close-x" id="wechat-lorebook-detail-close">×</button>
      <div class="wechat-modal-title">${escapeHtml(lorebook.name)}</div>
      <div class="wechat-lorebook-entries">
        ${entries.length === 0 ? '<div class="wechat-empty-text">暂无条目</div>' :
          entries.map((entry, idx) => `
            <div class="wechat-lorebook-entry" data-index="${idx}">
              <div class="wechat-lorebook-entry-header">
                <span class="wechat-lorebook-entry-title">${escapeHtml(entry.comment || entry.keys?.[0] || '条目' + (idx + 1))}</span>
                <label class="wechat-toggle wechat-toggle-small">
                  <input type="checkbox" class="wechat-entry-toggle" ${entry.enabled !== false ? 'checked' : ''}>
                  <span class="wechat-toggle-slider"></span>
                </label>
              </div>
              <div class="wechat-lorebook-entry-keys">
                ${(entry.keys || []).map(k => `<span class="wechat-tag">${escapeHtml(k)}</span>`).join('')}
              </div>
              <div class="wechat-lorebook-entry-content">${escapeHtml(entry.content?.substring(0, 200) || '')}${entry.content?.length > 200 ? '...' : ''}</div>
            </div>
          `).join('')
        }
      </div>
      <div class="wechat-modal-actions">
        <button class="wechat-btn wechat-btn-danger" id="wechat-lorebook-remove">移除世界书</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // 关闭
  modal.querySelector('#wechat-lorebook-detail-close').addEventListener('click', () => modal.remove());

  // 条目开关
  modal.querySelectorAll('.wechat-entry-toggle').forEach((toggle, idx) => {
    toggle.addEventListener('change', () => {
      const settings = getSettings();
      if (settings.selectedLorebooks?.[lorebookIdx]?.entries?.[idx]) {
        settings.selectedLorebooks[lorebookIdx].entries[idx].enabled = toggle.checked;
        saveSettingsDebounced();
      }
    });
  });

  // 移除世界书
  modal.querySelector('#wechat-lorebook-remove').addEventListener('click', () => {
    if (confirm(`确定移除「${lorebook.name}」？`)) {
      const settings = getSettings();
      settings.selectedLorebooks.splice(lorebookIdx, 1);
      saveSettingsDebounced();
      modal.remove();
      refreshFavoritesList();
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// 显示世界书选择弹窗
export async function showLorebookModal() {
  const modal = document.getElementById('wechat-lorebook-modal');
  const listEl = document.getElementById('wechat-lorebook-list');
  if (!modal || !listEl) return;

  listEl.innerHTML = '<div class="wechat-loading">加载中...</div>';
  modal.classList.remove('hidden');

  try {
    const availableWorlds = typeof world_names !== 'undefined' ? world_names : [];
    const settings = getSettings();
    const selectedNames = (settings.selectedLorebooks || []).map(lb => lb.name);

    if (availableWorlds.length === 0) {
      listEl.innerHTML = '<div class="wechat-empty-text">暂无可用世界书</div>';
      return;
    }

    listEl.innerHTML = availableWorlds.map(name => `
      <div class="wechat-lorebook-item ${selectedNames.includes(name) ? 'selected' : ''}" data-name="${escapeHtml(name)}">
        <span class="wechat-lorebook-name">${escapeHtml(name)}</span>
        <span class="wechat-lorebook-check">${selectedNames.includes(name) ? '✓' : '+'}</span>
      </div>
    `).join('');

    // 绑定点击事件
    listEl.querySelectorAll('.wechat-lorebook-item').forEach(item => {
      item.addEventListener('click', async () => {
        const name = item.dataset.name;
        await addLorebookToFavorites(name);
        modal.classList.add('hidden');
      });
    });
  } catch (err) {
    console.error('加载世界书列表失败:', err);
    listEl.innerHTML = '<div class="wechat-empty-text">加载失败</div>';
  }
}

// 添加世界书到收藏
export async function addLorebookToFavorites(name) {
  const settings = getSettings();
  if (!settings.selectedLorebooks) settings.selectedLorebooks = [];

  // 检查是否已添加
  if (settings.selectedLorebooks.some(lb => lb.name === name)) {
    alert('该世界书已在收藏中');
    return;
  }

  try {
    // 加载世界书数据
    let entries = [];
    if (typeof loadWorldInfo === 'function') {
      const worldData = await loadWorldInfo(name);
      if (worldData?.entries) {
        entries = Object.values(worldData.entries).map(entry => ({
          uid: entry.uid,
          keys: entry.key || [],
          content: entry.content || '',
          comment: entry.comment || '',
          enabled: entry.disable !== true,
          priority: entry.priority || 10
        }));
      }
    }

    const now = new Date();
    const timeStr = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}`;

    settings.selectedLorebooks.push({
      name,
      entries,
      addedTime: timeStr,
      enabled: true
    });

    saveSettingsDebounced();
    refreshFavoritesList();
    alert(`✅ 已添加「${name}」到收藏`);
  } catch (err) {
    console.error('添加世界书失败:', err);
    alert('添加失败: ' + err.message);
  }
}
