"use client";

import React, { useEffect, useSyncExternalStore, useCallback } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";

let activeLenis: Lenis | null = null;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

function subscribe(callback: () => void) {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

function getLenisSnapshot() {
  return activeLenis;
}

function getServerSnapshot() {
  return null;
}

/**
 * Hook to access the active Lenis instance anywhere in the application
 */
export function useLenis() {
  return useSyncExternalStore(subscribe, getLenisSnapshot, getServerSnapshot);
}

/**
 * Hook providing smooth scroll methods
 */
export function useSmoothScroll() {
  const lenis = useLenis();

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; duration?: number; immediate?: boolean }
    ) => {
      if (activeLenis) {
        activeLenis.scrollTo(target, options);
      } else if (typeof window !== "undefined") {
        if (typeof target === "number") {
          window.scrollTo({ top: target, behavior: options?.immediate ? "auto" : "smooth" });
        }
      }
    },
    []
  );

  return { lenis, scrollTo };
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    // Keep /admin routes on 100% native scrolling so forms, textareas, and modals scroll freely
    if (isAdmin) {
      activeLenis = null;
      notifySubscribers();
      return;
    }

    // 1. Initialize Lenis with controlled, non-overshooting damping
    const instance = new Lenis({
      lerp: 0.085, // Smooth damping that settles gently without skipping sections
      wheelMultiplier: 0.7, // Calibrated distance per wheel tick for natural 1-section pacing
      touchMultiplier: 1.0,
      smoothWheel: true,
      syncTouch: false, // Preserves 100% native 120Hz touch response on smartphones & tablets
      infinite: false,
      autoRaf: true,
    });

    activeLenis = instance;
    notifySubscribers();

    // Enable Mobile Safari / iOS :active and touch-hover feedback across the entire site
    const enableTouchActive = () => {};
    window.addEventListener("touchstart", enableTouchActive, { passive: true });

    return () => {
      window.removeEventListener("touchstart", enableTouchActive);
      instance.destroy();
      activeLenis = null;
      notifySubscribers();
    };
  }, [isAdmin]);

  useEffect(() => {
    const instance = activeLenis;
    if (!instance) return;
    instance.scrollTo(0, { immediate: true });

    // Only these two routes mount ScrollTrigger animations.
    if (pathname !== "/services" && pathname !== "/about") return;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
      if (cancelled) return;
      unsubscribe = instance.on("scroll", () => ScrollTrigger.update());
      timer = setTimeout(() => ScrollTrigger.refresh(), 100);
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
      clearTimeout(timer);
    };
  }, [pathname]);

  return <>{children}</>;
}
