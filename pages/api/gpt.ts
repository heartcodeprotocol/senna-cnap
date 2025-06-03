const handleSend = async (textOverride?: string) => {
  const prompt = textOverride ?? input;
  if (!prompt.trim()) return;
  setMessages(prev => [...prev, { sender: 'You', text: prompt }]);
  setInput('');
  try {
    const res = await fetch('https://YOUR-VERCEL-PROJECT-NAME.vercel.app/api/gpt', {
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
