// src/hooks/useAuditTrail.ts
import { useState, useEffect, useCallback, useRef } from "react";

// src/utils/formatters.ts
function formatAuditDate(isoString) {
  const date = new Date(isoString);
  const now = /* @__PURE__ */ new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1e3);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHrs = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);
  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(void 0, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}
function formatAuditEvent(event) {
  const labels = {
    created: "Created",
    updated: "Updated",
    deleted: "Deleted",
    restored: "Restored"
  };
  return labels[event] ?? event.charAt(0).toUpperCase() + event.slice(1);
}
function auditEventIntent(event) {
  switch (event) {
    case "created":
      return "success";
    case "updated":
      return "warning";
    case "deleted":
      return "danger";
    case "restored":
      return "info";
    default:
      return "info";
  }
}
function formatModelType(auditableType) {
  const parts = auditableType.replace(/\\\\/g, "\\").split("\\");
  return parts[parts.length - 1] ?? auditableType;
}
function formatFieldValue(value) {
  if (value === null || value === void 0) return "\u2014";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  const str = String(value);
  return str.length > 120 ? str.slice(0, 120) + "\u2026" : str;
}
function buildAuditQueryString(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== void 0 && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
function actorInitials(name) {
  return name.split(" ").slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

// src/hooks/useAuditTrail.ts
async function defaultFetcher(url, headers) {
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`Audit API error: ${response.status} ${response.statusText}`);
  }
  return response.json();
}
var DEFAULT_HEADERS = {};
function useAuditTrail(options) {
  const {
    endpoint,
    modelType,
    modelId,
    event,
    actorId,
    from,
    to,
    perPage = 20,
    headers = DEFAULT_HEADERS,
    fetcher = defaultFetcher
  } = options;
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const abortRef = useRef(null);
  const fetch_ = useCallback(async (currentPage) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    setLoading(true);
    setError(null);
    const qs = buildAuditQueryString({
      model_type: modelType,
      model_id: modelId,
      event,
      actor_id: actorId,
      from,
      to,
      per_page: perPage,
      page: currentPage
    });
    try {
      const data = await fetcher(`${endpoint}${qs}`, headers);
      setLogs(data.data);
      setMeta(data.meta);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Unknown error fetching audit logs");
    } finally {
      setLoading(false);
    }
  }, [endpoint, modelType, modelId, event, actorId, from, to, perPage, headers, fetcher]);
  useEffect(() => {
    fetch_(page);
    return () => abortRef.current?.abort();
  }, [fetch_, page]);
  const refresh = useCallback(() => fetch_(page), [fetch_, page]);
  const hasNextPage = meta ? page < meta.last_page : false;
  const hasPrevPage = page > 1;
  const nextPage = useCallback(() => {
    if (hasNextPage) setPage((p) => p + 1);
  }, [hasNextPage]);
  const prevPage = useCallback(() => {
    if (hasPrevPage) setPage((p) => p - 1);
  }, [hasPrevPage]);
  return {
    logs,
    meta,
    loading,
    error,
    page,
    setPage,
    refresh,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage
  };
}

// src/hooks/useAuditDiff.ts
import { useMemo } from "react";

// src/utils/formatDiff.ts
function formatDiff(entry) {
  const before = entry.before ?? {};
  const after = entry.after ?? {};
  const allFields = Array.from(
    /* @__PURE__ */ new Set([...Object.keys(before), ...Object.keys(after)])
  );
  const lines = [];
  for (const field of allFields) {
    const oldValue = before[field];
    const newValue = after[field];
    const inBefore = field in before;
    const inAfter = field in after;
    if (!inBefore && inAfter) {
      lines.push({ field, type: "added", oldValue: void 0, newValue });
    } else if (inBefore && !inAfter) {
      lines.push({ field, type: "removed", oldValue, newValue: void 0 });
    } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      lines.push({ field, type: "removed", oldValue, newValue });
      lines.push({ field, type: "added", oldValue, newValue });
    } else {
      lines.push({ field, type: "unchanged", oldValue, newValue });
    }
  }
  return lines;
}
function expandDiff(entry, showUnchanged = false) {
  const before = entry.before ?? {};
  const after = entry.after ?? {};
  const allFields = Array.from(
    /* @__PURE__ */ new Set([...Object.keys(before), ...Object.keys(after)])
  );
  const lines = [];
  for (const field of allFields) {
    const oldValue = before[field];
    const newValue = after[field];
    const inBefore = field in before;
    const inAfter = field in after;
    if (!inBefore && inAfter) {
      lines.push({ field, type: "added", oldValue: void 0, newValue });
    } else if (inBefore && !inAfter) {
      lines.push({ field, type: "removed", oldValue, newValue: void 0 });
    } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      lines.push({ field, type: "removed", oldValue, newValue });
      lines.push({ field, type: "added", oldValue, newValue });
    } else if (showUnchanged) {
      lines.push({ field, type: "unchanged", oldValue, newValue });
    }
  }
  return lines;
}

