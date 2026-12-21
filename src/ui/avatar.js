let THREE = null;

export async function mountAvatar(container, { url = '' } = {}) {
  if (!container) return null;

  try {
    THREE ??= await import('https://esm.run/three');
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 1.35, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
  const light = new THREE.DirectionalLight(0xffffff, 1.5);
  light.position.set(2, 3, 4);
  scene.add(light);

  const figure = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf2c9a0, roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x3b6ea5, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1f2328 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 32), skin);
  head.position.y = 1.35;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.6, 8, 24), cloth);
  body.position.y = 0.75;
  const eyeGeometry = new THREE.SphereGeometry(0.045, 16, 16);
  const eyeLeft = new THREE.Mesh(eyeGeometry, dark);
  eyeLeft.position.set(-0.12, 1.4, 0.3);
  const eyeRight = new THREE.Mesh(eyeGeometry, dark);
  eyeRight.position.set(0.12, 1.4, 0.3);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), dark);
  mouth.position.set(0, 1.22, 0.3);
  mouth.scale.y = 0.4;
  figure.add(head, body, eyeLeft, eyeRight, mouth);
  scene.add(figure);

  let mixer = null;
  const clips = {};
  let current = null;
  let hasModel = false;

  if (url) {
    try {
      const { GLTFLoader } = await import('https://esm.run/three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new Promise((resolve, reject) => {
        new GLTFLoader().load(url, resolve, undefined, reject);
      });
      scene.remove(figure);
      scene.add(gltf.scene);
      hasModel = true;
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const fit = maxDim / (2 * Math.tan((camera.fov * Math.PI) / 360));
      camera.position.set(center.x, center.y, center.z + fit * 1.6);
      camera.lookAt(center);
      if (gltf.animations?.length) {
        mixer = new THREE.AnimationMixer(gltf.scene);
        for (const clip of gltf.animations) clips[clip.name] = mixer.clipAction(clip);
        current = clips.Idle ?? clips[gltf.animations[0].name] ?? null;
      }
    } catch {
      // Si el modelo no carga, se queda el muñeco procedural.
    }
  }

  const resize = () => {
    const width = container.clientWidth || 160;
    const height = container.clientHeight || 160;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();

  const observer = new ResizeObserver(resize);
  observer.observe(container);

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  let speaking = false;
  let frame = 0;

  if (!reduced) current?.reset().play();

  const playOnce = (name) => {
    const action = clips[name];
    if (!action) return false;
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.fadeIn(0.2).play();
    return true;
  };

  const render = () => {
    const delta = clock.getDelta();
    const time = clock.elapsedTime;
    if (!reduced) {
      if (mixer) mixer.update(delta);
      if (!hasModel) {
        figure.position.y = Math.sin(time * 1.4) * 0.03;
        figure.rotation.y = Math.sin(time * 0.4) * 0.15;
        mouth.scale.y = speaking ? 0.4 + Math.abs(Math.sin(time * 8)) * 0.5 : 0.4;
      }
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  render();

  return {
    setSpeaking(value) {
      const next = Boolean(value);
      if (next === speaking) return;
      speaking = next;
      if (mixer && (clips.Wave || clips.ThumbsUp)) {
        if (speaking) {
          playOnce(clips.Wave ? 'Wave' : 'ThumbsUp');
        } else {
          current?.reset().fadeIn(0.2).play();
        }
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mixer?.stopAllAction();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
