"use client";

import { createElement, useCallback, useState } from "react";

type Props = {
  src: string;
  alt: string;
  loadLabel: string;
  loadingLabel: string;
  errorLabel: string;
  retryLabel: string;
};

export default function ModelViewer({
  src,
  alt,
  loadLabel,
  loadingLabel,
  errorLabel,
  retryLabel,
}: Props) {
  const [registered, setRegistered] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const viewerRef = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const onLoad = () => setStatus("ready");
    const onError = () => setStatus("error");
    element.addEventListener("load", onLoad);
    element.addEventListener("error", onError);
    return () => {
      element.removeEventListener("load", onLoad);
      element.removeEventListener("error", onError);
    };
  }, []);

  async function loadModel() {
    setRegistered(false);
    setStatus("loading");
    try {
      await import("@google/model-viewer");
      setRegistered(true);
    } catch (error) {
      console.error("Could not load the 3D viewer:", error);
      setStatus("error");
    }
  }

  return (
    <div>
      {registered && status !== "error"
        ? createElement("model-viewer", {
            ref: viewerRef,
            src,
            alt,
            "camera-controls": "",
            "interaction-prompt": "auto",
            class: "block h-72 w-full rounded-xl bg-sage-50 sm:h-96",
          })
        : null}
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
    </div>
  );
}