// src/hooks/useAuditDiff.ts
function useAuditDiff({ entry }) {
  const lines = useMemo(() => {
    if (!entry) return [];
    return formatDiff(entry);
  }, [entry]);
  const hasChanges = lines.some((l) => l.type !== "unchanged");
  const addedCount = lines.filter((l) => l.type === "added").length;
  const removedCount = lines.filter((l) => l.type === "removed").length;
  const changedFields = Array.from(
    new Set(
      lines.filter((l) => l.type !== "unchanged").map((l) => l.field)
    )
  );
  return { lines, hasChanges, addedCount, removedCount, changedFields };
}

// src/components/AuditTimeline.tsx
import React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function AuditTimeline({
  logs,
  loading = false,
  error = null,
  renderEntry,
  renderEmpty,
  renderLoading,
  renderError,
  className
}) {
  if (loading && logs.length === 0) {
    return /* @__PURE__ */ jsx("div", { className, "data-audit-timeline": true, children: renderLoading ? renderLoading() : /* @__PURE__ */ jsx(DefaultLoading, {}) });
  }
  if (error) {
    return /* @__PURE__ */ jsx("div", { className, "data-audit-timeline": true, children: renderError ? renderError(error) : /* @__PURE__ */ jsx(DefaultError, { message: error }) });
  }
  if (logs.length === 0) {
    return /* @__PURE__ */ jsx("div", { className, "data-audit-timeline": true, children: renderEmpty ? renderEmpty() : /* @__PURE__ */ jsx(DefaultEmpty, {}) });
  }
  return /* @__PURE__ */ jsx("div", { className, "data-audit-timeline": true, children: logs.map(
    (entry, index) => renderEntry ? /* @__PURE__ */ jsx(React.Fragment, { children: renderEntry(entry, index) }, entry.id) : /* @__PURE__ */ jsx(DefaultEntry, { entry }, entry.id)
  ) });
}
function DefaultEntry({ entry }) {
  return /* @__PURE__ */ jsxs("div", { "data-audit-entry": true, style: { padding: "8px 0", borderBottom: "1px solid #eee" }, children: [
    /* @__PURE__ */ jsx("span", { "data-audit-event": true, style: { fontWeight: 600, marginRight: 8 }, children: entry.event }),
    /* @__PURE__ */ jsxs("span", { "data-audit-model": true, children: [
      entry.auditable_type,
      " #",
      entry.auditable_id
    ] }),
    /* @__PURE__ */ jsx("span", { "data-audit-time": true, style: { marginLeft: 8, color: "#888", fontSize: 12 }, children: new Date(entry.created_at).toLocaleString() })
  ] });
}
function DefaultLoading() {
  return /* @__PURE__ */ jsx("div", { "data-audit-loading": true, children: "Loading audit logs\u2026" });
}
function DefaultEmpty() {
  return /* @__PURE__ */ jsx("div", { "data-audit-empty": true, children: "No audit logs found." });
}
function DefaultError({ message }) {
  return /* @__PURE__ */ jsxs("div", { "data-audit-error": true, style: { color: "red" }, children: [
    "Error: ",
    message
  ] });
}

// src/components/AuditDiffViewer.tsx
import React2 from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function AuditDiffViewer({
  entry,
  renderLine,
  className,
  showUnchanged = false
}) {
  const lines = expandDiff(entry, showUnchanged);
  if (lines.length === 0) {
    return /* @__PURE__ */ jsx2("div", { className, "data-audit-diff": true, children: /* @__PURE__ */ jsx2("span", { "data-audit-diff-empty": true, children: "No field changes recorded." }) });
  }
  return /* @__PURE__ */ jsx2("div", { className, "data-audit-diff": true, children: lines.map(
    (line, index) => renderLine ? /* @__PURE__ */ jsx2(React2.Fragment, { children: renderLine(line, index) }, `${line.field}-${line.type}-${index}`) : /* @__PURE__ */ jsx2(DefaultDiffLine, { line }, `${line.field}-${line.type}-${index}`)
  ) });
}
function DefaultDiffLine({ line }) {
  const isAdded = line.type === "added";
  const isRemoved = line.type === "removed";
  const prefix = isAdded ? "+" : isRemoved ? "-" : " ";
  const value = isAdded ? line.newValue : line.oldValue;
  const bgColor = isAdded ? "#f0fff4" : isRemoved ? "#fff0f0" : "transparent";
  const color = isAdded ? "#276749" : isRemoved ? "#9b2c2c" : "#555";
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      "data-audit-diff-line": true,
      "data-type": line.type,
      style: {
        display: "flex",
        gap: 12,
        padding: "3px 8px",
        fontFamily: "monospace",
        fontSize: 13,
        background: bgColor,
        color
      },
      children: [
        /* @__PURE__ */ jsx2("span", { style: { width: 12, flexShrink: 0 }, children: prefix }),
        /* @__PURE__ */ jsx2("span", { style: { minWidth: 120, flexShrink: 0, fontWeight: 600 }, children: line.field }),
        /* @__PURE__ */ jsx2("span", { style: { wordBreak: "break-all" }, children: formatFieldValue(value) })
      ]
    }
  );
}
export {
  AuditDiffViewer,
  AuditTimeline,
  actorInitials,
  auditEventIntent,
  buildAuditQueryString,
  expandDiff,
  formatAuditDate,
  formatAuditEvent,
  formatDiff,
  formatFieldValue,
  formatModelType,
  useAuditDiff,
  useAuditTrail
};
