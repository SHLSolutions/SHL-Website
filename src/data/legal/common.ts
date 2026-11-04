// Shared setup for the legal pages (privacy policy, terms of service),
// which are available in English, Hindi, Marathi and Gujarati.
// English is the original; the other languages are translations of it.

export const legalLangs = ['en', 'hi', 'mr', 'gu'] as const;
export type LegalLang = (typeof legalLangs)[number];

/** Each language's own name, written in its own script, for the switcher buttons. */
export const langNames: Record<LegalLang, string> = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी',
  gu: 'ગુજરાતી',
};

/** Value for <html lang> and hreflang. */
export const htmlLang: Record<LegalLang, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
};

/** URL of a legal page in a given language: /privacy, /hi/privacy ... */
export const legalPath = (page: 'privacy' | 'terms', lang: LegalLang) => (lang === 'en' ? `/${page}` : `/${lang}/${page}`);

export const ui: Record<
  LegalLang,
  { updated: string; date: string; summary: string; switcher: string; translated: string; readEnglish: string; contact: string }
> = {
  en: {
    updated: 'Last updated',
    date: '3 November 2026',
    summary: 'The short version',
    switcher: 'Read in',
    translated: '',
    readEnglish: '',
    contact: 'Contact',
  },
  hi: {
    updated: 'अंतिम अपडेट',
    date: '3 नवंबर 2026',
    summary: 'संक्षेप में',
    switcher: 'भाषा चुनें',
    translated: 'यह अंग्रेज़ी संस्करण का अनुवाद है। किसी भी अंतर की स्थिति में अंग्रेज़ी संस्करण मान्य होगा।',
    readEnglish: 'अंग्रेज़ी में पढ़ें',
    contact: 'संपर्क',
  },
  mr: {
    updated: 'शेवटचे अपडेट',
    date: '3 नोव्हेंबर 2026',
    summary: 'थोडक्यात',
    switcher: 'भाषा निवडा',
    translated: 'हे इंग्रजी आवृत्तीचे भाषांतर आहे. कोणताही फरक असल्यास इंग्रजी आवृत्ती ग्राह्य धरली जाईल.',
    readEnglish: 'इंग्रजीत वाचा',
    contact: 'संपर्क',
  },
  gu: {
    updated: 'છેલ્લે અપડેટ',
    date: '3 નવેમ્બર 2026',
    summary: 'ટૂંકમાં',
    switcher: 'ભાષા પસંદ કરો',
    translated: 'આ અંગ્રેજી આવૃત્તિનો અનુવાદ છે. કોઈ ફરક હોય તો અંગ્રેજી આવૃત્તિ માન્ય ગણાશે.',
    readEnglish: 'અંગ્રેજીમાં વાંચો',
    contact: 'સંપર્ક',
  },
};

// A legal document is a title, a short summary, and numbered sections.
// Text is trusted HTML written by us (allows <b>, <i>, <a>, <br>, nested <ol>).
export type Block = string | { h3: string } | { ul: string[] } | { ol: string[] };
export type Section = { h: string; blocks: Block[] };
export type LegalDoc = {
  title: string;
  description: string;
  summary: string[];
  sections: Section[];
  /** Optional closing block, e.g. contact email. */
  footer?: Block[];
};

/** City as written in each language. */
export const cityIn: Record<LegalLang, string> = {
  en: 'Virar, Maharashtra',
  hi: 'विरार, महाराष्ट्र',
  mr: 'विरार, महाराष्ट्र',
  gu: 'વિરાર, મહારાષ્ટ્ર',
};
