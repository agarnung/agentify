# Avatar 3D (robot tipo miniVirgil)

## STL no sirve para esto

Un STL solo tiene triángulos: **sin materiales, sin huesos, sin animaciones**.
Para un avatar web necesitas **glTF/GLB** (o VRM si es humanoide). El STL vale
para imprimir en 3D, no para animar en el navegador.

## Pipeline recomendado

1. **Modelar** el robot en Blender (cuerpo, cabeza, pantalla/cara, brazos).
2. **Rig** sencillo: huesos para cabeza, brazos y antena.
3. **Animar** clips: `idle`, `talk`, `blink`, `wave`.
4. **Exportar GLB** con Draco o meshopt y texturas KTX2.
5. **Cargar** con Three.js (`GLTFLoader`) y `AnimationMixer`.

Para un humanoide, VRM + `@pixiv/three-vrm`; para un robot, GLB normal basta.

## Librerías y herramientas

- **Three.js** (`GLTFLoader`, `AnimationMixer`): la base actual.
- **Babylon.js**: alternativa con más utilidades de escena.
- **`<model-viewer>`**: la forma más rápida de incrustar un GLB.
- **`@pixiv/three-vrm`**: si el avatar es humanoide VRM.
- **Blender**: modelar, rigar y hornear animaciones.
- **Mixamo**: animaciones humanoides listas.
- **Ready Player Me**: avatares humanoides personalizados.
- **Quaternius / Kenney / Poly Pizza**: modelos low-poly gratis.
- **Sketchfab**: modelos CC0/CC-BY.
- **Meshy / Tripo**: generar un robot 3D con IA y retocar en Blender.

## Animaciones: GLB, no vídeo

- Mete los clips en el GLB y reprodúcelos con `AnimationMixer`.
- `idle`: bucle suave; `talk`: boca/antena; `blink`: ojos; `wave`: saludo.
- El habla puede ser procedural (escala de la boca) o por hueso/visema.
- Un vídeo animado no es interactivo y pesa más; úsalo solo como fondo.

## Robot tipo miniVirgil

- Cuerpo bajo y cabezón, pantalla/cara tipo TFT y antena: encaja con la idea.
- Hazlo **low-poly** (2–5 MB) y con una paleta simple.
- Si no hay GLB todavía, el muñeco procedural actual ya sirve de placeholder.
- Cuando tengas el GLB, pásalo con `avatar="https://.../robot.glb"` o
  `agent_avatar` en `_config.yml`; no hay que tocar el código.

## Modelos open source usables por defecto

- **RobotExpressive.glb** (Three.js): **CC0**, robot low-poly de 464 KB, con
  animaciones (`Idle`, `Walking`, `Running`, `Dance`, `Wave`, `ThumbsUp`, …) y
  morph targets faciales. Es el **default recomendado**:
  `https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/RobotExpressive/RobotExpressive.glb`.
- **Quaternius Animated Robot Pack**: gratis para uso comercial y sin crédito
  (QAL), pero **no** permite redistribuir el asset suelto; úsalo dentro del
  producto, no como pack.
- **Kenney Robot Kit**: **CC0**, pero estático (sin rig ni animaciones).
- **BrainStem** (Khronos): robot con animaciones, pero **EULA de Poser**, no open
  source.
- **Poly Pizza / Sketchfab**: gratis, pero **revisa la licencia de cada modelo**;
  filtra por CC0.
- **Mixamo**: animaciones listas, pero bajo términos de Adobe; comprueba el uso.

## Config en agarnung.github.io

```yaml
agent_widget: true
agent_url: "https://agente.agarnung.com/src/ui/widget.js"
agent_avatar: "https://agente.agarnung.com/assets/robot.glb"
```

Para desactivarlo en una página:

```yaml
---
title: ...
agent: false
---
```

## Rendimiento y accesibilidad

- GLB < 5 MB, texturas KTX2 y malla comprimida.
- Carga diferida al abrir el popup, no al cargar la página.
- `prefers-reduced-motion`: sin idle ni bucle de animación.
- El chat de texto siempre funciona aunque el avatar falle.
