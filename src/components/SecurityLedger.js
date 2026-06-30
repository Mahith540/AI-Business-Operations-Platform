'use client';

import React, { useState, useEffect } from 'react';
import { Shield, RefreshCw, Filter } from 'lucide-react';

export default function SecurityLedger({ accessToken }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('ALL');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 10000); // 10s auto refresh
    return () => clearInterval(interval);
  }, [accessToken, filterAction]);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/audit-logs', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (data.success) {
        if (filterAction === 'ALL') {
          setLogs(data.logs || []);
        } else {
          setLogs((data.logs || []).filter(l => l.action.includes(filterAction)));
        }
      } else {
        setError(data.error || 'Failed to load ledger.');
      }
    } catch (e) {
      setError('Error connecting to audit logger.');
    } finally {
      setLoading(false);
    }
  };

  const actionTypes = ['ALL', 'ONBOARDED', 'LOGIN', 'CONTACT', 'OPPORTUNITY', 'AI_TOOL'];

  if (loading && logs.length === 0) {
    return (
      <div className="card skeleton" style={{ height: '300px', background: 'rgba(255,255,255,0.01)', borderRadius: '4px' }} />
    );
  }

  return (
    <div className="flex flex-col gap-md" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      
      {/* Filters */}
      <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={14} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Filter Action Class:</span>
          <select
            className="form-select"
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
            style={{ width: '150px', fontSize: '0.75rem', padding: '4px' }}
          >
            {actionTypes.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <button className="btn btn-ghost btn-sm flex items-center gap-xs" onClick={fetchLogs}>
          <RefreshCw size={12} /> Sync Ledger
        </button>
      </div>

      {error && (
        <div className="card" style={{ borderLeft: '3px solid var(--danger)', background: 'var(--danger-bg)' }}>
          <p style={{ color: 'var(--danger)', fontSize: '0.8125rem' }}>{error}</p>
        </div>
      )}

      {/* Ledger lists */}
      <div className="card flex flex-col gap-xs" style={{ padding: '0', overflow: 'hidden' }}>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', padding: 'var(--space-xl)', textAlign: 'center' }}>
            No security logs matching search parameter criteria.
          </p>
        ) : (
          logs.map(log => (
            <div key={log.id} className="audit-entry">
              <div className="audit-icon">
                <Shield size={12} style={{ color: log.action.includes('AI_TOOL') ? 'var(--selected)' : 'var(--text-secondary)' }} />
              </div>
              
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                  <span className="audit-action">{log.action}</span>
                  <span className="audit-time">{new Date(log.createdAt).toLocaleString()}</span>
                </div>
                <p className="audit-details">{log.details}</p>
                <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  IP: {log.ipAddress || '127.0.0.1'} | Operator: {log.user?.name || 'System Scheduler'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
