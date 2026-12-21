export function createActions({ riddles = [], navigate = (url) => { location.href = url; } } = {}) {
  const today = () => {
    const start = new Date(Date.UTC(2026, 0, 1));
    const days = Math.floor((Date.now() - start.getTime()) / 86400000);
    return riddles[Math.max(0, days) % (riddles.length || 1)];
  };

  return [
    {
      name: 'get_riddle',
      description: 'Devuelve el acertijo del día.',
      effect: 'read',
      parameters: { type: 'object', properties: {} },
      run: async () => ({ ok: true, riddle: today() ?? null }),
    },
    {
      name: 'check_answer',
      description: 'Comprueba una respuesta contra el acertijo del día.',
      effect: 'read',
      parameters: {
        type: 'object',
        properties: { answer: { type: 'string' } },
        required: ['answer'],
      },
      run: async ({ answer }) => {
        const riddle = today();
        const ok = Boolean(riddle) && String(answer).trim().toLowerCase() === String(riddle.answer).toLowerCase();
        return { ok, answer: ok ? riddle.answer : null };
      },
    },
    {
      name: 'open_riddler',
      description: 'Abre la web de web-riddler.',
      effect: 'read',
      parameters: { type: 'object', properties: {} },
      run: async () => {
        navigate('https://web-riddler.vercel.app/');
        return { ok: true };
      },
    },
  ];
}
