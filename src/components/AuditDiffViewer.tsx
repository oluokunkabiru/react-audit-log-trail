import React from 'react';
import type { AuditDiffViewerProps, DiffLine } from '../types';
import { useAuditDiff } from '../hooks/useAuditDiff';
import { expandDiff } from '../utils/formatDiff';
import { formatFieldValue } from '../utils/formatters';

/**
 * Headless diff viewer. Shows field-level before/after changes.
 * Provide renderLine for full control over markup.
 *
 * Usage:
 *   <AuditDiffViewer
 *     entry={entry}
 *     renderLine={(line) => (
 *       <div className={line.type === 'added' ? 'bg-green-50' : 'bg-red-50'}>
 *         <span>{line.field}</span>
 *         <span>{line.type === 'added' ? line.newValue : line.oldValue}</span>
 *       </div>
 *     )}
 *   />
 */
export function AuditDiffViewer({
  entry,
  renderLine,
  className,
  showUnchanged = false,
}: AuditDiffViewerProps) {
  const lines = expandDiff(entry, showUnchanged);

  if (lines.length === 0) {
    return (
      <div className={className} data-audit-diff>
        <span data-audit-diff-empty>No field changes recorded.</span>
      </div>
    );
  }

  return (
    <div className={className} data-audit-diff>
      {lines.map((line, index) =>
        renderLine ? (
          <React.Fragment key={`${line.field}-${line.type}-${index}`}>
            {renderLine(line, index)}
          </React.Fragment>
        ) : (
          <DefaultDiffLine key={`${line.field}-${line.type}-${index}`} line={line} />
        )
      )}
    </div>
  );
}

// ─── Minimal unstyled default ─────────────────────────────────────────────────

function DefaultDiffLine({ line }: { line: DiffLine }) {
  const isAdded   = line.type === 'added';
  const isRemoved = line.type === 'removed';

  const prefix  = isAdded ? '+' : isRemoved ? '-' : ' ';
  const value   = isAdded ? line.newValue : line.oldValue;
  const bgColor = isAdded ? '#f0fff4' : isRemoved ? '#fff0f0' : 'transparent';
  const color   = isAdded ? '#276749' : isRemoved ? '#9b2c2c' : '#555';

  return (
    <div
      data-audit-diff-line
      data-type={line.type}
      style={{
        display: 'flex',
        gap: 12,
        padding: '3px 8px',
        fontFamily: 'monospace',
        fontSize: 13,
        background: bgColor,
        color,
      }}
    >
      <span style={{ width: 12, flexShrink: 0 }}>{prefix}</span>
      <span style={{ minWidth: 120, flexShrink: 0, fontWeight: 600 }}>{line.field}</span>
      <span style={{ wordBreak: 'break-all' }}>{formatFieldValue(value)}</span>
    </div>
  );
}
