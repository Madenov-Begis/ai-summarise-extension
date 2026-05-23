import { useState, useEffect } from 'react';
import type { AIAction } from '../shared';
import { isAuthenticated, logout } from '../shared/api';
import { useUser } from './hooks/useUser';
import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { ActionButtons } from './components/ActionButtons';
import { ResultPanel } from './components/ResultPanel';
import { UsageFooter } from './components/UsageFooter';
import { LanguageSelector } from './components/LanguageSelector';

export function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  // Check auth state on mount
  useEffect(() => {
    isAuthenticated().then((authed) => {
      setIsAuthed(authed);
      setAuthChecked(true);
    });
  }, []);

  const handleAuthSuccess = () => {
    setIsAuthed(true);
  };

  const handleLogout = async () => {
    await logout();
    setIsAuthed(false);
    setResult(null);
    setError(null);
  };

  // Show loading spinner while checking auth
  if (!authChecked) {
    return (
      <div className="app">
        <div className="auth-loading">
          <div className="loader-spinner" />
        </div>
      </div>
    );
  }

  // Show auth screen if not logged in
  if (!isAuthed) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return <MainPanel onLogout={handleLogout} />;
}

// Separate component so useUser only runs when authenticated
function MainPanel({ onLogout }: { onLogout: () => void }) {
  const { user, refresh } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  const plan = user?.plan?.toLowerCase() as 'free' | 'personal' | 'pro' ?? 'free';

  const handleAction = async (action: AIAction) => {
    // If translate — show language picker first
    if (action === 'translate') {
      setShowLanguageSelector(true);
      return;
    }

    await executeAction(action);
  };

  const handleLanguageSelect = async (language: string) => {
    setShowLanguageSelector(false);
    await executeAction('translate', language);
  };

  const executeAction = async (action: AIAction, targetLanguage?: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Запрашиваем контент страницы через background script
      const contentResponse = await chrome.runtime.sendMessage({
        type: 'GET_PAGE_CONTENT',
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
          targetLanguage,
        },
      });

      if (aiResponse.success) {
        setResult(aiResponse.result);
        // Refresh user data to update usage counter
        refresh();
      } else {
        if (aiResponse.statusCode === 401) {
          throw new Error('Session expired. Please sign in again.');
        }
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
      <Header plan={plan} onLogout={onLogout} />

      <main className="main">
        <ActionButtons
          onAction={handleAction}
          isLoading={isLoading}
          userPlan={plan}
        />

        {showLanguageSelector && (
          <LanguageSelector
            onSelect={handleLanguageSelect}
            onCancel={() => setShowLanguageSelector(false)}
          />
        )}

        <ResultPanel result={result} error={error} isLoading={isLoading} />
      </main>

      <UsageFooter
        dailyRequests={user?.usage?.dailyRequests ?? 0}
        dailyLimit={user?.usage?.dailyLimit ?? 5}
        plan={plan}
      />
    </div>
  );
}
