import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/bm25.js';
import { createRegistry } from '../src/core/actions.js';
import { runAgent } from '../src/core/agent.js';

const documents = [
  {
    id: 'a',
    title: 'web-riddler',
    text: 'juego de acertijos diarios',
    url: 'https://example.com/a',
  },
];

const actions = [
  {
    name: 'open_project',
    description: 'abre un proyecto',
    effect: 'read',
    parameters: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
    },
    run: async ({ id }) => ({ ok: true, id }),
  },
];

test('responde y ejecuta una acción validada', async () => {
  let calls = 0;
  const provider = {
    complete: async () => {
      calls += 1;
      return calls === 1
        ? JSON.stringify({ answer: 'Es web-riddler.', action: { name: 'open_project', args: { id: 'a' } } })
        : JSON.stringify({ answer: 'Es web-riddler.', action: null });
    },
  };

  const result = await runAgent({
    provider,
    index: buildIndex(documents),
    registry: createRegistry(actions),
    question: '¿qué es web-riddler?',
  });

  assert.equal(result.answer, 'Es web-riddler.');
  assert.equal(result.executed.length, 1);
  assert.equal(result.executed[0].name, 'open_project');
});

test('rechaza argumentos no válidos y reintenta', async () => {
  let calls = 0;
  const provider = {
    complete: async () => {
      calls += 1;
      return calls === 1
        ? JSON.stringify({ answer: 'Voy a abrir.', action: { name: 'open_project', args: {} } })
        : JSON.stringify({ answer: 'No sé el id.', action: null });
    },
  };

  const result = await runAgent({
    provider,
    index: buildIndex(documents),
    registry: createRegistry(actions),
    question: 'abre web-riddler',
  });

  assert.equal(result.answer, 'No sé el id.');
  assert.equal(result.executed.length, 0);
});
