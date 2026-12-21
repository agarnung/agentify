import test from 'node:test';
import assert from 'node:assert/strict';
import { createRegistry } from '../src/core/actions.js';

const actions = [
  {
    name: 'read',
    description: 'lee',
    effect: 'read',
    parameters: { type: 'object' },
    run: async () => ({ ok: true }),
  },
  {
    name: 'send',
    description: 'envía',
    effect: 'irreversible',
    parameters: { type: 'object' },
    run: async () => ({ ok: true }),
  },
];

test('ejecuta una acción de lectura', async () => {
  const registry = createRegistry(actions);
  assert.deepEqual(await registry.run('read', {}), { ok: true });
});

test('pide confirmación en irreversible', async () => {
  const registry = createRegistry(actions);
  await assert.rejects(() => registry.run('send', {}, { confirm: async () => false }));
});

test('rechaza acciones duplicadas', () => {
  assert.throws(() => createRegistry([actions[0], actions[0]]));
});

test('rechaza efectos no válidos', () => {
  assert.throws(() => createRegistry([{ ...actions[0], name: 'x', effect: 'otro' }]));
});
