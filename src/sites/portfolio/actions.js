import { createPeerAction } from '../../core/peer.js';

export function createActions({
  documents = [],
  peerUrl = '',
  navigate = (url) => { location.href = url; },
} = {}) {
  const actions = [
    {
      name: 'search_projects',
      description: 'Busca proyectos del portfolio por tema o palabra clave.',
      effect: 'read',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' } },
        required: ['query'],
      },
      run: async ({ query }) => {
        const q = String(query ?? '').toLowerCase();
        return documents
          .filter((doc) => `${doc.title} ${doc.text} ${(doc.tags ?? []).join(' ')}`.toLowerCase().includes(q))
          .slice(0, 5)
          .map(({ id, title, url }) => ({ id, title, url }));
      },
    },
    {
      name: 'open_project',
      description: 'Abre la ficha pública de un proyecto del portfolio.',
      effect: 'read',
      parameters: {
        type: 'object',
        properties: { id: { type: 'string' } },
        required: ['id'],
      },
      run: async ({ id }) => {
        const doc = documents.find((item) => item.id === id);
        if (!doc) return { ok: false, error: 'Proyecto no encontrado' };
        navigate(doc.url);
        return { ok: true, title: doc.title, url: doc.url };
      },
    },
    {
      name: 'contact',
      description: 'Abre el formulario de contacto del portfolio con un mensaje.',
      effect: 'irreversible',
      parameters: {
        type: 'object',
        properties: { message: { type: 'string' } },
        required: ['message'],
      },
      run: async ({ message }) => ({ ok: true, message: String(message) }),
    },
  ];

  if (peerUrl) {
    actions.push(
      createPeerAction({
        peerUrl,
        navigate,
        description: 'Pide un acertijo a web-riddler, otra web agentificada.',
      }),
    );
  }

  return actions;
}
