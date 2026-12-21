import { readFile, writeFile, mkdir } from 'node:fs/promises';

const site = JSON.parse(await readFile('src/sites/portfolio/content.json', 'utf8'));
const agentName = 'portfolio_concierge';
const tools = ['search_projects', 'open_project', 'contact'];

const network = {
  metadata: {
    description: 'Guía del portfolio de Alejandro: proyectos, publicaciones y contacto.',
  },
  tools: [
    {
      name: agentName,
      function: {
        description: 'Responde sobre el portfolio y ejecuta acciones del sitio.',
        parameters: {
          type: 'object',
          properties: { request: { type: 'string' } },
          required: ['request'],
        },
      },
      instructions:
        'Responde solo con hechos del sitio y usa las acciones website_* para buscar, abrir fichas y contactar. No inventes datos.',
      tools,
    },
  ],
};

const manifest = {
  name: 'portfolio-agent',
  front_man: agentName,
  hocon: './portfolio.network.json',
  allowed_peers: [],
  actions: { agentTools: tools },
};

await mkdir('dist', { recursive: true });
await writeFile('dist/agent-manifest.json', JSON.stringify(manifest, null, 2));
await writeFile('dist/portfolio.network.json', JSON.stringify(network, null, 2));

console.log(`Generado dist/ para ${site.site}: ${tools.length} acciones`);
