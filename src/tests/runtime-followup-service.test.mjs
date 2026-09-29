import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadTypeScript } from './helpers/load-typescript.mjs';

const ApiError = class ApiError extends Error { constructor(message, status, code) { super(message); this.status = status; this.code = code; } };
let findFollowUpById = async () => followUp; let updateFollowUpStatus = async () => ({ count: 0 }); let listPendingFollowUpsForLead = async () => []; let updateLeadNextFollowUp = async () => {}; let activities = 0;
const transactionDb = { $transaction: async (fn) => fn({}) };
const repo = { createFollowUp: async () => followUp, findFollowUpById: (...args) => findFollowUpById(...args), updateFollowUpStatus: (...args) => updateFollowUpStatus(...args), listPendingFollowUpsForLead: (...args) => listPendingFollowUpsForLead(...args) };
const mod = await loadTypeScript('src/services/followUpService.ts', {
  root: path.resolve('.'),
  stubs: {
    '@/lib/db': { db: transactionDb }, '@/lib/auth/permissions': { canEditLead: () => true, canManageFollowUp: () => true, canReassignLead: () => true }, '@/lib/http/api-error': { ApiError },
    '@/repositories/activityRepository': { createActivityLog: async () => { activities++; } },
    '@/repositories/followUpRepository': repo, '@/repositories/leadRepository': { updateLeadNextFollowUp: (...args) => updateLeadNextFollowUp(...args), findLeadById: async () => followUp.lead }, '@/repositories/userRepository': { findUserById: async () => ({ id: 'rep1', isActive: true }) },
  },
});
const followUp = { id: 'fu1', leadId: 'lead1', ownerId: 'rep1', status: 'PENDING', lead: { id: 'lead1', ownerId: 'rep1', companyName: 'Acme' }, owner: { id: 'rep1', name: 'Rep', role: 'REP' } };
const user = { id: 'rep1', name: 'Rep', role: 'REP' };

test('service maps conditional miss to conflict before sync or activity', async () => {
  activities = 0; let syncs = 0; findFollowUpById = async () => followUp; updateFollowUpStatus = async () => ({ count: 0 }); listPendingFollowUpsForLead = async () => { syncs++; return []; }; updateLeadNextFollowUp = async () => { syncs++; };
  const db = { $transaction: async (fn) => fn({}) }; const service = mod;
  await assert.rejects(() => service.changeFollowUpStatus(user, 'fu1', 'COMPLETED'), (error) => error.code === 'FOLLOW_UP_STATUS_CONFLICT');
  assert.equal(activities, 0); assert.equal(syncs, 0);
});

test('service successful transition syncs, audits, and returns updated row', async () => {
  activities = 0; let syncs = 0; let changed = false;
  findFollowUpById = async () => ({ ...followUp, status: changed ? 'COMPLETED' : 'PENDING' });
  updateFollowUpStatus = async (_tx, id, expected, next, completedAt) => {
    assert.equal(id, 'fu1'); assert.equal(expected, 'PENDING'); assert.equal(next, 'COMPLETED');
    assert.equal(Number.isFinite(completedAt.getTime()), true);
    changed = true; return { count: 1 };
  };
  listPendingFollowUpsForLead = async () => { syncs++; return []; }; updateLeadNextFollowUp = async () => { syncs++; };
  const result = await mod.changeFollowUpStatus(user, 'fu1', 'COMPLETED');
  assert.equal(result.id, 'fu1'); assert.equal(result.status, 'COMPLETED');
  assert.equal(result.owner.id, 'rep1'); assert.equal(Object.hasOwn(result, 'lead'), false);
  assert.equal(activities, 1); assert.equal(syncs, 2);
});
