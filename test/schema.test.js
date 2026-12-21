import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/core/schema.js';

const schema = {
  type: 'object',
  properties: { q: { type: 'string' }, n: { type: 'number' } },
  required: ['q'],
};

test('acepta un objeto válido', () => {
  assert.deepEqual(validate(schema, { q: 'hola', n: 1 }), []);
});

test('rechaza un obligatorio ausente', () => {
  assert.equal(validate(schema, {}).length, 1);
});

test('rechaza un tipo incorrecto', () => {
  assert.equal(validate(schema, { q: 1 }).length, 1);
});
