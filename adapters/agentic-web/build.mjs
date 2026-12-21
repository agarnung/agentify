import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createActions as portfolioActions } from '../../src/sites/portfolio/actions.js';
import { createActions as riddlerActions } from '../../src/sites/riddler/actions.js';

const SITES = {
  portfolio: {
    content: 'src/sites/portfolio/content.json',
    frontMan: 'portfolio_concierge',
    actions: portfolioActions,
    origin: 'https://agente.agarnung.com',
    peers: ['https://web-riddler.vercel.app'],
  },
  riddler: {
    content: 'src/sites/riddler/content.json',
    frontMan: 'riddler_concierge',
    actions: riddlerActions,
    origin: 'https://riddler.agarnung.com',
    peers: ['https://agente.agarnung.com'],
  },
};

const siteName = process.argv[2] ?? 'portfolio';
const site = SITES[siteName];
if (!site) {
  console.error(`Sitio desconocido: ${siteName}`);
  process.exit(1);
}

const content = JSON.parse(await readFile(site.content, 'utf8'));
const actions = site.actions({
  documents: content.documents ?? [],
  riddles: content.riddles ?? [],
  peerUrl: site.peers[0] ?? '',
});

const tools = actions.map(({ name, description, parameters, effect }) => ({
  name,
  description,
  parameters,
  effect,
}));

const network = {
  metadata: {
    description: `Agente de ${siteName}: responde con el contenido del sitio y ejecuta sus acciones.`,
  },
  tools: [
    {
      name: site.frontMan,
      function: {
        description: `Responde sobre ${siteName} y ejecuta las acciones del sitio.`,
        parameters: {
          type: 'object',
          properties: { request: { type: 'string' } },
          required: ['request'],
        },
      },
      instructions:
        'Responde solo con hechos del sitio y usa las acciones website_* para operar. No inventes datos ni enlaces.',
      tools: tools.map((tool) => tool.name),
    },
  ],
};

const manifest = {
  name: `${siteName}-agent`,
  front_man: site.frontMan,
  hocon: `./${siteName}.network.json`,
  allowed_peers: site.peers,
  actions: { agentTools: tools.map((tool) => tool.name) },
};

const card = {
  name: `${siteName}-agent`,
  description: `Web agentificada de ${siteName}.`,
  url: site.origin,
  capabilities: tools.map((tool) => tool.name),
};

const dir = `dist/${siteName}`;
await mkdir(`${dir}/.well-known`, { recursive: true });
await writeFile(`${dir}/agent-manifest.json`, JSON.stringify(manifest, null, 2));
await writeFile(`${dir}/${siteName}.network.json`, JSON.stringify(network, null, 2));
await writeFile(`${dir}/.well-known/agent.json`, JSON.stringify(card, null, 2));

console.log(`Generado ${dir}/ con ${tools.length} acciones y ${site.peers.length} peers`);
