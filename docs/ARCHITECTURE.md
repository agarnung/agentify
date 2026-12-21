# Arquitectura

## Capas

1. **core**: red de agentes, tools, BM25, validación JSON y bucle del agente.
   No conoce el concurso, ni el portfolio, ni ningún proveedor.
2. **providers**: misma interfaz (`init`, `stream`, `complete`, `unload`) para
   WebLLM (WebGPU), wllama (WASM) y BYOK (API del visitante).
3. **ui**: `<portfolio-agent>` con chat, ajustes y hueco para el avatar.
4. **sites**: contenido y acciones reales de cada web.
5. **adapters**: traduce el sitio neutral a la spec del concurso.

## Flujo

```
pregunta → BM25 → contexto → proveedor (JSON) → validar acción
        → ejecutar (read/write) o pedir confirmación (irreversible)
        → respuesta + enlaces
```

## Acciones entre sitios

- `ask_peer` lee `agent-manifest.json` y `.network.json` del peer y abre su web
  con `?ask=<pregunta>`.
- Si el peer no responde, la acción devuelve `ok: false` pero abre igualmente el
  enlace; la conversación no se rompe.
- El peer real se ejecuta con el runtime del concurso; el núcleo solo orquesta.

## Avatar

- `mountAvatar` dibuja un muñeco 3D procedural con three.js (sin assets).
- Si se pasa `url`, intenta cargar un glTF/VRM; si falla, deja el procedural.
- Respeta `prefers-reduced-motion` y se oculta si no hay WebGL.

## Sitios

- El widget elige contenido con el atributo `site` (`portfolio` o `riddler`).
- Cada sitio tiene su `content.json` y sus acciones.

## Decisiones

- El modelo devuelve **JSON estricto**; no se confía en tool calling nativo.
- Las acciones irreversibles piden confirmación en la UI.
- El servidor nunca infiere ni guarda claves.
- Si no hay WebGPU ni WASM, se degrada a buscador estático.
- `dist/` se genera desde `adapters/agentic-web/build.mjs`.
