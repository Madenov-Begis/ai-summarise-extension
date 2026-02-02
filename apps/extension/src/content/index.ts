// Content script - внедряется в каждую страницу

// Слушаем сообщения от background/sidepanel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTRACT_CONTENT') {
    const content = extractVisibleText();
    sendResponse({ content });
  }
  return true;
});

function extractVisibleText(): string {
  const MAX_LENGTH = 10000;
  
  // Селекторы для исключения
  const excludeSelectors = [
    'script', 'style', 'noscript', 'iframe',
    'input', 'textarea', 'select', 'button',
    '[hidden]', '[aria-hidden="true"]',
    'nav', 'header', 'footer', 'aside',
    '.ad', '.advertisement', '.sidebar'
  ].join(',');
  
  // Находим основной контент
  const mainContent = document.querySelector('main, article, [role="main"]') || document.body;
  
  // Клонируем для безопасной манипуляции
  const clone = mainContent.cloneNode(true) as HTMLElement;
  
  // Удаляем исключённые элементы
  clone.querySelectorAll(excludeSelectors).forEach(el => el.remove());
  
  // Получаем текст
  let text = clone.innerText || '';
  
  // Очищаем лишние пробелы
  text = text
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
  
  // Ограничиваем длину
  if (text.length > MAX_LENGTH) {
    text = text.substring(0, MAX_LENGTH) + '...';
  }
  
  return text;
}

// Получаем мета-информацию о странице
function getPageMetadata() {
  return {
    title: document.title,
    url: window.location.href,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
    language: document.documentElement.lang || 'en',
  };
}

console.log('AI Web Companion content script loaded');
