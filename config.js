/**
 * 配置、常量、默认设置
 */

import { extension_settings } from '../../../extensions.js';

// 插件名称
export const extensionName = 'wechat-simulator';

// 默认设置
export const defaultSettings = {
  darkMode: true,
  autoInjectPrompt: true,
  contacts: [],
  phoneVisible: false,
  userAvatar: '',
  // API 配置
  apiUrl: '',
  apiKey: '',
  selectedModel: '',
  modelList: [],
  // 总结功能 API 配置
  summaryApiUrl: '',
  summaryApiKey: '',
  summarySelectedModel: '',
  summaryModelList: [],
  // 上下文设置
  contextEnabled: false,
  contextLevel: 5,
  contextTags: [],
  walletAmount: '5773.89',
};

// 作者注释模板
export const authorNoteTemplate = `[微信消息格式指南]
当角色想要通过手机微信发送消息时，请使用以下格式：
- 普通消息：[微信: 消息内容]
- 语音消息：[语音: 秒数] 例如 [语音: 5秒]
- 图片消息：[图片: 图片描述]
- 朋友圈：[朋友圈: 内容 | 图片描述]
- 表情：[表情: 表情描述]
- 撤回消息：[撤回]
- 红包：[红包: 祝福语]
- 转账：[转账: 金额]

示例：
[微信: 你在干嘛呢？]
[语音: 10秒]
[微信: 刚录了条语音给你听~]`;

// 世界书名称（固定）
export const LOREBOOK_NAME = '【可乐】聊天记录';

// 总结标记前缀
export const SUMMARY_MARKER_PREFIX = '🧊 可乐已加冰_';

// 获取设置
export function getSettings() {
  return extension_settings[extensionName];
}

// 初始化设置
export function loadSettings() {
  extension_settings[extensionName] = extension_settings[extensionName] || {};
  if (Object.keys(extension_settings[extensionName]).length === 0) {
    Object.assign(extension_settings[extensionName], defaultSettings);
  }
}
