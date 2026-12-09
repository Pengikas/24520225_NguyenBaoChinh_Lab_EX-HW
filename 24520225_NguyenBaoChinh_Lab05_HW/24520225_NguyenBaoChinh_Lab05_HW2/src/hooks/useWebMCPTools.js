import { useCallback, useEffect, useState } from 'react';
import { EVIDENCE_TELEMETRY, BAN_TIMELINE_RECORDS } from '../data/evidenceData.js';
import {
  queryEvidenceSchema,
  compareTimelineSchema,
  draftAppealSchema,
  WEBMCP_JSON_SCHEMAS,
} from '../webmcp/schemas.js';

export function useWebMCPTools({ requestInAppConsent }) {
  const [webMcpSupported] = useState(
    () => typeof navigator !== 'undefined' && 'modelContext' in navigator
  );
  const [registeredTools, setRegisteredTools] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [auditLog, setAuditLog] = useState([]);

  const logAudit = useCallback((entry) => {
    setAuditLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toLocaleTimeString(),
        ...entry,
      },
      ...prev,
    ]);
  }, []);

  // Tool 1: queryEvidenceTelemetry [readOnlyHint: true]
  const executeQueryEvidence = useCallback(
    async (rawInput = {}) => {
      const parsed = queryEvidenceSchema.safeParse(rawInput);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0].message };
      }
      const { player, caseCode } = parsed.data;
      const items = EVIDENCE_TELEMETRY.filter((item) => {
        const okPlayer = player === 'ALL' || item.player === player;
        const okCode = !caseCode || item.caseCode === caseCode;
        return okPlayer && okCode;
      });
      logAudit({ tool: 'queryEvidenceTelemetry', mode: 'READ_ONLY', status: 'OK', detail: `${items.length} clip(s)` });
      return { ok: true, count: items.length, telemetry: items };
    },
    [logAudit]
  );

  // Tool 2: compareBanTimeline [readOnlyHint: true]
  const executeCompareTimeline = useCallback(
    async (rawInput = {}) => {
      const parsed = compareTimelineSchema.safeParse(rawInput);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0].message };
      }
      const { player, maxDeltaMs } = parsed.data;
      const comparisons = BAN_TIMELINE_RECORDS.filter(
        (rec) => player === 'ALL' || rec.player === player
      ).map((rec) => ({
        ...rec,
        withinTolerance: rec.deltaMs <= maxDeltaMs,
      }));
      logAudit({ tool: 'compareBanTimeline', mode: 'READ_ONLY', status: 'OK', detail: `${comparisons.length} log(s)` });
      return { ok: true, maxDeltaMs, comparisons };
    },
    [logAudit]
  );

  // Tool 3: draftCommunityAppeal [readOnlyHint: false] — Zod validation + Human-in-the-Loop Consent Gate
  const executeDraftAppeal = useCallback(
    async (rawInput = {}, client) => {
      const parsed = draftAppealSchema.safeParse(rawInput);
      if (!parsed.success) {
        const msg = parsed.error.issues.map((i) => i.message).join('; ');
        logAudit({ tool: 'draftCommunityAppeal', mode: 'WRITE_BLOCKED', status: 'REJECTED', detail: msg });
        return { ok: false, error: msg };
      }

      const payload = parsed.data;

      // Human-in-the-Loop Consent Gate: BẮT BUỘC gọi client.requestUserInteraction()
      const approved =
        client && typeof client.requestUserInteraction === 'function'
          ? await client.requestUserInteraction(() => requestInAppConsent(payload))
          : await requestInAppConsent(payload);

      if (!approved) {
        logAudit({
          tool: 'draftCommunityAppeal',
          mode: 'WRITE_DENIED',
          status: 'CANCELLED_BY_HUMAN',
          detail: `User denied appeal draft for ${payload.caseCode}`,
        });
        return { ok: false, cancelled: true, message: 'Human operator denied write action.' };
      }

      const created = {
        id: `APL-${Date.now().toString().slice(-5)}`,
        ...payload,
        createdAt: new Date().toISOString(),
        consentVerified: true,
      };

      setAppeals((prev) => [created, ...prev]);
      logAudit({
        tool: 'draftCommunityAppeal',
        mode: 'WRITE_COMMITTED',
        status: 'APPROVED_BY_HUMAN',
        detail: `Committed ${created.id} for ${created.player} (${created.caseCode})`,
      });
      return { ok: true, appeal: created };
    },
    [logAudit, requestInAppConsent]
  );

  // Clean Lifecycle: register in useEffect, unregisterTool() on unmount; guard with 'modelContext' in navigator
  useEffect(() => {
    const toolNames = [
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ];

    if (!('modelContext' in navigator)) {
      setRegisteredTools(toolNames.map((name) => ({ name, mode: 'FALLBACK_COPILOT' })));
      return undefined;
    }

    const mc = navigator.modelContext;
    const definitions = [
      {
        name: 'queryEvidenceTelemetry',
        description: 'Returns fps stability, vertical weapon recoil, and desync telemetry metrics.',
        annotations: { readOnlyHint: true },
        inputSchema: WEBMCP_JSON_SCHEMAS.queryEvidenceTelemetry,
        execute: (input) => executeQueryEvidence(input),
      },
      {
        name: 'compareBanTimeline',
        description: 'Compares official Sept 23, 2026 server ban log timestamps against 60fps handcam POV proof.',
        annotations: { readOnlyHint: true },
        inputSchema: WEBMCP_JSON_SCHEMAS.compareBanTimeline,
        execute: (input) => executeCompareTimeline(input),
      },
      {
        name: 'draftCommunityAppeal',
        description: 'Drafts and commits a community appeal after Zod validation and Human-in-the-Loop confirmation.',
        annotations: { readOnlyHint: false },
        inputSchema: WEBMCP_JSON_SCHEMAS.draftCommunityAppeal,
        execute: (input, client) => executeDraftAppeal(input, client),
      },
    ];

    definitions.forEach((tool) => mc.registerTool(tool));
    setRegisteredTools(toolNames.map((name) => ({ name, mode: 'NATIVE_WEBMCP' })));

    return () => {
      toolNames.forEach((name) => {
        if (typeof mc.unregisterTool === 'function') {
          mc.unregisterTool(name);
        }
      });
    };
  }, [executeQueryEvidence, executeCompareTimeline, executeDraftAppeal]);

  return {
    webMcpSupported,
    registeredTools,
    appeals,
    auditLog,
    executeQueryEvidence,
    executeCompareTimeline,
    executeDraftAppeal,
  };
}
