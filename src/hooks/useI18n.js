import { useState, useCallback } from 'react';

// Bilingual strings expanded for all major Indian languages
export const STRINGS = {
  en: {
    appName: 'GateGuard', tagline: 'SVNS Stadium, Raipur • IPL 2026',
    gates: 'Gates', map: 'Map', inside: 'Inside', food: 'Food', ai: 'AI Intel', feed: 'Feed', logs: 'Logs',
    inStadiumRadar: 'In-Stadium Radar', radarSub: 'High-fidelity circular map & routing',
    yourSeat: 'Your Seat:', findPlaceholder: 'Find block (e.g. L3)...', findBtn: 'Find',
    all: 'All', washrooms: 'Washrooms', firstAid: 'First Aid',
    upperTier: 'Upper Tier', lowerTier: 'Lower Tier',
    getRoute: 'Get Route', routeToSeat: 'Route to Seat', nearestGate: 'Nearest Gate:',
    pitch: 'PITCH', block: 'Block'
  },
  hi: {
    appName: 'गेटगार्ड', tagline: 'SVNS स्टेडियम, रायपुर • IPL 2026',
    gates: 'गेट', map: 'नक्शा', inside: 'अंदर', food: 'भोजन', ai: 'AI', feed: 'फीड', logs: 'लॉग',
    inStadiumRadar: 'स्टेडियम रडार', radarSub: 'सटीक वृत्ताकार नक्शा और रूटिंग',
    yourSeat: 'आपकी सीट:', findPlaceholder: 'ब्लॉक खोजें...', findBtn: 'खोजें',
    all: 'सभी', washrooms: 'शौचालय', firstAid: 'प्राथमिक चिकित्सा',
    upperTier: 'ऊपरी टियर', lowerTier: 'निचला टियर',
    getRoute: 'मार्ग प्राप्त करें', routeToSeat: 'सीट तक का मार्ग', nearestGate: 'निकटतम गेट:',
    pitch: 'पिच', block: 'ब्लॉक'
  },
  bn: {
    appName: 'গেটগার্ড', tagline: 'SVNS স্টেডিয়াম, রায়পুর • IPL 2026',
    gates: 'গেট', map: 'মানচিত্র', inside: 'ভিতরে', food: 'খাদ্য', ai: 'AI', feed: 'ফিড', logs: 'লগ',
    inStadiumRadar: 'স্টেডিয়াম রাডার', radarSub: 'নির্ভুল বৃত্তাকার মানচিত্র',
    yourSeat: 'আপনার আসন:', findPlaceholder: 'ব্লক খুঁজুন...', findBtn: 'খুঁজুন',
    all: 'সব', washrooms: 'শৌচাগার', firstAid: 'প্রাথমিক চিকিৎসা',
    upperTier: 'উপরের স্তর', lowerTier: 'নিচের স্তর',
    getRoute: 'রুট পান', routeToSeat: 'আসনের রুট', nearestGate: 'নিকটতম গেট:',
    pitch: 'পিচ', block: 'ব্লক'
  },
  te: {
    appName: 'గేట్‌గార్డ్', tagline: 'SVNS స్టేడియం, రాయ్‌పూర్ • IPL 2026',
    gates: 'గేట్లు', map: 'మ్యాప్', inside: 'లోపల', food: 'ఆహారం', ai: 'AI', feed: 'ఫీడ్', logs: 'లాగ్‌లు',
    inStadiumRadar: 'స్టేడియం రాడార్', radarSub: 'ఖచ్చితమైన వృత్తాకార మ్యాప్',
    yourSeat: 'మీ సీటు:', findPlaceholder: 'బ్లాక్ వెతకండి...', findBtn: 'వెతకండి',
    all: 'అన్ని', washrooms: 'మరుగుదొడ్లు', firstAid: 'ప్రథమ చికిత్స',
    upperTier: 'ఎగువ టైర్', lowerTier: 'దిగువ టైర్',
    getRoute: 'రూట్ పొందండి', routeToSeat: 'సీటుకు రూట్', nearestGate: 'సమీప గేట్:',
    pitch: 'పిచ్', block: 'బ్లాక్'
  },
  mr: {
    appName: 'गेटगार्ड', tagline: 'SVNS स्टेडियम, रायपूर • IPL 2026',
    gates: 'गेट्स', map: 'नकाशा', inside: 'आत', food: 'अन्न', ai: 'AI', feed: 'फीड', logs: 'लॉग',
    inStadiumRadar: 'स्टेडियम रडार', radarSub: 'वर्तुळाकार नकाशा आणि मार्ग',
    yourSeat: 'तुमची सीट:', findPlaceholder: 'ब्लॉक शोधा...', findBtn: 'शोधा',
    all: 'सर्व', washrooms: 'शौचालय', firstAid: 'प्रथमोपचार',
    upperTier: 'वरचा टियर', lowerTier: 'खालचा टियर',
    getRoute: 'मार्ग मिळवा', routeToSeat: 'सीटकडे मार्ग', nearestGate: 'जवळचा गेट:',
    pitch: 'पिच', block: 'ब्लॉक'
  },
  ta: {
    appName: 'கேட்கார்டு', tagline: 'SVNS ஸ்டேடியம், ராய்ப்பூர் • IPL 2026',
    gates: 'கேட்ஸ்', map: 'வரைபடம்', inside: 'உள்ளே', food: 'உணவு', ai: 'AI', feed: 'ஃபீட்', logs: 'பதிவுகள்',
    inStadiumRadar: 'ஸ்டேடியம் ரேடார்', radarSub: 'வட்ட வரைபடம்',
    yourSeat: 'உங்கள் இருக்கை:', findPlaceholder: 'தேடுங்கள்...', findBtn: 'தேடு',
    all: 'அனைத்தும்', washrooms: 'கழிப்பறைகள்', firstAid: 'முதலுதவி',
    upperTier: 'மேல் அடுக்கு', lowerTier: 'கீழ் அடுக்கு',
    getRoute: 'வழியைப் பெறுங்கள்', routeToSeat: 'இருக்கைக்கான வழி', nearestGate: 'அருகிலுள்ள கேட்:',
    pitch: 'பிட்ச்', block: 'பிளாக்'
  },
  gu: {
    appName: 'ગેટગાર્ડ', tagline: 'SVNS સ્ટેડિયમ, રાયપુર • IPL 2026',
    gates: 'ગેટ્સ', map: 'નકશો', inside: 'અંદર', food: 'ખોરાક', ai: 'AI', feed: 'ફીડ', logs: 'લોગ્સ',
    inStadiumRadar: 'સ્ટેડિયમ રડાર', radarSub: 'વર્તુળાકાર નકશો',
    yourSeat: 'તમારી સીટ:', findPlaceholder: 'બ્લોક શોધો...', findBtn: 'શોધો',
    all: 'બધા', washrooms: 'શૌચાલયો', firstAid: 'પ્રાથમિક સારવાર',
    upperTier: 'ઉપરનું ટાયર', lowerTier: 'નીચું ટાયર',
    getRoute: 'માર્ગ મેળવો', routeToSeat: 'સીટનો માર્ગ', nearestGate: 'નજીકનો ગેટ:',
    pitch: 'પીચ', block: 'બ્લોક'
  },
  kn: {
    appName: 'ಗೇಟ್‌ಗಾರ್ಡ್', tagline: 'SVNS ಸ್ಟೇಡಿಯಂ, ರಾಯ್‌ಪುರ್ • IPL 2026',
    gates: 'ಗೇಟ್‌ಗಳು', map: 'ನಕ್ಷೆ', inside: 'ಒಳಗೆ', food: 'ಆಹಾರ', ai: 'AI', feed: 'ಫೀಡ್', logs: 'ಲಾಗ್ಸ್',
    inStadiumRadar: 'ಸ್ಟೇಡಿಯಂ ರಾಡಾರ್', radarSub: 'ವೃತ್ತಾಕಾರದ ನಕ್ಷೆ',
    yourSeat: 'ನಿಮ್ಮ ಸೀಟು:', findPlaceholder: 'ಹುಡುಕಿ...', findBtn: 'ಹುಡುಕು',
    all: 'ಎಲ್ಲಾ', washrooms: 'ಶೌಚಾಲಯಗಳು', firstAid: 'ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ',
    upperTier: 'ಮೇಲಿನ ಶ್ರೇಣಿ', lowerTier: 'ಕೆಳಗಿನ ಶ್ರೇಣಿ',
    getRoute: 'ಮಾರ್ಗ ಪಡೆಯಿರಿ', routeToSeat: 'ಸೀಟಿಗೆ ಮಾರ್ಗ', nearestGate: 'ಹತ್ತಿರದ ಗೇಟ್:',
    pitch: 'ಪಿಚ್', block: 'ಬ್ಲಾಕ್'
  }
};

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' }
];

let _lang = 'en';

export function useI18n() {
  const [lang, setLang] = useState(() => localStorage.getItem('gateguard_lang') || 'en');
  _lang = lang;

  const changeLang = useCallback((next) => {
    localStorage.setItem('gateguard_lang', next);
    setLang(next);
  }, []);

  const t = useCallback((key) => STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key, [lang]);

  return { lang, setLang: changeLang, t, LANGUAGES };
}

export function t(key) {
  return STRINGS[_lang]?.[key] ?? STRINGS.en[key] ?? key;
}
