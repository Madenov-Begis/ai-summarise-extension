import { useState } from 'react';
import type { AIAction } from '../shared';
import { Header } from './components/Header';
import { ActionButtons } from './components/ActionButtons';
import { ResultPanel } from './components/ResultPanel';
import { UsageFooter } from './components/UsageFooter';

export function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async (action: AIAction) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Запрашиваем контент страницы через background script
      const contentResponse = await chrome.runtime.sendMessage({ 
        type: 'GET_PAGE_CONTENT' 
      });

      if (contentResponse.error) {
        throw new Error(contentResponse.error);
      }

      // Отправляем запрос к AI
      const aiResponse = await chrome.runtime.sendMessage({
        type: 'AI_REQUEST',
        payload: {
          action,
          content: contentResponse.content,
        },
      });

      if (aiResponse.success) {
        setResult(aiResponse.result);
      } else {
        throw new Error(aiResponse.error || 'Unknown error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <Header />
      
      <main className="main">
        <ActionButtons onAction={handleAction} isLoading={isLoading} />
        <ResultPanel result={result} error={error} isLoading={isLoading} />
      </main>
      
      <UsageFooter />
    </div>
  );
}
