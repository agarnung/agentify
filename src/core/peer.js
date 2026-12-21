export function createPeerAction({
  name = 'ask_peer',
  description = 'Pregunta a otra web agentificada por su URL.',
  peerUrl,
  navigate = (url) => { location.href = url; },
} = {}) {
  return {
    name,
    description,
    effect: 'read',
    parameters: {
      type: 'object',
      properties: { question: { type: 'string' } },
      required: ['question'],
    },
    run: async ({ question }) => {
      const base = String(peerUrl ?? '').replace(/\/$/, '');
      if (!base) return { ok: false, error: 'Falta la URL del peer' };

      try {
        const manifestRes = await fetch(`${base}/agent-manifest.json`);
        if (!manifestRes.ok) throw new Error('sin manifiesto');
        const manifest = await manifestRes.json();
        const networkUrl = new URL(manifest.hocon ?? './network.json', `${base}/`).href;
        const networkRes = await fetch(networkUrl);
        if (!networkRes.ok) throw new Error('sin red');
        const network = await networkRes.json();
        const front = network.tools?.find((tool) => tool.name === manifest.front_man);
        const url = `${base}/?ask=${encodeURIComponent(question)}`;
        navigate(url);
        return {
          ok: true,
          peer: manifest.name ?? base,
          front_man: manifest.front_man ?? null,
          description: front?.function?.description ?? '',
          url,
        };
      } catch (error) {
        const url = `${base}/?ask=${encodeURIComponent(question)}`;
        navigate(url);
        return { ok: false, peer: base, error: error.message, url };
      }
    },
  };
}
