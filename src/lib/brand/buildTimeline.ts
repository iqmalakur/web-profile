import type { gsap } from "gsap";
import { timing } from "./timing";
import {
  aCenter,
  arCenter,
  finalCenter,
  rOffset,
  entryDistance,
  bounds,
  parts,
  horizontalR,
} from "./geometry";

export function buildTimeline(
  timeline: gsap.core.Timeline,
  scope: Element,
  startDelay = 0,
) {
  const el = (name: string) => {
    const node = scope.querySelector(`[data-${name}]`);
    if (!node) throw new Error(`Missing animation element: ${name}`);
    return node;
  };
  const expansion = {
    duration: timing.expandEnd - timing.expandStart,
    ease: timing.expansionEase,
  };

  timeline.set(el('stage'), { x: -aCenter });
  timeline.set(el('arrow'), { x: entryDistance });
  timeline.set(el('r'), { x: rOffset, opacity: 0 });
  timeline.set(el('r-shape'), { attr: { d: horizontalR } });
  timeline.set(el('r-reveal'), { attr: { width: 0 } });
  timeline.set(el('space'), { attr: { x: -2000 + rOffset } });
  timeline.set([el('k-reveal'), el('u-reveal')], { attr: { width: 0 } });
  timeline.to(
    el('arrow'),
    { x: 0, duration: timing.arrowEnd, ease: timing.entranceEase },
    startDelay,
  );
  timeline.to(
    el('r'),
    { opacity: 1, duration: 0.26, ease: 'power1.out' },
    timing.rStart + startDelay,
  );
  timeline.to(
    el('r-reveal'),
    {
      attr: { width: bounds.r.width + 2 },
      duration: 0.3,
      ease: 'power2.out',
    },
    timing.rStart + startDelay,
  );
  timeline.to(
    el('stage'),
    { x: -arCenter, duration: 0.4, ease: 'power2.inOut' },
    timing.rStart + startDelay,
  );
  timeline.to(el('r'), { x: 0, ...expansion }, timing.expandStart + startDelay);
  timeline.to(
    el('r-shape'),
    { attr: { d: parts.r }, ...expansion },
    timing.expandStart + startDelay,
  );
  timeline.to(
    el('space'),
    { attr: { x: -2000 }, ...expansion },
    timing.expandStart + startDelay,
  );
  timeline.to(
    el('stage'),
    { x: -finalCenter, ...expansion },
    timing.expandStart + startDelay,
  );
  timeline.to(
    el('k-reveal'),
    {
      attr: { width: bounds.k.width + 2 },
      duration: 0.56,
      ease: 'power1.inOut',
    },
    timing.expandStart + startDelay,
  );
  timeline.to(
    el('u-reveal'),
    {
      attr: { width: bounds.u.width + 2 },
      duration: 0.56,
      ease: 'power1.inOut',
    },
    timing.expandStart + timing.uOffset + startDelay,
  );
  return timeline;
}
