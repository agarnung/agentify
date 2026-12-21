import { buildIndex, search } from '../core/bm25.js';
import { createRegistry } from '../core/actions.js';
import { runAgent } from '../core/agent.js';
import { detect, createProvider } from '../providers/index.js';
import { createActions } from '../sites/portfolio/actions.js';

const TEMPLATE = `
<style>
  :host { display: block; font-family: system-ui, sans-serif; max-width: 720px; }
  .box { border: 1px solid #d0d7de; border-radius: 12px; overflow: hidden; background: #fff; }
  header { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 10px 12px; background: #f6f8fa; border-bottom: 1px solid #d0d7de; }
  h2 { font-size: 14px; margin: 0; }
  .status { font-size: 12px; color: #57606a; }
  .log { height: 280px; overflow: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .msg { max-width: 85%; padding: 8px 10px; border-radius: 10px; white-space: pre-wrap; font-size: 14px; }
  .user { align-self: flex-end; background: #0969da; color: #fff; }
  .agent { align-self: flex-start; background: #eaeef2; color: #1f2328; }
  form { display: flex; gap: 8px; padding: 10px; border-top: 1px solid #d0d7de; }
  input[type=text] { flex: 1; padding: 8px; border: 1px solid #d0d7de; border-radius: 8px; font-size: 14px; }
  button { padding: 8px 12px; border: 0; border-radius: 8px; background: #1f883d; color: #fff; font-size: 14px; cursor: pointer; }
  button:disabled { opacity: .6; cursor: default; }
  .settings { display: flex; gap: 8px; flex-wrap: wrap; padding: 8px 10px; border-top: 1px solid #d0d7de; font-size: 12px; }
  .settings label { display: flex; gap: 4px; align-items: center; }
  .settings input, .settings select { font-size: 12px; padding: 4px; }
  .hidden { display: none; }
</style>
<div class="box">
  <header>
    <h2>Agente del portfolio</h2>
    <span class="status" data-status>cargando…</span>
  </header>
  <div class="log" data-log></div>
  <form data-form>
    <input type="text" data-input placeholder="Pregunta por mis proyectos…" autocomplete="off" />
    <button type="submit" data-send>Enviar</button>
  </form>
  <div class="settings">
    <label>Proveedor
      <select data-provider>
        <option value="auto">auto</option>
        <option value="webllm">WebGPU</option>
        <option value="wllama">WASM</option>
        <option value="byok">API (clave)</option>
      </select>
    </label>
    <label>Modelo <input type="text" data-model value="Qwen2.5-1.5B-Instruct-q4f16_1-MLC" size="26" /></label>
    <label class="byok hidden">Clave <input type="password" data-key placeholder="clave del visitante" /></label>
  </div>
</div>
`;

export class PortfolioAgent extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE;
    this.log = root.querySelector('[data-log]');
    this.status = root.querySelector('[data-status]');
    this.form = root.querySelector('[data-form]');
    this.input = root.querySelector('[data-input]');
    this.send = root.querySelector('[data-send]');
    this.providerSelect = root.querySelector('[data-provider]');
    this.modelInput = root.querySelector('[data-model]');
    this.keyInput = root.querySelector('[data-key]');
    this.provider = null;
    this.fallback = false;

    this.ready = this.load();
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.ask(this.input.value.trim());
    });
    this.providerSelect.addEventListener('change', () => {
      root.querySelector('.byok').classList.toggle('hidden', this.providerSelect.value !== 'byok');
    });
  }

  async load() {
    try {
      const res = await fetch(new URL('../sites/portfolio/content.json', import.meta.url));
      const data = await res.json();
      this.documents = data.documents;
      this.index = buildIndex(this.documents);
      this.registry = createRegistry(createActions({ documents: this.documents }));
      this.status.textContent = 'listo';
    } catch {
      this.documents = [];
      this.index = buildIndex([]);
      this.registry = createRegistry(createActions({ documents: [] }));
      this.fallback = true;
      this.status.textContent = 'sin contenido: revisa el servidor';
    }
  }

  append(role, text = '') {
    const el = document.createElement('div');
    el.className = `msg ${role}`;
    el.textContent = text;
    this.log.append(el);
    this.log.scrollTop = this.log.scrollHeight;
    return el;
  }

  async ensureProvider() {
    if (this.provider || this.fallback) return;
    const selected = this.providerSelect.value;
    const kind = selected === 'auto' ? detect() : selected;
    this.status.textContent = kind === 'byok' ? 'conectando…' : 'cargando modelo local…';
    try {
      this.provider = await createProvider(kind, {
        model: this.modelInput.value.trim(),
        apiKey: this.keyInput.value.trim(),
        onProgress: (progress) => {
          this.status.textContent = progress?.text ?? 'cargando…';
        },
      });
      this.status.textContent = kind === 'byok' ? 'API del visitante' : 'modelo local listo';
    } catch {
      this.fallback = true;
      this.status.textContent = 'sin agente local: buscador estático';
      this.append('agent', 'Tu navegador no puede ejecutar el agente local. Te dejo la búsqueda estática del portfolio.');
    }
  }

  async ask(question) {
    if (!question) return;
    await this.ready;
    this.append('user', question);
    this.input.value = '';
    await this.ensureProvider();

    if (this.fallback) {
      const results = search(this.index, question, { limit: 5 });
      this.append('agent', results.map(({ doc }) => `• ${doc.title}: ${doc.url}`).join('\n'));
      return;
    }

    this.send.disabled = true;
    const bubble = this.append('agent', '…');
    try {
      const result = await runAgent({
        provider: this.provider,
        index: this.index,
        registry: this.registry,
        question,
        confirm: async (action) => window.confirm(`¿Permitir ${action.name}?`),
      });
      bubble.textContent = result.answer || 'No tengo una respuesta para eso.';
    } catch (error) {
      bubble.textContent = `Error: ${error.message}`;
    } finally {
      this.send.disabled = false;
      this.log.scrollTop = this.log.scrollHeight;
    }
  }
}

if (!customElements.get('portfolio-agent')) {
  customElements.define('portfolio-agent', PortfolioAgent);
}
