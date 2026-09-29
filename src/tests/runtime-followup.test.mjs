import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadTypeScript } from './helpers/load-typescript.mjs';
const mod = await loadTypeScript('src/repositories/followUpRepository.ts', { root: path.resolve('.'), stubs: { '@prisma/client': { Prisma: {} } } });
test('follow-up status update requires pending in the database predicate', async () => {
  const updateMany = async (args) => { assert.equal(JSON.stringify(args.where), JSON.stringify({ id: 'fu1', status: 'PENDING' })); return { count: 0 }; };
  const result = await mod.updateFollowUpStatus({ followUp: { updateMany } }, 'fu1', 'PENDING', 'COMPLETED', new Date('2026-09-21T20:00:00Z'));
  assert.equal(result.count, 0);
});
