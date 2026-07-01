'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, Terminal, ShieldCheck, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

export default function AIAgentChat({ accessToken }) {
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeTool, setActiveTool] = useState(null);
  const [toolLog, setToolLog] = useState([]);

  // Voice AI States
  const [isListening, setIsListening] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    fetchSessions();
    setupSpeechRecognition();
  }, [accessToken]);

  const setupSpeechRecognition = () => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => setIsListening(true);
        rec.onend = () => setIsListening(false);
        rec.onerror = (e) => {
          console.error('Speech recognition error:', e);
          setIsListening(false);
        };
        rec.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
        };

        recognitionRef.current = rec;
      }
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported in this browser. Please use Chrome or Safari.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const speakText = (text) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && isVoiceEnabled) {
      // Clear any ongoing speech
      window.speechSynthesis.cancel();
      // Remove markdown characters before reading aloud
      const cleanText = text.replace(/[*#_`>]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  async function fetchSessions() {
    try {
      const res = await fetch('/api/agent/history', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setSessions(data.sessions);
        if (data.sessions.length > 0 && !currentSessionId) {
          selectSession(data.sessions[0]);
        }
      }
    } catch (err) {
      console.error('Fetch sessions failed:', err);
    }
  }

  const selectSession = (session) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages.map(m => ({
      id: m.id,
      role: m.role,
      content: m.content,
      explanation: m.explanation,
      toolCalls: []
    })));
  };

  const createNewSession = () => {
    setCurrentSessionId(null);
    setMessages([]);
    setToolLog([]);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming, activeTool]);

  useEffect(() => {
    if (currentSessionId) {
      const pendingMsg = localStorage.getItem('pending_agent_message');
      if (pendingMsg) {
        localStorage.removeItem('pending_agent_message');
        setTimeout(() => {
          handleSend(pendingMsg);
        }, 800);
      }
    }
  }, [currentSessionId]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || isStreaming) return;

    if (!textToSend) setInput('');

    // Append user message immediately
    const userMsg = { role: 'user', content: text, id: Math.random().toString() };
    setMessages(prev => [...prev, userMsg]);
    
    setIsStreaming(true);
    setActiveTool(null);
    setToolLog([]);

    // Stop speaking user input
    if (typeof window !== 'undefined') window.speechSynthesis.cancel();

    // Temporary placeholder for assistant
    const assistantMsgPlaceholder = {
      role: 'assistant',
      content: '',
      explanation: '',
      id: 'streaming-placeholder',
      isStreaming: true
    };
    setMessages(prev => [...prev, assistantMsgPlaceholder]);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: text,
          sessionId: currentSessionId
        })
      });

      if (!response.body) {
        throw new Error('ReadableStream not supported');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = '';
      let explanationText = '';
      let currentSessionResolvedId = currentSessionId;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.substring(6));

            if (data.type === 'session') {
              currentSessionResolvedId = data.sessionId;
              if (currentSessionResolvedId !== currentSessionId) {
                setCurrentSessionId(currentSessionResolvedId);
                fetchSessions();
              }
            } else if (data.type === 'text') {
              assistantText += data.content;
              const streamingText = assistantText.replace(/(?:\[REASONING\]|Reasoning:)\s*[\s\S]+/i, '');
              
              setMessages(prev =>
                prev.map(m => m.id === 'streaming-placeholder' ? { ...m, content: streamingText } : m)
              );
            } else if (data.type === 'tool') {
              setActiveTool({ name: data.toolName, args: data.args });
              setToolLog(prev => [...prev, { name: data.toolName, args: data.args, status: 'executing' }]);
            } else if (data.type === 'tool_result') {
              setActiveTool(null);
              setToolLog(prev =>
                prev.map(l => l.name === data.toolName ? { ...l, status: 'completed', result: data.result } : l)
              );
            } else if (data.type === 'explanation') {
              explanationText = data.content;
              setMessages(prev =>
                prev.map(m => m.id === 'streaming-placeholder' ? { ...m, explanation: explanationText } : m)
              );
            } else if (data.type === 'error') {
              console.error('Agent stream error:', data.error);
            }
          } catch (e) {
            // Partial logs
          }
        }
      }

      const finalText = assistantText.replace(/(?:\[REASONING\]|Reasoning:)\s*[\s\S]+/i, '');
      
      // Speak assistant text if voice is enabled
      speakText(finalText);

      // Lock in final message
      setMessages(prev =>
        prev.map(m => m.id === 'streaming-placeholder' ? {
          id: Math.random().toString(),
          role: 'assistant',
          content: finalText,
          explanation: explanationText || 'Executed request parameters.',
          toolCalls: [...toolLog]
        } : m)
      );

      fetchSessions();
    } catch (err) {
      console.error('AI chat failed:', err);
      setMessages(prev =>
        prev.map(m => m.id === 'streaming-placeholder' ? { ...m, content: 'Communication error connecting to AI agent.' } : m)
      );
    } finally {
      setIsStreaming(false);
      setActiveTool(null);
    }
  };

  const handleSuggested = (suggestedText) => {
    handleSend(suggestedText);
  };

  const parseMarkdown = (text) => {
    if (!text) return '';
    let parsed = text;
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    parsed = parsed.replace(/\n/g, '<br />');
    return parsed;
  };

  return (
    <div className="inbox-layout">
      {/* Left panel: Chat Sessions List */}
      <div className="inbox-contact-list">
        <button className="btn btn-ghost btn-sm btn-full" onClick={createNewSession} style={{ margin: 'var(--space-md) 0', width: 'calc(100% - var(--space-lg))', marginLeft: 'var(--space-md)' }}>
          + New Persistent Session
        </button>
        <div style={{ padding: 'var(--space-sm) var(--space-lg)', borderBottom: '1px solid var(--border-subtle)', fontWeight: 600, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          HISTORY
        </div>
        {sessions.map(s => (
          <div
            key={s.id}
            className={`inbox-contact-item ${currentSessionId === s.id ? 'active' : ''}`}
            onClick={() => selectSession(s)}
            style={{ padding: '12px 16px' }}
          >
            <div className="inbox-contact-avatar" style={{ width: '28px', height: '28px', fontSize: '10px' }}>🤖</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="inbox-contact-name" style={{ fontSize: '0.8125rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.title}
              </div>
              <div className="inbox-contact-preview" style={{ fontSize: '0.6875rem' }}>
                {new Date(s.updatedAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Right panel: Chat dialogue and inputs */}
      <div className="chat-container">
        {/* Toggle Voice synthesis */}
        <div style={{ position: 'absolute', top: 'var(--space-md)', right: 'var(--space-md)', zIndex: 10 }}>
          <button 
            className="btn btn-ghost btn-sm flex items-center gap-xs"
            onClick={() => {
              setIsVoiceEnabled(!isVoiceEnabled);
              if (isVoiceEnabled && typeof window !== 'undefined') window.speechSynthesis.cancel();
            }}
            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)' }}
          >
            {isVoiceEnabled ? <Volume2 size={14} style={{ color: 'var(--success)' }} /> : <VolumeX size={14} />}
            <span style={{ fontSize: '0.6875rem' }}>Voice Output: {isVoiceEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {messages.length === 0 ? (
          <div className="empty-state" style={{ height: '100%' }}>
            <div className="login-logo-icon" style={{ width: '72px', height: '72px', fontSize: '32px' }}>
              ✨
            </div>
            <h3 className="empty-state-title">DareX AI Operations Assistant</h3>
            <p className="empty-state-text" style={{ marginBottom: 'var(--space-xl)' }}>
              Ask me to follow up with leads, check dashboard statistics, send WhatsApp campaigns, or review opportunity files.
            </p>
            <div className="flex flex-col gap-sm" style={{ maxWidth: '320px', width: '100%' }}>
              <button className="btn btn-ghost btn-sm btn-full" onClick={() => handleSuggested('Fetch my business metrics')}>
                📈 Fetch my business metrics
              </button>
              <button className="btn btn-ghost btn-sm btn-full" onClick={() => handleSuggested('Follow up with John Doe')}>
                ✉️ Follow up with John Doe
              </button>
              <button className="btn btn-ghost btn-sm btn-full" onClick={() => handleSuggested('Send John Doe a WhatsApp')}>
                💬 Send John a WhatsApp message
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="chat-messages">
              {messages.map((m, idx) => (
                <div key={idx} className={`chat-message ${m.role}`}>
                  <div className="chat-message-avatar">
                    {m.role === 'user' ? 'U' : '🤖'}
                  </div>
                  <div className="flex flex-col" style={{ maxWidth: 'calc(100% - 48px)' }}>
                    <div className="chat-message-bubble">
                      <div
                        dangerouslySetInnerHTML={{ __html: parseMarkdown(m.content) }}
                        className={m.isStreaming ? 'streaming-cursor' : ''}
                      />

                      {m.role === 'assistant' && m.toolCalls && m.toolCalls.map((t, i) => (
                        <div key={i} className="chat-tool-call">
                          <Terminal size={12} />
                          <span>🔧 Tool Execution: {t.name} (Status: {t.status})</span>
                        </div>
                      ))}
                    </div>

                    {m.role === 'assistant' && m.explanation && (
                      <div className="chat-reasoning">
                        <div className="chat-reasoning-label">
                          <ShieldCheck size={12} /> AI Reasoning Explanation
                        </div>
                        <p>{m.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {activeTool && (
                <div className="chat-message assistant">
                  <div className="chat-message-avatar">🤖</div>
                  <div className="chat-tool-call" style={{ borderLeft: '3px solid var(--success)', background: 'rgba(16,185,129,0.04)' }}>
                    <div className="spinner" style={{ width: '12px', height: '12px', borderWidth: '1.5px' }} />
                    <span>Executing backend tool: **{activeTool.name}**...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick chips suggested prompts */}
            <div className="flex gap-sm" style={{ padding: 'var(--space-sm) var(--space-xl)', borderTop: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.1)', flexWrap: 'wrap' }}>
              <button className="tab active" onClick={() => handleSuggested('Fetch business metrics')} disabled={isStreaming} style={{ padding: '4px 10px', fontSize: '0.6875rem' }}>
                📈 KPI Metrics
              </button>
              <button className="tab active" onClick={() => handleSuggested('Search contacts John')} disabled={isStreaming} style={{ padding: '4px 10px', fontSize: '0.6875rem' }}>
                🔍 Search John
              </button>
              <button className="tab active" onClick={() => handleSuggested('Follow up with John Doe')} disabled={isStreaming} style={{ padding: '4px 10px', fontSize: '0.6875rem' }}>
                📋 Follow up
              </button>
            </div>
          </>
        )}

        {/* Form Input area with Microphone */}
        <div className="chat-input-area">
          <div className="chat-input-wrapper">
            <button 
              type="button" 
              className={`btn-icon ${isListening ? 'active' : ''}`} 
              onClick={toggleListening}
              disabled={isStreaming}
              style={{ padding: '8px', color: isListening ? 'var(--danger)' : 'var(--text-secondary)', background: isListening ? 'rgba(239,68,68,0.1)' : 'transparent', borderRadius: '50%', marginRight: '4px' }}
              title={isListening ? 'Listening... click to stop' : 'Click to dictate voice input (STT)'}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <input
              type="text"
              className="chat-input"
              placeholder={isListening ? 'Listening to voice dictation...' : 'Command your business agent...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isStreaming}
            />
            <button className="chat-send-btn" onClick={() => handleSend()} disabled={isStreaming || !input.trim()}>
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
