# Verification record

The verification files are [`followUpRepository.ts`](../src/repositories/followUpRepository.ts), [`followUpService.ts`](../src/services/followUpService.ts), and [`follow-up-status-conflict.test.ts`](../src/tests/follow-up-status-conflict.test.ts). Their exact originals are [`followUpRepository.ts.before`](snapshots/src-repositories-followUpRepository.ts.before), [`followUpService.ts.before`](snapshots/src-services-followUpService.ts.before), and the prior test snapshot. The focused command is recorded in `checks/6e522cf7fdc9/results-crud-b01.json`; its result must distinguish an executed pass from a blocked dependency install. Astra can add a live two-writer test without changing the staged contract.

The staged ww48 implementation changes `followUpRepository.updateFollowUpStatus` and its service caller. Original files are preserved under `astraupskill/snapshots`. The repository now performs a conditional `updateMany` requiring `status: PENDING`; the service maps count zero to `FOLLOW_UP_STATUS_CONFLICT`, keeps summary and activity writes after the check, and re-reads the successful record. A focused production repository test asserts the exact predicate with a deterministic completion date.

Run from this project root:

```text
npm test -- --run src/tests/follow-up-status-conflict.test.ts
```

The executed portable checks are [`runtime-followup.test.mjs`](../src/tests/runtime-followup.test.mjs) and [`runtime-followup-service.test.mjs`](../src/tests/runtime-followup-service.test.mjs), run with Node VM modules and the project-local [`load-typescript.mjs`](../src/tests/helpers/load-typescript.mjs). They passed 3/3: the repository requires `PENDING`, a stale service update returns `FOLLOW_UP_STATUS_CONFLICT` before summary/activity writes, and a successful update syncs and audits while preserving the prior response shape without leaking the nested lead relation. The success fixture asserts the expected pending status argument and completion timestamp. The standard Vitest command remains unrun because isolated dependency installation was unavailable. These tests use explicit repository/database contracts and do not prove two live PostgreSQL transactions race correctly. Astra should add a configured integration race test and inspect the response re-read and parent summary. The JSON result preserves the unrun Vitest command while documenting the three executed VM cases and the local helper copied into the staged project. That separation gives Astra a clear next step: run the native suite when dependencies are available, then compare its result with the already observed repository and service traces.

## Astra execution evidence

Astra independently ran the focused production-source suite: 3 tests passed, zero failed and zero skipped. Read the [captured output](evidence/astra-crud-b01-services.log) and [exact command and limits](evidence/results.json). Earlier check records remain preserved in the workspace.
