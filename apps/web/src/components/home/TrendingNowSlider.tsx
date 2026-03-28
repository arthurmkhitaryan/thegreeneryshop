"use client";

import { useCallback, useRef } from "react";

type Props = {
  title: string;
  ariaLeft: string;
  ariaRight: string;
  children: React.ReactNode;
};

/** Horizontal strip + chevron controls (server page passes translated strings + cards as children). */
export function TrendingNowSlider({ title, ariaLeft, ariaRight, children }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback((direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = 320;
    const gap = 32; // gap-8
    const step = cardWidth + gap;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  return (
    <section className="bg-[color:var(--background)] px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-screen-2xl">
        <div className="mb-12 flex items-center justify-between">
          <h2 className="font-serif text-3xl text-[color:var(--primary)] sm:text-4xl">{title}</h2>
          <div className="hidden gap-4 sm:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--outline-variant)] bg-[color:var(--surface-lowest)] text-[color:var(--primary)] shadow-sm transition-colors hover:bg-[color:var(--surface-container-high)]"
              aria-label={ariaLeft}
            >
              <span className="material-symbols-outlined text-xl">chevron_left</span>
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--primary)] text-[color:var(--on-primary)] shadow-md transition-opacity hover:opacity-90"
              aria-label={ariaRight}
            >
              <span className="material-symbols-outlined text-xl">chevron_right</span>
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-8 overflow-x-auto overflow-y-hidden pb-12 scroll-smooth snap-x snap-mandatory"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
