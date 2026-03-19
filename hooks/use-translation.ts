import { useEffect, useState } from 'react';
import i18n from '@/lib/i18n';

export function useTranslate() {
  const [language, setLanguage] = useState(i18n.language);
  const [, setRerender] = useState(0);

  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      setLanguage(lng);
      setRerender((prev) => prev + 1);
    };

    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, []);

  const t = (key: string, defaultValue?: string) => {
    return i18n.t(key, defaultValue || key);
  };

  return {
    t,
    language,
    changeLanguage: (lang: string) => i18n.changeLanguage(lang),
    languages: ['pt-BR', 'en-US', 'es-ES'],
    languageNames: {
      'pt-BR': 'Português',
      'en-US': 'English',
      'es-ES': 'Español',
    },
  };
}
