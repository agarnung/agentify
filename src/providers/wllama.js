import { Provider } from './base.js';

const WASM = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@2/src/single-thread/wllama.wasm';
const DEFAULT_MODEL =
  'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf';

function buildPrompt(messages, json) {
  const lines = messages.map((m) => `<|${m.role}|>\n${m.content}`);
  lines.push('<|assistant|>');
  if (json) lines.push('Responde solo con JSON válido.');
  return lines.join('\n');
}

export class WllamaProvider extends Provider {
  name = 'wllama';
  wllama = null;

  async init({ model = DEFAULT_MODEL, onProgress } = {}) {
    const { Wllama } = await import('https://esm.run/@wllama/wllama');
    this.wllama = new Wllama({ 'single-thread/wllama.wasm': WASM });
    await this.wllama.loadModelFromUrl(model, {
      n_ctx: 4096,
      progressCallback: ({ loaded, total }) => onProgress?.({ loaded, total }),
    });
  }

  async *stream(messages, { json = false, temperature = 0.2 } = {}) {
    const stream = await this.wllama.createCompletion({
      prompt: buildPrompt(messages, json),
      stream: true,
      temperature,
      max_tokens: 512,
    });
    for await (const chunk of stream) {
      const token = chunk.choices?.[0]?.text ?? '';
      if (token) yield token;
    }
  }

  async unload() {
    await this.wllama?.exit?.();
    this.wllama = null;
  }
}
