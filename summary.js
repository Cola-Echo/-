/**
 * 总结功能
 */

import { saveSettingsDebounced } from '../../../../script.js';
import { loadWorldInfo, saveWorldInfo, createNewWorldInfo, world_names } from '../../../world-info.js';
import { getSettings, LOREBOOK_NAME, SUMMARY_MARKER_PREFIX } from './config.js';
import { sleep } from './utils.js';

// 获取当前应该是第几杯
export function getNextCupNumber() {
  const settings = getSettings();
  const selectedLorebooks = settings.selectedLorebooks || [];
  const lorebook = selectedLorebooks.find(lb => lb.name === LOREBOOK_NAME);
  if (lorebook && lorebook.entries) {
    return lorebook.entries.length + 1;
  }
  return 1;
}

// 收集所有联系人的聊天记录（只收集最后一个标记之后的内容）
export function collectAllChatHistory() {
  const settings = getSettings();
  const contacts = settings.contacts || [];
  const allChats = [];

  contacts.forEach(contact => {
    const chatHistory = contact.chatHistory || [];
    if (chatHistory.length === 0) return;

    let lastMarkerIndex = -1;
    for (let i = chatHistory.length - 1; i >= 0; i--) {
      if (chatHistory[i].content?.startsWith(SUMMARY_MARKER_PREFIX)) {
        lastMarkerIndex = i;
        break;
      }
    }

    const startIndex = lastMarkerIndex + 1;
    const newMessages = chatHistory.slice(startIndex);
    const realMessages = newMessages.filter(msg =>
      !msg.content?.startsWith(SUMMARY_MARKER_PREFIX)
    );

    if (realMessages.length > 0) {
      allChats.push({
        contactName: contact.name,
        contactDescription: contact.description || '',
        messages: realMessages.map(msg => ({
          role: msg.role,
          content: msg.content,
          time: msg.time || '',
          isVoice: msg.isVoice || false
        }))
      });
    }
  });

  return allChats;
}

// 在所有联系人的聊天记录中插入标记
export function insertSummaryMarker(cupNumber) {
  const settings = getSettings();
  const contacts = settings.contacts || [];
  const marker = `${SUMMARY_MARKER_PREFIX}${cupNumber}`;
  const now = new Date();
  const timeStr = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

  contacts.forEach(contact => {
    if (!contact.chatHistory) contact.chatHistory = [];

    let hasNewMessages = false;
    for (let i = contact.chatHistory.length - 1; i >= 0; i--) {
      const msg = contact.chatHistory[i];
      if (msg.content?.startsWith(SUMMARY_MARKER_PREFIX)) break;
      if (!msg.content?.startsWith(SUMMARY_MARKER_PREFIX)) {
        hasNewMessages = true;
        break;
      }
    }

    if (hasNewMessages || contact.chatHistory.length === 0) {
      const lastMsg = contact.chatHistory[contact.chatHistory.length - 1];
      if (!lastMsg?.content?.startsWith(SUMMARY_MARKER_PREFIX)) {
        contact.chatHistory.push({
          role: 'system',
          content: marker,
          time: timeStr,
          timestamp: Date.now(),
          isMarker: true
        });
      }
    }
  });

  saveSettingsDebounced();
}

// 生成总结提示词
export function generateSummaryPrompt(allChats, cupNumber) {
  let prompt = `分析以下微信聊天记录，记录感情关系的变化。

【任务】
这是第${cupNumber}杯记录。请总结这段对话中感情关系的发展和变化。

【记录要点】
- 感情状态的变化（亲密度、信任度、态度转变等）
- 关系中的重要事件（约定、承诺、矛盾、和解等）
- 双方互动的关键内容
- 只记录事实，不做主观评价

【输出要求】
- 只输出一个条目的JSON
- 不要使用markdown代码块
- 直接以 { 开头，以 } 结尾

【JSON格式】
{"keys":["关键词1","关键词2"],"content":"感情变化记录","comment":"第${cupNumber}杯"}

【聊天记录】
`;

  allChats.forEach(chat => {
    prompt += `\n[与${chat.contactName}的对话]\n`;
    chat.messages.slice(-50).forEach(msg => {
      const speaker = msg.role === 'user' ? '用户' : chat.contactName;
      prompt += `${speaker}: ${msg.content}\n`;
    });
  });

  prompt += `\n总结这段对话中的感情变化，输出第${cupNumber}杯的JSON：`;

  return prompt;
}

// 调用总结API
export async function callSummaryAPI(prompt) {
  const settings = getSettings();
  const apiUrl = settings.summaryApiUrl;
  const apiKey = settings.summaryApiKey;
  const model = settings.summarySelectedModel;

  if (!apiUrl || !apiKey || !model) {
    throw new Error('请先配置总结API（URL、密钥和模型）');
  }

  const chatUrl = apiUrl.replace(/\/$/, '') + '/chat/completions';

  const response = await fetch(chatUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: '你是一个专业的内容分析师，擅长从对话中提取关键信息并生成结构化的世界书条目。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4000
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';

  // 解析JSON
  const parsed = parseJSONResponse(content);
  if (parsed) return parsed;

  throw new Error('AI返回内容为空或无法解析');
}

// 解析JSON响应
function parseJSONResponse(content) {
  // 方法1: 直接解析
  try {
    const result = JSON.parse(content);
    if (result.keys && result.content) return result;
    if (result.entries?.[0]) return result.entries[0];
  } catch (e) {}

  // 方法2: 移除markdown代码块
  try {
    const cleaned = content.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(cleaned);
    if (result.keys && result.content) return result;
  } catch (e) {}

  // 方法3: 提取JSON部分
  try {
    const firstBrace = content.indexOf('{');
    const lastBrace = content.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const result = JSON.parse(content.substring(firstBrace, lastBrace + 1));
      if (result.keys && result.content) return result;
    }
  } catch (e) {}

  // 降级方案
  if (content && content.trim().length > 20) {
    const words = content.match(/[\u4e00-\u9fa5]{2,}/g) || ['聊天', '记录'];
    return {
      keys: [...new Set(words)].slice(0, 5),
      content: content.substring(0, 800).replace(/```[\s\S]*?```/g, '').trim(),
      comment: '感情记录'
    };
  }

  return null;
}

