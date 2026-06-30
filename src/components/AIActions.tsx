'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Zap, Play, Terminal, Shield, Sparkles, Code, CheckCircle, Info } from 'lucide-react';

interface AISkill {
  key: string;
  name: string;
  description: string;
  parameters: string[];
  mockResult: (input: string) => {
    success: boolean;
    logs: string[];
    output: Record<string, any>;
  };
}

const PREDEFINED_SKILLS: AISkill[] = [
  {
    key: 'lead_qualification',
    name: 'Lead Scoring & Qualification',
    description: 'Scans incoming conversation files to score purchase intent on a scale of 0 to 100 based on B2B keyword density.',
    parameters: ['Incoming text content', 'Score threshold (default: 80)'],
    mockResult: (input) => {
      const lower = input.toLowerCase();
      let score = 0;
      const logs = [
        'Initializing qualification heuristics...',
        'Parsing intent vectors...',
        'Matching target corporate interest terms...'
      ];

      if (lower.includes('buy')) { score += 25; logs.push('Matched keyword "buy" (+25)'); }
      if (lower.includes('price') || lower.includes('pricing')) { score += 20; logs.push('Matched keyword "pricing" (+20)'); }
      if (lower.includes('interested')) { score += 20; logs.push('Matched keyword "interested" (+20)'); }
      if (lower.includes('quote')) { score += 15; logs.push('Matched keyword "quote" (+15)'); }
      if (lower.includes('demo')) { score += 15; logs.push('Matched keyword "demo" (+15)'); }
      if (lower.includes('need')) { score += 10; logs.push('Matched keyword "need" (+10)'); }
      if (lower.includes('budget')) { score += 10; logs.push('Matched keyword "budget" (+10)'); }

      score = Math.min(100, score);
      logs.push(`Heuristic scoring complete. Final score: ${score}/100.`);

      const qualified = score >= 80;
      logs.push(qualified ? 'Status: Qualified. Triggering WhatsApp node.' : 'Status: Under threshold. Passive Nurture.');

      return {
        success: true,
        logs,
        output: {
          score,
          qualified,
          intentWeight: score / 100,
          confidence: 0.94
        }
      };
    }
  },
  {
    key: 'whatsapp_autoreply',
    name: 'WhatsApp Smart Auto-Reply',
    description: 'Generates real-time conversational responses tailored to the business industry context and communication tone.',
    parameters: ['Incoming context', 'Tone parameters (professional, friendly, urgent)'],
    mockResult: (input) => {
      const logs = [
        'Fetching tenant business tone context (professional)...',
        'Ingesting message context...',
        'Drafting response matching safety guards...'
      ];

      let reply = "Hello! Thanks for writing. A representative will connect with you shortly.";
      if (input.toLowerCase().includes('price') || input.toLowerCase().includes('quote')) {
        reply = "Hello! Thank you for inquiring about our pricing. I can prepare a custom B2B specifications price quote for you. Would you like to schedule a quick 10-minute spec alignment call?";
      } else if (input.toLowerCase().includes('demo')) {
        reply = "Hi there! I would be happy to host a live demo of our liquid-cooled server hardware. Please let me know your availability for next week.";
      }

      logs.push('Auto-reply generation complete.');
      return {
        success: true,
        logs,
        output: {
          generatedReply: reply,
          characterCount: reply.length,
          modelUsed: 'gemini-1.5-flash',
          tokensMatched: 42
        }
      };
    }
  },
  {
    key: 'sentiment_classifier',
    name: 'Sentiment & Intent Classification',
    description: 'Categorizes client messages into Positive, Neutral, or Negative sentiment, and classifies intention (Buying, Query, Complaint, Support).',
    parameters: ['Outreach text block'],
    mockResult: (input) => {
      const lower = input.toLowerCase();
      const logs = [
        'Ingesting text array...',
        'Analyzing emotional density maps...',
        'Extracting structural query intent...'
      ];

      let sentiment = 'Neutral';
      let intent = 'Query';

      if (lower.includes('buy') || lower.includes('quote') || lower.includes('pricing')) {
        sentiment = 'Positive';
        intent = 'Buying';
      } else if (lower.includes('bad') || lower.includes('broken') || lower.includes('slow') || lower.includes('complaint')) {
        sentiment = 'Negative';
        intent = 'Complaint';
      } else if (lower.includes('how') || lower.includes('what') || lower.includes('help')) {
        intent = 'Support';
      }

      logs.push(`Classification completed: Sentiment = ${sentiment}, Intent = ${intent}.`);
      return {
        success: true,
        logs,
        output: {
          sentiment,
          intent,
          probabilities: {
            positive: sentiment === 'Positive' ? 0.88 : 0.06,
            neutral: sentiment === 'Neutral' ? 0.90 : 0.08,
            negative: sentiment === 'Negative' ? 0.92 : 0.02
          }
        }
      };
    }
  },
  {
    key: 'nba_generator',
    name: 'Next Best Action Recommendation',
    description: 'Evaluates customer status, pending tasks, and deal values to recommend next steps for account managers.',
    parameters: ['Deal Status', 'Deal Value (INR)', 'Timeline history'],
    mockResult: (input) => {
      const logs = [
        'Fetching CRM deal pipeline stages...',
        'Evaluating task delays...',
        'Running recommendation matrix...'
      ];

      let nba = 'AI Suggestion: Schedule introductory discovery call.';
      if (input.toLowerCase().includes('won')) {
        nba = 'AI Suggestion: Trigger customer onboarding playbook and assign manager.';
      } else if (input.toLowerCase().includes('qualified')) {
        nba = 'AI Suggestion: Prepare B2B bulk pricing proposal quote and email contact.';
      } else if (input.toLowerCase().includes('whatsapp')) {
        nba = 'AI Suggestion: Send custom WhatsApp details catalog to follow up.';
      }

      logs.push('Recommendation complete.');
      return {
        success: true,
        logs,
        output: {
          recommendedAction: nba,
          priority: input.toLowerCase().includes('qualified') ? 'HIGH' : 'MEDIUM',
          suggestedChannel: input.toLowerCase().includes('whatsapp') ? 'WHATSAPP' : 'EMAIL'
        }
      };
    }
  }
];

