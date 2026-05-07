import { useState, useCallback, useRef } from 'react';

// Bilingual strings
export const STRINGS = {
  en: {
    appName: 'GateGuard',
    tagline: 'SVNS Stadium, Raipur • IPL 2026',
    selectRole: 'Select your role to access the crowd intelligence dashboard',
    fan: 'Fan', steward: 'Steward', authority: 'Authority',
    fanDesc: 'Gate recommender, crowd updates & community feed',
    stewardDesc: 'Gate monitoring, incident reporting & crowd management',
    authorityDesc: 'Full dashboard control, emergency management & AI intel',
    fullAccess: 'FULL ACCESS',
    gates: 'Gates', map: 'Map', ai: 'AI Intel', feed: 'Feed', logs: 'Logs',
    live: 'LIVE', demo: 'Demo', sos: 'SOS',
    advisory: 'ADVISORY',
    avgCrowd: 'AVG CROWD', critical: 'CRITICAL', session: 'SESSION', alerts: 'ALERTS',
    venueMap: 'Venue Map', crowdForecast: 'Crowd Forecast', gateRef: 'Gate Reference',
    open: 'OPEN', busy: 'BUSY', crowded: 'CROWDED',
    waitTime: 'wait', tapDetails: 'Tap for details',
    aiWelcome: 'Hello! I am your GateGuard AI. Ask me about gate status, routing, or emergency procedures.',
    askGates: 'Ask about gates, wait times...',
    emergencyActive: '🚨 EMERGENCY ACTIVE — Gates A & D only. Follow steward instructions.',
    shareUpdate: 'Share an update...',
    pressEnterToPost: 'Press Enter to post',
    bestGate: 'Best Gate',
    noiseLevel: 'Crowd Noise',
    sosTitle: 'SOS Help Requested',
    sosSent: 'Your SOS has been sent to all stewards and authority',
    installing: 'Install App',
    offline: 'Offline Mode Active',
    installed: 'App Installed!',
    language: 'हिंदी',
  },
  hi: {
    appName: 'गेटगार्ड',
    tagline: 'SVNS स्टेडियम, रायपुर • IPL 2026',
    selectRole: 'क्राउड इंटेलिजेंस डैशबोर्ड एक्सेस करने के लिए अपनी भूमिका चुनें',
    fan: 'फैन', steward: 'स्टीवर्ड', authority: 'अथॉरिटी',
    fanDesc: 'गेट अनुशंसा, भीड़ अपडेट और कम्युनिटी फीड',
    stewardDesc: 'गेट निगरानी, घटना रिपोर्टिंग और भीड़ प्रबंधन',
    authorityDesc: 'पूर्ण डैशबोर्ड नियंत्रण, आपातकालीन प्रबंधन और AI इंटेल',
    fullAccess: 'पूर्ण एक्सेस',
    gates: 'गेट', map: 'नक्शा', ai: 'AI', feed: 'फीड', logs: 'लॉग',
    live: 'लाइव', demo: 'डेमो', sos: 'SOS',
    advisory: 'सलाह',
    avgCrowd: 'औसत भीड़', critical: 'क्रिटिकल', session: 'सत्र', alerts: 'अलर्ट',
    venueMap: 'स्थल नक्शा', crowdForecast: 'भीड़ पूर्वानुमान', gateRef: 'गेट संदर्भ',
    open: 'खुला', busy: 'व्यस्त', crowded: 'भीड़',
    waitTime: 'प्रतीक्षा', tapDetails: 'विवरण देखें',
    aiWelcome: 'नमस्ते! मैं आपका GateGuard AI हूं। गेट स्थिति, रूटिंग या आपातकालीन प्रक्रियाओं के बारे में पूछें।',
    askGates: 'गेट, प्रतीक्षा समय के बारे में पूछें...',
    emergencyActive: '🚨 आपातकाल सक्रिय — केवल गेट A और D। स्टीवर्ड के निर्देशों का पालन करें।',
    shareUpdate: 'अपडेट साझा करें...',
    pressEnterToPost: 'पोस्ट करने के लिए Enter दबाएं',
    bestGate: 'सर्वश्रेष्ठ गेट',
    noiseLevel: 'भीड़ शोर',
    sosTitle: 'SOS सहायता अनुरोध',
    sosSent: 'आपका SOS सभी स्टीवर्ड और अथॉरिटी को भेज दिया गया है',
    installing: 'ऐप इंस्टॉल करें',
    offline: 'ऑफलाइन मोड सक्रिय',
    installed: 'ऐप इंस्टॉल हो गया!',
    language: 'English',
  },
};

let _lang = 'en';
let _setLang = null;

export function useI18n() {
  const [lang, setLang] = useState(() => localStorage.getItem('gateguard_lang') || 'en');
  _lang = lang;
  _setLang = setLang;

  const toggleLang = useCallback(() => {
    const next = lang === 'en' ? 'hi' : 'en';
    localStorage.setItem('gateguard_lang', next);
    setLang(next);
  }, [lang]);

  const t = useCallback((key) => STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key, [lang]);

  return { lang, toggleLang, t };
}

// Convenience: use outside React (for non-hook contexts)
export function t(key) {
  return STRINGS[_lang]?.[key] ?? STRINGS.en[key] ?? key;
}
