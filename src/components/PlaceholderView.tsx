'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Terminal, Shield, Cpu, RefreshCw } from 'lucide-react';

interface PlaceholderViewProps {
  title: string;
  subtitle: string;
  sectionKey: string;
}

export default function PlaceholderView({ title, subtitle, sectionKey }: PlaceholderViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="card"
      style={{
        padding: '32px',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(255, 255, 255, 0.01)',
        backdropFilter: 'blur(20px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        maxWidth: '800px',
        margin: '0 auto',
        fontFamily: 'Outfit, Inter, sans-serif'
      }}
    >
      <div className="flex justify-between items-start">
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 650, color: '#ffffff', letterSpacing: '-0.02em' }}>{title}</h2>
          <p style={{ color: '#8e8e93', fontSize: '0.875rem', marginTop: '4px' }}>{subtitle}</p>
        </div>
        <div 
          style={{
            padding: '8px',
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: '#a1a1a6'
          }}
        >
          <Cpu size={18} />
        </div>
      </div>

      <div 
        style={{
          border: '1px dashed rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '40px 24px',
          textAlign: 'center',
          background: 'rgba(0, 0, 0, 0.2)'
        }}
      >
        <Sparkles size={24} style={{ color: '#ffffff', marginBottom: '12px', opacity: 0.8 }} />
        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff', marginBottom: '6px' }}>AI Operating System Module</h3>
        <p style={{ fontSize: '0.8125rem', color: '#8e8e93', maxWidth: '380px', margin: '0 auto 16px' }}>
          This core navigation subsystem is active. The AI agent can read, write, and simulate parameters for this workspace module dynamically.
        </p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <button 
            className="btn btn-sm btn-ghost" 
            style={{ borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '0.75rem' }}
            onClick={() => alert(`AI agent scanning ${sectionKey} parameters...`)}
          >
            <Terminal size={12} style={{ marginRight: '6px' }} />
            Scan Parameters
          </button>
          <button 
            className="btn btn-sm btn-ghost"
            style={{ borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '0.75rem' }}
            onClick={() => alert(`Synchronizing metadata for ${title}...`)}
          >
            <RefreshCw size={12} style={{ marginRight: '6px' }} />
            Sync Metadata
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
          <div style={{ fontSize: '0.6875rem', color: '#8e8e93', textTransform: 'uppercase', fontWeight: 600 }}>System Integrity</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#ffffff', marginTop: '6px' }}>99.98%</div>
        </div>
        <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
          <div style={{ fontSize: '0.6875rem', color: '#8e8e93', textTransform: 'uppercase', fontWeight: 600 }}>Sync Status</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#ffffff', marginTop: '6px' }}>Synchronized</div>
        </div>
        <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
          <div style={{ fontSize: '0.6875rem', color: '#8e8e93', textTransform: 'uppercase', fontWeight: 600 }}>Access Rule</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#ffffff', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Shield size={14} style={{ color: '#34c759' }} /> Tenant Isolated
          </div>
        </div>
      </div>
    </motion.div>
  );
}
