"use client";

import { useEffect, useRef, type RefObject } from "react";
import { cuePosition, labReelCues } from "@/lib/labReelCues";
import styles from "./LabReelLabels.module.css";

export function LabReelLabels({ video }: { video: RefObject<HTMLVideoElement | null> }) {
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = video.current;
    if (!media || !overlay.current) return;
    const header = document.querySelector<HTMLElement>("body > header");
    let minY = 0;
    const layers = Array.from(overlay.current.children, node => ({
      container: node as HTMLElement,
      line: node.querySelector("path")!,
      pin: node.querySelector("g")!,
      label: node.querySelector("span")!,
    }));

    // Only move the active graphics. Avoid a React render on every video frame.
    function paint(time: number) {
      labReelCues.forEach((cue, index) => {
        const { container, line, pin, label } = layers[index];
        const position = cuePosition(cue, time, minY);
        if (!position) {
          if (!container.hidden) container.hidden = true;
          return;
        }
        const { x, y, labelX, labelY, opacity } = position;
        container.hidden = false;
        container.style.opacity = String(opacity);
        label.style.left = labelX / 320 * 100 + "%";
        label.style.top = labelY / 180 * 100 + "%";
        const elbow = labelX + (x - labelX) * 0.55;
        line.setAttribute("d", `M${labelX} ${labelY} H${elbow} L${x} ${y}`);
        pin.setAttribute("transform", `translate(${x} ${y})`);
      });
    }

    // Work in the same reference frame as the pin, even when the header wraps.
    const resize = () => {
      const padding = window.innerWidth <= 800 ? 20 : 42;
      minY = ((header?.offsetHeight ?? 0) + padding) * 180 / Math.max(media.clientHeight, 1);
      paint(media.currentTime);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(media);
    if (header) observer.observe(header);
    resize();

    let handle: number;
    const sync = () => paint(media.currentTime);
    const frame: VideoFrameRequestCallback = (_, info) => {
      paint(info.mediaTime);
      handle = media.requestVideoFrameCallback(frame);
    };
    const tick = () => {
      sync();
      if (!media.paused) handle = requestAnimationFrame(tick);
    };
    const useVideoFrames = typeof media.requestVideoFrameCallback === "function";
    if (useVideoFrames) handle = media.requestVideoFrameCallback(frame);
    else {
      media.addEventListener("play", tick);
      tick();
    }
    media.addEventListener("seeked", sync);
    media.addEventListener("pause", sync);
    return () => {
      observer.disconnect();
      if (useVideoFrames) media.cancelVideoFrameCallback(handle);
      else {
        cancelAnimationFrame(handle);
        media.removeEventListener("play", tick);
      }
      media.removeEventListener("seeked", sync);
      media.removeEventListener("pause", sync);
    };
  }, [video]);

  return (
    <div ref={overlay} className={styles.overlay} aria-hidden="true">
      {labReelCues.map(({ feature, caption, extra }) => (
        <div key={feature} className={extra ? styles.extra : undefined} hidden>
          <svg viewBox="0 0 320 180" focusable="false">
            <path fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <g>
              <circle r="1.6" fill="var(--ink)" stroke="currentColor" strokeWidth="0.3" />
              <rect x="-0.75" y="-0.75" width="1.5" height="1.5" fill="var(--orange)" />
            </g>
          </svg>
          <span className={styles.label}>
            <strong>{feature}</strong>
            <span>{caption}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
