const STOPWORDS = new Set(
  ('de la el en y a los del se las por un para con no una su al lo como mas pero sus le ya o este si porque esta entre cuando muy sin sobre tambien me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos e esto mi antes algunos que unos yo otro otras otra el tanto esa estos mucho quienes nada muchos cual poco ella estar estas algunas algo nosotros mis tu te ti tus ellas nosotras vosotros vosotras os mio mia mios mias tuyo tuya tuyos tuyas suyo suya suyos suyas nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras esos esas estoy estas esta estamos estais estan the and or of to in for on with is are was were be by as at from it this that these those i you he she we they my your his her our their').split(' '),
);

export function tokenize(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export function buildIndex(documents) {
  const docs = new Map();
  const tf = new Map();
  const df = new Map();
  const lengths = new Map();
  let total = 0;

  for (const doc of documents) {
    if (!doc.id) throw new Error('Cada documento necesita un id');
    if (docs.has(doc.id)) throw new Error(`Id duplicado: ${doc.id}`);
    docs.set(doc.id, doc);
    const tokens = tokenize(`${doc.title ?? ''} ${doc.text ?? ''} ${(doc.tags ?? []).join(' ')}`);
    lengths.set(doc.id, tokens.length);
    total += tokens.length;
    const counts = new Map();
    for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
    for (const [token, count] of counts) {
      if (!tf.has(token)) tf.set(token, new Map());
      tf.get(token).set(doc.id, count);
      df.set(token, (df.get(token) ?? 0) + 1);
    }
  }

  const N = docs.size;
  const avgdl = N > 0 ? total / N : 0;
  return { docs, tf, df, lengths, avgdl, N };
}

export function search(index, query, { limit = 5, k1 = 1.5, b = 0.75 } = {}) {
  const { docs, tf, df, lengths, avgdl, N } = index;
  if (N === 0) return [];
  const terms = [...new Set(tokenize(query))];
  const scores = new Map();

  for (const term of terms) {
    const termTf = tf.get(term);
    if (!termTf) continue;
    const n = df.get(term) ?? 0;
    const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
    for (const [id, freq] of termTf) {
      const dl = lengths.get(id) ?? 0;
      const denom = freq + k1 * (1 - b + b * (avgdl ? dl / avgdl : 0));
      const score = (idf * freq * (k1 + 1)) / (denom || 1);
      scores.set(id, (scores.get(id) ?? 0) + score);
    }
  }

  const ranked = [...scores.entries()]
    .sort((a, c) => c[1] - a[1])
    .slice(0, limit)
    .map(([id, score]) => ({ doc: docs.get(id), score }));

  if (ranked.length > 0) return ranked;
  return [...docs.values()].slice(0, limit).map((doc) => ({ doc, score: 0 }));
}
