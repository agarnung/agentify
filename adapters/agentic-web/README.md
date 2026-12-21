# Adaptador — Open Agentic Web

Genera los artefactos de la spec desde el sitio neutral.

## Qué genera

- `dist/agent-manifest.json`: nombre, `front_man`, ruta del `.network.json`,
  `allowed_peers` y `actions.agentTools`.
- `dist/portfolio.network.json`: agentes, instrucciones, esquema de parámetros y
  tools.

## Qué falta vendorizar

- `runtime/` del skill `agentify-website` (sin cambios).
- `bridge/` y `.well-known/` que emite el skill.
- CORS `*` en los ficheros públicos; HTTPS en producción.

## Uso

```shell
npm run build:contest
```

El resultado es un punto de partida: hay que validarlo con
`node conformance/check_site.mjs <url>` y ajustar el manifiesto a la versión
vigente de la spec.
