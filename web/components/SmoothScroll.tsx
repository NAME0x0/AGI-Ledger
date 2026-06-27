"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { scrollControl } from "@/lib/scroll";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    scrollControl.stop = () => lenis.stop();
    scrollControl.start = () => lenis.start();

    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      scrollControl.stop = () => {};
      scrollControl.start = () => {};
      lenis.destroy();
    };
  }, []);

  return null;
}
