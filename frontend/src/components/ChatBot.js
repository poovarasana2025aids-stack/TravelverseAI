import { useState, useRef, useEffect } from 'react';
import { chatAPI } from '../api';

const QUICK = [
  'Best places to visit in India 🇮🇳',
  'Plan a 7-day trip to Bali',
  'Hidden gems near Bangalore',
  'Budget travel tips for Europe',
  'Best time to visit Ladakh',
  'Visa requirements for Thailand',
  'Top street food cities in Asia',
  'Family trip to Rajasthan with kids',
];

// Full markdown renderer — handles bold, italic, headers, bullets, numbered lists, code
function renderMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Empty line = spacer
    if (line.trim() === '') {
      elements.push(<div key={i} style={{ height: 6 }} />);
      i++; continue;
    }

    // H3 ###
    if (line.startsWith('### ')) {
      elements.push(<div key={i} style={{ fontWeight: 800, fontSize: 14, color: '#0a0f1e', marginTop: 10, marginBottom: 4 }}>{renderInline(line.slice(4))}</div>);
      i++; continue;
    }

    // H2 ##
    if (line.startsWith('## ')) {
      elements.push(<div key={i} style={{ fontWeight: 800, fontSize: 15, color: '#0a0f1e', marginTop: 12, marginBottom: 4 }}>{renderInline(line.slice(3))}</div>);
      i++; continue;
    }

    // H1 #
    if (line.startsWith('# ')) {
      elements.push(<div key={i} style={{ fontWeight: 900, fontSize: 16, color: '#0a0f1e', marginTop: 12, marginBottom: 6 }}>{renderInline(line.slice(2))}</div>);
      i++; continue;
    }

    // Bullet list - or *
    if (line.match(/^[\-\*] /)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^[\-\*] /)) {
        items.push(<div key={i} style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
          <span style={{ color: '#f0b429', fontWeight: 700, flexShrink: 0 }}>•</span>
          <span>{renderInline(lines[i].slice(2))}</span>
        </div>);
        i++;
      }
      elements.push(<div key={`ul-${i}`} style={{ marginTop: 4, marginBottom: 4 }}>{items}</div>);
      continue;
    }

    // Numbered list
    if (line.match(/^\d+\. /)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        const num = lines[i].match(/^(\d+)\. /)[1];
        items.push(<div key={i} style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
          <span style={{ color: '#f0b429', fontWeight: 700, flexShrink: 0, minWidth: 18 }}>{num}.</span>
          <span>{renderInline(lines[i].replace(/^\d+\. /, ''))}</span>
        </div>);
        i++;
      }
      elements.push(<div key={`ol-${i}`} style={{ marginTop: 4, marginBottom: 4 }}>{items}</div>);
      continue;
    }

    // Normal paragraph
    elements.push(<div key={i} style={{ marginBottom: 2, lineHeight: 1.7 }}>{renderInline(line)}</div>);
    i++;
  }

  return elements;
}

function renderInline(text) {
  // Handle **bold**, *italic*, `code`
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i} style={{ fontWeight: 700, color: '#0a0f1e' }}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*'))
      return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={i} style={{ background: '#f0f4f8', padding: '1px 5px', borderRadius: 4, fontSize: 12, fontFamily: 'monospace' }}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', marginBottom: 16 }}>
      {!isUser && (
        <div style={s.botLabel}>
          <span style={s.botAvatar}>✈</span>
          TourSphere AI
          {msg.source === 'groq' && <span style={s.groqBadge}>⚡ Groq</span>}
        </div>
      )}
      <div style={isUser ? s.userBubble : s.botBubble}>
        {isUser
          ? <span style={{ lineHeight: 1.6 }}>{msg.content}</span>
          : <div style={{ fontSize: 13, color: '#1a2332' }}>{renderMarkdown(msg.content)}</div>
        }
      </div>
    </div>
  );
}

