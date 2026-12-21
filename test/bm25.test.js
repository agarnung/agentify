import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, search, tokenize } from '../src/core/bm25.js';

const documents = [
  { id: 'a', title: 'web-riddler', text: 'juego de acertijos diarios', tags: ['juego'] },
  { id: 'b', title: 'paperTrading', text: 'cartera virtual de bolsa', tags: ['finanzas'] },
];

test('tokeniza sin acentos ni palabras vacías', () => {
  assert.deepEqual(tokenize('Los ACERTIJOS de la web'), ['acertijos', 'web']);
});

test('recupera el documento relevante', () => {
  const index = buildIndex(documents);
  const [first] = search(index, 'acertijos');
  assert.equal(first.doc.id, 'a');
});

test('sin coincidencias devuelve documentos', () => {
  const index = buildIndex(documents);
  assert.ok(search(index, 'zzz').length > 0);
});

test('rechaza ids duplicados', () => {
  assert.throws(() => buildIndex([documents[0], documents[0]]));
});
