export class Provider {
  name = 'base';

  async init() {}

  async *stream() {
    throw new Error('stream no implementado');
  }

  async complete(messages, opts = {}) {
    let out = '';
    for await (const token of this.stream(messages, opts)) out += token;
    return out;
  }

  async unload() {}
}
