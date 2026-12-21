import { EFFECTS } from './types.js';

export function createRegistry(actions) {
  const map = new Map();

  for (const action of actions) {
    if (!action.name) throw new Error('Acción sin nombre');
    if (!action.description) throw new Error(`Acción sin descripción: ${action.name}`);
    if (!action.parameters) throw new Error(`Acción sin esquema: ${action.name}`);
    if (!EFFECTS.includes(action.effect)) throw new Error(`Efecto no válido: ${action.name}`);
    if (map.has(action.name)) throw new Error(`Acción duplicada: ${action.name}`);
    map.set(action.name, action);
  }

  return {
    list() {
      return [...map.values()].map(({ name, description, parameters, effect }) => ({
        name,
        description,
        parameters,
        effect,
      }));
    },
    get(name) {
      return map.get(name);
    },
    async run(name, args = {}, { confirm } = {}) {
      const action = map.get(name);
      if (!action) throw new Error(`Acción desconocida: ${name}`);
      if (action.effect === 'irreversible') {
        const ok = confirm ? await confirm(action, args) : false;
        if (!ok) throw new Error('Acción cancelada por el visitante');
      }
      return action.run(args);
    },
  };
}
