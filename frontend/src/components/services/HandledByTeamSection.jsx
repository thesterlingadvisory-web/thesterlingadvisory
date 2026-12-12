import React from 'react';
import { ShieldCheck, CheckCircle } from 'lucide-react';

const UNIVERSAL_HANDLED_BY_TEAM_ITEMS = [
  'Eligibility & Documentation Review',
  'Application Preparation & Filing',
  'Compliance & Procedural Assistance',
  'Post-Registration Support & Services',
];

const ADVISORY_ONLY_HANDLED_BY_TEAM_ITEMS = [
  'Eligibility & Documentation Review',
  'Scope & Strategy Preparation',
  'Compliance & Procedural Assistance',
  'Ongoing Advisory & Support',
];

export default function HandledByTeamSection({ supportsFiling = true }) {
  const items = supportsFiling
    ? UNIVERSAL_HANDLED_BY_TEAM_ITEMS
    : ADVISORY_ONLY_HANDLED_BY_TEAM_ITEMS;

  return (
    <div
      style={{
        marginBottom: '1.5rem',
        background: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '1.25rem',
        boxShadow: '0 2px 8px rgba(16,24,40,0.04)',
      }}
    >
      <h2
        style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: '#0B172A',
          marginBottom: '0.875rem',
          fontFamily: 'var(--font-heading)',
          letterSpacing: '-0.01em',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <ShieldCheck size={16} style={{ color: '#C79A45' }} />
        Handled by Our Team
      </h2>

      <div
        className="sd-handled-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '0.625rem',
          width: '100%',
        }}
      >
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '0.75rem 0.875rem',
              background: '#FAFAFA',
              borderRadius: '8px',
              height: '100%',
              boxSizing: 'border-box',
            }}
          >
            <CheckCircle
              size={13}
              style={{ color: '#C79A45', flexShrink: 0, marginTop: '3px' }}
            />
            <span
              style={{
                fontSize: '0.85rem',
                color: '#374151',
                fontWeight: 500,
                lineHeight: 1.45,
              }}
            >
              {item}
            </span>
          </div>
        ))}
      </div>

      <p
        style={{
          margin: '0.75rem 0 0',
          fontSize: '0.75rem',
          color: '#6B7280',
          lineHeight: 1.45,
        }}
      >
        Post-registration support and ongoing services are subject to the agreed scope of engagement.
      </p>
    </div>
  );
}
