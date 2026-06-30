'use client';

import React, { useState, useEffect } from 'react';
import { Shield, RefreshCw, Filter } from 'lucide-react';

export default function AuditLogs({ accessToken }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('ALL');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch('/api/audit-logs', {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const data = await res.json();
        if (data.success) {
          setLogs(data.logs);
        }
      } catch (err) {
        console.error('Fetch audit logs failed:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();

    // Auto-refresh logs every 10 seconds
    const interval = setInterval(() => {
      fetchLogs();
    }, 10000);

    return () => clearInterval(interval);
  }, [accessToken, refreshKey]);

  // Extract unique actions for filter list
  const uniqueActions = ['ALL', ...new Set(logs.map(l => l.action))];

  const filteredLogs = filterAction === 'ALL'
    ? logs
    : logs.filter(l => l.action === filterAction);

  return (
    <div className="flex flex-col gap-md" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      {/* Filters Bar */}
      <div className="flex justify-between items-center flex-wrap gap-md">
        <div className="flex items-center gap-sm">
          <Filter size={16} style={{ color: 'var(--text-muted)' }} />
          <select className="form-select" value={filterAction} onChange={(e) => setFilterAction(e.target.value)} style={{ padding: '8px 36px 8px 12px', minWidth: '180px', height: '38px', fontSize: '0.8125rem' }}>
            {uniqueActions.map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>
        </div>

        <button className="btn btn-ghost btn-sm flex items-center gap-sm" onClick={() => setRefreshKey(prev => prev + 1)}>
          <RefreshCw size={14} /> Refresh Logs
        </button>
      </div>

      {/* Logs Card Ledger */}
      {loading ? (
        <div className="data-table-container skeleton" style={{ height: '300px' }} />
      ) : filteredLogs.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">🔒</div>
          <h3 className="empty-state-title">No Audit Logs</h3>
          <p className="empty-state-text">No security or workflow audits have been registered under this filter yet.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="flex flex-col">
            {filteredLogs.map(log => (
              <div key={log.id} className="audit-entry">
                <div className="audit-icon">
                  <Shield size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex justify-between items-start flex-wrap gap-xs">
                    <span className="audit-action">{log.action}</span>
                    <span className="audit-time">
                      {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="audit-details">{log.details}</p>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Actor: {log.userName} ({log.userEmail}) • IP: {log.ipAddress}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
