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

## Decisiones

- El modelo devuelve **JSON estricto**; no se confía en tool calling nativo.
- Las acciones irreversibles piden confirmación en la UI.
- El servidor nunca infiere ni guarda claves.
- Si no hay WebGPU ni WASM, se degrada a buscador estático.
- `dist/` se genera desde `adapters/agentic-web/build.mjs`.
