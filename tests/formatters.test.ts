import { describe, it, expect } from 'vitest';
import {
  formatAuditDate,
  formatAuditEvent,
  formatModelType,
  formatFieldValue,
  actorInitials,
} from '../src/utils/formatters';

describe('formatters', () => {
  describe('formatAuditDate', () => {
    it('formats recent dates as relative', () => {
      const now = new Date().toISOString();
      expect(formatAuditDate(now)).toBe('just now');
    });

    it('formats minutes ago', () => {
      const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      expect(formatAuditDate(fiveMinsAgo)).toBe('5m ago');
    });

    it('formats hours ago', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
      expect(formatAuditDate(twoHoursAgo)).toBe('2h ago');
    });

    it('formats days ago', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
      expect(formatAuditDate(threeDaysAgo)).toBe('3d ago');
    });
  });

  describe('formatAuditEvent', () => {
    it('formats common events', () => {
      expect(formatAuditEvent('created')).toBe('Created');
      expect(formatAuditEvent('updated')).toBe('Updated');
      expect(formatAuditEvent('deleted')).toBe('Deleted');
    });

    it('capitalizes unknown events', () => {
      expect(formatAuditEvent('published')).toBe('Published');
    });
  });

  describe('formatModelType', () => {
    it('strips namespaces', () => {
      expect(formatModelType('App\\Models\\User')).toBe('User');
      expect(formatModelType('User')).toBe('User');
    });
  });

  describe('formatFieldValue', () => {
    it('handles null and undefined', () => {
      expect(formatFieldValue(null)).toBe('—');
      expect(formatFieldValue(undefined)).toBe('—');
    });

    it('handles booleans', () => {
      expect(formatFieldValue(true)).toBe('true');
      expect(formatFieldValue(false)).toBe('false');
    });

    it('handles objects', () => {
      const obj = { name: 'test' };
      expect(formatFieldValue(obj)).toBe(JSON.stringify(obj, null, 2));
    });

    it('truncates long strings', () => {
      const longStr = 'a'.repeat(150);
      expect(formatFieldValue(longStr)).toHaveLength(121);
      expect(formatFieldValue(longStr)).toMatch(/…$/);
    });
  });

  describe('actorInitials', () => {
    it('extracts initials', () => {
      expect(actorInitials('Alice Smith')).toBe('AS');
      expect(actorInitials('Bob')).toBe('B');
      expect(actorInitials('Charlie David E')).toBe('CD');
    });
  });
});
