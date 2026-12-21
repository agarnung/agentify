import test from 'node:test';
import assert from 'node:assert/strict';
import { createPeerAction } from '../src/core/peer.js';

test('consulta el peer y abre su web con la pregunta', async () => {
  const original = globalThis.fetch;
  let navigated = '';
  globalThis.fetch = async (url) => ({
    ok: true,
    json: async () =>
      String(url).endsWith('agent-manifest.json')
        ? { name: 'riddler-agent', front_man: 'riddler_concierge', hocon: './riddler.network.json' }
        : { tools: [{ name: 'riddler_concierge', function: { description: 'acertijos' } }] },
  });

  try {
    const action = createPeerAction({
      peerUrl: 'https://peer.example',
      navigate: (url) => {
        navigated = url;
      },
    });
    const result = await action.run({ question: 'dame un acertijo' });
    assert.equal(result.ok, true);
    assert.equal(result.peer, 'riddler-agent');
    assert.match(navigated, /\?ask=/);
  } finally {
    globalThis.fetch = original;
  }
});

test('si el peer falla, aun así abre la web', async () => {
  const original = globalThis.fetch;
  let navigated = '';
  globalThis.fetch = async () => ({ ok: false, json: async () => ({}) });

  try {
    const action = createPeerAction({
      peerUrl: 'https://peer.example',
      navigate: (url) => {
        navigated = url;
      },
    });
    const result = await action.run({ question: 'hola' });
    assert.equal(result.ok, false);
    assert.match(navigated, /\?ask=hola/);
  } finally {
    globalThis.fetch = original;
  }
});
