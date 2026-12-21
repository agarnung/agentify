import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, search, tokenize } from '../src/core/bm25.js';

const documents = [
  { id: 'a', title: 'documento uno', text: 'texto de ejemplo sobre redes', tags: ['ejemplo'] },
  { id: 'b', title: 'documento dos', text: 'texto de ejemplo sobre datos', tags: ['muestra'] },
];

test('tokeniza sin acentos ni palabras vacías', () => {
  assert.deepEqual(tokenize('Los DATOS de la web'), ['datos', 'web']);
});

test('recupera el documento relevante', () => {
  const index = buildIndex(documents);
  const [first] = search(index, 'datos');
  assert.equal(first.doc.id, 'b');
});

test('sin coincidencias no inventa documentos', () => {
  const index = buildIndex(documents);
  assert.equal(search(index, 'zzz').length, 0);
});

test('rechaza ids duplicados', () => {
  assert.throws(() => buildIndex([documents[0], documents[0]]));
});
