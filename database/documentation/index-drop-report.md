# PitchSide Index Drop Report

- **Total custom application indexes created:** 16 (excluding MongoDB's mandatory `_id` indexes)
- **Total custom indexes retained:** 16
- **Total indexes dropped:** 0

## Retention Justification
All 16 custom indexes were intentionally designed using the Equality-Sort-Range (ESR) guideline and directly support distinct application queries without prefix overlap:
1. No standalone `{ tournamentId: 1 }` index was created because `{ tournamentId: 1, status: 1, scheduledAt: 1 }` already covers `tournamentId`-only queries via left-prefix matching.
2. Each compound index serves an active feature (authentication, roster lookup, conflict detection, official assignments, or sponsor ranking).
3. MongoDB's mandatory `_id` indexes are never dropped.
