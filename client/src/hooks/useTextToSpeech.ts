import { useState, useEffect, useRef, useCallback } from 'react';
import { SupportedLanguage } from '../types/khata';

const LANG_CODE_MAP: Record<SupportedLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  ml: 'ml-IN',
  ta: 'ta-IN',
};

export function useTextToSpeech(defaultLanguage: SupportedLanguage = 'en') {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');
  const [lastLanguage, setLastLanguage] = useState<SupportedLanguage>(defaultLanguage);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const loadVoices = useCallback(() => {
    if (!isSupported) return;
    const available = window.speechSynthesis.getVoices();
    setVoices(available);
  }, [isSupported]);

  useEffect(() => {
    if (!isSupported) return;

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported, loadVoices]);

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, lang: SupportedLanguage = defaultLanguage) => {
      if (!isSupported || !text.trim()) return;

      // Cancel ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLangCode = LANG_CODE_MAP[lang] || 'en-IN';
      utterance.lang = targetLangCode;
      utterance.rate = 0.95; // Slightly measured pace for financial readback

      // Attempt to pick a matching regional voice if available
      const matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === targetLangCode.toLowerCase() ||
          v.lang.toLowerCase().startsWith(lang.toLowerCase())
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        setIsSpeaking(false);
      };

      utteranceRef.current = utterance;
      setLastSpokenText(text);
      setLastLanguage(lang);

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, defaultLanguage, voices]
  );

  const replay = useCallback(() => {
    if (lastSpokenText) {
      speak(lastSpokenText, lastLanguage);
    }
  }, [lastSpokenText, lastLanguage, speak]);

  return {
    isSpeaking,
    isSupported,
    lastSpokenText,
    speak,
    stop,
    replay,
  };
}
