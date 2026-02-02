// Background service worker

// Открытие side panel при клике на иконку
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id) {
    await chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Обработка сообщений от content script и side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PAGE_CONTENT') {
    // Запрос контента страницы
    handleGetPageContent(sender.tab?.id).then(sendResponse);
    return true; // async response
  }
  
  if (message.type === 'AI_REQUEST') {
    // Запрос к AI API
    handleAIRequest(message.payload).then(sendResponse);
    return true;
  }
});

async function handleGetPageContent(tabId?: number): Promise<{ content: string } | { error: string }> {
  if (!tabId) {
    return { error: 'No active tab' };
  }

  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func: extractPageContent,
    });
    
    return { content: result.result || '' };
  } catch (error) {
    return { error: 'Failed to extract content' };
  }
}

function extractPageContent(): string {
  // Эта функция выполняется в контексте страницы
  const MAX_LENGTH = 10000;
  
  // Элементы для исключения
  const excludeSelectors = [
    'script', 'style', 'noscript', 'iframe',
    'input', 'textarea', 'select', 'button',
    '[hidden]', '[aria-hidden="true"]',
    '.hidden', '.invisible'
  ].join(',');
  
  // Клонируем body для безопасной манипуляции
  const clone = document.body.cloneNode(true) as HTMLElement;
  
  // Удаляем исключённые элементы
  clone.querySelectorAll(excludeSelectors).forEach(el => el.remove());
  
  // Получаем текст
  let text = clone.innerText || '';
  
  // Очищаем whitespace
  text = text.replace(/\s+/g, ' ').trim();
  
  // Ограничиваем длину
  if (text.length > MAX_LENGTH) {
    text = text.substring(0, MAX_LENGTH) + '...';
  }
  
  return text;
}

async function handleAIRequest(payload: { action: string; content: string }): Promise<unknown> {
  // TODO: Реализовать вызов backend API
  const API_URL = 'http://localhost:3000/api/v1';
  
  try {
    const token = await chrome.storage.local.get('accessToken');
    
    const response = await fetch(`${API_URL}/ai/${payload.action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token.accessToken || ''}`,
      },
      body: JSON.stringify({ content: payload.content }),
    });
    
    return await response.json();
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
}

console.log('AI Web Companion background script loaded');
