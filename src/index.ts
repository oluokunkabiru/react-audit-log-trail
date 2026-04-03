// Hooks
export { useAuditTrail } from './hooks/useAuditTrail';
export { useAuditDiff }  from './hooks/useAuditDiff';

// Components
export { AuditTimeline }   from './components/AuditTimeline';
export { AuditDiffViewer } from './components/AuditDiffViewer';

// Utils
export { formatDiff, expandDiff }                       from './utils/formatDiff';
export {
  formatAuditDate,
  formatAuditEvent,
  formatFieldValue,
  formatModelType,
  auditEventIntent,
  actorInitials,
  buildAuditQueryString,
} from './utils/formatters';

// Types
export type {
  AuditLogEntry,
  AuditActor,
  AuditEvent,
  DiffLine,
  DiffLineType,
  PaginationMeta,
  PaginatedResponse,
  UseAuditTrailOptions,
  UseAuditTrailReturn,
  UseAuditDiffOptions,
  UseAuditDiffReturn,
  AuditTimelineProps,
  AuditDiffViewerProps,
  AuditEntryProps,
} from './types';
