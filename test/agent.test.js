import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex } from '../src/core/bm25.js';
import { createRegistry } from '../src/core/actions.js';
import { runAgent } from '../src/core/agent.js';

const documents = [
  {
    id: 'a',
    title: 'documento uno',
    text: 'texto de ejemplo sobre redes',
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
    run: async ({ id }) => ({ ok: true, id, title: 'documento uno' }),
  },
];

test('responde y ejecuta la acción de abrir', async () => {
  const provider = {
    complete: async () => 'Es el documento uno.',
  };

  const result = await runAgent({
    provider,
    index: buildIndex(documents),
    registry: createRegistry(actions),
    question: 'abre el documento uno',
  });

  assert.equal(result.answer, 'He abierto documento uno.');
  assert.equal(result.executed.length, 1);
  assert.equal(result.executed[0].name, 'open_project');
});

test('no ejecuta acciones sin intención', async () => {
  const provider = {
    complete: async () => 'No lo sé.',
  };

  const result = await runAgent({
    provider,
    index: buildIndex(documents),
    registry: createRegistry(actions),
    question: 'hola',
  });

  assert.equal(result.answer, 'No lo sé.');
  assert.equal(result.executed.length, 0);
});

test('no inventa favoritos sin contexto', async () => {
  const provider = { complete: async () => 'No lo sé.' };
  const result = await runAgent({
    provider,
    index: buildIndex(documents),
    registry: createRegistry(actions),
    question: '¿cuál es tu proyecto favorito?',
  });
  assert.equal(result.answer, 'No lo sé.');
  assert.equal(result.executed.length, 0);
});
