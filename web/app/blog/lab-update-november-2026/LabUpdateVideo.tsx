"use client";
import { LinkArrow } from "@/components/LinkArrow";

import { useRef, useState } from "react";
import styles from "../blog.module.css";

const STREAM = "/media/blog/lab-update-november-2026-stream-v1/master.m3u8";
const MP4 = "/media/blog/lab-update-november-2026-mobile-v1.mp4";
const chapters = [[0,"The opportunity"],[31.5,"Shared geometry"],[86,"Released models"],[114.5,"The experiment"],[146.5,"Research plan"],[175.25,"The next product"],[196.7667,"From the studio"]] as const;

export function LabUpdateVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const pendingSeek = useRef<number | null>(null);
  const [useMp4, setUseMp4] = useState(false);
  const [error, setError] = useState(false);

  function play() {
    const media = video.current;
    if (media) void media.play().catch(() => {
      // A browser may require another tap after changing sources. Keep its
      // native play control usable; actual media failures use onError below.
      if (media.error) setError(true);
    });
  }
  function seek(time: number) {
    const media = video.current;
    if (!media) return;
    setError(false);
    if (media.readyState >= 1 && Number.isFinite(media.duration)) {
      pendingSeek.current = null;
      media.currentTime = time;
    } else {
      // iOS can defer metadata until the first user gesture. Preserve the
      // chapter until it is loaded instead of silently starting at zero.
      pendingSeek.current = time;
      media.load();
    }
    play();
    media.focus();
  }
  function metadataLoaded() {
    const media = video.current;
    if (media && pendingSeek.current !== null) {
      media.currentTime = pendingSeek.current;
      pendingSeek.current = null;
      play();
    }
  }
  function failed() {
    if (!useMp4) {
      // Native HLS failure gets a fresh, simple progressive MP4 player.
      setUseMp4(true);
    } else setError(true);
  }

  return <>
    <video key={useMp4 ? "mp4" : "auto"} ref={video} className={styles.video}
      controls playsInline preload="metadata"
      poster="/media/blog/lab-update-november-2026-v9.jpg"
      aria-label="Plate Lab Studio Lab Update — November 2026"
      onLoadedMetadata={metadataLoaded} onError={failed} onPlaying={() => setError(false)}>
      {!useMp4 && <source src={STREAM} type="application/vnd.apple.mpegurl" />}
      <source src={MP4} type="video/mp4" />
      <track kind="captions" src="/media/blog/lab-update-november-2026-v9.vtt" srcLang="en" label="English" />
      Your browser does not support this video. <a href={MP4}>Open the video directly</a>.
    </video>
    <p className={styles.caption}>November 2026 · 3 minutes 38 seconds · English captions available</p>
    <p className={styles.videoHelp}><a href={MP4}>Open video directly <LinkArrow /></a><span>Use this link if the player has trouble loading.</span></p>
    {error && <p className={styles.caption} role="alert">The video couldn’t load. <button type="button" onClick={() => { setError(false); video.current?.load(); play(); }}>Try again</button> or use the direct video link above.</p>}
    <nav className={styles.chapters} aria-label="Video chapters">
      {chapters.map(([time,label]) => <button type="button" key={time} onClick={() => seek(time)}><time>{Math.floor(time/60)}:{String(Math.floor(time%60)).padStart(2,"0")}</time>{label}</button>)}
    </nav>
  </>;
}