export default function ChatBot() {
  const [open,     setOpen]     = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `🌐 **Welcome to TourSphere AI!**\n\nI'm your intelligent travel assistant — part of the TourSphere AI ecosystem (SIH 1591). I can help with:\n\n- 🗺️ AI trip planning & itineraries\n- 💎 Hidden gems & off-beat destinations\n- 🏨 Hotel recommendations & pricing\n- 📊 Crowd predictions & best visit times\n- 🆘 Travel safety & emergency info\n- 🌿 Eco-friendly travel tips\n- 💬 Any travel question!\n\nHow can I help you today?`,
    source: 'groq',
  }]);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    const history = messages.slice(1).map(m => ({ role: m.role, content: m.content }));

    // Try backend up to 3 times, then fall back to direct Groq
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const { data } = await chatAPI.send(msg, history);
        if (data?.reply) {
          setMessages(prev => [...prev, { role: 'assistant', content: data.reply, source: data.source, model: data.model }]);
          setLoading(false);
          return;
        }
      } catch (err) {
        if (attempt < 3) await new Promise(r => setTimeout(r, 800 * attempt));
      }
    }

    // Direct Groq fallback — bypasses backend entirely
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer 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',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: 'You are TourSphere AI, an intelligent travel assistant for the TourSphere AI ecosystem (SIH Problem Statement 1591). Help with trip planning, hidden gems, crowd info, safety, sustainability, and any travel question.' },
            ...history.slice(-8),
            { role: 'user', content: msg },
          ],
          max_tokens: 1024,
          temperature: 0.8,
        }),
      });
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content;
      if (reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: reply, source: 'groq', model: 'direct' }]);
        setLoading(false);
        return;
      }
    } catch (_) {}

    // Last resort — never show error, always respond
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: "I'm having a brief connectivity issue. Please try sending your message again.",
      source: 'fallback',
    }]);
    setLoading(false);
  };

  const clearChat = () => setMessages([{
    role: 'assistant',
    content: `🌐 **Chat cleared!** Ask me anything about travel or any topic.\n\nHow can I help you?`,
    source: 'groq',
  }]);

  return (
    <>
      <button style={{ ...s.fab, ...(open ? s.fabOpen : {}) }} onClick={() => setOpen(!open)}>
        <span style={{ fontSize: 18 }}>{open ? '✕' : '✈'}</span>
        {!open && <span style={s.fabLabel}>TourSphere AI</span>}
      </button>

      {open && (
        <div style={s.window}>
          {/* Header */}
          <div style={s.header}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={s.headerIcon}>✈</div>
              <div>
                <div style={s.headerTitle}>TourSphere AI <span style={s.groqTag}>⚡ Groq LLaMA</span></div>
                <div style={s.headerSub}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38a169', display: 'inline-block' }} />
                  &nbsp;Online · Powered by Poovarasan
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button style={s.clearBtn} onClick={clearChat} title="Clear chat">🗑</button>
              <button style={s.closeBtn} onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          {/* Messages */}
          <div style={s.messages}>
            {messages.map((m, i) => <Message key={i} msg={m} />)}
            {loading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={s.botLabel}><span style={s.botAvatar}>🌐</span> TourSphere AI</div>
                <div style={{ ...s.botBubble, padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts — only on first open */}
          {messages.length === 1 && (
            <div style={s.quickWrap}>
              <div style={s.quickLabel}>Try asking</div>
              <div style={s.quickGrid}>
                {QUICK.map(q => (
                  <button key={q} style={s.quickBtn} onClick={() => send(q)}>{q}</button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div style={s.inputRow}>
            <input
              style={s.input}
              placeholder="Ask me anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              disabled={loading}
              autoFocus={open}
            />
            <button
              style={{ ...s.sendBtn, opacity: loading || !input.trim() ? 0.4 : 1 }}
              onClick={() => send()}
              disabled={loading || !input.trim()}
            >↑</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </>
  );
}

const s = {
  fab: {
    position: 'fixed', bottom: 28, right: 28, zIndex: 2000,
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'linear-gradient(135deg, #0a0f1e, #1a2235)',
    border: '1px solid rgba(240,180,41,0.4)',
    borderRadius: 50, padding: '12px 20px', cursor: 'pointer',
    boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
    transition: 'all 0.3s', color: '#f0b429',
  },
  fabOpen:    { padding: '12px 16px' },
  fabLabel:   { fontSize: 13, fontWeight: 700, color: '#f0b429' },
  window: {
    position: 'fixed', bottom: 88, right: 28, zIndex: 1999,
    width: 440, height: 600, borderRadius: 18,
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
    background: '#fff',
    boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
  },
  header: {
    padding: '14px 18px',
    background: 'linear-gradient(135deg, #0a0f1e, #1a2235)',
    borderBottom: '2px solid rgba(240,180,41,0.4)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    flexShrink: 0,
  },
  headerIcon: {
    width: 38, height: 38, borderRadius: 10,
    background: 'linear-gradient(135deg, #f0b429, #d69e2e)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 17, color: '#0a0f1e', fontWeight: 800,
  },
  headerTitle: { color: '#fff', fontWeight: 700, fontSize: 13 },
  headerSub:   { color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 },
  groqTag:     { fontSize: 9, fontWeight: 700, color: '#ff6b35', marginLeft: 6 },
  closeBtn:    { background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: 14, padding: '4px 6px', borderRadius: 6 },
  clearBtn:    { background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 13, padding: '4px 6px', borderRadius: 6 },
  messages:    { flex: 1, overflowY: 'auto', padding: '18px 16px 8px', background: '#f8fafc' },
  botLabel:    { fontSize: 10, color: '#718096', fontWeight: 700, marginBottom: 5, display: 'flex', alignItems: 'center', gap: 5 },
  botAvatar:   { width: 20, height: 20, borderRadius: 6, background: 'linear-gradient(135deg, #f0b429, #d69e2e)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#0a0f1e' },
  groqBadge:   { background: 'linear-gradient(135deg,#f55036,#ff6b35)', color: '#fff', fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 4 },
  userBubble:  { background: 'linear-gradient(135deg, #0a0f1e, #1a2235)', color: '#fff', padding: '10px 14px', borderRadius: '16px 16px 4px 16px', maxWidth: '85%', fontSize: 13, lineHeight: 1.6 },
  botBubble:   { background: '#fff', color: '#1a2332', padding: '12px 14px', borderRadius: '16px 16px 16px 4px', maxWidth: '94%', fontSize: 13, border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  typingDots:  { display: 'flex', gap: 5, alignItems: 'center', height: 16,
    '& span': { width: 7, height: 7, borderRadius: '50%', background: '#cbd5e0', animation: 'bounce 1.2s infinite' }
  },
  quickWrap:   { padding: '10px 14px', background: '#f0f4f8', borderTop: '1px solid #e2e8f0', flexShrink: 0 },
  quickLabel:  { fontSize: 9, fontWeight: 700, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 7 },
  quickGrid:   { display: 'flex', flexWrap: 'wrap', gap: 5 },
  quickBtn:    { background: '#fff', border: '1px solid #e2e8f0', color: '#1a3a5c', borderRadius: 12, padding: '4px 10px', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' },
  inputRow:    { padding: '10px 12px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: 8, background: '#fff', flexShrink: 0, alignItems: 'center' },
  input:       { flex: 1, borderRadius: 22, padding: '10px 16px', fontSize: 13, border: '1px solid #e2e8f0', outline: 'none', background: '#f8fafc', color: '#1a2332' },
  sendBtn:     { width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #f0b429, #d69e2e)', border: 'none', color: '#0a0f1e', fontSize: 17, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'opacity 0.2s' },
};
