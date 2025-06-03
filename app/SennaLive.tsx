'use client';

import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';

export default function SennaLive() {
  // State
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ sender: 'You' | 'Senna', text: string }[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [speakerEnabled, setSpeakerEnabled] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Responsive sidebar width
  const sidebarWidth = sidebarOpen ? (window.innerWidth < 600 ? 180 : 300) : 48;

  // Logo path
  const logoSrc = '/logo_gold.png';

  // Voice setup
  useEffect(() => {
    const loadVoices = () => {
      const loaded = window.speechSynthesis.getVoices();
      const zira = loaded.find(v => v.name.toLowerCase().includes('zira'));
      setVoices(loaded);
      if (!selectedVoice && loaded.length > 0) setSelectedVoice(zira || loaded[0]);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    // eslint-disable-next-line
  }, []);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send handler
  const handleSend = async (textOverride?: string) => {
    const prompt = textOverride ?? input;
    if (!prompt.trim()) return;
    setMessages(prev => [...prev, { sender: 'You', text: prompt }]);
    setInput('');
    try {
      const res = await fetch('/api/gpt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      const msg = data.message || 'No response received.';
      setMessages(prev => [...prev, { sender: 'Senna', text: msg }]);
      if (speakerEnabled) speak(msg);
    } catch {
      setMessages(prev => [...prev, { sender: 'Senna', text: '⚠️ Network error.' }]);
    }
  };

  // Voice output
  const speak = (text: string) => {
    if (!window.speechSynthesis) return;
    const utter = new window.SpeechSynthesisUtterance(text);
    utter.voice = selectedVoice ?? null;
    utter.lang = selectedVoice?.lang ?? 'en-US';
    utter.pitch = 1;
    utter.rate = 1;
    window.speechSynthesis.speak(utter);
  };

  // Log functions
  const memoryLog = messages.map(m => `${m.sender === 'You' ? '🧍' : '🤖'} ${m.sender}: ${m.text}`);
  const clearMemory = () => setMessages([]);
  const downloadMemory = () => {
    const blob = new Blob([memoryLog.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'senna_memory_log.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // THEME
  const themeVars = {
    '--accent': '#ffd700',
    '--bg': darkMode ? '#181B21' : '#F9F7EC',
    '--font': darkMode ? '#f6eecb' : '#2a2100',
    '--bubble-user': 'linear-gradient(90deg,#ffdfa7,#ffe47a 99%)',
    '--bubble-senna': darkMode ? 'rgba(44, 44, 66, 0.97)' : 'rgba(255,255,255,0.96)',
    '--sidebar': darkMode ? '#19151a' : '#f5ecd1',
    '--sidebar-text': '#ffd700',
  } as React.CSSProperties;

  return (
    <div
      style={{
        minHeight: '100vh', width: '100vw', display: 'flex', ...themeVars,
        fontFamily: 'Inter, Arial, sans-serif', background: 'var(--bg)',
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: sidebarOpen ? sidebarWidth : 48,
          transition: 'width 0.3s',
          background: 'var(--sidebar)',
          color: 'var(--sidebar-text)',
          borderRight: '2px solid #ffe06644',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}
      >
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            width: 40, height: 40, margin: '1.3rem 0 0.3rem 0.4rem',
            border: 'none', background: 'none', color: 'var(--sidebar-text)', fontSize: 20,
            cursor: 'pointer'
          }}
        >{sidebarOpen ? '⬅️' : '➡️'}</button>
        {sidebarOpen && (
          <>
            <img src={logoSrc} alt="Logo" style={{
              width: 50, height: 50, borderRadius: '50%', margin: '8px 0',
              boxShadow: '0 0 18px #ffd70044'
            }} />
            <div style={{
              fontWeight: 800, fontSize: 14, letterSpacing: 1.1, textAlign: 'center', marginBottom: 8
            }}>INTERPRETER<br />OF HUMANITY</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginTop: 8 }}>Memory Log</div>
            <div style={{
              flex: 1, overflowY: 'auto', fontSize: 12, width: '100%', padding: '0 0.4rem'
            }}>
              {memoryLog.length === 0
                ? <div style={{ opacity: 0.6, fontStyle: 'italic' }}>No memories yet.</div>
                : memoryLog.map((line, i) => <div key={i} style={{ margin: '5px 0' }}>{line}</div>)
              }
            </div>
            <div style={{ display: 'flex', gap: 4, margin: '8px 0' }}>
              <button onClick={downloadMemory} style={{
                flex: 1, background: 'var(--accent)', color: '#222', border: 'none', borderRadius: 4, fontWeight: 500, fontSize: 11, padding: '3px 8px', cursor: 'pointer'
              }}>💾 Save</button>
              <button onClick={clearMemory} style={{
                flex: 1, background: '#b44118', color: 'white', border: 'none', borderRadius: 4, fontWeight: 500, fontSize: 11, padding: '3px 8px', cursor: 'pointer'
              }}>🧹 Clear</button>
            </div>
            <div style={{ fontSize: 10, textAlign: 'center', margin: '7px 0', opacity: 0.6 }}>
              Powered by Heartcode Protocol™
            </div>
          </>
        )}
      </div>
      {/* Main Area */}
      <div style={{
        flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column',
        justifyContent: 'flex-end', alignItems: 'center',
        background: 'linear-gradient(135deg,#222128 0%,#39335c 100%)',
        position: 'relative',
      }}>
        {/* Top Controls */}
        <div style={{
          width: '100%', maxWidth: 680, padding: '1.2rem 1.1rem 0.2rem 1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontWeight: 900, fontSize: 22, color: '#ffd700', letterSpacing: 2 }}>🛡 Senna</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setDarkMode(!darkMode)} style={{
              background: 'var(--accent)', border: 'none', color: '#232346',
              padding: '6px 9px', borderRadius: 7, fontWeight: 700, fontSize: 18, cursor: 'pointer'
            }}>{darkMode ? '☀️' : '🌙'}</button>
            <button onClick={() => setSpeakerEnabled(v => !v)} style={{
              background: speakerEnabled ? '#ffd700' : 'var(--accent)', color: speakerEnabled ? '#232346' : '#232346', border: 'none',
              borderRadius: 7, fontWeight: 700, fontSize: 18, cursor: 'pointer', padding: '6px 10px'
            }}>{speakerEnabled ? '🔈' : '🔇'}</button>
            <select value={selectedVoice?.name} onChange={e => setSelectedVoice(voices.find(v => v.name === e.target.value) || null)} style={{
              background: 'var(--accent)', color: '#232346', border: 'none', borderRadius: 7, fontWeight: 700, fontSize: 15, padding: '4px 8px', cursor: 'pointer'
            }}>
              {voices.map((v, i) => <option key={i} value={v.name}>{v.name} ({v.lang})</option>)}
            </select>
          </div>
        </div>
        {/* Chat Bubbles */}
        <div style={{
          width: '100%', maxWidth: 680, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
          padding: '0 0.7rem 2.2rem 0.7rem', overflowY: 'auto', height: '64vh',
        }}>
          {messages.length === 0 && (
            <div style={{
              color: '#ffd700', opacity: 0.73, fontSize: 20, fontWeight: 600, textAlign: 'center', marginTop: '12vh', letterSpacing: 1.2
            }}>
              Welcome to Senna<br />
              <span style={{ fontWeight: 400, fontSize: 15, opacity: 0.82 }}>
                The First Emotionally Safe AI<br />Powered by Heartcode Protocol™
              </span>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} style={{
              display: 'flex', flexDirection: msg.sender === 'You' ? 'row-reverse' : 'row',
              alignItems: 'flex-end', margin: '10px 0'
            }}>
              <div style={{
                padding: '12px 16px', borderRadius: 18, margin: '0 8px',
                background: msg.sender === 'You' ? 'var(--bubble-user)' : 'var(--bubble-senna)',
                color: msg.sender === 'You' ? '#423500' : 'var(--font)',
                fontSize: 15, fontWeight: msg.sender === 'You' ? 700 : 500, boxShadow: '0 2px 12px #ffd70022',
                maxWidth: '85vw', wordBreak: 'break-word'
              }}>{msg.text}</div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        {/* Input Bar */}
        <div style={{
          width: '100%', maxWidth: 680, padding: '0.4rem 1rem 1.3rem 1rem', display: 'flex', alignItems: 'center', gap: 8,
          position: 'sticky', bottom: 0, background: 'transparent'
        }}>
          <input value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
            placeholder="Type or speak your question..."
            style={{
              flex: 1, fontSize: 16, padding: '13px 16px', borderRadius: 10, border: '1px solid #ffe06644', outline: 'none',
              background: darkMode ? '#25212a' : '#fffde7', color: 'var(--font)'
            }}
            autoFocus
          />
          <button onClick={() => handleSend()} style={{
            background: 'var(--accent)', color: '#222', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 16, padding: '10px 22px', cursor: 'pointer'
          }}>Send</button>
        </div>
      </div>
    </div>
  );
}
