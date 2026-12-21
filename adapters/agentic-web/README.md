# Adaptador — Open Agentic Web

Genera los artefactos de la spec desde el sitio neutral.

## Qué genera

Para cada sitio (`portfolio` y `riddler`), en `dist/<sitio>/`:

- `agent-manifest.json`: nombre, `front_man`, ruta del `.network.json`,
  `allowed_peers` y `actions.agentTools`.
- `<sitio>.network.json`: agente, instrucciones, esquema de parámetros y tools.
- `.well-known/agent.json`: tarjeta A2A con nombre, URL y capacidades.

## Configuración

- Los peers se definen en `build.mjs` (`SITES.*.peers`).
- Las acciones salen de `src/sites/<sitio>/actions.js`; no se duplican.
- El runtime y el `bridge/` se vendorizan del skill `agentify-website`.

## Qué falta vendorizar

- `runtime/` del skill `agentify-website` (sin cambios).
- `bridge/` que emite el skill.
- CORS `*` en los ficheros públicos; HTTPS en producción.

## Uso

```shell
npm run build:contest            # ambos sitios
node adapters/agentic-web/build.mjs portfolio
node adapters/agentic-web/build.mjs riddler
```

El resultado es un punto de partida: hay que validarlo con
`node conformance/check_site.mjs <url>` y ajustar el manifiesto a la versión
vigente de la spec.
