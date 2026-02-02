import ReactMarkdown from 'react-markdown';

interface ResultPanelProps {
  result: string | null;
  error: string | null;
  isLoading: boolean;
}

export function ResultPanel({ result, error, isLoading }: ResultPanelProps) {
  if (isLoading) {
    return (
      <div className="result-panel result-panel--loading">
        <div className="loader">
          <div className="loader-spinner"></div>
          <p>Analyzing content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="result-panel result-panel--error">
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="result-panel result-panel--success">
        <div className="result-content">
          <ReactMarkdown>{result}</ReactMarkdown>
        </div>
        <button className="copy-btn" onClick={() => navigator.clipboard.writeText(result)}>
          📋 Copy
        </button>
      </div>
    );
  }

  return (
    <div className="result-panel result-panel--empty">
      <div className="empty-state">
        <span className="empty-icon">🔍</span>
        <p>Select an action to analyze this page</p>
      </div>
    </div>
  );
}
