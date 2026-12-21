import { buildIndex } from '../core/bm25.js';
import { createRegistry } from '../core/actions.js';
import { runAgent } from '../core/agent.js';
import { detect, createProvider } from '../providers/index.js';
import { mountAvatar } from './avatar.js';

const TEMPLATE = `
<style>
  :host { position: fixed; right: 20px; bottom: 20px; z-index: 2147483000; font-family: system-ui, sans-serif; }
  .launcher { position: relative; width: 56px; height: 56px; border-radius: 50%; border: 0; background: #0969da; color: #fff; font-size: 26px; cursor: pointer; box-shadow: 0 6px 20px rgba(0,0,0,.25); display: flex; align-items: center; justify-content: center; }
  .launcher .bubble { position: absolute; top: -3px; right: -3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; color: #0969da; font-size: 11px; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,.25); }
  .launcher:focus-visible { outline: 3px solid #1f883d; outline-offset: 2px; }
  .panel { position: fixed; right: 20px; bottom: 88px; width: min(380px, calc(100vw - 32px)); height: min(560px, calc(100vh - 120px)); display: flex; flex-direction: column; background: #fff; border: 1px solid #d0d7de; border-radius: 16px; overflow: hidden; box-shadow: 0 12px 40px rgba(0,0,0,.25); }
  .panel[hidden] { display: none; }
  header { display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: #f6f8fa; border-bottom: 1px solid #d0d7de; }
  h2 { font-size: 14px; margin: 0; flex: 1; }
  .status { font-size: 11px; color: #57606a; }
  .close { border: 0; background: transparent; font-size: 20px; line-height: 1; cursor: pointer; color: #57606a; }
  .avatar { height: 150px; display: flex; justify-content: center; align-items: center; background: #f6f8fa; border-bottom: 1px solid #d0d7de; }
  .avatar:empty { display: none; }
  .avatar canvas { display: block; }
  .log { flex: 1; overflow: auto; overflow-x: hidden; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .msg { max-width: 85%; padding: 8px 10px; border-radius: 10px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; font-size: 14px; }
  .user { align-self: flex-end; background: #0969da; color: #fff; }
  .agent { align-self: flex-start; background: #eaeef2; color: #1f2328; }
  form { display: flex; gap: 6px; padding: 10px; border-top: 1px solid #d0d7de; }
  input[type=text] { flex: 1; min-width: 0; padding: 8px; border: 1px solid #d0d7de; border-radius: 8px; font-size: 14px; }
  button.send { padding: 8px 12px; border: 0; border-radius: 8px; background: #1f883d; color: #fff; font-size: 14px; cursor: pointer; }
  button.stop { padding: 8px 10px; border: 0; border-radius: 8px; background: #cf222e; color: #fff; font-size: 13px; cursor: pointer; }
  button:disabled { opacity: .6; cursor: default; }
  details.settings { border-top: 1px solid #d0d7de; padding: 8px 10px; font-size: 12px; }
  details.settings summary { cursor: pointer; color: #57606a; }
  details.settings .row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
  details.settings label { display: flex; gap: 4px; align-items: center; }
  details.settings input, details.settings select { font-size: 12px; padding: 4px; }
  details.help { border-top: 1px solid #d0d7de; padding: 8px 10px; font-size: 12px; color: #1f2328; }
  details.help[hidden] { display: none; }
  details.help summary { cursor: pointer; color: #57606a; }
  details.help ul { margin: 8px 0; padding-left: 18px; }
  details.help code { font-size: 11px; }
  details.help button { margin-top: 6px; }
  @media (max-width: 480px) {
    :host { right: 16px; bottom: 16px; }
    .panel { right: 8px; left: 8px; bottom: 80px; width: auto; height: min(70vh, 560px); }
  }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
</style>
<button class="launcher" data-launcher aria-label="Abrir agente" aria-expanded="false" aria-controls="portfolio-agent-panel">
  <span aria-hidden="true">🤖</span>
  <span class="bubble" aria-hidden="true">💬</span>
</button>
<section class="panel" data-panel id="portfolio-agent-panel" role="dialog" aria-modal="false" aria-label="Agente del portfolio" hidden>
  <header>
    <h2 data-title>Agente del portfolio</h2>
    <span class="status" data-status role="status">cargando…</span>
    <button class="close" data-close aria-label="Cerrar">×</button>
  </header>
  <div class="avatar" data-avatar aria-hidden="true"></div>
  <div class="log" data-log role="log" aria-live="polite"></div>
  <form data-form>
    <input type="text" data-input aria-label="Pregunta" placeholder="Pregunta por mis proyectos…" autocomplete="off" enterkeyhint="send" inputmode="text" />
    <button class="send" type="submit" data-send>Enviar</button>
    <button class="stop" type="button" data-stop disabled>Detener</button>
  </form>
  <details class="settings">
    <summary>Ajustes</summary>
    <div class="row">
      <label>Proveedor
        <select data-provider aria-label="Proveedor">
          <option value="auto">auto</option>
          <option value="webllm">WebGPU</option>
          <option value="wllama">WASM</option>
        </select>
      </label>
      <label>Modelo <input type="text" data-model aria-label="Modelo" value="Qwen2.5-1.5B-Instruct-q4f16_1-MLC" size="24" /></label>
    </div>
  </details>
  <details class="help" data-help hidden>
    <summary>¿No carga el agente?</summary>
    <ul>
      <li>Chrome/Edge: actualiza y activa la aceleración por hardware.</li>
      <li>Chrome en Linux: instala drivers Vulkan y activa <code>chrome://flags/#enable-unsafe-webgpu</code>.</li>
      <li>Firefox: <code>about:config</code> → <code>dom.webgpu.enabled = true</code>.</li>
      <li>Safari 18+ o prueba otro navegador; en remoto/VM suele no haber GPU.</li>
    </ul>
    <p data-gpu>WebGPU: comprobando…</p>
    <button type="button" data-retry>Reintentar</button>
  </details>
</section>
`;