// 保存条目到收藏
export function saveEntryToFavorites(entry, cupNumber) {
  const settings = getSettings();
  if (!settings.selectedLorebooks) settings.selectedLorebooks = [];

  const now = new Date();
  const timeStr = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

  let lorebook = settings.selectedLorebooks.find(lb => lb.name === LOREBOOK_NAME);

  if (!lorebook) {
    lorebook = {
      name: LOREBOOK_NAME,
      addedTime: timeStr,
      entries: [],
      enabled: true,
      fromSummary: true
    };
    settings.selectedLorebooks.push(lorebook);
  }

  const newEntry = {
    uid: cupNumber - 1,
    keys: entry.keys || [],
    content: entry.content || '',
    comment: entry.comment || `第${cupNumber}杯`,
    enabled: true,
    case_sensitive: false,
    priority: 10,
    id: cupNumber - 1,
    addedTime: timeStr
  };

  lorebook.entries.push(newEntry);
  lorebook.lastUpdated = timeStr;
  saveSettingsDebounced();

  return lorebook;
}

// 同步条目到酒馆世界书
export async function syncEntryToSillyTavern(entry, cupNumber) {
  try {
    const name = LOREBOOK_NAME;

    const newEntry = {
      uid: cupNumber - 1,
      key: entry.keys || [],
      keysecondary: [],
      comment: entry.comment || `第${cupNumber}杯`,
      content: entry.content || '',
      constant: false,
      vectorized: false,
      selective: true,
      selectiveLogic: 0,
      addMemo: true,
      order: 100,
      position: 0,
      disable: false,
      excludeRecursion: false,
      preventRecursion: false,
      delayUntilRecursion: false,
      probability: 100,
      useProbability: true,
      depth: 4,
      group: '',
      caseSensitive: false,
      role: 0
    };

    const worldExists = typeof world_names !== 'undefined' &&
                        Array.isArray(world_names) &&
                        world_names.includes(name);

    if (!worldExists) {
      if (typeof createNewWorldInfo === 'function') {
        await createNewWorldInfo(name);
        await sleep(500);
      }
    }

    let worldInfo = { entries: {} };
    if (typeof loadWorldInfo === 'function') {
      const existingData = await loadWorldInfo(name);
      if (existingData?.entries) worldInfo = existingData;
    }

    worldInfo.entries[cupNumber - 1] = newEntry;

    if (typeof saveWorldInfo === 'function') {
      await saveWorldInfo(name, worldInfo);
      return true;
    }

    throw new Error('saveWorldInfo 函数不可用');
  } catch (err) {
    console.error('[可乐不加冰] 同步到酒馆失败:', err);
    throw err;
  }
}

// 执行总结主函数
export async function executeSummary() {
  const progressEl = document.getElementById('wechat-summary-progress');
  const executeBtn = document.getElementById('wechat-summary-execute');

  const updateProgress = (msg) => {
    if (progressEl) progressEl.textContent = msg;
  };

  if (executeBtn) {
    executeBtn.disabled = true;
    executeBtn.textContent = '⏳ 处理中...';
  }

  try {
    updateProgress('📋 收集聊天记录...');
    const allChats = collectAllChatHistory();

    if (allChats.length === 0) {
      throw new Error('没有新的聊天记录需要总结');
    }

    const totalMessages = allChats.reduce((sum, chat) => sum + chat.messages.length, 0);
    updateProgress(`📋 收集到 ${allChats.length} 个对话，共 ${totalMessages} 条消息`);
    await sleep(500);

    const cupNumber = getNextCupNumber();
    updateProgress(`🍵 准备生成第${cupNumber}杯...`);
    await sleep(300);

    updateProgress('🤖 调用AI分析感情变化...');
    const prompt = generateSummaryPrompt(allChats, cupNumber);
    const entry = await callSummaryAPI(prompt);

    updateProgress(`✨ 已生成第${cupNumber}杯记录`);
    await sleep(500);

    updateProgress('💾 保存到收藏...');
    saveEntryToFavorites(entry, cupNumber);
    await sleep(300);

    updateProgress('📤 尝试同步到酒馆...');
    try {
      await syncEntryToSillyTavern(entry, cupNumber);
      updateProgress(`✅ 完成！第${cupNumber}杯已保存`);
    } catch (syncErr) {
      console.error('同步到酒馆失败:', syncErr);
      updateProgress(`✅ 第${cupNumber}杯已保存到收藏！(酒馆同步暂不可用)`);
    }

    insertSummaryMarker(cupNumber);

    // 刷新收藏列表
    import('./favorites.js').then(m => m.refreshFavoritesList());

  } catch (err) {
    console.error('执行总结失败:', err);
    updateProgress(`❌ 失败: ${err.message}`);
  } finally {
    if (executeBtn) {
      executeBtn.disabled = false;
      executeBtn.textContent = '📝 执行总结';
    }
  }
}
