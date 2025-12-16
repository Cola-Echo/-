/**
 * 工具函数
 */

// 获取当前时间字符串
export function getCurrentTime() {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
}

// HTML 转义
export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 睡眠函数
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 根据内容长度计算语音秒数
export function calculateVoiceDuration(content) {
  const seconds = Math.max(2, Math.min(60, Math.ceil(content.length / 3)));
  return seconds;
}

// 格式化聊天时间
export function formatChatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const oneDay = 24 * 60 * 60 * 1000;

  if (diff < oneDay && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  } else if (diff < 2 * oneDay && date.getDate() === now.getDate() - 1) {
    return '昨天';
  } else if (diff < 7 * oneDay) {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[date.getDay()];
  } else {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }
}

// 格式化消息时间标签（微信风格）
export function formatMessageTime(timestamp) {
  if (!timestamp) return '';

  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const oneDay = 24 * 60 * 60 * 1000;

  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;

  if (diff < oneDay && date.getDate() === now.getDate()) {
    return timeStr;
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear()) {
    return `昨天 ${timeStr}`;
  }

  if (diff < 7 * oneDay) {
    const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${days[date.getDay()]} ${timeStr}`;
  }

  return `${date.getMonth() + 1}月${date.getDate()}日 ${timeStr}`;
}

// 解析时间字符串为时间戳
export function parseTimeString(timeStr) {
  if (!timeStr) return null;

  // 格式1: HH:MM 或 H:MM
  const timeOnlyMatch = timeStr.match(/^(\d{1,2}):(\d{2})$/);
  if (timeOnlyMatch) {
    const now = new Date();
    const hours = parseInt(timeOnlyMatch[1]);
    const minutes = parseInt(timeOnlyMatch[2]);
    if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
      now.setHours(hours, minutes, 0, 0);
      return now.getTime();
    }
  }

  // 格式2: YYYY-MM-DD HH:MM:SS
  const fullDateMatch = timeStr.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (fullDateMatch) {
    const date = new Date(
      parseInt(fullDateMatch[1]),
      parseInt(fullDateMatch[2]) - 1,
      parseInt(fullDateMatch[3]),
      parseInt(fullDateMatch[4]),
      parseInt(fullDateMatch[5]),
      parseInt(fullDateMatch[6] || '0')
    );
    return date.getTime();
  }

  // 格式3: MM-DD HH:MM
  const dateTimeMatch = timeStr.match(/(\d{1,2})[-月](\d{1,2})[日]?\s+(\d{1,2}):(\d{2})/);
  if (dateTimeMatch) {
    const now = new Date();
    const date = new Date(
      now.getFullYear(),
      parseInt(dateTimeMatch[1]) - 1,
      parseInt(dateTimeMatch[2]),
      parseInt(dateTimeMatch[3]),
      parseInt(dateTimeMatch[4])
    );
    return date.getTime();
  }

  // 格式4: 中文描述
  const chineseTimeMatch = timeStr.match(/(上午|下午|凌晨|中午|晚上|早上)?(\d{1,2}):(\d{2})/);
  if (chineseTimeMatch) {
    const now = new Date();
    let hours = parseInt(chineseTimeMatch[2]);
    const minutes = parseInt(chineseTimeMatch[3]);
    const period = chineseTimeMatch[1];

    if (period === '下午' || period === '晚上') {
      if (hours < 12) hours += 12;
    } else if ((period === '上午' || period === '凌晨' || period === '早上') && hours === 12) {
      hours = 0;
    }

    now.setHours(hours, minutes, 0, 0);
    return now.getTime();
  }

  // 格式5: 纯数字时间戳
  if (/^\d{10,13}$/.test(timeStr)) {
    const ts = parseInt(timeStr);
    return ts < 10000000000 ? ts * 1000 : ts;
  }

  // 格式6: Date.parse
  const parsed = Date.parse(timeStr);
  if (!isNaN(parsed)) {
    return parsed;
  }

  return null;
}

// 解析聊天消息中的微信格式
export function parseWeChatMessage(text) {
  const patterns = [
    { regex: /\[微信:\s*(.+?)\]/g, type: 'text' },
    { regex: /\[语音:\s*(\d+)秒?\]/g, type: 'voice' },
    { regex: /\[图片:\s*(.+?)\]/g, type: 'image' },
    { regex: /\[表情:\s*(.+?)\]/g, type: 'emoji' },
    { regex: /\[红包:\s*(.+?)\]/g, type: 'redpacket' },
    { regex: /\[转账:\s*(.+?)\]/g, type: 'transfer' },
    { regex: /\[撤回\]/g, type: 'recall' },
  ];

  const allMatches = [];
  for (const pattern of patterns) {
    pattern.regex.lastIndex = 0;
    let match;
    while ((match = pattern.regex.exec(text)) !== null) {
      allMatches.push({
        index: match.index,
        length: match[0].length,
        type: pattern.type,
        content: match[1] || ''
      });
    }
  }

  allMatches.sort((a, b) => a.index - b.index);
  return allMatches;
}
