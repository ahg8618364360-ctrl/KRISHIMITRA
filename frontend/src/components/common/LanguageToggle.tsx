import { Languages } from 'lucide-react';
import { useLanguage } from '../../app/LanguageContext';

export function LanguageToggle() {
  const { language, setLanguage, dict } = useLanguage();

  return (
    <div
      role="group"
      aria-label={dict.language.switchAria}
      className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-xl border border-agri-border bg-white p-1 shadow-sm"
    >
      <Languages
        className="ml-1.5 mr-1 hidden h-4 w-4 shrink-0 text-agri-primary xl:inline"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => setLanguage('kn')}
        aria-pressed={language === 'kn'}
        className={[
          'min-h-[34px] whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold transition-colors sm:px-2.5 sm:text-sm',
          language === 'kn'
            ? 'bg-agri-primary text-white'
            : 'text-agri-ink hover:bg-agri-secondary',
        ].join(' ')}
      >
        {dict.language.kannada}
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={[
          'min-h-[34px] whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold transition-colors sm:px-2.5 sm:text-sm',
          language === 'en'
            ? 'bg-agri-primary text-white'
            : 'text-agri-ink hover:bg-agri-secondary',
        ].join(' ')}
      >
        {dict.language.english}
      </button>
    </div>
  );
}
