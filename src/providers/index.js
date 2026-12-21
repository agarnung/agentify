export function detect(nav = globalThis.navigator) {
  if (nav?.gpu) return 'webllm';
  return 'wllama';
}

export async function createProvider(kind, options = {}) {
  if (kind === 'webllm') {
    const { WebLLMProvider } = await import('./webllm.js');
    const provider = new WebLLMProvider();
    await provider.init(options);
    return provider;
  }

  if (kind === 'wllama') {
    const { WllamaProvider } = await import('./wllama.js');
    const provider = new WllamaProvider();
    await provider.init(options);
    return provider;
  }

  if (kind === 'byok') {
    throw new Error('BYOK solo existe en la rama open-agentic-web');
  }

  throw new Error(`Proveedor no soportado: ${kind}`);
}
