import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English',    flag: '🇬🇧' },
  { code: 'es', name: 'Español',    flag: '🇪🇸' },
  { code: 'zh', name: '中文',       flag: '🇨🇳' },
  { code: 'hi', name: 'हिन्दी',      flag: '🇮🇳' },
  { code: 'fr', name: 'Français',   flag: '🇫🇷' },
  { code: 'ar', name: 'العربية',     flag: '🇸🇦' },
  { code: 'bn', name: 'বাংলা',       flag: '🇧🇩' },
  { code: 'ru', name: 'Русский',    flag: '🇷🇺' },
  { code: 'pt', name: 'Português',  flag: '🇧🇷' },
  { code: 'ur', name: 'اردو',        flag: '🇵🇰' },
  { code: 'id', name: 'Indonesia',  flag: '🇮🇩' },
  { code: 'de', name: 'Deutsch',    flag: '🇩🇪' },
  { code: 'ja', name: '日本語',     flag: '🇯🇵' },
  { code: 'sw', name: 'Kiswahili',  flag: '🇹🇿' },
  { code: 'mr', name: 'मराठी',       flag: '🇮🇳' },
  { code: 'te', name: 'తెలుగు',      flag: '🇮🇳' },
  { code: 'tr', name: 'Türkçe',     flag: '🇹🇷' },
  { code: 'ko', name: '한국어',     flag: '🇰🇷' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'it', name: 'Italiano',   flag: '🇮🇹' },
] as const;

export const LANGUAGE_CODES = SUPPORTED_LANGUAGES.map(l => l.code);

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: LANGUAGE_CODES,
    debug: false,
    interpolation: {
      escapeValue: false, // React already escapes
    },
    backend: {
      loadPath: '/locales/{{lng}}/translation.json',
    },
    detection: {
      order: ['localStorage'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
