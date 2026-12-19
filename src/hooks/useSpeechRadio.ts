import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, NewsArticle } from '../types/news';

export interface SpeechRadioState {
  supported: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  currentIndex: number;
  progress: number; // 0..100 estimated by timer / boundary
  currentArticle: NewsArticle | null;
  availableVoices: SpeechSynthesisVoice[];
}

export function useSpeechRadio(
  queue: NewsArticle[],
  voiceLang: Language,
  rate: number,
  readSummaries: boolean
) {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const progressTimerRef = useRef<number | null>(null);
  const manualStopRef = useRef(false);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [supported]);

  const clearTimer = () => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  const stop = useCallback(() => {
    manualStopRef.current = true;
    clearTimer();
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
  }, [supported]);

  const speakAtIndex = useCallback(
    (index: number) => {
      if (!supported || queue.length === 0) return;
      const safeIndex = ((index % queue.length) + queue.length) % queue.length;
      const article = queue[safeIndex];
      if (!article) return;

      manualStopRef.current = true;
      clearTimer();
      window.speechSynthesis.cancel();

      const headline = voiceLang === 'hi' ? article.titleHi || article.title : article.title;
      const body = readSummaries
        ? voiceLang === 'hi'
          ? article.hindiSummary || article.englishSummary
          : article.englishSummary
        : '';
      const text = `${headline}. ${body}`.trim();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voiceLang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = Math.max(0.75, Math.min(1.75, rate));

      const preferred = availableVoices.find((v) =>
        voiceLang === 'hi'
          ? v.lang.toLowerCase().startsWith('hi')
          : v.lang.toLowerCase().startsWith('en-in') || v.lang.toLowerCase().startsWith('en')
      );
      if (preferred) utterance.voice = preferred;

      const estimatedMs = Math.max(4000, (text.length / (14 * utterance.rate)) * 1000);
      const startedAt = Date.now();

      manualStopRef.current = false;
      setCurrentIndex(safeIndex);
      setIsPlaying(true);
      setIsPaused(false);
      setProgress(2);

      utterance.onboundary = (e) => {
        if (text.length > 0) {
          setProgress(Math.min(99, Math.round((e.charIndex / text.length) * 100)));
        }
      };

      progressTimerRef.current = window.setInterval(() => {
        if (window.speechSynthesis.paused) return;
        const pct = Math.min(98, Math.round(((Date.now() - startedAt) / estimatedMs) * 100));
        setProgress((prev) => Math.max(prev, pct));
      }, 250);

      utterance.onend = () => {
        clearTimer();
        setProgress(100);
        if (!manualStopRef.current && safeIndex + 1 < queue.length) {
          speakAtIndex(safeIndex + 1);
        } else {
          setIsPlaying(false);
          setIsPaused(false);
          setProgress(0);
        }
      };

      utterance.onerror = () => {
        clearTimer();
        if (!manualStopRef.current) {
          setIsPlaying(false);
          setIsPaused(false);
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [supported, queue, voiceLang, rate, readSummaries, availableVoices]
  );

  const play = useCallback(
    (index?: number) => {
      if (isPaused && supported && index === undefined) {
        window.speechSynthesis.resume();
        setIsPaused(false);
        setIsPlaying(true);
        return;
      }
      speakAtIndex(index !== undefined ? index : currentIndex);
    },
    [isPaused, supported, speakAtIndex, currentIndex]
  );

  const pause = useCallback(() => {
    if (!supported || !isPlaying) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  }, [supported, isPlaying]);

  const resume = useCallback(() => {
    if (!supported || !isPaused) return;
    window.speechSynthesis.resume();
    setIsPaused(false);
    setIsPlaying(true);
  }, [supported, isPaused]);

  const next = useCallback(() => {
    if (queue.length === 0) return;
    const nextIdx = (currentIndex + 1) % queue.length;
    if (isPlaying || isPaused) speakAtIndex(nextIdx);
    else {
      setCurrentIndex(nextIdx);
      setProgress(0);
    }
  }, [queue.length, currentIndex, isPlaying, isPaused, speakAtIndex]);

  const previous = useCallback(() => {
    if (queue.length === 0) return;
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    if (isPlaying || isPaused) speakAtIndex(prevIdx);
    else {
      setCurrentIndex(prevIdx);
      setProgress(0);
    }
  }, [queue.length, currentIndex, isPlaying, isPaused, speakAtIndex]);

  useEffect(() => {
    return () => {
      clearTimer();
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  useEffect(() => {
    if (currentIndex >= queue.length && queue.length > 0) {
      setCurrentIndex(0);
    }
  }, [queue.length, currentIndex]);

  return {
    supported,
    isPlaying,
    isPaused,
    currentIndex,
    progress,
    currentArticle: queue[currentIndex] || null,
    availableVoices,
    play,
    pause,
    resume,
    stop,
    next,
    previous,
  };
}
