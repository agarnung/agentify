# LLM local en el navegador

## Proveedores

- **WebLLM** (WebGPU): opción principal. Modelos MLC cuantizados.
- **wllama** (llama.cpp WASM): fallback si no hay WebGPU.
- **BYOK**: solo para la versión del concurso; el visitante pone su clave.

## Modelos de partida

- `Qwen2.5-1.5B-Instruct-q4f16_1-MLC` (WebLLM).
- `Qwen2.5-1.5B-Instruct` GGUF q4_k_m (wllama).
- Alternativas: Llama-3.2-1B/3B, Gemma-2-2B.

## Reglas

- Descarga inicial de ~0,5–2 GB; cachear en OPFS/Cache API.
- Mostrar progreso y permitir cancelar.
- Responder solo con el contexto recuperado; decir "no lo sé" si falta.
- No usar la clave del visitante en la versión del portfolio.

## Fallback

1. `navigator.gpu` → WebLLM.
2. Sin WebGPU → wllama (WASM).
3. Sin WASM o error → aviso + buscador BM25 estático.

Nunca se cae a un LLM en servidor.

## Avatar

- Muñeco 3D procedural con three.js; habla mientras se escribe la respuesta.
- Si se pasa una URL de glTF/VRM, intenta cargarla; si falla, usa el procedural.
- Respeta `prefers-reduced-motion` y no bloquea el chat de texto.
