export function detect() {
  if (globalThis.navigator?.gpu) return 'webllm';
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
    const { BYOKProvider } = await import('./byok.js');
    return new BYOKProvider(options);
  }

  throw new Error(`Proveedor no soportado: ${kind}`);
}
