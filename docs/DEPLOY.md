# Despliegue

## Versión mía (portfolio)

- El widget y el modelo son **estáticos**.
- Servir en `agente.agarnung.com` con Caddy.
- El portfolio (`agarnung.github.io`) lo embebe con web component o iframe.
- Cabeceras: `Content-Security-Policy` con `wasm-unsafe-eval`; si se usan hilos,
  `Cross-Origin-Opener-Policy` y `Cross-Origin-Embedder-Policy`.
- GitHub Pages no permite cabeceras: por eso el widget va en el droplet.

## Versión concurso

- Servir el sitio agentificado en `agente.agarnung.com`.
- Segunda instancia en `riddler.agarnung.com` para la llamada entre sitios.
- `npm run build:contest` genera `dist/portfolio/` y `dist/riddler/`.
- CORS `Access-Control-Allow-Origin: *` solo en `agent-manifest.json`,
  `*.network.json`, `runtime/*`, `bridge/*` y `.well-known/*`.
- HTTPS obligatorio.
- Ejecutar `node conformance/check_site.mjs https://agente.agarnung.com/`.
- CI en `.github/workflows/ci.yml` ejecuta `npm test` y `build:contest`.

## Caddy (ejemplo)

Ver [`deploy/Caddyfile.example`](../deploy/Caddyfile.example). Resumen:

```caddyfile
agente.agarnung.com {
  root * /srv/portfolio-agent/dist/portfolio
  file_server
  header /agent-manifest.json Access-Control-Allow-Origin "*"
  header /*.network.json Access-Control-Allow-Origin "*"
  header /runtime/* Access-Control-Allow-Origin "*"
  header /bridge/* Access-Control-Allow-Origin "*"
  header /.well-known/* Access-Control-Allow-Origin "*"
}

riddler.agarnung.com {
  root * /srv/portfolio-agent/dist/riddler
  file_server
  header /agent-manifest.json Access-Control-Allow-Origin "*"
  header /*.network.json Access-Control-Allow-Origin "*"
  header /runtime/* Access-Control-Allow-Origin "*"
  header /bridge/* Access-Control-Allow-Origin "*"
  header /.well-known/* Access-Control-Allow-Origin "*"
}
```

## Regla

El droplet solo sirve ficheros. No hay inferencia, ni claves, ni RAM de LLM en el
servidor.
