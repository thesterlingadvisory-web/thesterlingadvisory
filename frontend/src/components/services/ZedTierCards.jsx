import React from 'react';
import { Award } from 'lucide-react';

const ZED_TIERS = [
  {
    name: 'Bronze',
    fee: '₹8,000',
    accent: '#92400E',
    badgeBg: '#FEF3C7',
    desc: 'Foundational workplace quality, 5S cleanliness & safety.',
    requirements: ['5 foundational parameters', 'Includes on-site assessment visit', 'Valid 3 years (18-month check)']
  },
  {
    name: 'Silver',
    fee: '₹32,000',
    accent: '#475569',
    badgeBg: '#F1F5F9',
    desc: 'Process control, maintenance, energy & environment systems.',
    requirements: ['14 operational parameters', 'Desktop + on-site assessment', 'Valid 3 years (2 surveillances)']
  },
  {
    name: 'Gold',
    fee: '₹72,000',
    accent: '#9A7228',
    badgeBg: '#FBF5E8',
    desc: 'Comprehensive supply chain, risk & zero-effect maturity.',
    requirements: ['20 comprehensive parameters', 'Desktop + on-site assessment', 'Valid 3 years (2 surveillances)']
  }
];

export default function ZedTierCards() {
  return (
    <div style={{ marginBottom: '1.75rem' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B172A', marginBottom: '0.875rem', fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
        ZED Certification Tiers
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.875rem', marginBottom: '0.875rem' }}>
        {ZED_TIERS.map((tier) => (
          <div key={tier.name} style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderTop: `3px solid ${tier.accent}`,
            borderRadius: '10px',
            padding: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0B172A', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Award size={14} style={{ color: tier.accent }} />
                {tier.name}
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: tier.accent, background: tier.badgeBg, padding: '2px 8px', borderRadius: '6px', fontFamily: 'var(--font-mono)' }}>
                {tier.fee}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#475467', lineHeight: 1.45, margin: '0 0 0.625rem 0' }}>{tier.desc}</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              {tier.requirements.map((req) => (
                <li key={req} style={{ fontSize: '0.78rem', color: '#374151', lineHeight: 1.4 }}>• {req}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div style={{
        background: '#FAF9F6',
        border: '1px solid #EFECE6',
        borderLeft: '3px solid #C79A45',
        borderRadius: '8px',
        padding: '0.75rem 1rem',
        fontSize: '0.825rem',
        color: '#374151',
        lineHeight: 1.5
      }}>
        <strong style={{ color: '#0B172A' }}>Government Subsidy Summary:</strong>{' '}
        Base fees above are inclusive of verification, assessment, certification, and taxes (effective 18 Sep 2024). Eligible MSMEs receive category subsidies of <strong>80% (Micro)</strong>, <strong>60% (Small)</strong>, and <strong>50% (Medium)</strong>, with <strong>100% subsidy for Women-owned MSMEs</strong>, subject to scheme terms. Sterling Advisory professional fees apply separately.
      </div>
    </div>
  );
}