export default function AIActions() {
  const [selectedSkill, setSelectedSkill] = useState<AISkill>(PREDEFINED_SKILLS[0]);
  const [inputText, setInputText] = useState('I need a demo of the server racks, please send details on pricing and bulk quote options.');
  const [logs, setLogs] = useState<string[]>([]);
  const [resultJson, setResultJson] = useState<Record<string, any> | null>(null);
  const [running, setRunning] = useState(false);

  const executeSkill = () => {
    if (running) return;

    setRunning(true);
    setLogs(['Connecting to workspace AI engine...']);
    setResultJson(null);

    const simulation = selectedSkill.mockResult(inputText);
    let logIdx = 0;

    const interval = setInterval(() => {
      if (logIdx < simulation.logs.length) {
        setLogs(prev => [...prev, simulation.logs[logIdx]]);
        logIdx++;
      } else {
        clearInterval(interval);
        setResultJson(simulation.output);
        setRunning(false);
      }
    }, 800);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px', animation: 'fadeIn 0.4s var(--ease-out) both', fontFamily: 'Outfit, Inter, sans-serif' }}>
      
      {/* Predefined Capabilities list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="card-header" style={{ marginBottom: '8px' }}>
          <div className="flex items-center gap-sm">
            <Bot size={18} style={{ color: 'var(--accent-primary-light)' }} />
            <h3 className="card-title">AI Capability Directory</h3>
          </div>
          <span className="card-subtitle">Select predefined skill module to inspect or test</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {PREDEFINED_SKILLS.map(skill => {
            const isSelected = skill.key === selectedSkill.key;
            return (
              <div
                key={skill.key}
                onClick={() => {
                  if (!running) {
                    setSelectedSkill(skill);
                    setLogs([]);
                    setResultJson(null);
                  }
                }}
                className="card hover-glow"
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: isSelected ? '1px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.06)',
                  background: isSelected ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.005)',
                  cursor: running ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div className="flex justify-between items-center">
                  <span style={{ fontSize: '0.85rem', fontWeight: 650, color: isSelected ? '#ffffff' : '#a1a1a6' }}>
                    {skill.name}
                  </span>
                  <Zap size={12} style={{ color: isSelected ? '#ffffff' : '#636366' }} />
                </div>
                <p style={{ fontSize: '0.75rem', color: '#8e8e93', marginTop: '6px', lineHeight: '1.4' }}>
                  {skill.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulator Cockpit Panel */}
      <div 
        className="card"
        style={{
          padding: '24px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.01)',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        <div className="flex justify-between items-center">
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 650, color: '#ffffff' }}>Simulation Terminal</h4>
            <span style={{ fontSize: '0.72rem', color: '#8e8e93' }}>Test execution trace in isolated sandbox</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: 'var(--success)' }}>
            <Shield size={12} /> Sandbox Active
          </div>
        </div>

        {/* Input Text Form */}
        <div className="form-group">
          <label className="form-label" style={{ fontSize: '0.75rem' }}>Input Context / Message Payload</label>
          <textarea
            className="form-input"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            disabled={running}
            rows={3}
            placeholder="Type sample customer queries here to test heuristics..."
            style={{ fontSize: '0.8rem', resize: 'none' }}
          />
        </div>

        <button 
          className="btn btn-primary"
          onClick={executeSkill}
          disabled={running || !inputText.trim()}
          style={{ width: '100%', borderRadius: '10px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          <Play size={14} /> {running ? 'Simulating Heuristics...' : `Execute ${selectedSkill.name}`}
        </button>

        {/* Console / Logs Monitor */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8e8e93', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Terminal size={12} /> Live Trace Console
          </span>

          <div 
            style={{
              flex: 1,
              background: '#000000',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '10px',
              padding: '12px',
              fontFamily: 'Courier, monospace',
              fontSize: '0.72rem',
              color: '#a1a1a6',
              height: '140px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            {logs.length === 0 ? (
              <span style={{ color: '#636366' }}>Waiting for execution trigger...</span>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} style={{ color: log.startsWith('Status:') || log.startsWith('Classification') ? '#ffffff' : '#a1a1a6' }}>
                  &gt; {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Structured Output Result Monitor */}
        {resultJson && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', animation: 'fadeIn 0.3s ease-out' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8e8e93', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Code size={12} /> Structured Output payload (JSON)
            </span>
            <pre 
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.04)',
                borderRadius: '10px',
                padding: '12px',
                fontFamily: 'Courier, monospace',
                fontSize: '0.7rem',
                color: 'var(--success-light)',
                overflowX: 'auto',
                margin: 0
              }}
            >
              {JSON.stringify(resultJson, null, 2)}
            </pre>
          </div>
        )}

      </div>
    </div>
  );
}
