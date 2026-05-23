interface LanguageSelectorProps {
  onSelect: (language: string) => void;
  onCancel: () => void;
}

const languages = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
];

export function LanguageSelector({ onSelect, onCancel }: LanguageSelectorProps) {
  return (
    <div className="language-selector">
      <div className="language-header">
        <span className="language-title">Translate to:</span>
        <button className="language-cancel" onClick={onCancel}>✕</button>
      </div>
      <div className="language-list">
        {languages.map(({ code, label, flag }) => (
          <button
            key={code}
            className="language-option"
            onClick={() => onSelect(code)}
          >
            <span className="language-flag">{flag}</span>
            <span className="language-name">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
