import React from 'react';
import { ExternalLink, ChevronDown, MapPin } from 'lucide-react';
import { indiaJurisdictions } from '../../data/regulatory/jurisdictions';

export default function JurisdictionSelector({
  sphere,
  onSphereChange,
  regionCode,
  onRegionChange,
  details
}) {
  return (
    <div style={{
      marginBottom: '1.75rem',
      background: '#FAF9F6',
      border: '1px solid #E5E7EB',
      borderRadius: '12px',
      padding: '1rem 1.125rem'
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '0.875rem',
        alignItems: 'end',
        marginBottom: '0.875rem'
      }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
            Applicable Government
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
            {[
              { id: 'state', label: 'State / UT Sphere' },
              { id: 'central', label: 'Central Sphere' }
            ].map((opt) => {
              const active = sphere === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSphereChange(opt.id)}
                  style={{
                    padding: '0.5rem 0.65rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    borderRadius: '8px',
                    border: '1.5px solid',
                    borderColor: active ? '#C79A45' : '#D1D5DB',
                    backgroundColor: active ? '#FBF5E8' : '#FFFFFF',
                    color: '#0B172A',
                    cursor: 'pointer',
                    transition: 'all 150ms ease'
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="jurisdiction-state-select" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
            State / Union Territory
          </label>
          <div style={{ position: 'relative' }}>
            <select
              id="jurisdiction-state-select"
              value={regionCode}
              onChange={(e) => onRegionChange(e.target.value)}
              disabled={sphere === 'central'}
              style={{
                width: '100%',
                padding: '0.52rem 2.25rem 0.52rem 0.75rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: sphere === 'central' ? '#9CA3AF' : '#0B172A',
                backgroundColor: sphere === 'central' ? '#F3F4F6' : '#FFFFFF',
                border: '1.5px solid #D1D5DB',
                borderRadius: '8px',
                outline: 'none',
                cursor: sphere === 'central' ? 'not-allowed' : 'pointer',
                appearance: 'none',
                WebkitAppearance: 'none'
              }}
            >
              {Object.entries(indiaJurisdictions).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
            <ChevronDown size={15} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6B7280' }} />
          </div>
        </div>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem',
        paddingTop: '0.75rem',
        borderTop: '1px solid #EFECE6',
        fontSize: '0.825rem',
        color: '#374151'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <MapPin size={13} style={{ color: '#C79A45', flexShrink: 0 }} />
          <span style={{ fontWeight: 600, color: '#0B172A' }}>Authority:</span>
          {details.authorityUrl ? (
            <a href={details.authorityUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0B172A', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              {details.authorityLabel} <ExternalLink size={11} />
            </a>
          ) : (
            <span>{details.authorityLabel}</span>
          )}
        </div>
        <div style={{ color: '#475467', lineHeight: 1.5 }}>
          <strong style={{ color: '#0B172A' }}>Statutory Fee Note:</strong> {details.feeNote}
        </div>
      </div>
    </div>
  );
}
