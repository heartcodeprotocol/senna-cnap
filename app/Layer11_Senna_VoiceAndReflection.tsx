import { useEffect } from 'react';

const useSpeechSynthesis = (text: string) => {
  useEffect(() => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  }, [text]);
};

export default useSpeechSynthesis;
