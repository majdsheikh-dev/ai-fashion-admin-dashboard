import { useEffect, useRef } from "react";
export function useDialogViewport() {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const box = content.current;
    if (!viewport || !box) return;
    function resize() {
      if (!viewport || !box) return;
      box.style.top = viewport.offsetTop + viewport.height / 2 + "px";
      box.style.maxHeight = Math.max(1, viewport.height - 24) + "px";
    }
    resize();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
    };
  }, []);
  return content;
}
