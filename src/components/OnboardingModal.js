'use client';

import React, { useState } from 'react';
import { Sparkles, Bot, Users, Workflow, Check, ArrowRight } from 'lucide-react';

export default function OnboardingModal({ onComplete, tenantName }) {
  const [step, setStep] = useState(1);

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      localStorage.setItem('onboarded', 'true');
      onComplete();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        {/* Progress indicators */}
        <div className="modal-steps">
          <div className={`modal-step-dot ${step >= 1 ? 'completed' : ''} ${step === 1 ? 'active' : ''}`} />
          <div className={`modal-step-dot ${step >= 2 ? 'completed' : ''} ${step === 2 ? 'active' : ''}`} />
          <div className={`modal-step-dot ${step >= 3 ? 'completed' : ''} ${step === 3 ? 'active' : ''}`} />
        </div>

        {step === 1 && (
          <div className="flex flex-col gap-md">
            <h2 className="modal-title flex items-center gap-sm">
              Welcome to DareXAI <Sparkles style={{ color: 'var(--warning)' }} size={24} />
            </h2>
            <p className="modal-subtitle">
              We have successfully provisioned your multi-tenant workspace for **{tenantName || 'your business'}**.
            </p>
            <div className="card" style={{ padding: 'var(--space-md)' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Your business assistant uses context awareness to read opportunity files, contacts logs, and onboarding details before drafting follow-ups or answering operations questions.
              </p>
            </div>
            <button className="btn btn-primary btn-full" onClick={handleNext} style={{ marginTop: 'var(--space-md)' }}>
              Configure Assistant <ArrowRight size={16} />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-md">
            <h2 className="modal-title">Intelligent Capabilities</h2>
            <p className="modal-subtitle">Here is what your custom AI agent can automate out of the box:</p>

            <div className="flex flex-col gap-sm">
              <div className="flex gap-md items-center" style={{ padding: '10px 0' }}>
                <div className="kpi-icon purple" style={{ width: '36px', height: '36px', margin: 0, fontSize: '16px' }}>
                  <Bot size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Streaming Agent</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Speak naturally to execute business actions and review its reasoning.</p>
                </div>
              </div>

              <div className="flex gap-md items-center" style={{ padding: '10px 0' }}>
                <div className="kpi-icon green" style={{ width: '36px', height: '36px', margin: 0, fontSize: '16px' }}>
                  <Users size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600 }}>CRM Intelligence</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Search contacts, update opportunity statuses, and review AI suggestions.</p>
                </div>
              </div>

              <div className="flex gap-md items-center" style={{ padding: '10px 0' }}>
                <div className="kpi-icon blue" style={{ width: '36px', height: '36px', margin: 0, fontSize: '16px' }}>
                  <Workflow size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Automated Workflows</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Incoming leads are automatically qualified and nurtured via WhatsApp.</p>
                </div>
              </div>
            </div>

            <button className="btn btn-primary btn-full" onClick={handleNext} style={{ marginTop: 'var(--space-md)' }}>
              Continue <ArrowRight size={16} />
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-md items-center" style={{ textAlign: 'center' }}>
            <div className="login-logo-icon" style={{ margin: '0 0 var(--space-md)', width: '64px', height: '64px', borderRadius: '50%' }}>
              <Check size={28} />
            </div>
            <h2 className="modal-title">You are all set!</h2>
            <p className="modal-subtitle">
              Your platform is pre-loaded with mock B2B data representing your operations. Let's start exploring.
            </p>
            <button className="btn btn-primary btn-full" onClick={handleNext} style={{ marginTop: 'var(--space-md)' }}>
              Open Workspace
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
