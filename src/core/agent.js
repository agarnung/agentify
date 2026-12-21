import { search } from './bm25.js';

const SYSTEM = `Eres el agente de esta web. Responde en el idioma del visitante, en 1-3 frases, usando solo el contexto. Si no está en el contexto, di que no lo sabes. No inventes datos ni enlaces.`;

const FACTS = [
  { pattern: /\b(qui[eé]n|quien) te (dise[nñ][oó]|hizo|cre[oó])(?=\W|$)/i, answer: 'Me diseñó Alejandro Garnung Menéndez.' },
  { pattern: /\b(proyecto|proyectos).*(favorito|m[aá]s te gusta)\b/i, answer: 'Agentify, la capa open source que convierte cualquier web en una web agéntica.' },
  { pattern: /\b(qui[eé]n|quien) eres\b/i, answer: 'Soy el agente del portfolio de Alejandro Garnung Menéndez.' },
];

const INTENTS = [
  { name: 'open_project', pattern: /\b(abre|abrir|open|ficha|enséñame|muéstrame)\b/i },
  { name: 'contact', pattern: /\b(contact|contacta|mensaje|escríbele)\b/i },
  { name: 'search_projects', pattern: /\b(busca|buscar|encuentra|proyecto|proyectos)\b/i },
];

export async function runAgent({ provider, index, registry, question, confirm }) {
  const fact = FACTS.find((item) => item.pattern.test(question));
  if (fact) return { answer: fact.answer, context: '', executed: [] };

  const retrieved = search(index, question, { limit: 4 });
  const context = retrieved
    .map(({ doc }) => `- ${doc.title} (${doc.url}): ${doc.text}`)
    .join('\n');

  let answer = await provider.complete([
    { role: 'system', content: SYSTEM },
    { role: 'user', content: `Contexto:\n${context}\n\nPregunta: ${question}` },
  ]);

  const executed = [];
  const intent = INTENTS.find((item) => item.pattern.test(question));
  const action = intent ? registry.get(intent.name) : null;

  if (action) {
    const args =
      intent.name === 'open_project'
        ? { id: retrieved[0]?.doc?.id }
        : intent.name === 'search_projects'
          ? { query: question }
          : { message: question };

    if (intent.name !== 'open_project' || args.id) {
      const result = await registry.run(intent.name, args, { confirm });
      executed.push({ name: intent.name, args, result });

      if (intent.name === 'open_project' && result.ok) {
        answer = `He abierto ${result.title}.`;
      } else if (intent.name === 'search_projects') {
        answer = result.length
          ? `He encontrado: ${result.map((item) => item.title).join(', ')}.`
          : `No he encontrado nada para "${question}".`;
      } else if (intent.name === 'contact' && result.ok) {
        answer = 'He registrado tu mensaje.';
      }
    }
  }

  return { answer, context, executed };
}
