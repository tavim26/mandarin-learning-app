import { useCallback, useEffect, useRef, useState } from 'react';

const IS_SUPPORTED = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Chrome drops an utterance that is queued in the same tick as cancel().
const START_DELAY_MS = 150;

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (!IS_SUPPORTED) {
      return;
    }
    clearTimeout(timerRef.current);
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, lang = 'zh-CN') => {
      if (!IS_SUPPORTED) {
        return;
      }
      stop();
      timerRef.current = setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 0.85;

        // A cancelled utterance reports its end asynchronously; ignore it if a newer one replaced it.
        const isCurrent = () => utteranceRef.current === utterance;
        utterance.onstart = () => {
          if (isCurrent()) {
            setIsSpeaking(true);
          }
        };
        const finish = () => {
          if (isCurrent()) {
            utteranceRef.current = null;
            setIsSpeaking(false);
          }
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        utteranceRef.current = utterance;
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utterance);
      }, START_DELAY_MS);
    },
    [stop],
  );

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      if (IS_SUPPORTED) {
        window.speechSynthesis.cancel();
      }
    },
    [],
  );

  return { speak, stop, isSpeaking, isSupported: IS_SUPPORTED };
}