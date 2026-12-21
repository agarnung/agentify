import { Provider } from './base.js';

export class WebLLMProvider extends Provider {
  name = 'webllm';
  engine = null;

  async init({
    model = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    onProgress,
  } = {}) {
    const { CreateMLCEngine } = await import('https://esm.run/@mlc-ai/web-llm');
    this.engine = await CreateMLCEngine(model, {
      initProgressCallback: (progress) => onProgress?.(progress),
    });
  }

  async *stream(messages, { json = false, temperature = 0.2 } = {}) {
    const chunks = await this.engine.chat.completions.create({
      messages,
      stream: true,
      temperature,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
    });
    for await (const chunk of chunks) {
      const token = chunk.choices?.[0]?.delta?.content ?? '';
      if (token) yield token;
    }
  }

  async unload() {
    this.engine?.unload?.();
    this.engine = null;
  }
}
