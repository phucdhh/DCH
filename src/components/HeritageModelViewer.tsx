"use client";

import { useEffect, useRef, useState } from "react";
import type { Object3D } from "three";

type Props = {
  src: string;
  alt: string;
  thumbnail: string | null;
  loadLabel: string;
  loadingLabel: string;
  errorLabel: string;
  retryLabel: string;
  closeLabel: string;
};

type ViewerCleanup = () => void;

async function mountViewer(container: HTMLDivElement, src: string): Promise<ViewerCleanup> {
  const [THREE, { OrbitControls }] =
    await Promise.all([
      import("three"),
      import("three/addons/controls/OrbitControls.js"),
    ]);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f6ef);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute("aria-label", "Interactive 3D model");
  container.replaceChildren(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x64705a, 2));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.listenToKeyEvents(container);
  let object: Object3D;
  try {
    const extension = new URL(src, window.location.origin).pathname
      .split(".")
      .pop()
      ?.toLowerCase();
    if (extension === "glb" || extension === "gltf") {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      object = (await new GLTFLoader().loadAsync(src)).scene;
    } else if (extension === "dae") {
      const { ColladaLoader } = await import("three/addons/loaders/ColladaLoader.js");
      const collada = await new ColladaLoader().loadAsync(src);
      if (!collada?.scene) throw new Error("The Collada model has no scene.");
      object = collada.scene;
    } else if (extension === "stl") {
      const { STLLoader } = await import("three/addons/loaders/STLLoader.js");
      const geometry = await new STLLoader().loadAsync(src);
      geometry.computeVertexNormals();
      object = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({ color: 0x89936f, metalness: 0.1, roughness: 0.75 }),
      );
    } else {
      throw new Error(`Unsupported 3D model format: ${extension ?? "unknown"}`);
    }

    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.isEmpty()) throw new Error("The 3D model has no renderable geometry.");
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const longestSide = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(longestSide) || longestSide <= 0) {
      throw new Error("The 3D model has invalid dimensions.");
    }
    object.position.sub(center);
    const centered = new THREE.Group();
    centered.add(object);
    centered.scale.setScalar(2.5 / longestSide);
    scene.add(centered);
    camera.position.set(0, 0, 4.5);
    controls.target.set(0, 0, 0);
    controls.update();
  } catch (error) {
    controls.dispose();
    renderer.dispose();
    container.replaceChildren();
    throw error;
  }

  let frame = 0;
  const render = () => {
    frame = 0;
    controls.update();
    renderer.render(scene, camera);
  };
  const requestRender = () => {
    if (!frame) frame = window.requestAnimationFrame(render);
  };
  controls.addEventListener("change", requestRender);

  const observer = new ResizeObserver(() => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    requestRender();
  });
  observer.observe(container);
  requestRender();

  return () => {
    window.cancelAnimationFrame(frame);
    observer.disconnect();
    controls.removeEventListener("change", requestRender);
    controls.dispose();
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) value.dispose();
          });
          material.dispose();
        });
      }
    });
    renderer.dispose();
    container.replaceChildren();
  };
}

export default function HeritageModelViewer({
  src,
  alt,
  thumbnail,
  loadLabel,
  loadingLabel,
  errorLabel,
  retryLabel,
  closeLabel,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<ViewerCleanup | null>(null);
  const mountedRef = useRef(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanupRef.current?.();
    };
  }, []);

  async function loadModel() {
    const container = containerRef.current;
    if (!container) return;
    cleanupRef.current?.();
    setStatus("loading");
    try {
      const cleanup = await mountViewer(container, src);
      if (!mountedRef.current) {
        cleanup();
        return;
      }
      cleanupRef.current = cleanup;
      setStatus("ready");
    } catch (error) {
      console.error("Could not load the heritage 3D model:", error);
      if (mountedRef.current) setStatus("error");
    }
  }

  return (
    <div>
      <div className="relative mt-3 h-72 w-full overflow-hidden rounded-xl border border-sage-100 bg-sage-50 sm:h-80">
        {thumbnail && status !== "ready" ? (
          <img src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-contain" loading="lazy" />
        ) : null}
        <div
          ref={containerRef}
          aria-label={alt}
          tabIndex={0}
          className="relative h-full w-full"
        />
      </div>
      {status === "loading" ? (
        <p role="status" className="mt-3 text-sm text-stone-600">{loadingLabel}</p>
      ) : null}
      {status === "error" ? (
        <p role="alert" className="mt-3 text-sm text-red-700">{errorLabel}</p>
      ) : null}
      {status === "idle" || status === "error" ? (
        <button
          type="button"
          onClick={loadModel}
          className="mt-3 rounded-full bg-forest-900 px-4 py-2 text-sm font-semibold text-cream-50"
        >
          {status === "error" ? retryLabel : loadLabel}
        </button>
      ) : null}
      {status === "ready" ? (
        <button
          type="button"
          onClick={() => {
            cleanupRef.current?.();
            cleanupRef.current = null;
            setStatus("idle");
          }}
          className="mt-3 rounded-full border border-sage-200 px-4 py-2 text-sm font-semibold text-forest-900"
        >
          {closeLabel}
        </button>
      ) : null}
    </div>
  );
}
