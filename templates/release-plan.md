# OF Release / Change CR-02 — учебный пример v2
Baseline v1 allows PAID cancel only; CR-02 proposes NEW cancel without refund. This is a separate change, not already agreed baseline.
## Impact
FR-01/BRULE/state/sequence/API/AC and client status mapping. Agree response 200 vs unified 202. Legacy CANCELED mapping to CANCELLED only upon confirmed semantics.
## Migration
Expand schema/read adapter; mapping CANCELED→CANCELLED; preserve raw legacy source if audit needed; idempotent backfill by ID/version, reject unknown; compare keys/count/status and currency amounts; no-go mismatch. Verify old/new clients and rollback data compatibility.
## Release
Review rules, contract, access, version, dependency readiness, contract/integration/E2E/load/IB/UAT; flag/canary 5% after rehearsal. Safe smoke in test/specified production context. Measure 409/pending/lag/duplicate/refund reconciliation. Owner approves thresholds and go/no-go.
## Recovery
Stop rollout on integrity mismatch/critical access/error SLO breach. Rollback traffic/version only if schema compatible; completed refund cannot be undone by code rollback. Reconcile/forward fix with owner. No blind resend.
## Sign-off
Business owner confirms change and UAT; architecture/Payment/Delivery contract; QA test evidence; ops runbook. All numeric targets illustrative until agreed.
