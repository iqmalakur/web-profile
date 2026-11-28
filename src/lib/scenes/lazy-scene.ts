type SceneFactory = (host: HTMLElement) => () => void;

export function lazyScene(host: HTMLElement, load: () => Promise<SceneFactory>) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let cleanUp: (() => void) | undefined;

  function stop() {
    cleanUp?.();
    cleanUp = undefined;
  }

  function update() {
    stop();

    if (motion.matches) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;

      observer.disconnect();
      void load()
        .then((create) => {
          if (!cancelled) dispose = create(host);
        })
        .catch(() => {
          // The static illustration remains visible if WebGL cannot start.
        });
    }, { rootMargin: "160px" });

    observer.observe(host);
    cleanUp = () => {
      cancelled = true;
      observer.disconnect();
      dispose?.();
    };
  }

  update();
  motion.addEventListener("change", update);

  return {
    destroy() {
      motion.removeEventListener("change", update);
      stop();
    },
  };
}
