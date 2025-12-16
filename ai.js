/**
 * AI 调用相关
 */

import { getContext } from '../../../extensions.js';
import { getSettings } from './config.js';

// 获取 API 配置
export function getApiConfig() {
  const settings = getSettings();
  return {
    url: settings.apiUrl || '',
    key: settings.apiKey || '',
    model: settings.selectedModel || ''
  };
}

// 测试 API 连接
export async function testApiConnection() {
  const config = getApiConfig();

  if (!config.url) {
    return { success: false, message: '请先配置 API 地址' };
  }

  try {
    const modelsUrl = config.url.replace(/\/+$/, '') + '/models';
    const headers = { 'Content-Type': 'application/json' };
    if (config.key) {
      headers['Authorization'] = `Bearer ${config.key}`;
    }

    const response = await fetch(modelsUrl, { method: 'GET', headers });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const models = data.data?.map(m => m.id) || [];
    return { success: true, message: '连接成功', models };
  } catch (err) {
    return { success: false, message: `连接失败: ${err.message}` };
  }
}

// 获取模型列表
export async function fetchModelList() {
  const config = getApiConfig();

  if (!config.url) {
    throw new Error('请先配置 API 地址');
  }

  const modelsUrl = config.url.replace(/\/+$/, '') + '/models';
  const headers = { 'Content-Type': 'application/json' };
  if (config.key) {
    headers['Authorization'] = `Bearer ${config.key}`;
  }

  const response = await fetch(modelsUrl, { method: 'GET', headers });
  if (!response.ok) {
    throw new Error(`获取模型列表失败: ${response.status}`);
  }

  const data = await response.json();
  return data.data?.map(m => m.id) || [];
}

// 从酒馆主聊天提取上下文
export function getSTChatContext(layers = 5) {
  const settings = getSettings();
  if (!settings.contextEnabled) return '';
  if (layers <= 0) return '';

  const tags = settings.contextTags || [];
  if (tags.length === 0) return '';

  try {
    const context = getContext();
    const chat = context.chat || [];
    if (chat.length === 0) return '';

    const recentChat = chat.slice(-layers);
    const contents = [];

    recentChat.forEach(msg => {
      const extracted = extractCustomTags(msg.mes || '', tags);
      if (extracted) {
        const role = msg.is_user ? '用户' : (msg.name || '角色');
        contents.push(`[${role}]: ${extracted}`);
      }
    });

    if (contents.length === 0) return '';
    return `【剧情上下文】\n${contents.join('\n')}\n`;
  } catch (err) {
    console.error('获取酒馆上下文失败:', err);
    return '';
  }
}

// 提取自定义标签内容
function extractCustomTags(text, tags) {
  if (!text || !tags || tags.length === 0) return '';

  const results = [];
  for (const tag of tags) {
    const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match[1]?.trim()) {
        results.push(match[1].trim());
      }
    }
  }
  return results.join(' | ');
}

// 构建系统提示
export function buildSystemPrompt(contact) {
  const settings = getSettings();
  const rawData = contact.rawData || {};
  const charData = rawData.data || rawData;

  let systemPrompt = '';

  // 酒馆上下文
  const contextLevel = settings.contextLevel ?? 5;
  const stContext = getSTChatContext(contextLevel);
  if (stContext) {
    systemPrompt += stContext + '\n';
  }

  // 用户设定
  const userPersonas = settings.userPersonas || [];
  const enabledPersonas = userPersonas.filter(p => p.enabled !== false);
  if (enabledPersonas.length > 0) {
    systemPrompt += `【用户设定】\n`;
    enabledPersonas.forEach(persona => {
      if (persona.name) systemPrompt += `[${persona.name}]\n`;
      if (persona.content) systemPrompt += `${persona.content}\n`;
    });
    systemPrompt += '\n';
  }

  // 角色信息
  if (charData.name) systemPrompt += `你是 ${charData.name}。\n\n`;
  if (charData.description) systemPrompt += `【角色描述】\n${charData.description}\n\n`;
  if (charData.personality) systemPrompt += `【性格】\n${charData.personality}\n\n`;
  if (charData.scenario) systemPrompt += `【场景】\n${charData.scenario}\n\n`;
  if (charData.mes_example) systemPrompt += `【示例对话】\n${charData.mes_example}\n\n`;

  // 角色书条目
  if (charData.character_book?.entries?.length > 0) {
    const enabledEntries = charData.character_book.entries.filter(entry =>
      entry.enabled !== false && entry.disable !== true
    );
    if (enabledEntries.length > 0) {
      systemPrompt += `【世界观设定】\n`;
      enabledEntries.forEach(entry => {
        if (entry.content) systemPrompt += `- ${entry.content}\n`;
      });
      systemPrompt += '\n';
    }
  }

  // 世界书条目
  const selectedLorebooks = settings.selectedLorebooks || [];
  const enabledLorebookEntries = [];
  selectedLorebooks.forEach(lb => {
    if (lb.enabled === false) return;
    (lb.entries || []).forEach(entry => {
      if (entry.enabled !== false && entry.disable !== true && entry.content) {
        enabledLorebookEntries.push(entry.content);
      }
    });
  });
  if (enabledLorebookEntries.length > 0) {
    systemPrompt += `【世界书设定】\n`;
    enabledLorebookEntries.forEach(content => {
      systemPrompt += `- ${content}\n`;
    });
    systemPrompt += '\n';
  }

  // 回复格式说明
  systemPrompt += `【回复格式】
你正在通过微信与用户聊天。请用简短、自然的口语化方式回复，就像真实的微信聊天一样。
- 你可以发送多条消息，每条消息之间用 ||| 分隔
- 每条消息不要太长，控制在1-2句话
- 可以使用表情符号
- 回复要符合角色性格
- 不要使用任何格式标记，直接输出对话内容
- 如果想发送语音消息，使用格式：[语音:语音内容]

示例（多条消息）：
你在干嘛|||想你了|||今天工作好累啊

示例（包含语音）：
[语音:宝贝我想你了，今天怎么没给我发消息啊]|||你是不是把我忘了`;

  return systemPrompt;
}

// 构建消息列表
export function buildMessages(contact, userMessage) {
  const systemPrompt = buildSystemPrompt(contact);
  const chatHistory = contact.chatHistory || [];

  const messages = [{ role: 'system', content: systemPrompt }];

  const recentHistory = chatHistory.slice(-20);
  recentHistory.forEach(msg => {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    });
  });

  messages.push({ role: 'user', content: userMessage });

  return messages;
}

// 调用 AI API
export async function callAI(contact, userMessage) {
  const apiConfig = getApiConfig();

  if (!apiConfig.url) {
    throw new Error('请先在设置中配置 API 地址');
  }

  if (!apiConfig.model) {
    throw new Error('请先在设置中选择模型');
  }

  const messages = buildMessages(contact, userMessage);
  const chatUrl = apiConfig.url.replace(/\/+$/, '') + '/chat/completions';

  const headers = { 'Content-Type': 'application/json' };
  if (apiConfig.key) {
    headers['Authorization'] = `Bearer ${apiConfig.key}`;
  }

  const response = await fetch(chatUrl, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify({
      model: apiConfig.model,
      messages: messages,
      temperature: 0.8,
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API 错误 (${response.status}): ${errorText.substring(0, 100)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '...';
}
