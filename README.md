# agentify

Agentify any website: a neutral core plus a local in-browser LLM. No APIs and no
keys on the server.

> Demo: `npm run serve` and open <http://localhost:8080>. A floating chat
> popup appears bottom-right; the model runs in your browser and the server only
> serves static files.

## What it does

- Recovers content with a local BM25 index (no embeddings, no server).
- Answers only from the recovered fragments and links to the project.
- Runs site actions with `read`, `write` or `irreversible` effects; irreversible
  ones ask the visitor first.
- Shows a procedural 3D avatar that speaks while the answer is typed out; the chat
  panel is always available.
- **Version mine:** LLM in the browser with WebGPU (WebLLM) and `wllama` as a WASM
  fallback. If the browser cannot run it, a static search and a clear message.
- **Version contest:** BYOK provider (visitor's key) plus an adapter that generates
  the Open Agentic Web artifacts.

## Structure

```
src/core/        types, BM25, schema validation, actions, agent loop, peer calls
src/providers/   base, webllm, wllama, index
src/ui/          <portfolio-agent> widget + procedural 3D avatar
src/sites/       portfolio content and actions
test/            node:test
docs/            architecture, local LLM, avatar
```

## Commands

```shell
npm test              # BM25, schema, actions, agent loop, peer calls
npm run serve         # static server with CORS on :8080
npm run build:content # generate content.json from the site's Markdown
```

Demo: `/` (portfolio). The widget is a floating popup and picks its content with the `site` attribute.

## Contenido del agente

`src/sites/portfolio/content.json` se **genera en build time**, no en runtime:

```shell
SITE_DIR=../agarnung.github.io npm run build:content
```

- Lee `_projects/*.md`, `pages/*.md` y `_posts/*.md` del repo del portfolio.
- Saca `title`, `description`, `permalink`, `tags` y el primer texto del cuerpo.
- Escribe `content.json`, que se revisa y se commitea.
- No hace crawl en runtime: sin CORS, sin latencia y sin indexar páginas privadas.
- No hay respuestas hardcodeadas: el agente responde solo con este contenido.

- Ejecútalo desde la **raíz del repo `agentify`**, no desde `scripts/`.
- En el droplet **no hace falta**: el `content.json` generado ya está en el repo.
- Si el repo del portfolio está en otra ruta, pasa `SITE_DIR` absoluto:
  `SITE_DIR=/ruta/a/agarnung.github.io npm run build:content`.

## Principles

1. `src/core` mentions nothing about the contest or this portfolio.
2. The contest version lives in the `open-agentic-web` branch, not here.
3. The visitor runs a local model; the site never infers or pays.
4. No secrets, no telemetry, no inference on the server.
5. No APIs and no keys: local LLM in the browser with graceful fallback.

## Versions

- **`main` (mine, functional):** local LLM in the browser (WebGPU/WASM), no APIs.
- **`open-agentic-web` (Open Agentic Web):** spec-compliant site with BYOK, adapter and cross-site calls.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and
[`docs/LOCAL-LLM.md`](docs/LOCAL-LLM.md) y
[`docs/AVATAR.md`](docs/AVATAR.md).

## License

MIT.

## Seguridad de tu versión

- **CORS con allowlist**: `deploy/Caddyfile.example` solo permite tu origen;
  otros sitios no pueden importar el widget. El `deploy/Caddyfile` real es local y
  no se versiona.
- **Cloudflare Access** delante de `agente.agarnung.com` si quieres que solo tú
  entres; es la única protección real.
- **Token en el cliente no es seguridad**: cualquiera puede leer el JS y saltárselo.
- **Datos privados** en el servidor o en acciones autenticadas/MCP, nunca en las
  instrucciones públicas.
- La versión del reto (`open-agentic-web`) debe seguir siendo pública con CORS `*`.
