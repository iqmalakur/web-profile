import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function standardMotion(node: HTMLElement, setup: () => void | (() => void)) {
  const media = gsap.matchMedia(node);
  media.add("(prefers-reduced-motion: no-preference)", setup);

  return { destroy: () => media.revert() };
}

export function revealItems(node: HTMLElement) {
  return standardMotion(node, () => {
    gsap.registerPlugin(ScrollTrigger);

    for (const item of node.querySelectorAll<HTMLElement>("[data-reveal]")) {
      const cover = item.querySelector("[data-card-reveal]");

      gsap.fromTo(
        cover ?? item,
        { y: 15, opacity: 0.78, ...(cover && { clipPath: "inset(0 9% 0 0)" }) },
        {
          y: 0,
          opacity: 1,
          ...(cover && { clipPath: "inset(0 0% 0 0)" }),
          duration: 0.52,
          ease: "power2.out",
          immediateRender: false,
          scrollTrigger: { trigger: item, start: "top 92%", once: true },
        },
      );
    }
  });
}

export function cardMotion(node: HTMLElement) {
  return standardMotion(node, () => {
    const image = node.querySelector("img");
    const arrow = node.querySelector(".arrow-circle");

    if (!image || !arrow) return;

    function update() {
      const active = node.matches(":hover, :focus-visible");

      gsap.to(image, { scale: active ? 1.055 : 1, duration: 0.3, overwrite: true });
      gsap.to(arrow, {
        x: active ? 3 : 0,
        y: active ? -3 : 0,
        duration: 0.25,
        overwrite: true,
      });
    }

    const events = ["pointerenter", "pointerleave", "focus", "blur"];
    for (const event of events) node.addEventListener(event, update);

    return () => {
      for (const event of events) node.removeEventListener(event, update);

      gsap.killTweensOf([image, arrow]);
      gsap.set([image, arrow], { clearProps: "transform,translate,scale" });
    };
  });
}

export function detailMotion(node: HTMLElement) {
  return standardMotion(node, () => {
    const targets = node.querySelectorAll("[data-detail-heading], [data-detail-media]");

    gsap.from(targets, {
      y: 14,
      opacity: 0.72,
      duration: 0.48,
      stagger: 0.09,
      ease: "power2.out",
    });
  });
}

export function galleryMotion(node: HTMLElement, direction: number) {
  return standardMotion(node, () => {
    gsap.from(node, { x: direction * 14, opacity: 0.7, duration: 0.3, ease: "power2.out" });
  });
}
