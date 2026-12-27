"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Player from "@vimeo/player";
import { MagnifyingGlass, Pause, Play } from "@phosphor-icons/react";
import { heroSources, heroStartupFiles } from "@/lib/browserPreview";
import { hasSource, prefersNoAutoplay, useAdaptiveVideo } from "@/lib/adaptiveVideo";
import { LabReelLabels } from "./LabReelLabels";
import styles from "./HomeShowreel.module.css";

const moviePoster = "/showreel/spheris-header.jpg";
// Spheris Array Header Reel, using the publisher's player rather than expiring stream URLs.
const movieUrl = "https://player.vimeo.com/video/1068226414?controls=0&muted=1&loop=1&playsinline=1&keyboard=0&title=0&byline=0&portrait=0&dnt=1";
const labPoster = "/media/site/mustang-study14-reflections-poster.jpg";
const sources = heroSources();

type Playback = { playing: boolean; onBlocked: () => void };

function MovieReel({ playing, onBlocked, onUnavailable }: Playback & { onUnavailable: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    // The SDK removes its iframe on destroy, so it owns the contents of this host.
    const frame = document.createElement("iframe");
    frame.title = "Spheris Array Header Reel";
    frame.src = movieUrl;
    frame.allow = "autoplay; fullscreen";
    frame.tabIndex = -1;
    host.current!.appendChild(frame);
    const instance = new Player(frame);
    player.current = instance;
    instance.on("playing", () => setStarted(true));
    instance.on("error", onUnavailable);
    return () => {
      player.current = null;
      void instance.destroy();
    };
  }, [onUnavailable]);

  useEffect(() => {
    const instance = player.current;
    if (!instance) return;
    let cancelled = false;
    const request = playing ? instance.play() : instance.pause();
    void request.catch(error => {
      if (cancelled) return;
      if (error?.name === "NotAllowedError") onBlocked();
      else onUnavailable();
    });
    return () => { cancelled = true; };
  }, [playing, onBlocked, onUnavailable]);

  // Content blockers can prevent the iframe ever becoming ready.
  useEffect(() => {
    if (started || !playing) return;
    const timer = window.setTimeout(onUnavailable, 15000);
    return () => window.clearTimeout(timer);
  }, [started, playing, onUnavailable]);

  return <div ref={host} className={styles.movie} data-started={started} aria-hidden="true" />;
}

function LabReel({ playing, onBlocked }: Playback) {
  for (const file of heroStartupFiles(sources)) preload(file, { as: "fetch", crossOrigin: "anonymous" });
  const video = useRef<HTMLVideoElement>(null);
  const adaptive = useAdaptiveVideo(video, sources, {
    capToPlayerSize: true,
    onSourceAttached: sync,
  });

  function sync() {
    const media = video.current;
    if (!media || !hasSource(media)) return;
    if (!playing) { media.pause(); return; }
    media.muted = true;
    if (media.error) adaptive.current?.retry();
    void media.play().catch(error => {
      if (video.current === media && error?.name !== "AbortError") onBlocked();
    });
  }

  // Source changes are handled by onSourceAttached.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(sync, [playing, onBlocked]);

  return (
    <>
      <video ref={video} src={sources.adaptive ? undefined : sources.progressive}
        poster={labPoster} width={1920} height={1080} muted loop playsInline preload="auto"
        aria-label="Lab 360 Mustang footage" />
      <LabReelLabels video={video} />
    </>
  );
}

export function HomeShowreel() {
  const section = useRef<HTMLElement>(null);
  const [lab, setLab] = useState(false);
  const [intent, setIntent] = useState<"poster" | "play" | "pause">("poster");
  const [visible, setVisible] = useState(true);
  const [active, setActive] = useState(false);
  const onBlocked = useCallback(() => setIntent("pause"), []);
  const onUnavailable = useCallback(() => setLab(true), []);
  const poster = lab ? labPoster : moviePoster;
  preload(poster, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    if (!prefersNoAutoplay()) setIntent("play");
    const sync = () => setActive(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  const playing = intent === "play" && visible && active;
  const label = intent === "play" ? "Pause showreel" : "Play showreel";
  return (
    <section ref={section} className={styles.showreel} data-showreel-visible={visible}
      aria-label={lab ? "Lab 360 Mustang footage" : "Spheris movie reel"}>
      <img className={styles.poster} src={poster} alt="" fetchPriority="high" />
      {intent !== "poster" && (lab
        ? <LabReel playing={playing} onBlocked={onBlocked} />
        : <MovieReel playing={playing} onBlocked={onBlocked} onUnavailable={onUnavailable} />)}
      <div className={styles.controls}>
        <Link href="/browse" className={styles.findPlates}>
          <MagnifyingGlass size={18} aria-hidden="true" />
          find plates
        </Link>
        <button type="button" onClick={() => setIntent(intent === "play" ? "pause" : "play")}
          aria-label={label} title={label}>
          {intent === "play" ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
        </button>
        <button type="button" className={styles.switchReel}
          onClick={() => { setLab(!lab); setIntent("play"); }}>
          {lab ? "show movie reel" : "show the lab 360"}
        </button>
      </div>
    </section>
  );
}
