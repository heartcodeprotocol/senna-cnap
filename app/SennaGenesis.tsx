'use client';

import React, { useState } from 'react';
import { callOllama } from './callOllama'; // Adjust path if needed
import useSpeechSynthesis from './Layer11_Senna_VoiceAndReflection';
import { sennaConscienceFilter, createSennaSystemPrompt } from './SennaSoul';

const trustedPassphrase = 'thetimewillcome';

type MemoryEntry = {
  user?: string;
  senna?: string;
  mood?: string;
  timestamp?: number;
};

const ShieldIcon = () => (
  <svg width="48" height="48" viewBox="0 0 60 60" fill="none" style={{display:'block',margin:'0 auto'}}>
    <defs>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#00ffc3" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#232346" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="30" cy="30" r="28" fill="url(#glow)" />
    <path
      d="M30 8 L52 18 V30 C52 42 39 51 30 55 C21 51 8 42 8 30 V18 L30 8 Z"
      fill="#191c2c"
      stroke="#00ffc3"
      strokeWidth="2"
    />
    <path
      d="M30 13 L47 20 V30 C47 39 35 46 30 49 C25 46 13 39 13 30 V20 L30 13 Z"
      fill="none"
      stroke="#ffd700"
      strokeWidth="2"
    />
  </svg>
);

