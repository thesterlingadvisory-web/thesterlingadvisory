import React, { useMemo, useState } from 'react';
import { Search, ExternalLink } from 'lucide-react';
import { searchRcmcAuthorities } from '../../data/rcmcAuthorities';

const QUICK_CATEGORIES = [
  'Engineering',
  'Pharma',
  'Chemicals',
  'Textiles',
  'Handicrafts',
  'Gems',
  'Leather',
  'Plastics',
  'Agriculture',
  'Marine',
  'Spices',
  'Software',
  'Services'
];

export default function RcmcCouncilFinder() {
  const [query, setQuery] = useState('');

  const matches = useMemo(() => searchRcmcAuthorities(query), [query]);

  return (
    <div style={{
      marginBottom: '1.75rem',
      background: '#FAF9F6',
      border: '1px solid #E5E7EB',
      borderRadius: '12px',
      padding: '1rem 1.125rem'
    }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B172A', margin: '0 0 0.35rem 0', fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em' }}>
        Export Promotion Council Finder
      </h2>
      <p style={{ fontSize: '0.825rem', color: '#475467', margin: '0 0 0.75rem 0', lineHeight: 1.5 }}>
        Search by product or export sector to identify candidate registering authorities.
      </p>

      <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
        <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6B7280', pointerEvents: 'none' }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search product or industry (e.g. pharmaceuticals, engineering, textiles, spices)..."
          aria-label="Search Export Promotion Council by product or industry"
          style={{
            width: '100%',
            padding: '0.6rem 0.875rem 0.6rem 2.25rem',
            fontSize: '0.875rem',
            color: '#0B172A',
            background: '#FFFFFF',
            border: '1.5px solid #D1D5DB',
            borderRadius: '8px',
            outline: 'none'
          }}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: query.trim() ? '0.875rem' : 0 }}>
        {QUICK_CATEGORIES.map((cat) => {
          const active = query.trim().toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setQuery(active ? '' : cat)}
              style={{
                padding: '0.28rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: '99px',
                border: '1px solid',
                borderColor: active ? '#C79A45' : '#E5E7EB',
                background: active ? '#FBF5E8' : '#FFFFFF',
                color: '#0B172A',
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {query.trim() && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {matches.length === 0 ? (
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '0.875rem 1rem', fontSize: '0.825rem', color: '#475467', lineHeight: 1.5 }}>
              No direct council match found for &ldquo;{query.trim()}&rdquo;. Please consult our team to confirm your primary export line and applicable Appendix 2T registering authority.
            </div>
          ) : (
            <>
              {matches.length > 1 && (
                <div style={{ fontSize: '0.78rem', color: '#854D0E', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: '6px', padding: '0.45rem 0.75rem' }}>
                  Multiple candidate authorities matched. Your main line of export determines the applicable council—consult our team to confirm jurisdiction.
                </div>
              )}
              {matches.slice(0, 6).map((auth) => (
                <div key={auth.id} style={{
                  background: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  padding: '0.75rem 0.875rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0B172A' }}>
                      {auth.abbr} — {auth.name}
                    </span>
                    <a href={auth.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', fontWeight: 600, color: '#9A7228', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      Official Website <ExternalLink size={11} />
                    </a>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#475467', lineHeight: 1.45 }}>
                    <strong style={{ color: '#374151' }}>Coverage:</strong> {auth.products}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#6B7280', lineHeight: 1.4 }}>
                    <strong style={{ color: '#374151' }}>Council Fee:</strong> {auth.feeNote}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
