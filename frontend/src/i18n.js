import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ta from './locales/ta.json';
import hi from './locales/hi.json';
import de from './locales/de.json';
import ja from './locales/ja.json';

const resources = {
    en: { translation: en },
    ta: { translation: ta },
    hi: { translation: hi },
    de: { translation: de },
    ja: { translation: ja },
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: localStorage.getItem('i18nextLng') || 'en',
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false
        },
        react: {
            useSuspense: false
        }
    });

export default i18n;