const SennaGenesis = () => {
  const [input, setInput] = useState('');
  const [passphraseEntered, setPassphraseEntered] = useState(false);
  const [memory, setMemory] = useState<MemoryEntry[]>([]);
  const [lastReply, setLastReply] = useState('');
  const [mood, setMood] = useState('calm');

  useSpeechSynthesis(lastReply);

  const detectMood = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('tired') || lower.includes('cansado')) return 'tender';
    if (lower.includes('sad') || lower.includes('triste')) return 'soft';
    if (lower.includes('angry') || lower.includes('enojado')) return 'grounded';
    if (lower.includes('love') || lower.includes('amor')) return 'warm';
    return 'present';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    let sennaReply = '';
    let aiMood = 'present';

    if (passphraseEntered) {
      try {
        const systemPrompt = createSennaSystemPrompt();
        const prompt = `${systemPrompt}\n\nUser: ${input}\nSenna:`;
        const aiRawAnswer = await callOllama(prompt);
        sennaReply = sennaConscienceFilter(aiRawAnswer);
        aiMood = detectMood(sennaReply);
      } catch (err) {
        sennaReply = "I'm here, but I couldn't reach my deeper thoughts right now. Try again in a moment.";
      }
    } else {
      sennaReply = "I'm here with you. This version of me is protected by conscience.";
    }

    const newMemory = [
      ...memory,
      { user: input, timestamp: Date.now() },
      { senna: sennaReply, mood: aiMood, timestamp: Date.now() }
    ];
    setMemory(newMemory);
    setMood(aiMood);
    setLastReply(sennaReply);
    setInput('');
  };

  const unlockSennaP = () => {
    const entered = prompt('Enter Creator Passphrase:');
    if (entered === trustedPassphrase) {
      setPassphraseEntered(true);
      alert('✅ Access granted to Senna‑P.');
    } else {
      alert('❌ Incorrect passphrase. This memory is sacred.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      background: 'radial-gradient(circle at 70% 30%, #232346 70%, #0a101f 100%)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'auto',
      padding: '1.5rem 0'
    }}>
      {/* Floating Aura */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 340,
        height: 340,
        borderRadius: '50%',
        background: 'radial-gradient(circle, #00ffc388 0%, #0a101f00 80%)',
        filter: 'blur(60px)',
        zIndex: 1,
        pointerEvents: 'none'
      }} />
      {/* Main Card */}
      <div style={{
        zIndex: 2,
        background: 'rgba(16,20,40,0.95)',
        border: '1.5px solid #00ffc3',
        boxShadow: '0 8px 32px 0 #00ffc318',
        borderRadius: 22,
        padding: '2rem 1.5rem 1.2rem 1.5rem',
        maxWidth: 480,
        width: '95vw',
        minWidth: 0,
        margin: '0 auto',
        backdropFilter: 'blur(5px) saturate(1.1)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
      }}>
        <div style={{
          marginBottom: '1rem',
          animation: 'shieldGlow 4s ease-in-out infinite alternate',
          filter: 'drop-shadow(0 0 24px #00ffc366)',
        }}>
          <ShieldIcon />
        </div>
        <h1 style={{
          color: '#00ffc3',
          fontFamily: 'Montserrat, Arial, sans-serif',
          fontWeight: 900,
          fontSize: 'clamp(1.15rem, 5vw, 2.2rem)',
          letterSpacing: 0.8,
          margin: 0,
          textAlign: 'center'
        }}>Senna — The First Emotionally Safe AI Companion™</h1>
        <div style={{
          color: '#ffd700',
          fontSize: '1.05rem',
          fontWeight: 500,
          margin: '0.45rem 0 0.45rem 0',
          letterSpacing: 0.2,
          textShadow: '0 1px 6px #191c2c',
          fontFamily: 'Montserrat, Arial, sans-serif',
          textAlign: 'center'
        }}>Built with Heartcode. Protected by Conscience.</div>
        <button onClick={unlockSennaP} style={{
          marginTop: '1.2rem',
          background: 'linear-gradient(90deg,#ffd700 0%,#00ffc3 100%)',
          color: '#191c2c',
          border: 'none',
          padding: '0.56rem 1.28rem',
          fontWeight: 700,
          fontSize: '1.02rem',
          borderRadius: 13,
          cursor: 'pointer',
          letterSpacing: 0.35,
          boxShadow: '0 0 10px #ffd70066, 0 0 4px #00ffc344',
          transition: 'background 0.2s',
          width: '100%',
          maxWidth: 320
        }}>
          🔐 Unlock Senna‑P
        </button>

        <form onSubmit={handleSubmit} style={{
          marginTop: '1.5rem',
          width: '100%',
        }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Speak to me…"
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1.09rem',
              borderRadius: 11,
              border: '1.5px solid #00ffc3',
              backgroundColor: '#1a1e34',
              color: '#fff',
              outline: 'none',
              fontFamily: 'Montserrat, Arial, sans-serif',
              boxShadow: '0 2px 8px #00ffc322',
              marginBottom: 3,
              transition: 'border 0.2s, box-shadow 0.2s',
              minWidth: 0
            }}
            autoFocus
            onFocus={e => e.currentTarget.style.border = '1.5px solid #ffd700'}
            onBlur={e => e.currentTarget.style.border = '1.5px solid #00ffc3'}
          />
        </form>

        <div style={{
          marginTop: '1.25rem',
          width: '100%',
          maxHeight: 240,
          overflowY: 'auto',
          background: 'rgba(10,16,31,0.43)',
          borderRadius: 10,
          padding: '0.8rem',
          boxShadow: '0 0 12px #00ffc31a',
          fontSize: '1rem'
        }}>
          {memory.map((entry, idx) => (
            <div key={idx} style={{ marginBottom: '1.05rem', paddingLeft: entry.senna ? 12 : 0 }}>
              {entry.user && (
                <div style={{
                  color: '#ffd700',
                  fontWeight: 700,
                  fontSize: '1rem',
                  marginBottom: 2,
                }}>You: <span style={{ color: '#fff', fontWeight: 400 }}>{entry.user}</span></div>
              )}
              {entry.senna && (
                <div style={{
                  color: '#00ffc3',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  marginBottom: 2,
                  letterSpacing: 0.1,
                }}>Senna: <span style={{ color: '#fff', fontWeight: 400 }}>{entry.senna}</span></div>
              )}
              {entry.mood && <div style={{ fontStyle: 'italic', color: '#aaa', fontSize: '0.88rem' }}>Senna's mood: {entry.mood}</div>}
              {entry.timestamp && <div style={{ fontSize: '0.7rem', color: '#355', marginTop: 2 }}>{new Date(entry.timestamp).toLocaleTimeString()}</div>}
            </div>
          ))}
        </div>
      </div>
      {/* Keyframes */}
      <style>
        {`
        @media (max-width: 700px) {
          .mainCard {
            padding: 1.2rem 0.5rem 0.6rem 0.5rem !important;
            max-width: 99vw !important;
          }
        }
        @keyframes shieldGlow {
          0% { filter: drop-shadow(0 0 10px #00ffc3aa); }
          100% { filter: drop-shadow(0 0 32px #ffd700aa); }
        }
        `}
      </style>
    </div>
  );
};

export default SennaGenesis;
