import { Provider } from './base.js';

export class BYOKProvider extends Provider {
  name = 'byok';

  constructor({
    baseUrl = 'https://api.otari.ai/api/v1',
    apiKey = '',
    model = 'alibaba/qwen3.8-flash',
  } = {}) {
    super();
    if (!apiKey) throw new Error('Falta la clave del visitante');
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
    this.model = model;
  }

  async *stream(messages, { json = false, temperature = 0.2 } = {}) {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature,
        stream: true,
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });

    if (!res.ok) throw new Error(`Proveedor ${res.status}: ${await res.text()}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') return;
        try {
          const token = JSON.parse(data).choices?.[0]?.delta?.content ?? '';
          if (token) yield token;
        } catch {
          continue;
        }
      }
    }
  }
}
