import { search } from './bm25.js';
import { validate } from './schema.js';

const SYSTEM = `Eres el agente de esta web. Responde en el idioma del visitante.
Usa solo los fragmentos de contexto y no inventes datos ni enlaces.
Si no hay respuesta en el contexto, di que no lo sabes.
Si hace falta una acción del sitio, devuelve solo JSON con esta forma:
{"answer":"texto para el visitante","action":{"name":"nombre","args":{}}}
Si no hace falta acción, usa "action": null. No escribas nada fuera del JSON.`;

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

export async function runAgent({
  provider,
  index,
  registry,
  question,
  confirm,
  maxSteps = 3,
}) {
  const retrieved = search(index, question, { limit: 4 });
  const context = retrieved
    .map(({ doc }) => `- ${doc.title} (${doc.url}): ${doc.text}`)
    .join('\n');

  const messages = [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: `Contexto:\n${context}\n\nPregunta: ${question}` },
  ];

  const executed = [];
  let answer = '';

  for (let step = 0; step < maxSteps; step++) {
    const raw = await provider.complete(messages, { json: true });
    const parsed = parseJson(raw);

    if (!parsed) {
      answer = raw.trim();
      break;
    }

    answer = parsed.answer ?? '';
    if (!parsed.action) break;

    const action = registry.get(parsed.action.name);
    if (!action) {
      messages.push({ role: 'assistant', content: raw });
      messages.push({ role: 'user', content: `La acción ${parsed.action.name} no existe.` });
      continue;
    }

    const errors = validate(action.parameters, parsed.action.args ?? {});
    if (errors.length > 0) {
      messages.push({ role: 'assistant', content: raw });
      messages.push({ role: 'user', content: `Argumentos no válidos: ${errors.join('; ')}` });
      continue;
    }

    const result = await registry.run(action.name, parsed.action.args ?? {}, { confirm });
    executed.push({ name: action.name, args: parsed.action.args ?? {}, result });
    messages.push({ role: 'assistant', content: raw });
    messages.push({ role: 'user', content: `Resultado de ${action.name}: ${JSON.stringify(result)}` });
  }

  return { answer, context, executed };
}
