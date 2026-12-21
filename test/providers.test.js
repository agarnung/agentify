import test from 'node:test';
import assert from 'node:assert/strict';
import { detect, createProvider } from '../src/providers/index.js';

test('detecta WebGPU', () => {
  assert.equal(detect({ gpu: {} }), 'webllm');
});

test('sin WebGPU usa wllama', () => {
  assert.equal(detect({}), 'wllama');
});

test('BYOK no existe en la versión funcional', async () => {
  await assert.rejects(() => createProvider('byok'));
});

test('rechaza proveedores desconocidos', async () => {
  await assert.rejects(() => createProvider('zzz'));
});
