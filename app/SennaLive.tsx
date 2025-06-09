'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSpeechSynthesis } from 'react-speech-kit';
import { SENNA_WATERMARK, runSennaEngine } from './sennaJusticeLock';

const COLORS = {
  accent: '#00ffc8',
  bgDark: '#0c0f1a',
  fontLight: '#e6ffe5',
  fontDark: '#1e1f23',
  bubbleUser: 'linear-gradient(135deg, #ffd700 30%, #fff7c2 100%)',
  bubbleSenna: 'linear-gradient(135deg, #1a1b30 0%, #2a2c44 100%)',
  sidebar: '#11131b',
  borderGlow: '0 0 12px #00ffc8',
  border: '#2d2c4a',
  inputBg: '#e6ffe5',
};

export default function SennaLive() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const { speak, speaking, cancel } = useSpeechSynthesis();
  const chatRef = useRef(null);
  const [sennaUnlocked, setSennaUnlocked] = useState(false);

  const scrollToBottom = () => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleUnlock = () => setSennaUnlocked(true);
  const handleLock = () => setSennaUnlocked(false);

  const sendMessage = async () => {
    if (!input.trim() || isThinking) return;
    const userMessage = input;
    setMessages(prev => [...prev, { sender: 'You', text: userMessage }]);
    setInput('');
    setIsThinking(true);

    const sennaReply = sennaUnlocked
      ? `🛡️ [Senna‑P] ${await runSennaEngine(userMessage, true)}`
      : await runSennaEngine(userMessage, false);

    setMessages(prev => [...prev, { sender: 'Senna', text: sennaReply }]);

    if (voiceEnabled && !speaking) {
      speak({ text: sennaReply });
    }

    setIsThinking(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      backgroundColor: COLORS.bgDark,
      color: COLORS.fontLight,
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'system-ui, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        padding: '1rem',
        backgroundColor: COLORS.sidebar,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: COLORS.borderGlow,
      }}>
        <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>🛡️ Senna</div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setVoiceEnabled(!voiceEnabled)}>
            {voiceEnabled ? '🔊 Voice ON' : '🔇 Voice OFF'}
          </button>
          {sennaUnlocked ? (
            <button onClick={handleLock}>🔒 Lock Senna‑P</button>
          ) : (
            <button onClick={handleUnlock}>🔓 Unlock Senna‑P</button>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div ref={chatRef} style={{
        flex: 1,
        overflowY: 'auto',
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        borderTop: '1px solid #1e1e2e',
        borderBottom: '1px solid #1e1e2e',
      }}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              alignSelf: msg.sender === 'You' ? 'flex-end' : 'flex-start',
              background: msg.sender === 'You' ? COLORS.bubbleUser : COLORS.bubbleSenna,
              color: msg.sender === 'You' ? COLORS.fontDark : COLORS.fontLight,
              padding: '14px 20px',
              borderRadius: '20px',
              maxWidth: '80%',
              boxShadow: '0 2px 18px rgba(0,0,0,0.4)',
              lineHeight: 1.6,
              fontSize: '1rem',
              transition: 'all 0.3s ease'
            }}
          >
            <strong>{msg.sender}:</strong> {msg.text}
          </div>
        ))}
        {isThinking && (
          <div style={{ alignSelf: 'flex-start', fontStyle: 'italic', opacity: 0.6 }}>
            <strong>Senna:</strong> <span className="typing">...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div style={{
        padding: '1rem',
        backgroundColor: COLORS.bgDark,
        borderTop: `1px solid ${COLORS.border}`,
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        boxShadow: COLORS.borderGlow,
      }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Speak from the heart..."
          disabled={isThinking}
          rows={1}
          style={{
            flexGrow: 1,
            padding: '10px 15px',
            borderRadius: '30px',
            resize: 'none',
            border: 'none',
            outline: 'none',
            backgroundColor: COLORS.inputBg,
            color: COLORS.fontDark,
            fontSize: '1rem'
          }}
        />
        <button
          onClick={sendMessage}
          disabled={isThinking}
          style={{
            padding: '10px 20px',
            backgroundColor: COLORS.accent,
            color: COLORS.fontDark,
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 0 8px #00ffc8'
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