export class PortfolioAgent extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE;
    this.site = this.getAttribute('site') ?? 'portfolio';
    this.avatarUrl = this.getAttribute('avatar') ?? '';
    this.panel = root.querySelector('[data-panel]');
    this.launcher = root.querySelector('[data-launcher]');
    this.log = root.querySelector('[data-log]');
    this.status = root.querySelector('[data-status]');
    this.form = root.querySelector('[data-form]');
    this.input = root.querySelector('[data-input]');
    this.send = root.querySelector('[data-send]');
    this.stopButton = root.querySelector('[data-stop]');
    this.providerSelect = root.querySelector('[data-provider]');
    this.modelInput = root.querySelector('[data-model]');
    this.avatarEl = root.querySelector('[data-avatar]');
    this.help = root.querySelector('[data-help]');
    this.gpuStatus = root.querySelector('[data-gpu]');
    this.retryButton = root.querySelector('[data-retry]');
    this.provider = null;
    this.fallback = false;
    this.open = false;
    this.ready = null;
    this.avatarStarted = false;

    if (this.site === 'riddler') {
      root.querySelector('[data-title]').textContent = 'Agente de web-riddler';
      this.input.placeholder = 'Pídele un acertijo…';
    }

    this.launcher.addEventListener('click', () => this.toggle());
    root.querySelector('[data-close]').addEventListener('click', () => this.close());
    this.panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.close();
    });
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.ask(this.input.value.trim());
    });
    this.stopButton.addEventListener('click', () => this.stop());
    this.retryButton.addEventListener('click', () => this.retryProvider());
    this.gpuStatus.textContent = `WebGPU: ${navigator.gpu ? 'disponible' : 'no disponible'}`;
  }

  toggle() {
    if (this.open) this.close();
    else this.show();
  }

  show() {
    this.open = true;
    this.panel.hidden = false;
    this.launcher.setAttribute('aria-expanded', 'true');
    this.ensureLoaded();
    this.input.focus();
  }

  close() {
    this.open = false;
    this.panel.hidden = true;
    this.launcher.setAttribute('aria-expanded', 'false');
    this.launcher.focus();
  }

  ensureLoaded() {
    this.ready ??= this.load();
    this.ensureAvatar();
    return this.ready;
  }

  ensureAvatar() {
    if (this.avatarStarted) return;
    this.avatarStarted = true;
    mountAvatar(this.avatarEl, { url: this.avatarUrl }).then((avatar) => {
      this.avatar = avatar;
      if (!avatar) this.avatarEl.hidden = true;
    });
  }

  async load() {
    try {
      const res = await fetch(new URL(`../sites/${this.site}/content.json`, import.meta.url));
      const data = await res.json();
      this.documents = data.documents ?? [];
      this.index = buildIndex(this.documents);

      if (this.site === 'riddler') {
        const { createActions } = await import('../sites/riddler/actions.js');
        this.registry = createRegistry(createActions({ riddles: data.riddles ?? [] }));
      } else {
        const { createActions } = await import('../sites/portfolio/actions.js');
        this.registry = createRegistry(createActions({ documents: this.documents }));
      }
      this.status.textContent = 'listo';
    } catch {
      this.documents = [];
      this.index = buildIndex([]);
      this.registry = createRegistry([]);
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

  async typeOut(el, text) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !text) {
      el.textContent = text;
      return;
    }
    el.textContent = '';
    for (const char of text) {
      el.textContent += char;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }

  stop() {
    this.provider?.unload?.();
    this.provider = null;
    this.fallback = true;
    this.status.textContent = 'detenido';
    this.send.disabled = false;
    this.stopButton.disabled = true;
    this.log.setAttribute('aria-busy', 'false');
  }

  async ensureProvider() {
    if (this.provider || this.fallback) return;
    const selected = this.providerSelect.value;
    const preferred = selected === 'auto' ? detect() : selected;
    const order = preferred === 'webllm' ? ['webllm', 'wllama'] : ['wllama', 'webllm'];
    this.status.textContent = 'cargando modelo local…';
    this.stopButton.disabled = false;
    let lastError = null;
    try {
      for (const kind of order) {
        try {
          this.provider = await createProvider(kind, {
            model: this.modelInput.value.trim(),
            onProgress: (progress) => {
              this.status.textContent = progress?.text ?? 'cargando…';
            },
          });
          if (this.fallback) return;
          this.status.textContent = kind === 'webllm' ? 'modelo WebGPU listo' : 'modelo WASM listo';
          return;
        } catch (error) {
          lastError = error;
          console.error(`No se pudo cargar ${kind}`, error);
          if (this.fallback) return;
        }
      }
      this.fallback = true;
      this.status.textContent = 'sin agente local';
      this.help.hidden = false;
      console.error('No se pudo cargar ningún modelo local', lastError);
    } finally {
      this.stopButton.disabled = true;
    }
  }

  async retryProvider() {
    this.fallback = false;
    this.provider = null;
    this.help.hidden = true;
    this.status.textContent = 'reintentando…';
    await this.ensureProvider();
    if (!this.fallback) this.append('agent', 'Modelo listo. Pregunta otra vez.');
  }

  async ask(question) {
    if (!question) return;
    await this.ensureLoaded();
    this.append('user', question);
    this.input.value = '';
    await this.ensureProvider();

    if (this.fallback) {
      this.append(
        'agent',
        'No pude cargar el agente local en este navegador. Puedes navegar a mano:\n' +
        '• Proyectos: https://agarnung.github.io/projects/\n' +
        '• Sobre mí: https://agarnung.github.io/about/',
      );
      return;
    }

    this.send.disabled = true;
    this.stopButton.disabled = false;
    this.log.setAttribute('aria-busy', 'true');
    const bubble = this.append('agent', '…');
    try {
      const result = await runAgent({
        provider: this.provider,
        index: this.index,
        registry: this.registry,
        question,
        confirm: async (action) => window.confirm(`¿Permitir ${action.name}?`),
      });
      this.avatar?.setSpeaking(true);
      await this.typeOut(bubble, result.answer || 'No tengo una respuesta para eso.');
      this.avatar?.setSpeaking(false);
    } catch (error) {
      bubble.textContent = `Error: ${error.message}`;
    } finally {
      this.send.disabled = false;
      this.stopButton.disabled = true;
      this.log.setAttribute('aria-busy', 'false');
      this.log.scrollTop = this.log.scrollHeight;
    }
  }
}

if (!customElements.get('portfolio-agent')) {
  customElements.define('portfolio-agent', PortfolioAgent);
}
