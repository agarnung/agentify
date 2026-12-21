# portfolio-agent

Agentify any website: a neutral core plus a local in-browser LLM. No APIs and no
keys on the server.

> Demo: `npm run serve` and open <http://localhost:8080>. The model runs in your
> browser; the server only serves static files.

## What it does

- Recovers content with a local BM25 index (no embeddings, no server).
- Answers only from the recovered fragments and links to the project.
- Runs site actions with `read`, `write` or `irreversible` effects; irreversible
  ones ask the visitor first.
- Calls another agentified site by URL (`ask_peer`) and degrades to a deep link if
  the peer is not reachable.
- Shows a procedural 3D avatar that speaks while the answer is typed out; the chat
  panel is always available.
- **Version mine:** LLM in the browser with WebGPU (WebLLM) and `wllama` as a WASM
  fallback. If the browser cannot run it, a static search and a clear message.
- **Version contest:** BYOK provider (visitor's key) plus an adapter that generates
  the Open Agentic Web artifacts.

## Structure

```
src/core/        types, BM25, schema validation, actions, agent loop, peer calls
src/providers/   base, webllm, wllama, byok, index
src/ui/          <portfolio-agent> widget + procedural 3D avatar
src/sites/       portfolio and riddler content and actions
adapters/        agentic-web build (generates dist/)
deploy/          Caddyfile example
test/            node:test
docs/            architecture, local LLM, deploy
```

## Commands

```shell
npm test              # BM25, schema, actions, agent loop, peer calls
npm run serve         # static server with CORS on :8080
npm run build:contest # generate dist/ artifacts for both sites
```

Demo pages: `/` (portfolio) and `/riddler.html` (second site). The widget picks
its content with the `site` attribute: `<portfolio-agent site="riddler">`.

## Principles

1. `src/core` mentions nothing about the contest or this portfolio.
2. The contest adapter is thin and replaceable.
3. The visitor pays for model calls or runs a local model; the site never does.
4. `dist/` is generated, never edited by hand.
5. No secrets, no telemetry, no inference on the server.

## Versions

- **Mine (portfolio):** local LLM in the browser, no APIs, graceful fallback.
- **Contest:** spec-compliant site with BYOK and cross-site calls.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md),
[`docs/LOCAL-LLM.md`](docs/LOCAL-LLM.md) and
[`docs/DEPLOY.md`](docs/DEPLOY.md).

## License

MIT.
