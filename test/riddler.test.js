import test from 'node:test';
import assert from 'node:assert/strict';
import { createActions } from '../src/sites/riddler/actions.js';

const riddles = [
  { id: 'r1', title: 'El eco', question: '¿Qué se moja y se seca?', answer: 'la toalla', hint: 'Se usa tras la ducha.' },
];

test('devuelve el acertijo del día', async () => {
  const action = createActions({ riddles }).find((item) => item.name === 'get_riddle');
  const result = await action.run({});
  assert.equal(result.riddle.id, 'r1');
});

test('comprueba la respuesta sin distinguir mayúsculas', async () => {
  const actions = createActions({ riddles });
  const check = actions.find((item) => item.name === 'check_answer');
  assert.equal((await check.run({ answer: 'La Toalla' })).ok, true);
  assert.equal((await check.run({ answer: 'otra' })).ok, false);
});

test('abre la web de web-riddler', async () => {
  let navigated = '';
  const actions = createActions({ riddles, navigate: (url) => { navigated = url; } });
  const open = actions.find((item) => item.name === 'open_riddler');
  const result = await open.run({});
  assert.equal(result.ok, true);
  assert.match(navigated, /web-riddler/);
});
