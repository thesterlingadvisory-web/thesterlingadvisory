import React, { useEffect, useState } from 'react';
import { FileText, CheckCircle2, Plus, Minus } from 'lucide-react';

/**
 * Reusable checklist supporting plain strings and structured expandable items
 * for both Documents Required (`iconType="document"`) and Eligibility Criteria (`iconType="eligibility"`).
 * Resets expanded drawers whenever `resetKey` changes (e.g., constitution or jurisdiction change).
 */
export default function DocumentChecklist({ items = [], resetKey = '', iconType = 'document' }) {
  const [expandedMap, setExpandedMap] = useState({});

  useEffect(() => {
    setExpandedMap({});
  }, [resetKey]);

  const toggleItem = (key) => {
    setExpandedMap((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
      {items.map((rawItem, idx) => {
        const isString = typeof rawItem === 'string';
        const item = isString ? { name: rawItem.replace(/\*$/, '') } : rawItem;
        const itemKey = item.id || `${idx}-${item.name}`;
        const hasExpandable = Boolean(
          item.hasSubtypes ||
          (Array.isArray(item.subtypes) && item.subtypes.length > 0) ||
          (Array.isArray(item.groups) && item.groups.length > 0)
        );
        const isExpanded = Boolean(expandedMap[itemKey]);

        return (
          <div
            key={itemKey}
            style={{
              padding: '0.5rem 0',
              borderBottom: idx < items.length - 1 ? '1px solid #F3F4F6' : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: 1, minWidth: 0 }}>
                {iconType === 'eligibility' ? (
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#FBF5E8',
                      border: '1px solid rgba(199,154,69,0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '1px'
                    }}
                  >
                    <CheckCircle2 size={11} style={{ color: '#C79A45' }} />
                  </div>
                ) : (
                  <FileText
                    size={14}
                    style={{ color: hasExpandable ? '#C79A45' : '#9CA3AF', flexShrink: 0, marginTop: '4px' }}
                  />
                )}
                <span
                  style={{
                    fontSize: '0.9rem',
                    color: hasExpandable ? '#0B172A' : '#374151',
                    fontWeight: hasExpandable ? 600 : 400,
                    lineHeight: 1.55
                  }}
                >
                  {item.name}
                </span>
              </div>

              {hasExpandable && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleItem(itemKey)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: isExpanded ? '#92400E' : '#0B172A',
                    backgroundColor: isExpanded ? '#FEF3C7' : '#F3F4F6',
                    border: '1px solid',
                    borderColor: isExpanded ? '#FDE68A' : '#E5E7EB',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all 150ms'
                  }}
                >
                  {isExpanded ? (
                    <>
                      <Minus size={12} style={{ color: '#92400E' }} />
                      <span>− Details</span>
                    </>
                  ) : (
                    <>
                      <Plus size={12} style={{ color: '#C79A45' }} />
                      <span>Details</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {item.table && Array.isArray(item.table.rows) && (
              <div
                style={{
                  marginTop: '0.5rem',
                  marginLeft: iconType === 'eligibility' ? '30px' : '24px',
                  overflowX: 'auto',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  background: '#FFFFFF'
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#FAF9F6', borderBottom: '1px solid #E5E7EB' }}>
                      {item.table.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          style={{
                            padding: '0.45rem 0.65rem',
                            fontWeight: 700,
                            color: '#0B172A',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {item.table.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        style={{
                          borderBottom: rIdx < item.table.rows.length - 1 ? '1px solid #F3F4F6' : 'none'
                        }}
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            style={{
                              padding: '0.42rem 0.65rem',
                              color: cIdx === 0 ? '#0B172A' : '#374151',
                              fontWeight: cIdx === 0 ? 600 : 400,
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {item.table.note && (
                  <div
                    style={{
                      padding: '0.4rem 0.65rem',
                      background: '#FAF9F6',
                      borderTop: '1px solid #EFECE6',
                      fontSize: '0.75rem',
                      color: '#6B7280'
                    }}
                  >
                    {item.table.note}
                  </div>
                )}
              </div>
            )}

            {hasExpandable && isExpanded && (
              <div
                style={{
                  marginTop: '0.5rem',
                  marginLeft: '24px',
                  padding: '0.625rem 0.875rem',
                  background: '#FAF9F6',
                  border: '1px solid #EFECE6',
                  borderLeft: '3px solid #C79A45',
                  borderRadius: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}
              >
                {Array.isArray(item.groups) && item.groups.length > 0 ? (
                  item.groups.map((group, gIdx) => (
                    <div key={gIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span
                        style={{
                          fontSize: '0.725rem',
                          fontWeight: 700,
                          color: '#854D0E',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        {group.label}
                      </span>
                      {group.items.map((sub, sIdx) => (
                        <div key={sIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <span style={{ color: '#C79A45', fontSize: '0.8rem', lineHeight: '1.4' }}>•</span>
                          <span style={{ fontSize: '0.825rem', color: '#4B5563', lineHeight: 1.45 }}>{sub}</span>
                        </div>
                      ))}
                    </div>
                  ))
                ) : (
                  <>
                    <span
                      style={{
                        fontSize: '0.725rem',
                        fontWeight: 700,
                        color: '#854D0E',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        marginBottom: '2px'
                      }}
                    >
                      {item.hint || 'Any one of the following valid documents:'}
                    </span>
                    {(item.subtypes || []).map((sub, sIdx) => (
                      <div key={sIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: '#C79A45', fontSize: '0.8rem', lineHeight: '1.4' }}>•</span>
                        <span style={{ fontSize: '0.825rem', color: '#4B5563', lineHeight: 1.45 }}>{sub}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
