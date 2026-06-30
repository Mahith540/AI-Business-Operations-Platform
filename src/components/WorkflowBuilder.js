'use client';

import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, HelpCircle, Layers, FileCode, CheckCircle2, XCircle } from 'lucide-react';

export default function WorkflowBuilder({ accessToken }) {
  const [contacts, setContacts] = useState([]);
  const [selectedContactName, setSelectedContactName] = useState('');
  const [leadMessage, setLeadMessage] = useState('I want to buy 10 liquid cooled server racks urgently, please send pricing.');
  
  // Simulator execution state
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [score, setScore] = useState(null);
  const [qualified, setQualified] = useState(null);
  const [autoReply, setAutoReply] = useState('');
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchContacts();
  }, [accessToken]);

  const fetchContacts = async () => {
    try {
      const res = await fetch('/api/contacts', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (data.success && data.contacts.length > 0) {
        setContacts(data.contacts);
        setSelectedContactName(data.contacts[0].name);
      }
    } catch (e) {
      console.error('Failed to load contacts for workflow dropdown:', e);
    }
  };

  const runSimulation = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setCurrentStepIdx(0);
    setScore(null);
    setQualified(null);
    setAutoReply('');
    
    const tempLogs = [
      { name: '📥 New Lead Intake', details: `Received payload for "${selectedContactName}"`, status: 'active', time: '0ms' },
      { name: '🤖 AI Qualification', details: 'Scanning keywords & computing score...', status: 'pending', time: '-' },
      { name: '📊 Score Check', details: 'Awaiting threshold resolution...', status: 'pending', time: '-' },
      { name: '💬 Send WhatsApp', details: 'Awaiting dispatch trigger...', status: 'pending', time: '-' },
      { name: '📋 Create Task', details: 'Awaiting CRM alignment...', status: 'pending', time: '-' },
      { name: '🔐 Compliance Logging', details: 'Awaiting audit seal...', status: 'pending', time: '-' }
    ];
    setLogs(tempLogs);

    // Call backend simulator
    try {
      const res = await fetch('/api/workflows/simulate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contactName: selectedContactName,
          message: leadMessage
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simulation backend failure');

      // Step-by-step animation triggers
      const delays = [600, 1200, 1800, 2400, 3000, 3600];
      
      delays.forEach((delay, idx) => {
        setTimeout(() => {
          setCurrentStepIdx(idx);
          setLogs(prev => prev.map((step, sIdx) => {
            if (sIdx < idx) return { ...step, status: 'completed' };
            if (sIdx === idx) {
              let details = step.details;
              if (idx === 1) details = `AI qualification computed score of ${data.score}/100.`;
              if (idx === 2) details = data.qualified ? 'Score above threshold (80). Dispatching templates.' : 'Score below threshold. Store for nurturing.';
              if (idx === 3) details = data.qualified ? `WhatsApp sent: "${data.autoReply.substring(0, 30)}..."` : 'Bypassed WhatsApp trigger (unqualified lead).';
              if (idx === 4) details = data.taskCreated ? 'Created follow-up reminder task in CRM.' : 'Bypassed task creation.';
              if (idx === 5) details = 'Audit trail sealed. Correlation key generated.';
              return { ...step, details, status: 'completed', time: `${delay}ms` };
            }
            if (sIdx === idx + 1) return { ...step, status: 'active' };
            return step;
          }));

          if (idx === 1) {
            setScore(data.score);
          }
          if (idx === 2) {
            setQualified(data.qualified);
            setAutoReply(data.autoReply || 'N/A');
          }
          if (idx === 5) {
            setIsRunning(false);
          }
        }, delay);
      });

    } catch (err) {
      console.error(err);
      setIsRunning(false);
      setLogs(prev => prev.map(step => ({ ...step, status: 'failed' })));
    }
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setCurrentStepIdx(-1);
    setScore(null);
    setQualified(null);
    setAutoReply('');
    setLogs([]);
  };

  return (
    <div className="workflow-builder" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      
      {/* Left panel: Node Palette */}
      <div className="workflow-palette">
        <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
          Node Palette
        </div>
        
        <div className="workflow-palette-item">📥 Intake Trigger</div>
        <div className="workflow-palette-item">🤖 AI Node</div>
        <div className="workflow-palette-item">📊 Filter Node</div>
        <div className="workflow-palette-item">💬 WhatsApp Out</div>
        <div className="workflow-palette-item">📋 Task Creator</div>
        <div className="workflow-palette-item">🔐 Audit Seal</div>
      </div>

      {/* Right Canvas Workspace */}
      <div style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        
        {/* Form controls */}
        <div className="card" style={{ margin: 'var(--space-md)', background: 'var(--bg-secondary)' }}>
          <h4 style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px' }}>Simulation Parameters</h4>
          <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
            
            <div className="form-group" style={{ flex: 1, minWidth: '180px' }}>
              <label className="form-label">Trigger Contact</label>
              <select
                className="form-select"
                value={selectedContactName}
                onChange={e => setSelectedContactName(e.target.value)}
                disabled={isRunning}
              >
                {contacts.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ flex: 2, minWidth: '280px' }}>
              <label className="form-label">Incoming Lead Message Body</label>
              <input
                type="text"
                className="form-input"
                value={leadMessage}
                onChange={e => setLeadMessage(e.target.value)}
                disabled={isRunning}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'end', gap: '8px', marginBottom: '16px' }}>
              <button className="btn btn-sm" onClick={runSimulation} disabled={isRunning || !selectedContactName}>
                <Play size={12} /> Run Simulation
              </button>
              <button className="btn btn-ghost btn-sm" onClick={resetSimulation} disabled={isRunning}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>

          </div>
        </div>

        {/* Node Flowcharts Canvas */}
        <div className="workflow-canvas">
          
          {/* Node 1: Intake */}
          <div className={`workflow-node ${currentStepIdx >= 0 ? 'active' : ''}`}>
            <div className="workflow-node-title">📥 Intake Trigger</div>
            <div className="workflow-node-desc">Website lead webhook</div>
            {currentStepIdx >= 0 && <CheckCircle2 size={12} style={{ color: 'var(--success)', position: 'absolute', top: '6px', right: '6px' }} />}
          </div>
          <div className={`workflow-line ${currentStepIdx >= 1 ? 'active' : ''}`} />

          {/* Node 2: AI Node */}
          <div className={`workflow-node ${currentStepIdx >= 1 ? 'active' : ''}`}>
            <div className="workflow-node-title">🤖 AI Qualifier</div>
            <div className="workflow-node-desc">Score purchase intent</div>
            {currentStepIdx >= 1 && <CheckCircle2 size={12} style={{ color: 'var(--success)', position: 'absolute', top: '6px', right: '6px' }} />}
          </div>
          <div className={`workflow-line ${currentStepIdx >= 2 ? 'active' : ''}`} />

          {/* Node 3: Filter Node */}
          <div className={`workflow-node ${currentStepIdx >= 2 ? 'active' : ''}`}>
            <div className="workflow-node-title">📊 Filter Node</div>
            <div className="workflow-node-desc">Score threshold (80)</div>
            {currentStepIdx >= 2 && (
              qualified ? (
                <CheckCircle2 size={12} style={{ color: 'var(--success)', position: 'absolute', top: '6px', right: '6px' }} />
              ) : (
                <XCircle size={12} style={{ color: 'var(--danger)', position: 'absolute', top: '6px', right: '6px' }} />
              )
            )}
          </div>
          <div className={`workflow-line ${currentStepIdx >= 3 ? 'active' : ''}`} />

          {/* Node 4: WhatsApp */}
          <div className={`workflow-node ${currentStepIdx >= 3 ? 'active' : ''}`} style={{ borderStyle: (currentStepIdx >= 3 && !qualified) ? 'dashed' : 'solid', opacity: (currentStepIdx >= 3 && !qualified) ? 0.4 : 1 }}>
            <div className="workflow-node-title">💬 WhatsApp Out</div>
            <div className="workflow-node-desc">Dispatch templates</div>
            {currentStepIdx >= 3 && (qualified ? <CheckCircle2 size={12} style={{ color: 'var(--success)', position: 'absolute', top: '6px', right: '6px' }} /> : <span style={{ position: 'absolute', top: '4px', right: '6px', fontSize: '10px' }}>🚫</span>)}
          </div>
          <div className={`workflow-line ${currentStepIdx >= 4 ? 'active' : ''}`} />

          {/* Node 5: Task Creator */}
          <div className={`workflow-node ${currentStepIdx >= 4 ? 'active' : ''}`} style={{ borderStyle: (currentStepIdx >= 4 && !qualified) ? 'dashed' : 'solid', opacity: (currentStepIdx >= 4 && !qualified) ? 0.4 : 1 }}>
            <div className="workflow-node-title">📋 Task Creator</div>
            <div className="workflow-node-desc">CRM scheduling</div>
            {currentStepIdx >= 4 && (qualified ? <CheckCircle2 size={12} style={{ color: 'var(--success)', position: 'absolute', top: '6px', right: '6px' }} /> : <span style={{ position: 'absolute', top: '4px', right: '6px', fontSize: '10px' }}>🚫</span>)}
          </div>
          <div className={`workflow-line ${currentStepIdx >= 5 ? 'active' : ''}`} />

          {/* Node 6: Audit Seal */}
          <div className={`workflow-node ${currentStepIdx >= 5 ? 'active' : ''}`}>
            <div className="workflow-node-title">🔐 Audit Seal</div>
            <div className="workflow-node-desc">Write compliance log</div>
            {currentStepIdx >= 5 && <CheckCircle2 size={12} style={{ color: 'var(--success)', position: 'absolute', top: '6px', right: '6px' }} />}
          </div>

        </div>

        {/* Logs visualizer */}
        {logs.length > 0 && (
          <div className="card" style={{ margin: 'var(--space-md)', background: 'var(--bg-secondary)' }}>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px' }}>Simulation Live Steps Log</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {logs.map((log, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', fontSize: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '4px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: log.status === 'completed' ? 'var(--success)' : (log.status === 'active' ? 'var(--selected)' : 'var(--text-dim)')
                    }} />
                    <span style={{ fontWeight: 600 }}>{log.name}:</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{log.details}</span>
                  </div>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{log.time}</span>
                </div>
              ))}
            </div>

            {score !== null && (
              <div style={{ marginTop: '12px', padding: '10px', border: '1px solid var(--border-subtle)', borderRadius: '4px', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>AI Lead Qualification Result:</div>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>Interest Score: {score}/100</div>
                <div style={{ fontSize: '0.75rem', color: qualified ? 'var(--success)' : 'var(--warning)' }}>
                  {qualified ? '✓ Qualified (Passed >= 80 threshold)' : '🚫 Under threshold (Stored for nurturing)'}
                </div>
                {autoReply && qualified && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Auto-generated response: "{autoReply}"
                  </p>
                )}
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
