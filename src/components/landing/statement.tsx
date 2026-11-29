"use client";

import { useEffect, useRef } from "react";
import { statement } from "@/data/store";

const toWords = (text: string, strong: boolean) =>
  text.split(" ").map((word) => ({ word, strong }));

const words = [
  ...toWords(statement.before, false),
  ...toWords(statement.strong, true),
];

/**
 * The page's one scroll moment, ported from the design-taste-frontend
 * "word-highlight" moment. Words rest at half ink and turn to full ink as the
 * statement crosses the screen; it runs back on the way up. Without
 * JavaScript, or with reduced motion, every word is in full ink.
 */
export function Statement() {
  const text = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const node = text.current;
    if (!node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const spans = [...node.querySelectorAll<HTMLElement>("[data-word]")];
    let frame = 0;

    function paint() {
      frame = 0;
      if (reduced.matches) {
        spans.forEach((span) => delete span.dataset.dim);
        return;
      }
      const box = node!.getBoundingClientRect();
      const start = innerHeight * 0.85;
      const end = innerHeight * 0.45;
      const progress = (start - box.top) / (start - end + box.height);
      const atPageEnd =
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const lit = atPageEnd
        ? spans.length
        : Math.round(Math.min(1, Math.max(0, progress)) * spans.length);
      spans.forEach((span, index) => {
        if (index < lit) delete span.dataset.dim;
        else span.dataset.dim = "";
      });
    }

    const schedule = () => {
      frame ||= requestAnimationFrame(paint);
    };

    paint();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <section
      aria-label="About the collection"
      className="page-wrap flex min-h-[70svh] items-center py-24 lg:min-h-svh"
    >
      <p ref={text} className="max-w-[60rem] text-h2 leading-[1.16] text-pretty">
        {words.map(({ word, strong }, index) => (
          <span key={index}>
            <span
              data-word
              className={
                strong
                  ? "text-primary-text transition-colors duration-150 data-dim:text-[color-mix(in_oklab,var(--foreground)_50%,var(--background))]"
                  : "transition-colors duration-150 data-dim:text-[color-mix(in_oklab,var(--foreground)_50%,var(--background))]"
              }
            >
              {word}
            </span>{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
