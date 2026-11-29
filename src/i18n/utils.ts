import en from './en.json'; import yo from './yo.json'; import ha from './ha.json';
const dictionaries = { en, yo, ha } as const;
export function t(key: keyof typeof en, locale: keyof typeof dictionaries = 'en') { return dictionaries[locale][key as never] || en[key] || key; }
